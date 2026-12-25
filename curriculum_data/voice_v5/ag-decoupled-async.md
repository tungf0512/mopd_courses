@lesson ag-decoupled-async | AG12 | Bất Đồng Bộ Thật Sự: Kho Đệm, Trạm Trọng Số Và Dồn Máy
@sig meaning.h3.p.p.anim.h3.p.ul.p.h3.p.p.formula.h3.p.p.p.h3.p.p.anim.h3.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Tách sinh khỏi học: kho đệm, trạm trọng số và dồn máy
@short
Tách sinh và học
@lede
Ba mươi mốt chỗ ngồi không, chờ một câu trả lời dài chưa viết xong. Nếu cho chúng chạy tiếp thì trọng số mới lại tới giữa chừng. Ta xử lý những câu đang viết dở thế nào?
@studio
- Giải thích cách dồn máy (dynamic repack) bằng ví dụ gom khách của hai chuyến xe buýt, rồi chỉ ra ví dụ ấy không còn đúng ở chỗ nào.
- Tám quỹ đạo chạy song song, bảy cái dài 10 giây và một cái 80 giây. Tính tỉ lệ chỗ bận khi mọi chỗ phải chờ nhau.
- Agent của bạn chạy trung bình 20 phút một quỹ đạo, còn trọng số mới ra mỗi 5 phút. Bạn sẽ chọn thiết kế nào, và cần đo gì trước khi chọn?
@body

[[0 meaning]]
.why Trong RL cho agent, phần lớn thời gian máy là để sinh quỹ đạo, và quỹ đạo thì dài ngắn rất khác nhau. Bài này chỉ ra máy ngồi không ở đâu, so hai cách xử lý quỹ đạo dở dang khi trọng số đổi, rồi xem mỗi cách đánh đổi điều gì.
.learn
- Tính tỉ lệ chỗ bận khi mọi quỹ đạo phải chờ cái dài nhất.
- So sánh việc trộn nhiều phiên bản trọng số trong một quỹ đạo với việc giữ đúng một phiên bản.
- Phát hiện độ chệch sinh ra vì quỹ đạo dài luôn là quỹ đạo cũ.
.pre AG7 về chạy cuốn chiếu và độ cũ của dữ liệu, DS3 về ba cách xử lý câu đang viết dở, TM1 về việc mỗi token phải gắn với đúng policy đã sinh ra nó.
.next AG13 về môi trường mà bộ chấm là một chương trình kiểm chứng minh, gần như không lừa được.
[[/]]

## AG12.1 | Ba mươi mốt chỗ ngồi chờ một câu dài

Ta có bốn máy sinh, mỗi máy tám chỗ, vậy là 32 quỹ đạo chạy cùng lúc. Đa số viết xong sau khoảng 10 giây, riêng một quỹ đạo mất tới 90 giây. Nếu trainer chỉ bắt đầu học khi cả 32 đã xong, thì trong 80 giây cuối, 31 chỗ còn lại chẳng làm gì ngoài chờ.

Lab mô phỏng cách chạy đồng bộ này với độ dài ngẫu nhiên. Kết quả khá buồn: chỉ 23% số chỗ thật sự bận, và cả hệ thống làm ra 0,48 quỹ đạo mỗi giây.

Với agent, chuyện còn tệ hơn so với giải toán, vì độ dài quỹ đạo có đuôi rất dài: đa số ngắn, thỉnh thoảng có cái dài gấp mười. [AG7](lesson:ag-async) đã gỡ chuyện chờ bằng cách cho chỗ nào xong thì nhận việc mới ngay, đổi lại dữ liệu cũ đi. Hôm nay ta hỏi một câu cụ thể hơn: trọng số mới tới đúng lúc quỹ đạo đang viết dở thì làm gì với nó?

[DS3](lesson:ds-weight-sync) đã cho thấy bỏ luôn những câu dở thì dữ liệu nghiêng về câu ngắn, vì câu dài hay bị bắt gặp lúc còn dở nhất. Còn lại hai câu trả lời, viết tiếp bằng bản mới hoặc viết nốt bằng bản cũ, và [Laminar](https://github.com/verl-project/laminar), hệ thống được công bố ở [EuroSys 2026](https://dl.acm.org/doi/10.1145/3767295.3803580), hỗ trợ cả hai. Phần mô tả Laminar dưới đây dựa trên README của dự án. Muốn biết chi tiết bên trong, bạn nên đọc bài báo.

[[4 anim]]
% scene=repack id=anim-ag-decoupled-async-1
.lens Dồn sáu việc còn dở về một máy, rồi nhìn sang máy kia: nó làm được gì ngay lúc đó?
[[/]]

## AG12.2 | Hai kho trung chuyển thay cho một cái rào

Máy sinh chờ trainer, trainer chờ máy sinh. Muốn gỡ sự chờ đợi ấy, ta để chúng thôi nói chuyện trực tiếp với nhau. Mỗi bên chỉ gửi và nhận qua một kho ở giữa:

- **Kho quỹ đạo**: quỹ đạo nào xong thì đưa vào kho đệm. Trainer cần lúc nào thì lấy lúc đó.
- **Trạm trọng số**: trainer ghi bản mới vào trạm rồi học tiếp ngay. Mỗi máy sinh tự kéo bản mới về khi nó sẵn sàng.

Trạm trọng số nghe tầm thường, nhưng thử tính xem nó tiết kiệm bao nhiêu. Nếu trainer phải tự tay đẩy trọng số cho 16 máy, mỗi máy 8 giây, nó bị chặn $16\times8=128$ giây. Ghi một lần vào trạm thì chỉ mất 8 giây. Máy sinh nào đang bận cứ làm nốt việc, lát nữa kéo sau.

:::far Kho quỹ đạo có phải replay buffer không?
Hình dạng thì giống: ở [R9](lesson:rl-dqn), agent cũng cất kinh nghiệm vào một cái kho rồi lấy ra học sau. Khác ở hạn sử dụng. Q-learning học được từ dữ liệu do policy khác sinh ra, nên kho của DQN chứa được những chuyện rất cũ. Policy gradient cần mẫu của chính policy đang học, nên quỹ đạo nằm trong kho càng lâu càng phải hiệu chỉnh nhiều. Vì vậy kho ở đây chỉ nên là chỗ trung chuyển, và số quỹ đạo tồn trong kho cũng đáng vẽ lên bảng theo dõi.
:::

## AG12.3 | Trọng số mới tới khi câu còn viết dở

Bây giờ tới câu hỏi chính. Máy sinh đang có tám quỹ đạo dang dở, và trạm vừa báo có phiên bản mới.

Cách thứ nhất là **trộn phiên bản**. Ngắt các quỹ đạo, nạp trọng số mới, đọc lại phần đã viết rồi viết tiếp. Không chỗ nào phải trống, nên đây là cách nhanh nhất: lab đo được 2,12 quỹ đạo mỗi giây. Cái giá nằm ở dữ liệu. Mỗi quỹ đạo giờ chạm trung bình 1,38 phiên bản, nửa đầu do policy cũ viết, nửa sau do policy mới. Tỉ số xác suất giữa policy đang học và policy đã sinh vẫn tính được, với điều kiện bạn lưu log-xác suất của đúng phiên bản đã viết ra từng token. Đó là phân phối $b$ ở [TM1](lesson:tm-policy-laws), giờ đổi giữa chừng một câu. Thêm nữa, mỗi lần ngắt là một lần đọc lại toàn bộ ngữ cảnh.

Cách thứ hai là **giữ một phiên bản**. Quỹ đạo bắt đầu bằng bộ trọng số nào thì viết hết bằng bộ đó. Dữ liệu sạch về mặt thống kê, gỡ lỗi cũng dễ. Nhưng máy sinh phải đợi quỹ đạo cuối cùng của mình viết xong rồi mới được nạp bản mới, thế là cái đuôi dài lại quay về hành hạ ta: 1,13 quỹ đạo mỗi giây, 53% số chỗ bận.

Để đo xem cái đuôi ăn mất bao nhiêu, gọi $\ell_i$ là thời gian của quỹ đạo thứ $i$, $S$ là số chỗ và $T$ là thời gian cả lô chiếm máy:

[[12 formula]]
% công thức (giữ nguyên): \text{tỉ lệ chỗ bận}=\frac{\sum_i \ell_i}{S\cdot T},\qquad \text{với rào đồng bộ: } T=\max_i \ell_i
.cap Lấy thời gian làm việc thật chia cho thời gian chiếm chỗ. Khi phải chờ nhau, mẫu số do quỹ đạo dài nhất quyết định.
[[/]]

Thay số từ ví dụ đầu bài: 31 quỹ đạo dài 10 giây cộng một cái 90 giây là 400 giây làm việc. Chỗ bị chiếm là $32\times90=2880$ giây. Tỉ lệ bận chỉ khoảng 14%. Đây vẫn là phân số ở AG7, trung bình chia cho dài nhất: chia cả tử lẫn mẫu cho 32 chỗ, ta được $12{,}5/90\approx14\%$. Ba mươi mốt quỹ đạo ngắn không cứu nổi mẫu số.

## AG12.4 | Dồn khách của hai chuyến xe muộn

Giữ một phiên bản thì sạch, trộn thì nhanh. Có cách nào giữ được cái sạch mà lấy lại một phần tốc độ không? Laminar trả lời bằng **dynamic repack**, tức dồn máy.

Hai máy cùng chạy phiên bản cũ, mỗi máy chỉ còn ba quỹ đạo dở. Thay vì để cả hai chạy với hơn nửa số chỗ trống, ta chuyển ba cái ở máy này sang máy kia. Máy vừa trống lập tức nạp trọng số mới và nhận việc mới. Giống như hai chuyến xe khuya đều vắng khách thì gom khách về một xe, xe còn lại quay đầu đón chuyến tiếp.

Trong lab, dồn máy đưa cách một phiên bản từ 1,13 lên 1,59 quỹ đạo mỗi giây, số chỗ bận từ 53% lên 75%. Có một món lợi nữa ít ai ngờ: tuổi trung bình của dữ liệu cũng giảm, từ 0,47 xuống 0,39 phiên bản, vì máy được nạp bản mới sớm hơn.

Mô phỏng này bỏ qua một khoản chi. Hành khách thì tự bước sang xe khác, còn quỹ đạo phải mang theo bộ đệm KV, hoặc phải đọc lại ngữ cảnh ở máy mới. Với quỹ đạo agent dài 100.000 token, chi phí ấy đáng kể.

Lợi ích cũng phụ thuộc nhịp phát trọng số. Lab phát bản mới mỗi 40 giây. Khi đổi nhịp thành 10 giây, ngắn hơn phần lớn các quỹ đạo ở đuôi, máy nào cũng gần như luôn ở trạng thái cũ và dồn máy chỉ giúp thêm chút ít. Trước khi áp dụng, hãy so nhịp phát trọng số với phân vị 95 của thời gian quỹ đạo.

## AG12.5 | Đọc hai con số tiết kiệm

README của Laminar báo cáo kết quả trên Qwen3-Coder-30B, dữ liệu SWE-rebench và 64 GPU H800. Tỉ lệ giải trên SWE-bench Verified tăng từ 46,6% lên 52,2%, vượt mức cao nhất 51,4% của baseline. Để vượt được mức ấy, hệ thống dùng ít hơn 33% số mẫu và ít hơn 64% giờ GPU.

Hai con số tiết kiệm chênh nhau nhiều vì chúng đo hai chuyện. Cần ít mẫu hơn là chuyện **học hiệu quả hơn**: dữ liệu mới hơn, nhất quán hơn. Cần ít giờ GPU hơn thì gồm cả chuyện đó, cộng với việc máy bận hơn.

Ta tách được hai phần ra. Còn 36% giờ GPU cho 67% số mẫu, vậy giờ GPU trên mỗi mẫu bằng $0{,}36/0{,}67\approx0{,}54$ lần trước, tức giảm khoảng 46%. Con số 46% này là phép chia của ta, không có trong báo cáo. Cũng nên nhớ kết quả do chính nhóm phát triển công bố, trên một nhiệm vụ.

[[20 anim]]
% scene=tail id=anim-ag-decoupled-async-2
[[/]]

## AG12.6 | Quỹ đạo dài thì luôn cũ hơn

Các con số tới giờ đều nói về tốc độ. Hệ thống bất đồng bộ nào cũng giấu thêm một độ chệch mà biểu đồ tốc độ không cho thấy. Quỹ đạo ngắn viết xong trước, vào kho trước và được học trước. Quỹ đạo dài luôn đến muộn, nên lúc vào kho nó cũng đã cũ hơn.

Giờ giả sử bạn đặt một luật rất hợp lý: bỏ những quỹ đạo quá cũ. Bạn vừa vô tình bỏ quỹ đạo dài, mà quỹ đạo dài thường đến từ đề khó. Ở AG7, ta bỏ mẫu chậm vì quá giờ; ở đây không ai đặt hạn giờ nào, mà vẫn là những đề ấy biến mất. Reward trung bình vẫn tăng đều, trong khi năng lực trên đề khó đứng yên.

Có hai cách phòng. Một là vẽ phân bố độ dài của dữ liệu **đã học** ngay cạnh dữ liệu **đã sinh**, hai hình lệch nhau là biết. Hai là khi buộc phải bỏ thì bỏ cả nhóm rollout của một đề, đừng bỏ lẻ từng quỹ đạo, vì khi đó trung bình nhóm chỉ còn tính trên những cái ngắn.

## AG12.7 | Vậy nên chọn cách nào?

Câu trả lời tùy vào độ dài quỹ đạo so với nhịp cập nhật trọng số.

Nếu quỹ đạo ngắn và đều nhau, chạy đồng bộ là đủ, và cũng dễ gỡ lỗi nhất. Nếu đuôi dài vừa phải và bạn đang nghiên cứu thuật toán, hãy giữ một phiên bản kèm dồn máy, để mỗi quỹ đạo gắn với đúng một policy. Nếu quỹ đạo kéo dài qua nhiều lần cập nhật thì trộn phiên bản gần như là lựa chọn duy nhất. Khi đó phải lưu log-xác suất theo từng token, và cắt tỉ số hoặc dùng [score centering](lesson:fn-score-centering), phép trừ giúp policy khỏi trôi theo thiên lệch của bên sinh dữ liệu.

Dù chọn cách nào, hãy giữ khả năng chạy lại đồng bộ với cùng seed. Khi đường học trông lạ, đó là cái thước để bạn biết lỗi nằm ở thuật toán hay ở sự bất đồng bộ.

[[26 code]]
.title AG12 · Bốn cách chạy trên cùng 32 chỗ
.prompt Lab chạy bốn cách trên cùng một dãy độ dài quỹ đạo: đồng bộ, một phiên bản, một phiên bản có dồn máy, và trộn phiên bản. Hãy đoán thứ tự nhanh chậm trước. Sau đó đổi `PUBLISH` từ 40 xuống 10 giây và xem dồn máy còn giúp được bao nhiêu (dòng `assert` ở cuối có thể báo lỗi, vì nó viết cho nhịp 40 giây).
.explain Đây là mô phỏng bằng Python thuần, với độ dài quỹ đạo rút ngẫu nhiên từ một phân phối có đuôi dài. Các số quỹ đạo mỗi giây chỉ dùng để so bốn cách với nhau. Dòng cuối in lại số do Laminar công bố.
[[/]]

[[27 conceptlab]]
% model=cost id=clab-ag-decoupled-async
.lens Kéo số worker lên và nhìn phần overhead ăn dần lợi ích. Thời gian ngồi chờ cũng là một dạng overhead.
[[/]]

[[28 summary]]
.items
- Máy bận hay rảnh là do cái đuôi dài của thời gian quỹ đạo quyết định, không phải do trung bình.
- Trộn phiên bản nhanh nhất nhưng phải lưu log-xác suất theo token. Giữ một phiên bản thì sạch, và dồn máy lấy lại được nhiều phần tốc độ đã mất.
- Bỏ quỹ đạo cũ nghĩa là bỏ quỹ đạo dài, và thường là bỏ luôn đề khó.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Chạy đồng bộ 32 chỗ: 31 câu mất 10 giây, một câu mất 90 giây. Tỉ lệ chỗ bận gần bằng bao nhiêu?
A) 90%
B) 50%
C) 97%
*D) 14%
E: Thời gian làm việc là $31\times10+90=400$ giây, thời gian chiếm chỗ là $32\times90=2880$ giây, chia ra được khoảng $0{,}139$.

Q: Khi một quỹ đạo do nhiều phiên bản trọng số cùng viết, ta buộc phải lưu thêm thứ gì?
A) Ảnh chụp màn hình của môi trường
B) Phần thưởng của lô trước
*C) Log-xác suất do đúng phiên bản đã sinh từng token
D) Toàn bộ các bộ trọng số cũ
E: Tỉ số xác suất cần mẫu số đúng, tức xác suất mà policy lúc ấy gán cho token nó viết ra. Lưu con số này rẻ hơn nhiều so với lưu cả bộ trọng số.

Q: Dồn máy giúp gì cho cách giữ một phiên bản?
A) Làm mỗi quỹ đạo ngắn lại
*B) Giải phóng sớm một máy để nạp trọng số mới
C) Bỏ được trainer
D) Cho mỗi quỹ đạo dùng nhiều phiên bản hơn
E: Hai máy cùng phiên bản cũ, mỗi máy còn ít việc, thì gom việc về một máy. Quỹ đạo vẫn dài như cũ và vẫn chỉ thuộc một phiên bản.

Q: Trainer đẩy trọng số trực tiếp cho 16 máy, mỗi máy 8 giây. Nếu chuyển sang dùng trạm trung chuyển, trainer bị chặn bao lâu?
*A) 8 giây
B) 0,5 giây
C) 128 giây
D) 16 giây
E: Trainer chỉ ghi vào trạm một lần rồi học tiếp. Phần còn lại do các máy sinh tự kéo về.

Q: Bỏ mọi quỹ đạo quá cũ sẽ gây ra độ chệch nào?
*A) Mất bớt các đề dài và khó
B) Phần thưởng trung bình luôn giảm
C) Không gây độ chệch nào
D) Mất bớt các đề dễ
E: Quỹ đạo dài xong muộn nên lúc vào kho đã cũ hơn. Luật "bỏ cái cũ" vì thế nhắm trúng chúng, và reward trung bình còn có thể tăng lên.

Q: Một hệ thống báo cáo dùng ít hơn 33% mẫu và ít hơn 64% giờ GPU. Vì sao hai số khác nhau?
A) Một trong hai số chắc chắn sai
B) Vì GPU đã đổi loại
C) Vì mẫu bị đếm hai lần
*D) Số đầu đo hiệu quả học, số sau gồm cả việc máy bận hơn
E: Lấy $0{,}36/0{,}67\approx0{,}54$, ta thấy giờ GPU trên mỗi mẫu cũng giảm gần một nửa. Phần đó nhờ hệ thống chạy ít lãng phí hơn.
[[/]]
