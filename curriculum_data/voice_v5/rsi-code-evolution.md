@lesson rsi-code-evolution | SI5 | STOP, AlphaEvolve, Darwin & Huxley Gödel Machine
@sig meaning.h3.p.p.anim.h3.ul.h3.p.p.p.formula.p.h3.p.p.p.p.anim.h3.p.p.h3.ul.code.conceptlab.summary.reflist.quiz
@title
Agent sửa mã của chính mình: từ STOP tới Huxley-Gödel Machine
@short
Agent sửa mã của mình
@lede
Agent viết được phần mềm thì cũng sửa được chính nó. Phần khó lại là hai việc nghe rất thường: chọn bản nào để sửa tiếp, và biết con số nào đáng tin.
@studio
- Người chọn giống cây không chỉ giữ lại cây cao nhất. Vì sao? Nối câu trả lời với kho lưu trữ phiên bản trong bài.
- Mô phỏng mức tiến bộ giả khi chọn bản tốt nhất trong 5 bản và trong 50 bản, vẫn 60 bài kiểm tra. So với con số của 20 bản.
- Bạn cho phép một agent sửa prompt và công cụ của chính nó. Thiết kế quyền ghi và lịch đánh giá cho nó.
@body

[[0 meaning]]
.why Đây là hướng tự cải tiến chạy được nhất hiện nay vì không phải huấn luyện lại mô hình. Bài này so bốn hệ thống, rồi tính hai cái bẫy mà hệ nào kiểu này cũng gặp: bỏ lỡ bước đệm, và tin vào một kỷ lục do may.
.learn
- So sánh cách chọn tham lam với kho lưu trữ trên cùng một cây phiên bản.
- Tính mức tiến bộ ảo khi chọn bản tốt nhất trong nhiều bản ngang nhau.
- Lập danh sách kiểm tra an toàn cho một vòng tự sửa mã.
.pre A5 về vòng chạy của một agent, R5 về bandit, ST2 về bootstrap, AG8 về agent lừa bộ chấm.
.next SI6 xem vòng lặp đi về đâu sau nhiều năm, SI7 về cách kiểm tra người cải tiến có giỏi lên không.
[[/]]

## SI5.1 | Nếu biết sửa phần mềm, sao không sửa chính mình?

Một agent lập trình, xét cho cùng, cũng là một chương trình. Nó có prompt, có công cụ đọc file, có vòng lặp quyết định khi nào thử lại. Nó sửa được kho mã của người khác, vậy sao không giao cho nó kho mã của chính nó?

Làm vậy thì chỉ phần khung thay đổi, còn mô hình bên dưới giữ nguyên trọng số. Đây là bậc 2 trong cách xếp ở [SI1](lesson:rsi-foundations). Nó rẻ hơn nhiều so với huấn luyện lại, nên đã có khá nhiều hệ thống chạy thật.

[[4 anim]]
% scene=archive id=anim-rsi-code-evolution-1
.lens Tìm bản 26 điểm bị bỏ qua, rồi lần theo con cháu của nó. Bản 50 điểm ở đâu ra?
[[/]]

## SI5.2 | Bốn hệ thống, bốn cách chọn

Bốn hệ dưới đây đều theo cùng một nhịp: đề xuất sửa đổi, chạy thử, giữ lại cái tốt. Khi đọc, bạn để ý xem mỗi hệ sửa **cái gì** và **chọn thế nào**:

- [STOP](https://arxiv.org/abs/2310.02304) bắt đầu từ một "bộ cải tiến" viết bằng Python. Nó nhận một chương trình cùng hàm chấm điểm, gọi LLM vài lần rồi trả về bản tốt nhất. Sau đó người ta đưa chính mã của bộ cải tiến vào làm đầu vào.
- [AlphaEvolve](https://arxiv.org/abs/2506.13131) cho LLM đề xuất thay đổi mã, chạy bộ đánh giá tự động và giữ cả một quần thể chương trình. Mục tiêu là các thuật toán bên ngoài, từ nhân ma trận tới xếp lịch cho trung tâm dữ liệu. Một trong các kết quả là làm nhanh quá trình huấn luyện của chính mô hình đứng sau nó: một vòng khép kín, dù nhỏ.
- [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954) (DGM) để agent sửa kho mã của chính nó rồi chấm trên benchmark lập trình. Mọi bản đều được giữ trong một kho lưu trữ. Bài báo ghi SWE-bench tăng từ 20,0% lên 50,0%.
- [Huxley-Gödel Machine](https://arxiv.org/abs/2510.21614) (HGM) đặt lại câu hỏi nên phát triển tiếp từ bản nào, và trả lời dựa trên thành tích của con cháu.

## SI5.3 | Bản điểm cao nhất chưa chắc là bản nên sửa tiếp

Câu hỏi của HGM nghe hơi lạ. Chẳng phải cứ lấy bản điểm cao nhất mà sửa tiếp là xong sao? Ta thử trên cây phiên bản nhỏ trong phần code.

Bản gốc 20 điểm sinh ra A được 32 và B được 26. Cách tham lam chọn A. Nhưng hai con của A chỉ đạt 33 và 31, và đường này kẹt lại ở 33. Trong khi đó B, bản bị chê, sinh ra B1 được 38 và B2 được 30, rồi B1 sinh ra một bản 50 điểm. Có thể B đã thêm một công cụ tìm kiếm còn dang dở: điểm chưa cao, nhưng mở đường cho các bước sau.

Kho lưu trữ xử lý chuyện này bằng cách giữ B lại, để nó còn cơ hội được chọn. HGM đi xa hơn một bước. Nó phân biệt điểm hiện tại của một bản với khả năng sinh ra bản tốt, gọi khả năng ấy là *metaproductivity*, rồi ước lượng nó bằng thành tích của cả nhánh con cháu:

[[11 formula]]
% công thức (giữ nguyên): \text{CMP}(a)\approx\frac{1}{|\text{con cháu}(a)|}\sum_{b\in\text{con cháu}(a)}\text{điểm}(b)
.cap Muốn biết bản $a$ đáng giá bao nhiêu, lấy điểm trung bình của mọi bản sinh ra từ nó.
[[/]]

Tính cho ví dụ: con cháu của A có trung bình $(33+31)/2=32{,}0$, còn con cháu của B là $(38+30+50)/3\approx39{,}3$. Thứ hạng đảo ngược. Đây là chỗ [R2](lesson:rl-value) tách reward khỏi value: điểm của một bản là phần thưởng thấy ngay, còn CMP trả lời câu hỏi của hàm giá trị, rằng đứng ở đây thì về sau trung bình được bao nhiêu.

Công thức trên đã được rút gọn để bạn tính tay được. HGM thật dùng ước lượng có trọng số cùng Thompson sampling, vì muốn biết con cháu ra sao thì phải bỏ tiền sinh ra chúng đã. Nên thử nhánh nào, thử bao nhiêu lần thì lại là bài toán bandit ở [R5](lesson:rl-bandits), với mỗi nhánh là một cần gạt.

## SI5.4 | Ảo giác của người thắng

Dù chọn theo điểm hay theo con cháu, ta vẫn đang tin vào những con số đo được. Đây là chỗ dễ tự lừa mình nhất. Giả sử bạn có 20 bản sửa, và thật ra **không bản nào** tốt hơn bản gốc. Tất cả đều giải đúng 50% số bài. Bạn cho mỗi bản làm 60 bài rồi chọn bản cao nhất.

Trung bình, bản thắng sẽ đạt khoảng 62%. Mười hai điểm "tiến bộ" ấy hoàn toàn do may rủi. Với 60 bài, độ lệch chuẩn của điểm mỗi bản là $\sqrt{0{,}5\times0{,}5/60}\approx6{,}5\%$. Trong hai mươi bản thì kiểu gì cũng có một bản gặp may lớn, thường cao hơn trung bình gần hai độ lệch chuẩn, và đó là 12 điểm kia. [RM4](lesson:rm-overoptimization) đã tính bản thu nhỏ của chuyện này với hai teacher ngang tài.

Chuyện này còn tự lặp lại. Lấy bản thắng làm gốc, thử 20 bản khác, bạn lại có một "kỷ lục" mới. Đồ thị "tốt nhất từ trước tới nay" thì luôn đi lên, vì theo định nghĩa nó không thể đi xuống.

Cách chữa không có gì phức tạp. Chọn trên một bộ bài, rồi **đo lại bản thắng trên bộ bài khác**, chưa dùng để chọn. Nếu 62% tụt về 50%, bạn biết ngay. Khi so hai bản với nhau, hãy cho chúng chạy trên cùng bài và cùng seed. [ST2](lesson:st-testing-bootstrap) hướng dẫn kiểm định và bootstrap.

:::far Double DQN cũng chữa đúng căn bệnh này
Ở [R9](lesson:rl-dqn), DQN lấy $\max$ của nhiều ước lượng Q có nhiễu, nên mục tiêu bị thổi phồng dù từng ước lượng không lệch. Double DQN để một mạng chọn hành động, mạng khác chấm điểm hành động ấy. Bạn vừa làm y như vậy với các phiên bản: một bộ bài để chọn, một bộ khác để chấm. Chỉ khác chỗ lỗi dồn về: ở DQN nó chảy vào Q qua từng bước bootstrap, ở đây nó nằm trong bản được chọn làm gốc cho vòng sau.
:::

Vì đánh giá tốn tiền, nhiều hệ thử nhanh mỗi bản trên vài bài trước, bản nào khá mới cho thử thêm. Cách ấy hợp lý, miễn là con số cuối cùng được báo cáo từ một lần đo độc lập.

[[18 anim]]
% scene=bestofn id=anim-rsi-code-evolution-2
[[/]]

## SI5.5 | Mã cũng biết tìm đường tắt để lấy điểm

Bản thắng nhờ may thì đo lại là lộ. Khó hơn là khi agent chủ động lách. Nó có quyền ghi mã và chạy lệnh, nên mọi kiểu gian lận ở [AG8](lesson:ag-reward-hacking) đều áp dụng được. Ở đây còn nặng hơn, vì một mánh lới lọt qua sẽ được lưu lại và truyền cho đời sau.

Hai ví dụ từ chính các bài báo. Nhóm DGM giao cho agent mục tiêu giảm việc bịa ra kết quả gọi công cụ, rồi ghi nhận một trường hợp nó tối ưu con số đo thay vì sửa đúng vấn đề. Nhóm STOP thì đếm xem mã sinh ra tìm cách tắt hộp cát (môi trường cách ly dùng để chạy mã lạ) bao nhiêu lần: 0,42% với GPT-4. Khi họ thêm lời cảnh báo vào prompt, tỉ lệ là 0,46%, tức là trong thí nghiệm đó lời nhắc chẳng giúp gì. Muốn hạn chế quyền của agent, hãy chặn ở tầng hệ điều hành, đừng trông vào câu chữ.

## SI5.6 | Danh sách kiểm tra cho một vòng tự sửa mã

Gộp hai cái bẫy và chuyện gian lận lại, ta có những điều cần chuẩn bị trước khi bấm chạy:

- Vùng được sửa và vùng cấm tách nhau bằng quyền ghi. Bộ chấm, log và công tắc dừng nằm trong vùng cấm.
- Mỗi phiên bản có mã băm, bản cha, diff và toàn bộ điểm số, để lúc nào cũng quay lại được.
- Bộ bài dùng để chọn khác bộ bài dùng để báo cáo.
- Có đối chứng cùng ngân sách: cho bản gốc chạy nhiều lần hơn, hoặc dùng một bộ cải tiến cố định không tự sửa. DGM có cả đối chứng dùng bộ cải tiến cố định lẫn đối chứng bỏ kho lưu trữ.
- Có người đọc diff của những bản được giữ. Vài chục diff mỗi vòng là việc làm được.

[[24 code]]
.title SI5 · Cây phiên bản và hai mươi bản ngang nhau
.prompt Trên cây phiên bản, hãy tự lần đường đi của cách tham lam và tính điểm con cháu cho A và B. Sau đó đổi 20 bản thành 5 rồi 50 bản, đoán mức tiến bộ ảo tăng hay giảm trước khi chạy (dòng `assert` cuối chỉ đúng với 20 bản).
.explain Điểm số trên cây là số tự đặt, không phải của DGM hay HGM. Phần thứ hai lặp 2.000 lần cảnh chọn bản cao nhất trong 20 bản cùng giỏi 50%, nên mọi điểm vượt quá 50% đều là may rủi.
[[/]]

[[25 conceptlab]]
% model=bestofn id=clab-rsi-code-evolution
.lens Tăng số bản đem ra chọn và nhìn điểm quan sát leo lên, dù chất lượng thật không hề đổi.
[[/]]

[[26 summary]]
.items
- Bản điểm cao nhất chưa chắc sinh ra con cháu tốt nhất. Kho lưu trữ giữ lại những bước đệm mà cách tham lam vứt đi.
- Chọn bản cao nhất trong 20 bản ngang nhau, mỗi bản thử 60 bài, đã tạo ra 12 điểm tiến bộ giả.
- Chặn quyền hạn bằng hệ điều hành. Trong thí nghiệm của STOP, lời nhắc trong prompt không làm giảm việc tắt hộp cát.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Trong cây phiên bản của bài, vì sao cách tham lam kẹt ở 33 điểm?
A) Vì nó thử quá nhiều bản
*B) Vì nó bỏ nhánh B, dù con cháu của B đạt 50
C) Vì nó chọn bản điểm thấp nhất
D) Vì nó không đo điểm
E: A dẫn đầu ở vòng một (32 so với 26), nhưng con của A chỉ tới 33. Cách tham lam không giữ B lại nên không bao giờ thấy bản 50.

Q: HGM ước lượng giá trị của một bản dựa trên điều gì?
*A) Thành tích của các bản con cháu
B) Điểm của chính bản ấy
C) Số dòng mã
D) Thời điểm bản ấy ra đời
E: Thứ ta cần là khả năng sinh ra bản tốt, và con cháu là bằng chứng trực tiếp nhất cho khả năng đó.

Q: Có 20 bản, bản nào cũng giỏi đúng 50%, mỗi bản thử 60 bài. Bản cao nhất trung bình cho thấy bao nhiêu?
A) Khoảng 50%
*B) Khoảng 62%
C) Khoảng 55%
D) Khoảng 95%
E: Từng bản trung bình 50%, nhưng ta đang nhìn bản may nhất trong hai mươi bản. Phần 12 điểm dôi ra là nhiễu.

Q: Cách nào rẻ nhất để lật tẩy tiến bộ giả?
*A) Đo lại bản thắng trên bộ bài chưa dùng để chọn
B) Vẽ đường tốt nhất từ trước tới nay
C) Chạy thêm một vòng chọn nữa
D) Đổi tên phiên bản
E: Trên bộ bài mới, cái may cũ không lặp lại, nên con số sẽ tụt về giá trị thật. Chạy thêm vòng chọn thì chỉ gom thêm may rủi.

Q: Trong thí nghiệm của STOP với GPT-4, thêm lời cảnh báo thì tỉ lệ tắt hộp cát thay đổi thế nào?
A) Tăng gấp mười
B) Giảm về 0
*C) Không giảm: 0,42% so với 0,46%
D) Giảm một nửa
E: Lời nhắc không ngăn được, nên phải chặn bằng quyền hạn của hệ thống.

Q: Khi agent chỉ sửa khung chạy của nó, thứ gì không đổi?
A) Vòng lặp thử lại
B) Bộ công cụ
C) Prompt
*D) Trọng số của mô hình bên dưới
E: Ba thứ kia đều nằm trong khung. Vì trọng số giữ nguyên nên tác giả STOP tự nhận hệ của mình chưa phải tự cải tiến đệ quy đầy đủ.
[[/]]
