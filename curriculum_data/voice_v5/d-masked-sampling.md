@lesson d-masked-sampling | D6 | Lấy Mẫu Masked Diffusion: Lỗi Ghép Song Song, Lịch Lộ Token & Che Lại để Sửa
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Lấy mẫu masked diffusion: lỗi ghép, lịch lộ và che lại để sửa
@short
Lộ song song, lịch và che lại
@lede
Một mô hình đoán đúng tuyệt đối vẫn có thể viết ra câu hỏng, nếu ta bắt nó lộ hai chữ phụ thuộc nhau cùng một lúc. Bài này đo cái giá ấy bằng con số, rồi tìm cách trả ít hơn.
@studio
- Hai người cùng điền một ô chữ mà không nói chuyện với nhau. Dùng hình ảnh này để giải thích lỗi ghép.
- Cho câu AB có xác suất $a$, câu CD có xác suất $1-a$. Tính xác suất ra câu hỏng khi lộ hai chữ cùng lúc, rồi tìm $a$ tệ nhất.
- Thiết kế một thí nghiệm vẽ chất lượng theo số lượt chạy, sao cho nhìn vào là tách được lỗi của mô hình với lỗi của bộ lấy mẫu.
@body

[[0 meaning]]
.why Masked diffusion nhanh nhờ mở nhiều token một lúc. Mở nhiều quá thì câu hỏng, dù mô hình không sai chỗ nào. Muốn chọn số lượt và chọn lịch cho hợp lý, bạn cần biết lỗi ấy từ đâu ra và lớn cỡ nào.
.learn
- Tính lỗi ghép bằng thông tin tương hỗ.
- Dựng lịch cosine cho 16 token và 4 lượt.
- Tách lỗi của mô hình khỏi lỗi của bộ lấy mẫu.
.pre D2 (mở dần một chuỗi toàn [MASK]), D3.7 (nhân số lượt với giá mỗi lượt), IT2 (thông tin tương hỗ, có và không có điều kiện).
.next D5 (biến câu hỏi của bạn thành thí nghiệm như ở D6.7), S2 (đo độ trễ và thông lượng khi phục vụ).
[[/]]

## D6.1 | Lộ nhiều chữ cùng lúc thì sai ở đâu?

Ở [D2](lesson:g7-masked), ta sinh văn bản bằng cách bắt đầu từ một chuỗi toàn [MASK] rồi mở dần. Mỗi lượt mở một token thì chậm như mô hình tự hồi quy. Mở nhiều token một lượt thì nhanh hơn, và ta đã nhắc qua rằng chúng có thể mâu thuẫn. Giờ hãy đo xem mâu thuẫn tới mức nào, bằng ví dụ nhỏ nhất có thể: câu chỉ gồm hai chữ.

Giả sử trên đời chỉ có hai câu, "AB" và "CD", mỗi câu xác suất $1/2$. Cả hai vị trí đang bị che. Một mô hình **hoàn hảo** sẽ đoán vị trí một là A hoặc C, mỗi chữ $1/2$, và vị trí hai là B hoặc D, mỗi chữ $1/2$. Cả hai dự đoán đều đúng.

Nếu lộ cả hai vị trí trong cùng một lượt, chúng được chọn độc lập, như hai người điền chung một ô chữ mà không nói chuyện với nhau. Ta nhận "AD" hoặc "CB" với tổng xác suất $1/2$. Một nửa số câu sinh ra là câu không tồn tại. Còn nếu lộ vị trí một trước, thấy A rồi mới đoán vị trí hai, mô hình chắc chắn trả về B. Vẫn mô hình ấy, chỉ đổi thứ tự lộ là hết lỗi. **Lỗi nằm ở lịch lấy mẫu.**

Diffusion trên ảnh cũng hỏng kiểu này khi đi quá ít bước. Ở DF6.1, mạng học đúng mà một bước Euler vẫn đưa mọi điểm về giữa hai đích, nơi không có dữ liệu nào. Ảnh thì thành trung bình của các đáp án, còn chữ thì thành mảnh của câu này ghép với mảnh của câu kia.

[[5 anim]]
% scene=reveal id=anim-d-masked-sampling-1
.lens Ít lượt chạy hơn, đổi lại các ô lộ cùng lúc không nhìn thấy nhau.
[[/]]

## D6.2 | Đo cái giá bằng thông tin tương hỗ

Ta cần một thước đo dùng được cho mọi trường hợp, không riêng hai câu trên. Lộ song song nghĩa là thay phân phối chung của hai vị trí bằng tích của hai phân phối riêng, tức là giả vờ chúng độc lập. Vậy hãy đo khoảng cách KL giữa hai thứ ấy, với $c$ là những gì đã lộ:

[[8 formula]]
% công thức (giữ nguyên): D_{\rm KL}\big(p(x_1,x_2\mid c)\,\Vert\,p(x_1\mid c)\,p(x_2\mid c)\big)=I(X_1;X_2\mid c)
.cap Vế phải là thông tin tương hỗ: biết chữ này thì bạn biết thêm được bao nhiêu về chữ kia, khi đã có ngữ cảnh $c$.
[[/]]

Tính thử trên ví dụ. Hai câu có thật đều có xác suất $1/2$, còn tích hai phân phối riêng chỉ cho mỗi câu $1/2\times1/2=1/4$. Mỗi câu góp $\tfrac12\ln\frac{1/2}{1/4}=\tfrac12\ln2$, cộng lại được $\ln 2\approx0{,}693$ nat.

Khi có nhiều vị trí lộ cùng lúc, đại lượng tương ứng là total correlation: tổng entropy của từng vị trí trừ đi entropy chung. Cộng nó qua các lượt, lấy trung bình theo ngữ cảnh đã sinh, ta được tổng lỗi mà việc lộ song song gây ra, ngay cả khi mô hình hoàn hảo.

Từ đây có một cách nghĩ rất thực dụng. Lộ song song an toàn khi các vị trí gần như độc lập **sau khi đã biết ngữ cảnh**. Hai đoạn văn ở hai mục khác nhau có thể lộ cùng lúc. Hai chữ cạnh nhau trong một tên riêng thì không nên.

## D6.3 | Tự tin cao vẫn có thể hỏng khi ghép

Lúc chạy thật, bộ lấy mẫu không có sẵn bảng xác suất chung để tính thông tin tương hỗ. Nó chỉ thấy độ tự tin ở từng ô, nên nhiều bộ lấy mẫu, kể cả lab ở D2, lộ trước chỗ nào tự tin nhất. Thử xem cách ấy có cứu được ta không. Đổi ví dụ thành "AB" xác suất $0{,}9$ và "CD" xác suất $0{,}1$. Vị trí một tin 90% vào A, vị trí hai tin 90% vào B. Lấy mẫu độc lập, AB xuất hiện với xác suất $0{,}9\times0{,}9=0{,}81$, CD với $0{,}1\times0{,}1=0{,}01$. Phần còn lại, $0{,}18$, là hai câu hỏng AD và CB.

Từng vị trí đều tự tin 90%, vậy mà gần một phần năm số câu bị hỏng. Độ tự tin cho biết mỗi vị trí chắc tới đâu, nhưng không cho biết các vị trí **phụ thuộc nhau** tới đâu.

Còn nếu bỏ lấy mẫu và luôn chọn chữ có xác suất cao nhất thì sao? Khi ấy ta luôn được AB. Không câu nào hỏng, nhưng CD cũng không bao giờ xuất hiện. Ta đã đổi lỗi ghép lấy mất đa dạng, đúng thứ mà D4 cho thấy RL không thể thiếu.

## D6.4 | Lịch: nên lộ ít trước hay nhiều trước?

Bộ lấy mẫu còn một quyết định nữa: đã phải lộ nhiều token trong một lượt thì nên dồn vào lúc nào? Lúc đầu gần như chưa có ngữ cảnh, các vị trí phụ thuộc nhau mạnh, nên lộ nhiều là rủi ro. Về cuối, ngữ cảnh đã rõ và phần còn lại gần độc lập hơn. Vậy hợp lý là đi rón rén lúc đầu rồi nhanh dần. Lịch cosine, được MaskGIT dùng cho ảnh, làm đúng như thế. Với chuỗi dài $L$ và tổng cộng $K$ lượt, số vị trí còn bị che sau lượt thứ $k$ là phần nguyên dưới của:

[[16 formula]]
% công thức (giữ nguyên): L\cos\!\left(\frac{\pi}{2}\cdot\frac kK\right)
.cap Cosine xuất phát từ 1, lúc đầu giảm chậm, về sau giảm nhanh tới $0$. Số chỗ còn che cũng đi theo nhịp ấy.
[[/]]

Thử với $L=16$ và $K=4$. Sau lượt một còn $16\cos(\pi/8)\approx14{,}78$, lấy phần nguyên là 14, tức lượt này lộ $16-14=2$ token. Làm tiếp, ta được số vị trí còn che lần lượt là 14, 11, 6, 0. Vậy các lượt lộ 2, 3, 5 và 6 token. So với lịch đều 4, 4, 4, 4, lịch này dè dặt đúng ở chỗ rủi ro nhất. Lịch tốt nhất vẫn phụ thuộc vào dữ liệu, nên hãy coi cosine là điểm bắt đầu rồi tự đo.

## D6.5 | Che lại để sửa

Lịch tốt làm lỗi ít đi chứ không xóa hết. Lỡ sinh ra "AD" rồi thì làm gì? Nếu bộ lấy mẫu chỉ biết lộ, câu hỏng ở lại mãi. Nếu nó được phép che lại một vị trí và đoán lần nữa thì sửa được. Che vị trí hai, nhìn thấy A, mô hình trả về B. Hoặc che vị trí một, nhìn thấy D, mô hình trả về C. Đường nào cũng về một câu hợp lệ sau một lượt.

Che lại tốn thêm lượt chạy, nên phải tính vào ngân sách. Một cách chạy gồm 48 lượt lộ và 16 lượt sửa có tổng 64 lượt, và đối thủ công bằng của nó là 64 lượt lộ chứ không phải 48.

Sửa từng vị trí cũng có lúc bất lực. Khi các chữ phụ thuộc nhau theo cả nhóm, bạn không thể đi từ "AB" sang "CD" bằng cách đổi một chữ mỗi lần: vừa che A đi, mô hình nhìn thấy B và lại điền A.

:::far Đi bộ giữa hai câu
Che một ô rồi bốc lại theo các ô còn lại là một bước đi ngẫu nhiên giữa các câu, cùng họ với MCMC ở MC2.5. Bài ấy có nhắc một cảnh kẹt: hai vùng tốt cách nhau bởi một vùng rất xấu thì chuỗi ở mãi một phía. "AB" và "CD" là hai vùng ấy, còn "AD" và "CB" là vùng xấu ở giữa. Che cả cụm cùng lúc là một cách nhảy qua.
:::

## D6.6 | Ít lượt có thật sự rẻ?

Như ở D3.7, ta nhân số lượt với giá mỗi lượt, lần này với 256 token. Mô hình tự hồi quy chạy 256 lượt, mỗi lượt chỉ xử lý 1 token mới nhờ KV cache, tổng là 256 lượt-token. Masked diffusion chạy 64 lượt, nhưng lượt nào cũng tính lại toàn bộ 256 vị trí, tổng là $64\times256=16\,384$ lượt-token, gấp 64 lần. Bù lại, số lượt phải chờ **nối tiếp nhau** ít hơn 4 lần.

Làm nhiều việc hơn mà vẫn xong trước là chuyện có thể. Theo S2, khi sinh từng token với batch nhỏ, GPU phải đọc toàn bộ trọng số chỉ để tính một token, nên phần lớn thời gian nó chờ bộ nhớ. Nhưng khi phục vụ nhiều người cùng lúc, GPU đã bận sẵn và lợi thế ấy co lại.

Vì vậy hãy báo cáo cả độ trễ của một yêu cầu lẫn thông lượng lúc tải đầy, kèm chất lượng tại đúng số lượt đó. Câu "nhanh gấp 4" mà không nói chất lượng ở số lượt nào thì chưa so được với ai.

## D6.7 | Một thí nghiệm nên làm

Khi văn bản sinh ra chưa tốt, bạn nên huấn luyện thêm hay nên sửa lịch? Có một biểu đồ trả lời được câu này. Giữ nguyên mô hình, vẽ chất lượng theo số lượt $K$ từ 1 tới $L$. Tại $K=L$, mỗi lượt chỉ lộ một token nên lỗi ghép bằng $0$, và những gì còn sai là lỗi của mô hình. Phần chênh giữa $K$ nhỏ và $K=L$ là lỗi của bộ lấy mẫu. Phần nào lớn hơn thì sửa phần ấy trước.

Có một điều kiện: ở mốc $K=L$, hãy chọn ô để lộ một cách ngẫu nhiên. Nếu vẫn ưu tiên chữ vừa bốc có xác suất cao, bộ lấy mẫu còn làm lệch phân phối như ở D4.1, và phần lệch ấy bị tính nhầm cho mô hình.

[[26 code]]
.title D6 · Lỗi ghép, lịch cosine và che lại
.prompt Tính tay ba thứ trước khi chạy: tỉ lệ câu hỏng khi AB có xác suất $0{,}9$, lịch lộ cho 16 token trong 4 lượt, và kết quả khi che lại từng chữ của "AD". Sau đó đổi lịch thành 8 lượt và đoán xem lượt đầu lộ mấy token.
.explain Chương trình in tỉ lệ câu hỏng và thông tin tương hỗ cho ba mức xác suất, dựng lịch cosine, rồi thử che lại từng vị trí. Để ý dòng AB bằng $0{,}99$: câu hỏng còn khoảng 2%, vì khi một câu gần như chắc chắn thì chẳng còn mấy điều để hai vị trí bất đồng.
[[/]]

[[27 conceptlab]]
% model=diffusion id=clab-d-masked-sampling
.lens Đếm số token đã lộ sau mỗi lượt rồi so với cách viết từng token một.
[[/]]

[[28 summary]]
.items
- Lộ song song là thay phân phối chung bằng tích các phân phối riêng. Khoảng cách KL giữa chúng chính là thông tin tương hỗ.
- Từng vị trí tự tin cao vẫn có thể ghép thành câu hỏng, vì độ tự tin không nói gì về sự phụ thuộc.
- Ít lượt nối tiếp hơn vẫn có thể tốn nhiều phép tính hơn. Hãy báo độ trễ, thông lượng và chất lượng ở cùng một số lượt.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Chỉ có hai câu "AB" và "CD", mỗi câu $1/2$. Lộ cả hai vị trí cùng lúc thì tỉ lệ câu hỏng là bao nhiêu?
A) $0$
B) $1/4$
*C) $1/2$
D) $1$
E: AD và CB đều là câu hỏng, mỗi câu có xác suất $1/2\times1/2=1/4$.

Q: Lỗi ở câu trên do đâu?
*A) Lịch lộ hai vị trí song song
B) Mô hình đoán sai từng vị trí
C) Từ điển quá nhỏ
D) Attention chỉ nhìn một phía
E: Từng dự đoán riêng đều đúng. Lộ lần lượt với cùng mô hình ấy thì không còn câu nào hỏng.

Q: AB có xác suất $0{,}9$, CD có $0{,}1$. Lấy mẫu hai vị trí độc lập thì tỉ lệ hỏng là bao nhiêu?
A) $0{,}1$
B) $0{,}01$
C) $0{,}09$
*D) $0{,}18$
E: Có hai câu hỏng, mỗi câu $0{,}9\times0{,}1=0{,}09$, cộng lại là $2\times0{,}9\times0{,}1=0{,}18$.

Q: Lịch cosine với 16 token và 4 lượt sẽ lộ lần lượt bao nhiêu token?
A) 4, 4, 4, 4
*B) 2, 3, 5, 6
C) 6, 5, 3, 2
D) 1, 1, 7, 7
E: Số chỗ còn che là 14, 11, 6, 0. Lấy hiệu liên tiếp, bắt đầu từ 16, ta được 2, 3, 5, 6.

Q: Một bộ lấy mẫu dùng 48 lượt lộ và 16 lượt che lại để sửa. Nên so nó với gì?
A) 48 lượt lộ
B) 16 lượt lộ
*C) 64 lượt lộ
D) 256 lượt lộ
E: Lượt sửa cũng là một lần chạy mạng, nên phải so ở cùng tổng chi phí.

Q: Sinh 256 token bằng 64 lượt, lượt nào cũng chạy cả chuỗi. So với mô hình tự hồi quy có cache, tổng số lượt-token thế nào?
*A) Gấp 64 lần
B) Bằng $1/4$
C) Như nhau
D) Gấp 4 lần
E: Một bên là $64\times256$, bên kia là $256$. Con số 4 lần là mức giảm của số lượt nối tiếp, chưa phải tổng việc phải làm.
[[/]]
