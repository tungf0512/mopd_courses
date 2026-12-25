@lesson ag-trajectory-audit | AG9 | Đọc Trajectory Có Phương Pháp: Metric Chọn, Người Đọc
@sig meaning.h3.p.p.anim.h3.p.ul.p.h3.p.p.h3.formula.p.p.p.h3.p.h3.p.ul.p.h3.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Đọc trajectory có phương pháp: máy chọn, người đọc
@short
Đọc trajectory
@lede
Hai agent cùng được 1 điểm. Một cái tìm 10 lần, cái kia tìm 100 lần. Ai cũng khuyên "hãy đọc dữ liệu", nhưng đọc cái nào, đọc bao nhiêu, và khi nào thì được phép kết luận?
@studio
- Một đồng nghiệp mới sắp đọc quỹ đạo đầu tiên trong đời. Bạn có mười phút, hãy hướng dẫn họ nên nhìn gì trước.
- Một lỗi có tỉ lệ 3%. Phải đọc ngẫu nhiên bao nhiêu quỹ đạo để gặp nó ít nhất một lần với xác suất 95%?
- Viết lời giao việc cho một agent đọc quỹ đạo giúp bạn, kèm cách bạn đo xem agent ấy đọc đúng tới đâu.
@body

[[0 meaning]]
.why Đường reward cho biết mô hình được bao nhiêu điểm, nhưng không kể nó đã kiếm điểm bằng cách nào. Muốn biết thì phải đọc quỹ đạo, mà không ai đọc hết được hàng nghìn cái. Bài này biến lời khuyên "hãy đọc dữ liệu" thành một quy trình có con số.
.learn
- Viết bộ phát hiện vòng lặp dựa trên kết quả công cụ.
- Tính số mẫu cần đọc để thấy một lỗi hiếm.
- Phân biệt triệu chứng với nguyên nhân gốc.
.pre AG1 về agent nhiều lượt, AG8 về những đường tắt mà đường reward không cho thấy, AG4 về phép tính "trượt sạch 100 lần".
.next AG10 về cách viết đề vừa sức, khi đọc quỹ đạo bạn thấy đề nào cũng qua sạch hoặc trượt sạch.
[[/]]

## AG9.1 | Cùng 1 điểm, một agent tìm 10 lần, một agent tìm 100 lần

Hai agent sửa cùng một lỗi. Test qua, cả hai được 1 điểm. Agent thứ nhất tìm 10 lần rồi sửa. Agent thứ hai tìm 100 lần, trong đó 90 lần cho ra danh sách file y hệt nhau. Đường reward không phân biệt được hai agent này. Hóa đơn GPU thì có, và sau vài nghìn bước huấn luyện, thói quen của agent thứ hai có thể lan ra.

Jiaqi Wang mở đầu bài [hướng dẫn đọc trajectory](https://kokolerk.github.io/blog/rl-trajectory-audit/en/) bằng một ví dụ gần như vậy. Luận điểm của bài ấy rất gọn: metric cho biết **có** gì đó thay đổi, trajectory cho biết **vì sao**. [AG8](lesson:ag-reward-hacking) vừa cho một ví dụ: đường reward tăng rất đẹp, chỉ lời giải mới cho thấy test đã bị sửa. Ta sẽ biến luận điểm ấy thành một quy trình tính được.

[[4 anim]]
% scene=loopfind id=anim-ag-trajectory-audit-1
.lens Bỏ qua câu lệnh, chỉ đọc kết quả của từng lượt. Bạn có thấy vòng lặp nhanh hơn không?
[[/]]

## AG9.2 | Hai tầng: metric chọn, người đọc

Vài nghìn quỹ đạo thì không ai đọc hết, nên hãy để máy lọc trước. Tầng một chạy tự động trên mọi quỹ đạo và theo dõi bốn nhóm số:

- **Độ dài**: số token, số lượt, và nhất là phần đuôi của phân phối.
- **Phần thưởng**: tổng, từng thành phần, và tỉ lệ thành công theo loại đề.
- **Lỗi**: hết giờ, hết ngân sách token, công cụ trả về lỗi hạ tầng.
- **Suy nghĩ**: tỉ lệ token suy luận, mức lặp lại giữa các đoạn.

Tầng hai mới tới lượt bạn đọc. Hãy cắt mỗi quỹ đạo thành bốn giai đoạn: tìm kiếm, lập kế hoạch, thực hiện, kiểm tra. Ở mỗi giai đoạn, hỏi hai câu: hành động này có dựa vào điều vừa thấy không, và nó có đem lại thông tin mới không?

## AG9.3 | Bắt vòng lặp: nhìn kết quả, đừng nhìn lệnh

Thử để máy bắt vòng lặp ở ví dụ đầu bài. Cách đầu tiên ai cũng nghĩ tới là tìm những lệnh giống hệt nhau. Cách này hụt ngay, vì agent đang lặp thường đổi lệnh một chút: `grep "x" src/`, rồi `grep -n "x" src/`, rồi `grep "x" .`. Lệnh khác nhau mà kết quả vẫn vậy. Hãy so **kết quả**: một lượt bị coi là phí nếu kết quả của nó đã từng xuất hiện trong quỹ đạo.

Phần mã ở cuối bài chạy quy tắc này trên hai quỹ đạo cùng 1 điểm. Quỹ đạo vòng vo có 6 lượt, 33% là phí, chuỗi phí dài nhất là 2. Quỹ đạo đi thẳng có 4 lượt và 0% phí. Quy tắc cũng có lúc báo nhầm, chẳng hạn khi agent chạy lại test sau khi sửa mà test vẫn trượt như cũ. Vì vậy chỉ nên dùng nó để **chọn quỹ đạo đáng đọc**. Nếu biến nó thành phần thưởng âm, bạn vừa đưa một thước đo nữa cho agent tối ưu, và nó sẽ học cách chèn thêm ký tự ngẫu nhiên vào lệnh để mỗi lần ra một kết quả khác.

## AG9.4 | Đọc ngẫu nhiên thì khó thấy lỗi hiếm

Nếu bỏ qua tầng một, cứ bốc ngẫu nhiên 30 quỹ đạo rồi đọc, bạn có thấy lỗi không? Chuyện này tính được, chỉ cần biết lỗi hiếm tới mức nào. Mỗi quỹ đạo sạch với xác suất $1-r$, đọc $n$ cái độc lập thì cả $n$ cùng sạch với xác suất $(1-r)^n$, và phần còn lại là khả năng gặp ít nhất một lỗi:

[[13 formula]]
% công thức (giữ nguyên): P(\text{gặp ít nhất một})=1-(1-r)^{n}
.cap $r$ là tỉ lệ quỹ đạo có lỗi, $n$ là số quỹ đạo bạn đọc. Lấy 1 trừ đi xác suất đọc cả $n$ cái mà không gặp lỗi nào.
[[/]]

Thay số vào. Với lỗi có mặt ở 2% số quỹ đạo, $1-0{,}98^{30}\approx0{,}45$. Với lỗi 1% thì chỉ còn $0{,}26$. Nghĩa là quá nửa số lần, bạn sẽ gấp máy lại và kết luận "mọi thứ ổn".

:::far Bốn bài, một công thức
$1-(1-r)^n$ là xác suất "ít nhất một lần trong $n$ lần". Lấy $r$ là khả năng giải đúng, bạn được pass@k ở [C1](lesson:rlvr). Lấy $r$ là tỉ lệ câu lách luật, bạn được khả năng best-of-N chọn trúng nó ở [RM4](lesson:rm-overoptimization). Lấy $r$ là tỉ lệ rollout chậm, bạn được khả năng cả batch phải chờ ở [NE2](lesson:ne-scheduling). Cùng một $r$ nhỏ, bạn muốn $n$ lớn hay nhỏ tùy đang săn điều tốt hay hứng điều xấu.
:::

Có cách tiêu 30 lượt đọc khôn hơn. Mã trong bài tạo $1\,000$ quỹ đạo giả lập, trong đó 12 cái bị lặp và 8 cái dính lỗi hạ tầng. Ta xếp hạng theo cờ lỗi, rồi theo độ dài, và đọc 30 cái đầu danh sách. Lần này thấy đủ 8 lỗi hạ tầng và 9 trong 12 vòng lặp. Cùng một công sức, kết quả khác hẳn. Dù vậy, vẫn nên dành một phần nhỏ để đọc ngẫu nhiên, vì xếp hạng chỉ tìm được những kiểu lỗi mà bạn đã nghĩ tới.

Mô phỏng còn cho thấy một điều dễ bỏ lỡ. Trong các quỹ đạo **thành công**, loại bình thường dài trung bình 21 lượt, còn loại bị lặp dài 68 lượt. Người chỉ đọc các ca thất bại sẽ không bao giờ thấy chuyện này.

## AG9.5 | Reward đang tăng cũng phải đọc

Lỗi nằm cả trong những ca thành công, vậy mà nhiều người chỉ mở nhật ký khi đường reward gãy. Lúc reward tăng lại càng nên đọc: mô hình vừa học được cách giải mới, hay vừa tìm ra đường tắt? [AG8](lesson:ag-reward-hacking) có danh sách các đường tắt hay gặp. Khi reward đứng yên, hãy phân biệt "không tìm ra cách mới" với "lặp lại cách cũ". Còn khi reward rơi đột ngột, nhìn nhóm lỗi hạ tầng trước rồi mới nghi ngờ mô hình.

## AG9.6 | Từ triệu chứng tới nguyên nhân

Vòng làm việc đầy đủ có năm nhịp: xem metric, đọc, tìm nguyên nhân gốc, can thiệp, kiểm chứng. Nhịp thứ ba dễ bị nhảy qua nhất, vì đọc xong là ta muốn sửa ngay. Nhưng "agent lặp lệnh grep" mới chỉ là triệu chứng, giống như "bị sốt". Nguyên nhân có thể là:

- Công cụ trả về kết quả bị cắt mà không nói là bị cắt, nên agent tưởng mình chưa tìm thấy.
- Ngữ cảnh bị nén và làm mất kết quả lần trước. Xem [AG6](lesson:ag-compaction).
- Dữ liệu SFT có nhiều quỹ đạo lặp, và mô hình bắt chước theo.
- Đề thật sự thiếu thông tin.

Bốn nguyên nhân này cần bốn cách sửa ở bốn nơi khác nhau: công cụ, cách nén, dữ liệu mẫu và đề bài. Tăng learning rate hay đổi hệ số phạt không chạm tới gốc của cái nào cả.

## AG9.7 | Đọc 30 mẫu không thấy lỗi: đã sửa xong chưa?

Nhịp cuối, kiểm chứng, là chỗ dễ tự lừa mình nhất. Bạn sửa công cụ, chạy lại, đọc 30 quỹ đạo và không thấy vòng lặp nào. Tỉ lệ lỗi thật có thể còn cao tới bao nhiêu mà 30 mẫu vẫn sạch?

Ta dùng lại công thức ở AG9.4 theo chiều ngược: tìm $r$ lớn nhất mà chuyện "30 mẫu đều sạch" vẫn còn 5% cơ hội xảy ra, tức $(1-r)^{30}=0{,}05$. Giải ra $r=9{,}5\%$, gọi là cận trên 95%. Với 100 mẫu sạch, cận này là 3,0%, đúng con số ở [AG4](lesson:ag-cold-start) khi mô hình trượt cả 100 đề. Với 300 mẫu là 1,0%. Quy tắc nhớ nhanh: khoảng $3/n$, cùng số 3 mà [KL3](lesson:kl-estimation-audit) dùng để hỏi cần bao nhiêu mẫu mới gặp một sự kiện hiếm.

Vậy nếu lỗi ban đầu chỉ có 2%, 30 mẫu sạch chưa cho biết bạn đã sửa được gì. Hãy để bộ phát hiện tự động đếm trên hàng nghìn mẫu, còn mắt người dùng để xác nhận rằng bộ phát hiện vẫn đúng.

## AG9.8 | Nhờ một agent đọc giúp

Quy tắc viết tay không bắt được mọi kiểu lỗi. Bài gốc đi tới bước giao luôn việc đọc cho một agent khác. Làm được, miễn là bạn hỏi thật cụ thể. "Quỹ đạo này có vấn đề gì?" sẽ cho bạn một bài văn chung chung. "Liệt kê các lượt mà kết quả đã xuất hiện trước đó" thì cho một danh sách kiểm được. Hãy yêu cầu trích số lượt và nguyên văn để người xem lại dò theo. Sau đó lấy 50 quỹ đạo tự chấm tay, đo xem agent bắt được bao nhiêu và báo nhầm bao nhiêu. Và đừng để một mô hình tự kiểm tra chính nó mà không có mẫu đối chứng do người chấm.

[[27 code]]
.title Tìm vòng lặp, xếp hạng quỹ đạo, và khi nào được kết luận
.prompt Tính tay xác suất gặp lỗi 2% khi đọc ngẫu nhiên 30 quỹ đạo, và số lượt phí của quỹ đạo vòng vo. Sau đó sửa quy tắc để không báo nhầm khi chạy lại test sau một lần sửa mã: bạn cần nhìn thêm thông tin gì ngoài kết quả?
.explain Dữ liệu là $1\,000$ quỹ đạo giả lập với seed cố định, nên bạn sẽ thấy đúng các số trong bài: 30 cái đầu danh sách chứa 8 lỗi hạ tầng, 9 vòng lặp và 13 quỹ đạo bình thường. Đổi seed thì các số này xê dịch, còn hai công thức xác suất thì không.
[[/]]

[[28 conceptlab]]
% model=mc id=clab-ag-trajectory-audit
.lens Số mẫu quyết định bạn thấy được gì. Kéo $n$ từ 30 lên 300 và nhìn sai số chuẩn co lại.
[[/]]

[[29 summary]]
.items
- Metric cho biết có gì đó thay đổi. Trajectory cho biết vì sao.
- Đọc ngẫu nhiên 30 quỹ đạo sẽ bỏ sót lỗi 2% hơn nửa số lần. Hãy xếp hạng theo cờ lỗi và độ dài trước khi đọc.
- Không thấy lỗi nào trong 30 mẫu chỉ cho biết tỉ lệ thật dưới khoảng 10%.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Một lỗi có ở 2% số quỹ đạo. Đọc ngẫu nhiên 30 cái, xác suất *không* gặp lỗi nào gần bằng bao nhiêu?
A) 98%
B) 40%
C) 45%
*D) 55%
>A) 98% là xác suất một quỹ đạo sạch. Đọc 30 cái thì phải nhân xác suất ấy 30 lần.
>B) Bạn đã lấy $1-30\cdot0{,}02$. Cộng dồn tuyến tính như vậy đếm trùng những lần gặp lỗi hai lần trở lên; xác suất đúng là $0{,}98^{30}$.
>C) 45% là xác suất gặp ít nhất một lỗi, $1-0{,}98^{30}$. Đề hỏi phần còn lại: không gặp lỗi nào.
E: Mỗi quỹ đạo sạch với xác suất $0{,}98$, nên 30 cái đều sạch với xác suất $0{,}98^{30}\approx0{,}545$. Hơn nửa số lần bạn sẽ gấp máy lại và tưởng là không có lỗi.
S: AG9.4

Q: Agent đổi nhẹ câu lệnh tìm kiếm qua ba lượt liền, và lần nào cũng nhận lại đúng một kết quả. Bộ phát hiện vòng lặp nên so cái gì để bắt được cả ba?
A) Lệnh đã chuẩn hóa, bỏ cờ và khoảng trắng thừa
B) Lệnh giống hệt nhau từng chữ trong quỹ đạo
*C) Kết quả công cụ đã từng xuất hiện trước đó
D) Số lượt so với độ dài trung bình của loại đề
>A) Chuẩn hóa bắt được chuyện thêm cờ, nhưng đổi thư mục `src/` thành `.` vẫn là lệnh khác. Agent luôn tìm được cách viết lệnh mới.
>B) Ba lệnh khác nhau ở từng chữ, nên so lệnh giống hệt sẽ bỏ sót cả ba lượt.
>D) Độ dài là cờ của tầng một để chọn quỹ đạo đáng đọc. Nó không chỉ ra lượt nào lặp, và quỹ đạo ngắn vẫn có thể lặp.
E: Lệnh khác nhau mà kết quả vẫn vậy, nên hãy so kết quả: một lượt là phí nếu kết quả của nó đã xuất hiện trong quỹ đạo. Chuẩn hóa lệnh chỉ đẩy cuộc đuổi bắt sang cách viết lệnh khác.
S: AG9.3

Q: Bộ phát hiện lượt phí chọn quỹ đạo để đọc rất tốt. Vì sao không nên đưa thẳng nó vào phần thưởng làm khoản phạt?
*A) Agent sẽ học thêm nhiễu vào lệnh để kết quả khác đi
B) Khoản phạt làm advantage của cả nhóm lệch về một phía
C) Bộ phát hiện chỉ chạy được khi quỹ đạo đã kết thúc
D) Lượt phí đã được tính sẵn trong điểm test cuối cùng
>B) Phạt thêm chỉ hạ điểm của những quỹ đạo lặp. Advantage vẫn so các quỹ đạo với nhau, nên đây không phải chỗ hỏng.
>C) Phần thưởng của agent cũng chỉ tính khi quỹ đạo kết thúc, nên chạy sau không phải trở ngại.
>D) Agent tìm 10 lần và agent tìm 100 lần đều được 1 điểm. Điểm test cuối không nhìn thấy lượt phí nào cả.
E: Một bộ đo tốt để chọn mẫu đọc có thể hỏng ngay khi thành mục tiêu tối ưu, đúng luật Goodhart. Agent chỉ cần làm kết quả mỗi lần một khác là né được khoản phạt mà vẫn lặp. Quy tắc còn báo nhầm khi chạy lại test sau một lần sửa.
S: AG9.3

Q: Sau khi sửa, bạn đọc 100 quỹ đạo và không thấy lỗi. Cận trên 95% của tỉ lệ lỗi khoảng bao nhiêu?
A) 0%
B) 5%
*C) 3%
D) 1%
>A) 0% là tỉ lệ bạn quan sát được, không phải cận trên. Một lỗi 2% vẫn lọt qua cả 100 mẫu khoảng 13% số lần.
>B) 5% là phần còn lại của mức tin cậy 95%, không phải tỉ lệ lỗi. Cận trên là $r$ thỏa $(1-r)^{100}=0{,}05$.
>D) $1/n$ là mức một lỗi trên 100 mẫu. Muốn tin cậy 95% thì cần khoảng $3/n$, vì $\ln 20\approx3$.
E: Giải $(1-r)^{100}=0{,}05$ được $r\approx0{,}03$, khớp quy tắc nhanh $3/n$. Không thấy lỗi chưa có nghĩa là tỉ lệ bằng 0: lỗi 2% ban đầu vẫn có thể còn nguyên.
S: AG9.7

Q: Reward đang tăng rất đẹp. Có cần đọc quỹ đạo không?
A) Chưa cần, đợi tới khi đường reward gãy hẳn
*B) Có, để biết mô hình học cách mới hay đường tắt
C) Có, nhưng chỉ cần đọc các quỹ đạo thất bại
D) Chưa cần, xem từng thành phần reward là đủ
>A) Đây là thói quen phổ biến, và nó bỏ lỡ đúng lúc nguy hiểm: reward tăng có thể là mô hình vừa tìm ra đường tắt.
>C) Trong mô phỏng, loại bị lặp nằm ngay giữa các ca thành công, dài 68 lượt so với 21. Chỉ đọc ca thất bại thì không thấy.
>D) Thành phần reward vẫn là metric: nó cho biết có gì thay đổi, không cho biết mô hình kiếm điểm bằng cách nào.
E: Reward tăng có thể do một cách giải mới hoặc một đường tắt, và chỉ quỹ đạo phân biệt được hai chuyện ấy. Trong mô phỏng, ngay giữa các ca thành công vẫn có loại bị lặp dài 68 lượt.
S: AG9.5

Q: Agent cứ lặp lại một lệnh tìm kiếm. Bước tiếp theo hợp lý nhất là gì?
A) Giảm số lượt tối đa để agent hết chỗ mà lặp
B) Thêm khoản phạt cho mọi lệnh tìm kiếm lặp lại
C) Tăng learning rate để thói quen mới thay nhanh
*D) Tìm xem vì sao nó lặp trước khi sửa bất cứ gì
>A) Cắt số lượt chỉ che triệu chứng. Nếu công cụ cắt kết quả mà không báo, agent vẫn không tìm thấy thứ nó cần.
>B) Phạt lệnh lặp đánh vào triệu chứng, và agent sẽ học đổi lệnh để né, như chuyện của bộ phát hiện.
>C) Learning rate không chạm tới nguyên nhân nào trong bốn chỗ có thể hỏng: công cụ, cách nén, dữ liệu mẫu, đề bài.
E: Lặp chỉ là triệu chứng. Nguyên nhân có thể là công cụ cắt kết quả mà không báo, ngữ cảnh bị nén, dữ liệu SFT có nhiều vòng lặp, hay đề thiếu thông tin, và mỗi cái phải sửa ở một nơi khác nhau.
S: AG9.6
[[/]]
