@lesson kv-validity | KV3 | Tính Hợp Lệ của KV Cache: Invalidation, Windows, Quantization & Rollback
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.code.summary.reflist.p.h3.p.p.h3.p.quiz
@title
Khi nào KV cache còn dùng được?
@short
KV cache: còn đúng hay đã hỏng
@lede
Cache hỏng hiếm khi làm chương trình dừng lại. Mô hình vẫn viết trôi chảy, chỉ là viết dựa trên một ký ức sai. Làm sao biết lúc nào phần đã lưu không còn đáng tin?
@studio
- Bạn mình nói: "Bỏ một key có value bằng 0 thì vô hại." Hãy dùng ví dụ trong bài để chỉ ra vì sao đầu ra vẫn đổi từ 2 thành 3.
- Tự suy lại chặn $2M\alpha$ từ đầu và nói rõ những gì phải giữ cố định. Sau đó vẽ cảnh speculative decoding nhận một token nháp, từ chối phần còn lại, rồi quay lui.
- Chọn một hệ thống có cửa sổ trượt, cache lượng tử hóa hoặc speculative decoding. Viết ra: cache được nhận diện bằng gì, phần nào còn hợp lệ, khi quay lui cần khôi phục gì, và bạn sẽ đo chất lượng trên việc nào.
@body

[[0 meaning]]
.why Dùng lại cache, chuyển nó sang chỗ khác, nén nó, bỏ bớt nó: bốn việc này nghe na ná nhau, nhưng có việc giữ nguyên kết quả, có việc thay luôn phép tính của mô hình. Bài này giúp bạn phân biệt chúng, để không đánh đổi chất lượng mà không hay biết.
.learn
- Xét cache theo những gì nó phụ thuộc, thay vì chỉ nhìn kích thước tensor.
- Phân biệt mô hình vốn có cửa sổ với việc cắt bớt cache của mô hình attention đầy đủ.
- Tính ảnh hưởng của việc bỏ key qua phép chuẩn hóa, và biết chặn sai số ấy có giới hạn ở đâu.
- Hiểu lượng tử hóa, chuyển bộ nhớ và quay lui của speculative decoding đụng tới phần nào của trạng thái.
.pre KV1 về lý do cache đúng, KV2 về khối và ô nhớ, PE2 về vị trí trong key, TK2 về ranh giới token, S2 về speculative decoding.
.next SD7 cần quay lui sau mỗi đoạn nháp. MX5 gặp cảnh trọng số đổi giữa chừng. SF4 và VR6 bàn cách đánh giá xem một phép xấp xỉ có làm mô hình kém đi không.
[[/]]

## KV3.1 | Dùng lại cache là đưa ra một lời hứa

Mỗi lần lấy cache cũ ra dùng, bạn ngầm hứa rằng: nếu tính lại từ đầu ngay bây giờ, tôi cũng sẽ được đúng những con số này (trong mức sai số đã chấp nhận). Lời hứa ấy phụ thuộc vào ID token, trọng số và adapter, vị trí, cách mã hóa vị trí, mask, câu nguồn của encoder, và mọi đầu vào khác từng ảnh hưởng tới trạng thái. Vì thế chỉ dùng tên mô hình cộng độ dài để tra cache là quá ít.

Một thứ thay đổi không có nghĩa phải vứt hết. Hãy hỏi phần nào phụ thuộc vào nó. Đổi token thứ năm của câu thì các vị trí 0 tới 3 vẫn dùng được, theo lập luận ở [KV1](lesson:kv-lifecycle); từ vị trí 4 trở đi phải tính lại. Đổi trọng số mô hình thì thường mất sạch. Chuyển cache sang chỗ khác trong bộ nhớ thì không mất gì, miễn dữ liệu và thông tin đi kèm được chuyển đúng. Còn đổi cách co giãn RoPE lại là đổi chính phép tính attention, dù mọi địa chỉ bộ nhớ vẫn y nguyên.

[[4 anim]]
% scene=versions id=anim-kv-validity-1
.lens Trọng số được cập nhật khi câu đang viết dở. Để ý phần cache tạo bởi phiên bản cũ: nó không còn khớp với phiên bản mới.
[[/]]

[[5 conceptlab]]
% model=kv id=kv-validity-lab-1
.lens Kéo độ dài xuống để xem bỏ bớt token thì tiết kiệm được bao nhiêu bộ nhớ. Lab chỉ cho thấy phần lợi; phần giá phải trả nằm ở mục KV3.4.
[[/]]

## KV3.2 | Giống nhau trên màn hình chưa chắc giống nhau trong token

Hai người dùng gõ cùng một đoạn mở đầu. Dùng chung cache được chứ? Phải xem token đã. Tokenizer có thể gộp ký tự ở chỗ nối, khung hội thoại có thể chèn token đặc biệt, và cùng một từ có thể thành token khác khi đứng sau dấu cách. Vì vậy phải so dãy ID thật sự được đưa vào mô hình. Khi người dùng sửa prompt, đoạn ID trùng dài nhất tính từ đầu cho ta ranh giới *có thể* dùng lại; những điều kiện khác vẫn phải khớp.

Có trường hợp ID trùng hoàn toàn mà cache vẫn hỏng. Một số cách kéo dài ngữ cảnh ở [PE3](lesson:pe-context-extension) đổi tần số của RoPE theo độ dài hiện tại. Khi câu dài ra, attention ở lớp đầu đã tính khác đi, trạng thái ẩn đi vào lớp sau cũng khác theo. Lúc này chỉ xoay lại key đã lưu ở lớp sau là không đủ, vì bản thân nội dung của nó đã được tính từ một trạng thái ẩn cũ. Mỗi thư viện có thể xử lý theo cách riêng; điều bạn cần là lần theo quan hệ phụ thuộc để biết cách ấy có đúng không.

## KV3.3 | Cửa sổ trượt có sẵn và việc tự ý cắt cache

Từ đây ta sang những việc cố ý bỏ bớt cache cho nhẹ. Có hai tình huống cùng bỏ key cũ đi, nên rất dễ bị coi là một.

Tình huống thứ nhất: mô hình được thiết kế với attention cục bộ, mỗi token chỉ nhìn $W$ token gần nhất. Key nào đã ra khỏi tầm nhìn của mọi query tương lai thì bỏ đi được, không ai cần nữa. Các ô nhớ thường được dùng xoay vòng, nên phải nhớ rằng ô quay về số 0 không có nghĩa token quay về vị trí 0. Vị trí trong câu vẫn tăng đều, vì vậy hãy giữ cả bộ đếm vị trí lẫn khoảng token đang được giữ.

Tình huống thứ hai: mô hình vốn nhìn được toàn bộ câu, nhưng bạn cắt bớt key cũ cho vừa bộ nhớ. Lần này bạn đã đổi phép tính của mô hình. Câu trả lời có thể vẫn trông hợp lý, và đó là lý do chuyện này hay bị bỏ qua.

Nhiều mô hình trộn cả lớp cục bộ lẫn lớp toàn cục, nên số token phải giữ khác nhau theo từng lớp; áp một cửa sổ chung cho tất cả là sai. Cũng đừng nghĩ mô hình cục bộ quên sạch những gì xa hơn $W$. Thông tin cũ vẫn có thể truyền gián tiếp qua trạng thái ẩn từ lớp này sang lớp khác.

## KV3.4 | Bỏ một value bằng 0 mà đầu ra vẫn đổi

Nếu buộc phải cắt, có lẽ ta nên chọn key nào ít ảnh hưởng nhất. Trực giác bảo rằng key nào có value bằng 0 thì bỏ đi cũng chẳng sao, vì nó có đóng góp gì đâu. Ta thử xem. Một hàng attention có ba điểm số đều bằng 0 và các value là $0,0,6$. Ba trọng số bằng nhau, mỗi cái $1/3$, nên đầu ra là $6/3=2$. Bỏ key đầu tiên: còn hai key, mỗi cái trọng số $1/2$, đầu ra thành $6/2=3$.

Value bị bỏ đúng là không cộng thêm gì vào tử số. Nhưng nó có mặt trong mẫu số của softmax. Khi nó đi, những key còn lại chia nhau phần trọng số của nó. Vì vậy, độ lớn của value bị bỏ không cho biết ảnh hưởng của việc bỏ nó.

Thứ cho biết điều đó là $\alpha$, tổng trọng số của nhóm bị bỏ trước khi bỏ. Giữ nguyên query, điểm số và value của các key còn lại. Gọi $O$ là đầu ra ban đầu, $O_{\text{keep}}$ là đầu ra nếu chỉ còn nhóm được giữ, $O_{\text{drop}}$ là đầu ra nếu chỉ còn nhóm bị bỏ. Với $0<\alpha<1$, đầu ra ban đầu là trung bình có trọng số của hai nhóm:

$$O=(1-\alpha)\,O_{\text{keep}}+\alpha\,O_{\text{drop}}$$

Trong ví dụ, $O_{\text{keep}}=3$, $O_{\text{drop}}=0$, và $\tfrac23\times3+\tfrac13\times0=2$, đúng là đầu ra cũ.

Trừ $O_{\text{keep}}$ ở hai vế, ta có $O-O_{\text{keep}}=\alpha(O_{\text{drop}}-O_{\text{keep}})$. Cả hai đầu ra trong ngoặc đều là trung bình của các value. Nếu mọi value có độ dài không quá $M$ thì mỗi đầu ra cũng vậy, và hiệu của chúng dài không quá $2M$, theo bất đẳng thức tam giác. Vậy

$$\|O-O_{\text{keep}}\|\le 2M\alpha$$

Kiểm tra với ví dụ: $\alpha=1/3$, $M=6$, chặn trên là 4, còn sai lệch thật là 1. Khi $\alpha=0$, bỏ nhóm ấy đi không đổi gì, và cũng chẳng cần định nghĩa $O_{\text{drop}}$.

Chặn này chỉ nói về *một hàng attention đứng yên*. Sai lệch nhỏ ở đây còn đi qua nhiều lớp, và query ở bước sau có thể lại cần đúng key bạn vừa bỏ, với một $\alpha$ lớn hơn nhiều. Muốn biết câu trả lời có kém đi không thì phải đo trên bài toán thật.

:::far Bỏ key cũng là một phép top-p
Trọng số attention là một phân phối trên các key. Bỏ vài key rồi chia lại cho tổng bằng 1 thì y hệt việc top-p cắt đuôi ở F8.2, chỉ khác là ở đây ta lấy trung bình value chứ không gieo token. Vì vậy chặn cũng quen: [IT4](lesson:it-relative-entropy) nói trung bình của một điểm số trong $[-M,M]$ lệch không quá $2M\cdot\mathrm{TV}$. Khoảng cách TV giữa phân phối trước và sau khi cắt đúng bằng phần bị cắt, tức $\alpha$.
:::

## KV3.5 | Nén và chuyển chỗ: hai việc rất khác nhau

Ngoài bỏ bớt key, còn hai cách nữa để GPU đỡ chật. **Lượng tử hóa** cache nghĩa là lưu key và value bằng ít bit hơn, kèm thang đo để đọc lại. Các con số bị thay bằng giá trị gần đúng. Sai ở key làm đổi điểm số, rồi đổi trọng số softmax. Sai ở value làm đổi chính nội dung được trộn. Mô hình vẫn chạy bình thường không có nghĩa là không mất gì. Khi tính phần tiết kiệm, nhớ trừ đi chỗ cho thang đo, phần đệm và thời gian giải nén; khi nói về chất lượng, nhớ nêu bài toán, độ dài và mốc so sánh.

**Chuyển bộ nhớ** (offload) thì dời cache giữa GPU, RAM hay ổ đĩa. Nếu giá trị và thông tin đi kèm còn nguyên, phép tính không đổi. Cái giá là thời gian truyền và đồng bộ.

Vậy khi đọc một kết quả kiểu "chuyển cache sang RAM vẫn cho đúng đầu ra cũ", đừng mang nó sang bảo chứng cho việc nén hay cắt bớt. Chuyển chỗ giữ nguyên con số, hai việc kia thì không.

## KV3.6 | Quay lui trong speculative decoding

Speculative decoding ở [S2](lesson:sys-inference) cho mô hình đích đọc thử cả một đoạn nháp. Trong lúc đọc, nó đã tạo key và value cho mọi token nháp, kể cả những token lát nữa bị từ chối. Sau khi biết nhận tới đâu, chỉ phần được nhận mới được ghi vào lịch sử, phần còn lại phải bỏ. Token sửa vừa được lấy mẫu thì chưa có key và value nào của mô hình đích, đúng như ta đã đếm ở KV1: chọn chưa phải là xử lý.

Quay lui nghe như chỉ việc giảm độ dài đi vài đơn vị. Với cache lưu đầy đủ thì gần đúng vậy, miễn bạn lùi luôn cả vị trí, tham chiếu trang và các trạng thái khác đã đổi. Nhưng nếu cache dùng ô xoay vòng, lúc đọc thử có thể đã ghi đè lên key cũ mà cửa sổ vẫn còn cần. Giảm độ dài không làm dữ liệu đã mất hiện về. Engine phải tính trước: chụp lại trạng thái, ghi tạm ra chỗ khác, hoặc giới hạn độ dài đoạn nháp.

:::slow Key nào đã bị ghi đè?
Cửa sổ 4 ô, vị trí $p$ nằm ở ô $p$ chia 4 lấy dư. Đã xử lý vị trí 0 tới 5, nên bốn ô đang giữ 4, 5, 2, 3. Đọc thử ba token nháp ở vị trí 6, 7, 8: chúng đè lên 2, 3 và 4. Giờ cả ba bị từ chối. Token đúng ở vị trí 6 cần nhìn 3, 4, 5 và chính nó. Đặt độ dài về 6 thì dễ, nhưng key của 3 và 4 không còn nữa.
:::

Khi xem một thiết kế cache, bạn có thể bắt đầu bằng một câu hỏi: thao tác này dùng lại nguyên vẹn, đổi cách xếp, dời chỗ, hay làm gần đúng? Rồi hỏi tiếp trạng thái nào bị đổi và lấy lại được tới đâu. Lab bên dưới cho bạn tập với những ví dụ nhỏ; nó giả định trạng thái cũ còn nguyên khi quay lui, nên đừng áp thẳng cho cache xoay vòng.

[[22 code]]
.title KV3 · Bỏ key, so phần đầu, quay lui
.prompt Trước khi chạy, hãy tính tay: đầu ra trước và sau khi bỏ key đầu tiên; chặn $2M\alpha$ với $\alpha=1/3$, $M=6$; và danh sách token còn lại sau khi nhận một trong ba token nháp.

Rồi trả lời: với cửa sổ 3 ô và 7 token đã xử lý, ba vị trí nào đang được giữ, và mỗi vị trí nằm ở ô nào?
.explain Chương trình chỉ dùng list và phép chia, không có mô hình, bộ lượng tử hóa hay bộ lấy mẫu nào. Để ý dòng cuối: token sửa đã được chọn nhưng độ dài đã xử lý chưa tăng.
[[/]]

[[23 summary]]
.items
- Hai phần đầu câu được coi là giống nhau khi trùng ID token và mọi điều kiện tính toán, không phải khi trông giống nhau.
- Bỏ một key làm đổi mẫu số của softmax. Chặn $2M\alpha$ đúng cho một hàng attention đứng yên, chưa nói gì về chất lượng câu trả lời.
- Nén, dời chỗ và quay lui là ba việc khác nhau. Giảm độ dài không khôi phục được dữ liệu đã bị ghi đè.
[[/]]

[[24 reflist]]
[[/]]

Chuyện quay lui còn xuất hiện ở vài bài khác: [SD5](lesson:sd-constraints) lùi cả bộ đếm và bộ phân tích cú pháp, [SD7](lesson:sd-speculation) suy ra bước sửa xác suất, và [SD8](lesson:sd-protocol) phân biệt "cùng phân phối" với "cùng chuỗi khi dùng cùng seed".

## KV3.7 | Cùng token mà log-xác suất vẫn khác

Trong RL, bên sinh câu thường dùng cache và chạy theo khúc, còn bên huấn luyện tính lại cả câu một lượt. Bạn so log-xác suất của cùng dãy token và thấy chúng lệch nhau. Chuyện này đáng lo, vì độ lệch ấy đi thẳng vào tỉ số giữa máy huấn luyện và máy sinh mà [TM1](lesson:tm-policy-laws) dùng để cân lại từng mẫu. Trước khi đổ cho sai số làm tròn, hãy so thêm vị trí, mask, cửa sổ và phiên bản trọng số. Cache tạo trước một lần cập nhật trọng số chứa kết quả của mô hình cũ. Với MoE, lựa chọn expert được lưu lại cũng phải đúng phần đầu, đúng lớp, đúng phiên bản.

Để tìm thủ phạm, hãy đổi từng thứ một. So đường có cache với đường tính cả câu trên *cùng một engine* trước. Khớp rồi mới đổi engine. Ghi lại lúc nào trúng cache, lúc nào trượt, lúc nào quay lui, nếu không lỗi dùng lại cache sẽ lẫn với chênh lệch số học giữa hai hệ thống. [TM3](lesson:tm-system-audit) có bảng kiểm cho việc này.

## KV3.8 | Nối lại sau sự cố: nhật ký và cache phải cùng một mốc

Hệ thống sập, giờ khởi động lại. Giả sử engine vừa ghi từng token ra nhật ký, vừa thỉnh thoảng chụp lại cache. Nhật ký token ghi được tới token 3, nhưng ảnh chụp cache lại tới token 5. Nếu cứ sinh tiếp token 4 và 5 rồi nối vào cache ấy, chúng sẽ có mặt hai lần. Phải lấy một ảnh chụp khớp mốc, hoặc bỏ cache và dựng lại từ phần nhật ký chắc chắn.

Ngược lại, nhật ký tới 5 mà cache mới tới 3, thì phải chạy lại token 4 và 5 qua mô hình trước khi sinh tiếp. Lấy số lớn hơn trong hai mốc rồi đi tiếp không tự tạo ra trạng thái đúng.

Có mô hình nén attention theo kiểu lai, giữ thêm vài trạng thái đệm ở đuôi câu nằm ngoài các tensor key, value quen thuộc. Chúng cũng phải được khôi phục. Đổi trọng số, cách mã hóa vị trí, cửa sổ hay cách lượng tử hóa cũng có thể làm việc dựng lại không còn khớp. [DS2](lesson:ds-recovery) đặt ra quy ước cho phần đã chốt, trạng thái ngẫu nhiên và độ bền dữ liệu; [Chương 9](lesson:deepseek) kể DeepSeek ghi nhật ký token ra sao, và vì sao điều đó chưa hứa hẹn mọi hệ thống sẽ phát lại giống hệt nhau.

[[31 quiz]]
.qs
Q: Điểm số $[0,0,0]$, value $[0,0,6]$. Bỏ key đầu tiên thì đầu ra đổi từ 2 thành bao nhiêu?
*A) 3
B) 2
C) 0
D) 6
E: Hai key còn lại có trọng số $1/2$ mỗi cái, nên đầu ra là $6/2=3$. Value bị bỏ bằng 0, nhưng trước đó nó vẫn chiếm $1/3$ trọng số.

Q: Cắt bớt key và value cũ của một mô hình attention đầy đủ có giữ nguyên phép tính của mô hình không?
A) Có, vì token cũ ít quan trọng
*B) Nói chung là không, vì token nhìn thấy gì và phép chuẩn hóa đều đã đổi
C) Có, nếu giữ đúng vị trí của các token còn lại
D) Có, nếu cache được chia trang
E: Mô hình có sẵn cửa sổ thì vốn không nhìn các key ấy. Mô hình attention đầy đủ thì có nhìn, nên cắt đi là một phép xấp xỉ.

Q: Khi đọc thử đoạn nháp, cache xoay vòng đã ghi đè lên key cũ. Giảm độ dài về mốc trước có đủ để quay lui không?
A) Có, vì vị trí đã được đặt lại
B) Có, nếu không token nháp nào được nhận
*C) Không, phải khôi phục dữ liệu đã mất hoặc tránh ghi đè từ đầu
D) Không, nhưng chỉ cần tính lại logit
E: Độ dài chỉ là một con số. Key và value cũ đã bị thay thì không tự quay lại; cần ảnh chụp, vùng ghi tạm hoặc giới hạn độ dài đoạn nháp.

Q: Điều kiện nào đủ để hai request dùng chung cache của phần đầu câu?
A) Hai chuỗi ký tự dài bằng nhau
B) Hai tensor cache cùng kích thước
C) Cùng tên mô hình
*D) Cùng ID token ở phần đầu, và mọi thứ ảnh hưởng tới phép tính đều khớp
E: Trọng số, adapter, vị trí, mask, câu nguồn đều có thể làm trạng thái khác đi, dù tên mô hình và kích thước tensor giống nhau.
[[/]]
