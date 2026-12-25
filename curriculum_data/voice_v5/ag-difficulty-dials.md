@lesson ag-difficulty-dials | AG10 | Vặn Độ Khó Của Đề: Từ Cổng Sập Tới Nhiều Quyết Định Vừa Sức
@sig meaning.h3.p.p.anim.h3.p.ul.p.h3.p.p.p.h3.formula.p.p.p.h3.p.p.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Vặn độ khó của đề: từ một cái bẫy tới nhiều quyết định vừa sức
@short
Núm vặn độ khó
@lede
Có người viết khoảng ba trăm đề bẫy mà chỉ một đề dùng được để huấn luyện. Vì sao đề bẫy hay rơi vào "quá dễ" hoặc "quá khó", và làm thế nào để có đề ở giữa?
@studio
- Một người viết đề nói: "Đề dễ quá thì thêm bẫy vào." Giải thích cho họ vì sao làm vậy thường không cho đề tốt hơn.
- Ba yêu cầu độc lập có tỉ lệ đạt $0{,}7$, $0{,}6$ và $0{,}5$. Tỉ lệ đạt cả đề là bao nhiêu? Với tám lần thử, đề này có hay rơi vào dải 1 tới 3 lần đạt không?
- Lấy một đề trong lĩnh vực của bạn và viết bản song sinh, trong đó đáp án đúng là không làm gì cả.
@body

[[0 meaning]]
.why RL chỉ học được từ những đề mà mô hình lúc đúng lúc sai. Viết đề khó thì ai cũng viết được, viết đề *vừa* mới tốn công. Bài này giải thích vì sao đề có một cái bẫy hay văng về hai cực, và chỉ cho bạn một núm vặn mượt hơn.
.learn
- Tính xác suất một đề rơi vào dải 1 tới 3 lần đạt trong 8 lần thử.
- Giải thích vì sao một cái bẫy duy nhất tạo ra phân phối hai đỉnh.
- Thiết kế đề ghép và kiểm tra giả định độc lập.
.pre FN1 về nhóm mà cả tám câu cùng điểm, AG2 về cách chấm trên nhiều thế giới ẩn, A1 về tỉ lệ làm đúng và tín hiệu.
.next AG11 về cách làm ra hàng chục nghìn đề mà không viết tay.
[[/]]

## AG10.1 | Ba trăm đề bẫy, dùng được một

Yash Gupta kể trong [một bài viết](https://x.com/ygupta1618/status/2123997761251270784) về việc viết đề RL cho lĩnh vực khoa học sự sống. Mô hình phải đọc một hồ sơ dày rồi đề xuất hành động. Khoảng 300 đề có bẫy được viết ra, và chỉ một đề cho tín hiệu huấn luyện được. Đa số rơi vào hai thái cực: mô hình qua cả 8 lần thử, hoặc trượt cả 8. Với GRPO, cả hai loại đều cho advantage bằng 0, vì câu nào cũng bằng đúng trung bình nhóm. Công viết đề, công kiểm tra và tiền chạy rollout đều mất trắng.

Người viết đề không hề kém. Thứ làm hỏng đề là hình dạng của cái bẫy, và bài này đi tìm một hình dạng khác, có chỗ để vặn.

[[4 anim]]
% scene=dials id=anim-ag-difficulty-dials-1
.lens Mỗi lần thêm một yêu cầu, cả phân phối dịch sang trái và đi qua dải hữu ích.
[[/]]

## AG10.2 | "Giữa" là ở đâu?

Trước khi vặn, ta cần biết đích. Với tám lần thử, một dải mục tiêu hợp lý là đạt từ 1 tới 3 lần: nhóm có cả câu đúng lẫn câu sai, mà vẫn còn nhiều chỗ để tiến bộ. Gọi $p$ là tỉ lệ đạt thật của đề. Xác suất rơi vào dải ấy là tổng xác suất đạt đúng 1, đúng 2 và đúng 3 lần. Chẳng hạn với $p=0{,}25$, ba số hạng là $0{,}27+0{,}31+0{,}21\approx0{,}79$. Làm tương tự cho các mức khác:

- $p=0{,}02$: $0{,}15$. Có tới 85% số nhóm là toàn sai.
- $p=0{,}10$: $0{,}56$.
- $p=0{,}25$: $0{,}79$. Đây là vùng tốt.
- $p=0{,}50$: $0{,}36$, vì mô hình thường đạt nhiều hơn 3 lần. Nhóm vẫn đầy tín hiệu, chỉ là nằm ngoài dải.
- $p=0{,}95$: $0{,}00$, và 66% số nhóm là toàn đúng.

Có thể bạn thắc mắc: lượng tín hiệu $p(1-p)$ lớn nhất ở $0{,}5$, sao không nhắm vào đó? Dải 1 tới 3 cố tình chọn thấp hơn, để khi mô hình giỏi lên thì đề vẫn còn dùng được thêm một thời gian.

## AG10.3 | Vì sao một cái bẫy tạo ra vách đá?

Một đề bẫy điển hình có đúng một điểm chí mạng. Chẳng hạn trong hồ sơ có một chỉ số đã vượt ngưỡng phải dừng: nhận ra thì đúng, không nhận ra thì sai. Với một mô hình nhất định, việc "nhận ra" gần như là có hoặc không, lần nào cũng vậy. Tỉ lệ đạt của kiểu đề này vì thế dồn về hai đầu. Mô phỏng trong bài cho 75% số đề ở mức 0/8 hoặc 8/8, chỉ 12% nằm trong dải, dù **trung bình** là $0{,}49$. Bài viết gốc báo cáo 78% và khoảng một phần mười, rất gần.

Con số trung bình đánh lừa ta ở chỗ này. Hãy so hai lô đề, đo tín hiệu bằng $p(1-p)$. Lô thứ nhất gồm toàn đề có $p$ bằng 0 hoặc 1, trung bình $0{,}5$, tín hiệu bằng 0. Lô thứ hai gồm toàn đề có $p=0{,}5$, trung bình cũng $0{,}5$, mà tín hiệu là $0{,}25$ ở mọi đề. Dòng báo cáo "tỉ lệ đạt 50%" không phân biệt được hai lô.

:::far Biến động nằm trong đề hay giữa các đề?
[PB2](lesson:pb-moments) tách phương sai chung thành hai phần: nhiễu trong mỗi nhóm, cộng độ chênh giữa các nhóm. Bốc một đề rồi bốc một câu trả lời, cả hai lô đều có phương sai chung là $0{,}25$. Ở lô thứ nhất, toàn bộ $0{,}25$ nằm **giữa** các đề. Ở lô thứ hai, toàn bộ nằm **trong** từng đề. GRPO chỉ so những câu trả lời của cùng một đề, nên nó chỉ học được từ phần nằm trong.
:::

Thêm gợi ý cho các đề 0/8 cũng hay thất bại, vì cùng một lý do: chỉ một câu gợi ý có thể lật đề từ 0/8 thẳng lên 8/8.

## AG10.4 | Ghép nhiều yêu cầu vừa sức

Một chuyện có hoặc không thì khó mà vặn. Vậy đừng dùng một cái bẫy khó, hãy dùng vài yêu cầu định lượng mà mỗi cái mô hình làm được khoảng 60% số lần: chỉnh liều bao nhiêu, đo lại sau bao lâu, giảm tốc độ tới mức nào. Từng cái thì vừa sức, nhưng phải đúng hết mới đạt cả đề:

[[14 formula]]
% công thức (giữ nguyên): p_{\text{đề}}=\prod_{j=1}^{m}p_j,\qquad 0{,}62^2\approx0{,}38,\qquad 0{,}62^3\approx0{,}24
.cap Đề đạt khi mọi yêu cầu cùng đạt. Nếu các yêu cầu độc lập, xác suất đạt cả đề là tích của các xác suất riêng.
[[/]]

Bài gốc gọi các yêu cầu kiểu này là quyết định "bao nhiêu", khác với kiểu quyết định "dừng hay chạy". Với mỗi yêu cầu đạt $0{,}62$, ghép hai cái thì cả đề đạt khoảng $0{,}38$, ghép ba cái thì khoảng $0{,}24$, vừa đúng vùng tốt ở mục AG10.2.

Bạn đã gặp phép nhân này ở [AG4](lesson:ag-cold-start): mỗi lượt đúng $0{,}8$ thì 20 lượt chỉ còn khoảng 1%. Ở đó nó kéo mọi thứ về 0 ngoài ý ta, còn ở đây ta chọn số thừa số, nên nó thành một núm vặn. Trong mô phỏng, đề có một yêu cầu cho 18% số đề nằm trong dải. Hai yêu cầu cho 60%, ba yêu cầu cho 74%. Tới tám yêu cầu thì quá tay: 83% số đề ở mức 0/8 hoặc 8/8, mà chủ yếu là 0/8. Thêm hay bớt một yêu cầu sẽ dịch độ khó đi từng nấc, điều mà một cái bẫy đơn không làm được.

Nhưng tất cả dựa trên chữ "độc lập", và bạn phải tự kiểm tra nó. Tác giả thấy các lỗi trong cùng một rollout gần như độc lập, nhưng khi đòi ba hành động thì bắt đầu lệch: làm được việc thứ hai khiến việc thứ ba khó đạt hơn, vì sự chú ý bị chia ra. Còn nếu cả ba yêu cầu cùng dựa vào một con số trung gian thì sai một là sai hết, và bạn quay về đúng một cái bẫy.

:::slow Vì sao dùng chung một con số thì phép nhân hỏng?
Cho mô hình thử 100 lần, mỗi yêu cầu đạt $0{,}62$. Nếu ba yêu cầu không dính tới nhau, yêu cầu đầu giữ lại 62 lần, yêu cầu hai giữ 62% của số ấy, còn 38, yêu cầu ba giữ tiếp 62%, còn 24. Giờ cho cả ba cùng tính từ cân nặng bệnh nhân. Đọc đúng cân nặng 62 lần thì cả ba cùng đúng, đọc sai 38 lần thì cả ba cùng sai. Kết quả là 62 lần đạt, y như đề chỉ có một yêu cầu.
:::

Cách kiểm tra là ghi kết quả **từng tiêu chí** của mỗi lần thử, rồi so tỉ lệ cùng đạt với tích của các tỉ lệ riêng.

## AG10.5 | Đề song sinh: đáp án đúng là không làm gì

Đề đã vừa sức vẫn còn một chỗ hở. Nếu đề nào cũng có lỗi cần sửa, mô hình sẽ học được một mẹo: cứ can thiệp là đúng. Tác giả đo thói quen này bằng các đề song sinh, cùng bối cảnh nhưng đáp án đúng là không hành động. Cách làm là lấy một đề thật rồi nhích một trị số về ngay bên trong phía an toàn của ngưỡng. Ở đề thường, tỉ lệ can thiệp thừa chỉ là 2–5%. Ở đề song sinh, nó lên 36–70% trên ba họ mô hình, và tỉ lệ đạt trong một lần thử chỉ còn 15–31%. Vậy đề song sinh vừa bịt được mẹo ấy, vừa thường có độ khó vừa phải. Nó làm đúng việc của database ẩn ở [AG2](lesson:ag-environment): thêm một thế giới nơi lời giải học vẹt bị trượt.

Khi viết đề song sinh, hãy giữ mọi chi tiết bề mặt giống nhau. Nếu đề "không làm gì" ngắn hơn hẳn, mô hình sẽ học cách đếm độ dài thay vì học phán đoán.

## AG10.6 | Đề bị loại vẫn còn giá trị

Những đề nằm ngoài dải thì đừng vội vứt. Sửa một đề hỏng rẻ hơn viết đề mới: bài gốc báo cáo việc chuyển đổi đề hỏng thành công nhiều hơn viết mới khoảng bốn lần. Với đề 8/8, hãy dời một trị số lại gần ngưỡng quyết định và giữ phần còn lại của hồ sơ khớp nhau. Với đề 0/8, trước hết phải nghi ngờ chính đề: đáp án có đúng không, bộ chấm có từ chối một cách viết hợp lệ không, thông tin có đủ không. Nếu hồ sơ có lỗ hổng, hãy nói rõ nhật ký ghi gì và không ghi gì, rồi để mô hình tự suy luận. Dạy luôn cả cách suy luận thì đề lại thành quá dễ.

Đôi khi đề không khó, chỉ là cái thước bị nhiễu. Giả sử mô hình làm đúng hoàn toàn, nhưng bộ chấm sai 10% ở mỗi tiêu chí và đề có ba tiêu chí. Khi đó chỉ còn $0{,}9^3\approx0{,}73$ số lần được chấm đạt. Vẫn là phép nhân ấy, lần này nằm ở phía bộ chấm; AG11 sẽ tính nó với 40 bài test.

## AG10.7 | Tám lần thử là một phép đo thô

Một đề cho 0/8. Nó có bất khả thi không? Chưa biết được. Khoảng tin cậy Wilson 95% của $p$ khi thấy 0/8 kéo dài từ 0 tới $0{,}32$. Một đề có $p=0{,}15$ vẫn cho 0/8 với xác suất $0{,}27$. Vậy trước khi vứt một đề đắt tiền, hãy chạy thêm 24 lần. Sai lầm theo chiều ngược lại cũng hay gặp: chọn những đề tình cờ đạt 2/8 rồi báo cáo "bộ đề của chúng tôi ở mức 25%". Đó là chọn theo may rủi, đúng lời nguyền của người thắng ở [RM4](lesson:rm-overoptimization). Đo lại bằng lượt chạy mới, bạn sẽ thấy con số trôi về trung bình.

Cuối cùng, độ khó là quan hệ giữa đề và **mô hình hiện tại**. Bộ đề vừa sức hôm nay sẽ thành 8/8 sau vài nghìn bước. Hãy lên lịch đo lại, và giữ sẵn núm vặn để nâng. [A1](lesson:g6-difficulty) bàn cách phân bổ đề trong lúc huấn luyện.

[[27 code]]
.title Một cái bẫy tạo vách đá, vài yêu cầu tạo con dốc
.prompt Tính tay xác suất rơi vào dải 1 tới 3 trên 8 khi $p=0{,}25$, và xác suất cả nhóm toàn sai khi $p=0{,}02$. Sau đó thử đổi tỉ lệ đạt trung bình của mỗi yêu cầu từ $0{,}62$ lên $0{,}8$ trong mã. Bây giờ cần ghép mấy yêu cầu thì vào dải nhiều nhất?
.explain Bảng thứ hai là phần đáng nhìn nhất: một cái bẫy cho 12% số đề trong dải, còn ba yêu cầu cho 74%. Mỗi dòng mô phỏng $4\,000$ đề với seed cố định, và cách phân bố độ khó là do ta giả định. Hai dòng `assert` cuối chỉ kiểm tra cấu hình gốc, nên có thể báo lỗi khi bạn đổi số.
[[/]]

[[28 conceptlab]]
% model=bestofn id=clab-ag-difficulty-dials
.lens Kéo xác suất đúng của mỗi lần thử rồi xem pass@k. Đề hữu ích nằm ở vùng đường cong còn dốc.
[[/]]

[[29 summary]]
.items
- Trung bình 50% có thể gồm toàn đề 0 và 1, tức là không có tín hiệu nào. Phải nhìn cả phân phối.
- Ghép vài yêu cầu, mỗi cái đạt khoảng 60%, sẽ đưa đề vào giữa và cho ta một núm vặn mượt.
- Đề song sinh "không cần làm gì" chặn thói quen can thiệp thừa.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Một đề có tỉ lệ đạt thật là $0{,}02$. Xác suất cả tám lần thử đều sai gần bằng bao nhiêu?
A) 2%
*B) 85%
C) 50%
D) 16%
E: $0{,}98^8\approx0{,}851$. Phần lớn số lần chạy đề này không cho tín hiệu nào.

Q: Bộ đề có tỉ lệ đạt trung bình $0{,}5$. Con số này chưa cho bạn biết điều gì?
A) Trung bình mô hình đạt bao nhiêu phần số lần thử
B) Mô hình có từng đạt lần nào chưa
C) Mô hình có từng trượt lần nào chưa
*D) Từng đề có tín hiệu, hay chỉ toàn đề 0 và đề 1
E: Một lô toàn đề 0 và 1 cùng một lô toàn đề $0{,}5$ có trung bình như nhau, nhưng chỉ lô sau dạy được mô hình.

Q: Ba yêu cầu độc lập, mỗi cái đạt $0{,}62$. Cả đề đạt khoảng bao nhiêu?
A) $0{,}62$
*B) $0{,}24$
C) $0{,}38$
D) $1{,}86$
E: $0{,}62^3\approx0{,}24$. Con số $0{,}38$ là của hai yêu cầu, còn $1{,}86$ là lấy tổng thay vì lấy tích.

Q: Ghép tới tám yêu cầu như vậy thì sao?
A) Đề thành 8/8
B) Không khác gì ba yêu cầu
C) Đề vào đúng dải
*D) Phần lớn đề thành 0/8
E: $0{,}62^8\approx0{,}02$. Trong mô phỏng, 83% số đề nằm ở hai cực, chủ yếu là 0/8.

Q: Đề song sinh dùng để đo điều gì?
*A) Thói quen can thiệp khi không cần
B) Khả năng dịch
C) Độ dài câu trả lời
D) Tốc độ của môi trường
E: Bối cảnh giống hệt, chỉ có đáp án đúng đổi thành không hành động. Mô hình nào vẫn ra tay là đang làm theo thói quen.

Q: Một đề đắt tiền cho 0/8. Nên làm gì trước khi vứt nó?
A) Kết luận nó bất khả thi
B) Đưa thẳng vào huấn luyện
*C) Kiểm tra đáp án và bộ chấm, rồi chạy thêm lần thử
D) Giảm số tiêu chí về 0
E: 0/8 vẫn phù hợp với $p$ lên tới khoảng $0{,}32$. Lỗi cũng có thể nằm ở đáp án hoặc bộ chấm.

[[/]]
