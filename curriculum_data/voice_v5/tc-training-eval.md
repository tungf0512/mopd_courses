@lesson tc-training-eval | TC2 | Dạy Và Chấm Việc Gọi Công Cụ
@sig meaning.h3.p.p.ul.p.anim.h3.p.p.p.h3.p.p.p.h3.p.p.h3.p.p.p.p.h3.p.p.p.h3.p.p.formula.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Dạy và chấm việc gọi công cụ
@short
Dạy và chấm việc gọi công cụ
@lede
Cùng 100 lời gọi, một bộ chấm báo 88, một bộ chấm báo 95, còn con số thật là 93. Cả hai đều chạy đúng như thiết kế.
@studio
- Giải thích cho một bạn vì sao "gọi công cụ đúng 93%" có thể đi cùng với 80,5% yêu cầu được xử lý đúng.
- Tự đặt 50 lời gọi, trong đó 8 khác đáp án về cú pháp. Chọn bao nhiêu cái chạy ra đúng, bao nhiêu cái nhờ may, rồi tính ba con số.
- Trợ lý của bạn có hai công cụ: xem số dư và khóa thẻ. Đặt giá cho gọi thừa và quên gọi của từng cái, tính hai ngưỡng, rồi viết 6 yêu cầu thử.
@body

[[0 meaning]]
.why Biết viết một lời gọi đúng luật chưa đủ. Mô hình còn phải biết khi nào nên gọi, và ta phải có cách chấm không trách oan mà cũng không dễ dãi. Bài này đi từ dữ liệu, qua loss, tới bộ chấm và phần thưởng.
.learn
- Đếm riêng năm kiểu lỗi gọi công cụ, gồm cả gọi thừa và quên gọi.
- Nói được so cây cú pháp và chạy thật bỏ sót điều gì, rồi sửa từng cách.
- Tính ngưỡng nên gọi công cụ từ giá của hai loại sai.
.pre TC1 về lời gọi hợp lệ, SF2 về mặt nạ loss, MT5 về lọc dữ liệu, VR1 về thưởng từ bộ chấm.
.next AG2 dựng môi trường để chấm, AG3 tính mặt nạ cho nhiều lượt, MR13 đi sâu vào token quyết định.
[[/]]

## TC2.1 | Hai trăm yêu cầu và năm kiểu trượt

Một mô hình gọi công cụ được khoe "đúng 93%". Bạn hỏi: 93% của cái gì? Hóa ra là của 100 lời gọi mà nó đã viết, trên những yêu cầu thật sự cần công cụ. Bộ thử thì có 200 yêu cầu: 120 cái cần công cụ, 80 cái không nên gọi. Toàn bộ số trong bài là bảng đồ chơi do ta đặt, nhưng cách đếm thì dùng được cho mô hình thật.

Trong 120 yêu cầu cần công cụ, 20 lần mô hình tự trả lời luôn. Trong 80 yêu cầu còn lại, 12 lần nó vẫn gọi. Tính đủ cả hai phía thì đúng $93+68=161$ trên 200, tức 80,5%. Để biết phải sửa gì, ta đếm riêng năm kiểu lỗi:

- **Quên gọi**: 20 lần. Hỏi tỉ giá hôm nay, mô hình đáp theo trí nhớ.
- **Gọi thừa**: 12 lần.
- **Sai tham số**: 4 lần.
- **Sai công cụ**: 2 lần.
- **Bịa công cụ**: 1 lần. Ràng buộc ở [TC1](lesson:tc-schema) chặn được loại này, nhưng giúp được rất ít cho bốn loại kia.

Bảng lỗi của [A6](lesson:g6-eval) đã có sai công cụ và sai tham số. Hai loại lớn nhất ở đây lại nằm trước cả lời gọi: nên gọi hay không. Trong 12 lần gọi thừa có 9 lần vì yêu cầu thiếu thông tin. Người dùng nói "đặt vé cho tôi" mà không nói đi đâu, mô hình tự điền Đà Nẵng. Có 30 yêu cầu kiểu ấy, nó hỏi lại 21 lần, tức 70%. Con số này nên có một dòng riêng trong báo cáo.

## TC2.2 | Làm dữ liệu: chạy thật rồi mới giữ

Muốn dạy thì cần nhiều vết gọi công cụ, gồm câu hỏi, lời gọi, kết quả, câu trả lời. Viết tay thì chậm, nên người ta nhờ một mô hình mạnh viết rồi lọc. [ToolLLM](https://arxiv.org/abs/2307.16789) thu 16.464 API thật và dùng ChatGPT để viết yêu cầu rồi tìm chuỗi lời gọi giải được. [APIGen](https://arxiv.org/abs/2406.18518) cho mỗi mẫu qua ba bước: kiểm định dạng, chạy thật, kiểm ý nghĩa.

Vì sao phải đủ ba? Thử với 1.000 vết đồ chơi, 700 đúng và 300 sai. Kiểm định dạng loại 100 vết sai. Chạy thật loại thêm 120 vết sai. Còn 780 vết, đúng 89,7%. Những vết sai sót lại đều **chạy được**: tham số hợp lệ, công cụ có trả lời, chỉ là trả lời cho một câu hỏi khác. Bước đọc lại ý nghĩa loại 60 vết như vậy, đồng thời bỏ oan 35 vết đúng. Cuối cùng còn 685 vết, đúng 97,1%. Đây là phép tính precision ở [MT5](lesson:mt-reasoning-data), và lỗ hổng còn lại nguy hiểm theo cách của [SI2](lesson:rsi-self-training): loại lỗi nào lần nào cũng lọt thì được dạy đi dạy lại.

Kiểu dây chuyền này còn một rủi ro khó thấy hơn. Nếu bạn xuất phát từ một danh sách API và chỉ giữ những gì chạy được, thì vết nào ra tới cuối cũng có lời gọi. Vết "không cần gọi" chẳng có gì để chạy, nên bộ lọc không có cách nào giữ nó. Dạy trên dữ liệu như thế, mô hình học rằng câu hỏi nào cũng cần công cụ. Vì vậy hãy chủ động thêm những ví dụ trả lời thẳng và những ví dụ hỏi lại, rồi đếm xem chúng chiếm bao nhiêu phần.

## TC2.3 | Loss đẹp mà quyết định vẫn sai

Một vết có 30 token lời gọi, 200 token kết quả và 40 token trả lời. Chỉ 70 token do mô hình viết được tính loss. Quên che thì kết quả công cụ chiếm 74,1% số token trong loss, đúng cái bẫy ở [SF2](lesson:sft-data), và [AG3](lesson:ag-loss-mask) sẽ gặp lại nó qua nhiều lượt.

Giả sử bạn đã che đúng. Trong 70 token ấy, đa số rất dễ đoán: ngoặc, tên trường, chữ thường. Cho chúng xác suất $0{,}98$ mỗi token. Riêng token mở lời gọi, nơi mô hình quyết định có gọi hay không, chỉ được $0{,}3$. Loss của token ấy là $-\ln0{,}3\approx1{,}204$, còn loss trung bình cả vết chỉ $0{,}037$. Dạy tới khi nó đạt $0{,}9$, loss trung bình xuống $0{,}021$.

Nhìn đồ thị, $0{,}037$ hay $0{,}021$ đều trông như đã học xong. Nhưng ở mức đầu, mô hình quên gọi 70% số lần. Vậy hãy ghi riêng loss tại token quyết định, tại tên công cụ và tại giá trị tham số.

## TC2.4 | Chấm bằng cách so hai cây

Giờ chấm 100 lời gọi. Cách thứ nhất: phân tích lời gọi thành cây cú pháp (AST), gồm tên hàm ở gốc và từng tham số ở nhánh, rồi so từng nút với đáp án. Cách này rẻ, không cần mạng, không gây hậu quả gì. [Bảng xếp hạng BFCL của Berkeley](https://gorilla.cs.berkeley.edu/blogs/8_berkeley_function_calling_leaderboard.html) dùng nó bên cạnh cách chạy thật, và bỏ qua vài khác biệt vô hại như chữ hoa hay thứ tự khóa.

Trong ví dụ của ta, bộ so nghiêm ngặt báo 88 lời gọi khớp, 12 khác. Mở 12 cái ấy ra, bạn thấy có cái viết `"lan"` thay cho `"Lan"`, có cái ghi rõ `limit=10` trong khi đáp án để mặc định cũng là 10. Khác chữ, cùng một việc. Chấm trượt chúng là loại oan, giống chuyện "1/2" và "0,5" ở [VR2](lesson:vr-verifiers).

## TC2.5 | Chấm bằng cách chạy thật

Cách thứ hai: chạy cả lời gọi lẫn đáp án rồi so kết quả. Trong 12 lời gọi khác cú pháp, 7 cái chạy ra đúng kết quả. Điểm thành $88+7=95$ trên 100.

Cao hơn, và nhiều người dừng ở đây vì "chạy thật thì sao sai được". Hãy đọc kỹ 7 cái ấy. Năm cái đúng là viết khác lời. Hai cái còn lại quên lọc: đề hỏi các đơn đã trả của Lan, mô hình lấy **mọi** đơn của Lan. Trong dữ liệu thử, Lan chỉ có đơn đã trả, nên hai kết quả trùng nhau. Đổi sang bộ dữ liệu thứ hai, nơi Lan có thêm một đơn đang chờ, hai lời gọi này lộ ra. Còn 93.

[[6 anim]]
% scene=tc2grade id=anim-tc-training-eval-1
.lens Nhìn hai hàng ô cuối cùng. Mỗi bộ chấm sai ở một nhóm ô khác nhau, và viền cam chỉ đúng những ô ấy.
[[/]]

Vậy con số thật là 93: so cây báo thiếu, chạy một lần báo dư. Cách chữa là chạy trên nhiều thế giới, như bốn database bạn sẽ dựng ở [AG2](lesson:ag-environment). Cái giá là phải có công cụ chạy được thật: [API-Bank](https://arxiv.org/abs/2304.08244) dựng 73 công cụ chạy được cho hệ thống đánh giá của mình.

:::far Hai chương trình bằng nhau khi nào?
So cây hỏi hai lời gọi có viết giống nhau không. Chạy thật hỏi chúng có cho cùng kết quả ở những chỗ ta thử không. Điều ta muốn biết lại là: chúng có cho cùng kết quả ở **mọi** chỗ không? Với chương trình bất kỳ, không thuật toán nào luôn trả lời được câu này. Vì thế thêm một bộ dữ liệu chỉ có thể loại bớt lời gọi sai, chưa bao giờ chứng minh được lời gọi đúng. Bộ kiểm thử của một bài lập trình ở [VR2](lesson:vr-verifiers) có cùng giới hạn.
:::

Chạy thật còn mù với những gì không nằm trong giá trị trả về. Gửi cùng một email hai lần, lần nào cũng nhận "ok". Với công cụ có thay đổi thế giới, hãy so trạng thái sau cùng. [$\tau$-bench](https://arxiv.org/abs/2406.12045) làm vậy: hết cuộc trò chuyện, nó so database với trạng thái đích đã ghi sẵn.

## TC2.6 | Nhiều lời gọi: cái nào chờ cái nào?

"Gửi cho khách Lan bảng tổng kết đơn hàng và điểm thưởng, quy ra đô la." Cần năm lời gọi: tìm mã khách, lấy đơn hàng, lấy điểm thưởng, lấy tỉ giá, gửi thư. Làm từng cái thì mất năm lượt. Nhưng tỉ giá chẳng phụ thuộc ai, còn đơn hàng và điểm thưởng chỉ chờ mã khách. Xếp lại, lượt một gọi hai cái, lượt hai gọi hai cái, lượt ba gửi thư. Số lượt ít nhất bằng độ dài chuỗi phụ thuộc dài nhất, ở đây là 3.

Tham lam gọi hết trong một lượt thì sao? Mô hình chưa có mã khách, nên phải bịa một mã để điền vào. Lời gọi vẫn khớp schema.

Khi chấm, các lời gọi trong cùng một lượt là một tập hợp, đừng bắt đúng thứ tự. Nếu thiếu một cái là trượt cả đề, mỗi lời gọi đúng 95% thì năm cái cùng đúng chỉ còn $0{,}95^5$, khoảng 77,4%. Cùng phép nhân ấy làm $\text{pass}^k$ rơi nhanh ở [A6](lesson:g6-eval).

## TC2.7 | Thưởng cho cả việc không gọi

Có bộ chấm chạy được thì có thể dùng nó làm phần thưởng, đúng tinh thần [VR1](lesson:vr-foundations). Nhưng nếu chỉ thưởng khi lời gọi chạy ra đúng, im lặng không bao giờ được điểm, và policy sẽ học gọi càng nhiều càng tốt. Phần thưởng phải có giá cho cả bốn ô: gọi đúng, gọi thừa, quên gọi, im lặng đúng.

Giá ấy quyết định mô hình nên mạnh dạn tới đâu. Gọi $q$ là xác suất yêu cầu này thật sự cần công cụ, $c_{\text{thừa}}$ là cái giá của một lần gọi thừa, $c_{\text{quên}}$ là giá của một lần quên gọi. Gọi luôn thì thiệt trung bình $(1-q)\,c_{\text{thừa}}$, không gọi thì thiệt $q\,c_{\text{quên}}$. Hai bên bằng nhau tại:

[[30 formula]]
% công thức (giữ nguyên): q^*=\frac{c_{\text{thừa}}}{c_{\text{thừa}}+c_{\text{quên}}}
.cap Ngưỡng nên gọi: giá gọi thừa chia cho tổng hai loại giá. Xác suất cần công cụ vượt ngưỡng này thì gọi.
[[/]]

:::slow Mười câu hỏi trông giống hệt nhau
Có mười câu na ná về thời tiết, gọi thừa mất 1, quên gọi mất 4. Giả sử 3 câu thật sự cần công cụ. Gọi cả mười thì thừa 7 lần, mất 7. Im cả mười thì quên 3 lần, mất $3\times4=12$. Nên gọi. Nếu chỉ 2 câu cần: gọi hết mất 8, im hết cũng mất $2\times4=8$. Hòa nhau đúng ở mức 2 trên 10, tức ngưỡng $0{,}20$. Công thức chỉ ghi lại phép đếm này.
:::

Tra thời tiết: thừa mất 1, quên mất 4, nên $q^*=0{,}20$, hơi nghi là cứ gọi. Chuyển tiền: thừa mất 19, quên mất 1, nên $q^*=0{,}95$. Sau này [SY3](lesson:sy-decision-analysis) sẽ gọi đây là ngưỡng hành động. Cùng một mô hình nên có hai độ dạn khác nhau cho hai công cụ, và một con số "tỉ lệ gọi thừa" chung dễ gây hiểu nhầm.

Hai lời gọi gặp may ở TC2.5 cũng quay lại đây. Dùng một bộ dữ liệu làm bộ chấm, chúng được thưởng như lời gọi đúng, và RL sẽ nuôi thói quên lọc.

## TC2.8 | Khi chưng cất, bài học nằm ở một token

Bạn có một teacher gọi công cụ rất chừng mực và muốn student học theo. Với câu chúc sinh nhật, teacher cho token mở lời gọi xác suất rất nhỏ, còn student thích nó. Nếu chỉ giữ top-k của teacher, token ấy rơi ra ngoài. [MR13](lesson:mr13) kể lại một phép đo hiện tượng này trên mô hình thật, và chỉ ra rằng nếu cắt rồi chuẩn hóa lại cả hai bên thì lực đẩy ở token ấy đúng bằng 0.

Nối với TC2.3, bạn thấy hai lỗi cùng một gốc: một quyết định lớn nằm gọn ở một token, còn các con số trung bình thì tính trên hàng chục token khác. Và quyết định ấy lặp lại ở mỗi lượt. Gọi thừa 5% mỗi lượt nghe nhỏ, nhưng sau 10 lượt độc lập thì $1-0{,}95^{10}$, khoảng 40,1% cuộc trò chuyện có ít nhất một lần gọi thừa.

Câu hỏi mang theo: teacher và student cùng đạt 93% trên các lời gọi đã viết, nhưng một bên quên gọi, một bên gọi thừa. Bạn sẽ chọn dữ liệu nào để nhìn ra điều đó, trước khi tốn một đợt chưng cất?

[[37 code]]
.title Chấm một trăm lời gọi bằng ba cách
.prompt Đoán trước bốn con số: tỉ lệ đúng của dữ liệu sau bước chạy thật, số lời gọi khớp cây cú pháp, số chạy đúng trên dữ liệu A, và số đúng trên cả A lẫn B. Sau đó sửa dữ liệu A để Lan có thêm một đơn đang chờ. Con số nào đổi?
.explain Lab in 89,7%, rồi 88, 95 và 93. Các lời gọi được chạy thật trên một công cụ tra đơn hàng tí hon, nên bạn mở từng lời gọi khác đáp án ra xem được. Khi A đã có đơn đang chờ, hai lời gọi gặp may lộ ra ngay và 95 tụt về 93, lệnh kiểm ở cuối file sẽ báo lệch. Các số về yêu cầu, vết dữ liệu và giá đều do ta tự đặt.
[[/]]

[[38 conceptlab]]
% model=information id=clab-tc-training-eval
.lens Gọi A là "mở lời gọi". Thử câu không cần công cụ: $p(A)=0{,}01$, $q(A)=0{,}20$. Rồi thử câu cần công cụ: $p(A)=0{,}97$, $q(A)=0{,}30$. So xem quên gọi hay gọi thừa làm KL lớn hơn trong hai trường hợp ấy.
[[/]]

[[39 summary]]
.items
- Lỗi lớn nhất có thể nằm trước cả lời gọi: gọi khi không cần, hoặc không gọi khi cần. Hãy đếm riêng cả năm kiểu.
- Dữ liệu tổng hợp phải qua kiểm định dạng, chạy thật và kiểm ý nghĩa, rồi thêm các ví dụ không gọi và hỏi lại.
- So cây cú pháp loại oan những cách viết khác. Chạy thật một lần thì cho qua những lời gọi trúng nhờ may.
- Loss trung bình che mất token quyết định gọi hay không, nên phải ghi riêng token ấy.
- Ngưỡng nên gọi bằng giá gọi thừa chia cho tổng giá gọi thừa và quên gọi.
[[/]]

[[40 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[41 quiz]]
.qs
Q: Có 100 lời gọi, 20 cái khác đáp án về cú pháp. Trong 20 cái ấy, 12 cái chạy ra đúng kết quả, và 3 trong 12 cái chỉ trúng nhờ may. Bao nhiêu lời gọi thật sự đúng?
A) 80
B) 92
*C) 89
D) 97
>A) Bạn mới đếm những lời gọi viết giống hệt đáp án. Trong 20 cái còn lại vẫn có cái cùng ý mà khác chữ.
>B) $80+12$ là điểm của bộ chấm chạy một lần. Nó tính cả 3 lời gọi chỉ trúng vì dữ liệu tình cờ thuận lợi.
>D) Bạn chỉ trừ 3 cái gặp may. Còn 8 lời gọi khác cú pháp và chạy ra sai cũng phải trừ.
E: 80 cái khớp, cộng $12-3=9$ cái viết khác mà cùng ý, được 89. So cây báo 80 là thiếu, chạy một lần báo 92 là dư.
S: TC2.5

Q: Lời gọi quên điều kiện lọc nhưng vẫn cho đúng kết quả trên dữ liệu thử. Cách nào trực tiếp làm lộ ra lỗi này?
*A) Chạy lại trên bộ dữ liệu khác, nơi điều kiện lọc có tác dụng
B) Chạy lại nhiều lần trên cùng bộ dữ liệu rồi lấy trung bình
C) Bật ràng buộc schema để lời gọi luôn đủ tham số bắt buộc
D) Giảm temperature để mô hình viết giống nhau ở mọi lần
>B) Cùng lời gọi, cùng dữ liệu thì cùng kết quả. Chạy trăm lần vẫn trúng đủ trăm lần.
>C) Điều kiện lọc là tham số tùy chọn, bỏ trống vẫn khớp schema. Ràng buộc định dạng không thấy lỗi này.
>D) Temperature thấp làm mô hình viết ổn định hơn, kể cả ổn định viết thiếu điều kiện lọc. Bộ chấm vẫn cho qua.
E: Kết quả trùng nhau là nhờ dữ liệu, nên phải đổi dữ liệu. Thêm một đơn đang chờ cho Lan thì lấy mọi đơn và lấy đơn đã trả cho hai kết quả khác nhau.
S: TC2.5

Q: Dữ liệu tổng hợp được giữ lại nếu lời gọi chạy thành công. Huấn luyện xong, mô hình gọi công cụ cả với lời chào. Nguyên nhân hợp lý nhất?
A) Loss đã tính nhầm lên kết quả công cụ trả về
B) Bước chạy thật để lọt quá nhiều lời gọi sai tham số
C) Số vết còn lại sau khi lọc quá ít để mô hình học
*D) Bộ lọc không giữ được ví dụ nào mà không có lời gọi
>A) Lỗi ấy có thật, nhưng dấu hiệu của nó là mô hình tự bịa ra kết quả công cụ. Ở đây mô hình gọi khi không nên gọi.
>B) Lời gọi sai tham số dạy mô hình điền sai. Nó không giải thích vì sao một lời chào cũng dẫn tới lời gọi.
>C) Ít dữ liệu làm mô hình học kém nói chung. Lệch hẳn về phía gọi thì phải tìm ở chỗ dữ liệu thiếu loại ví dụ nào.
E: Vết không có lời gọi thì chẳng có gì để chạy, nên không qua được điều kiện giữ lại. Dữ liệu chỉ còn những câu cần công cụ. Phải tự thêm ví dụ trả lời thẳng và ví dụ hỏi lại.
S: TC2.2

Q: Gọi thừa thiệt 2, quên gọi thiệt 6. Mô hình ước lượng xác suất cần công cụ là $0{,}35$. Nên làm gì?
A) Không gọi, vì xác suất dưới một nửa
*B) Gọi, vì ngưỡng ở đây là $0{,}25$
C) Không gọi, vì ngưỡng ở đây là $0{,}75$
D) Gọi, vì ngưỡng ở đây khoảng $0{,}33$
>A) Mốc một nửa chỉ đúng khi hai loại sai đắt như nhau. Ở đây quên gọi đắt gấp ba, nên phải dạn hơn.
>C) Bạn đặt giá quên gọi lên tử số. Quên gọi càng đắt thì ngưỡng phải càng thấp, và $0{,}75$ đi ngược điều đó.
>D) Bạn lấy $2/6$, tỉ số giữa hai giá. Mẫu số phải là tổng $2+6$.
E: Ngưỡng là $2/(2+6)=0{,}25$, và $0{,}35$ vượt ngưỡng. Kiểm lại: gọi thì thiệt trung bình $0{,}65\times2=1{,}3$, không gọi thì thiệt $0{,}35\times6=2{,}1$.
S: TC2.7

Q: Bốn lời gọi: A không cần gì, B cần A, C cần A, D cần C. Cần ít nhất mấy lượt nếu mỗi lượt được gọi nhiều cái?
A) 1 lượt
B) 2 lượt
*C) 3 lượt
D) 4 lượt
>A) Gộp hết vào một lượt thì B, C, D chưa có dữ liệu để điền. Mô hình sẽ phải bịa tham số.
>B) Bạn đã cho D đi cùng lượt với C. D cần kết quả của C, nên phải chờ thêm một lượt.
>D) Bạn cho mỗi lượt đúng một lời gọi. B và C không chờ nhau, nên đi chung một lượt được.
E: Chuỗi phụ thuộc dài nhất là A, C, D, nên cần 3 lượt. B đi cùng lượt với C. Số lượt do chuỗi dài nhất quyết định, không do số lời gọi.
S: TC2.6

Q: Loss trung bình trên phần mô hình viết chỉ còn $0{,}037$ nhưng mô hình vẫn hay quên gọi công cụ. Nên xem gì đầu tiên?
A) Loss trên phần kết quả do công cụ trả về
B) Loss trung bình sau khi chạy thêm một epoch
C) Tổng số token của mỗi vết trong dữ liệu
*D) Loss riêng tại token mở lời gọi công cụ
>A) Phần ấy do công cụ viết và đã được che. Nó không cho biết mô hình quyết định gọi ra sao.
>B) Số trung bình có thể giảm thêm nhờ các token dễ đoán, trong khi quyết định gọi vẫn sai như cũ.
>C) Độ dài vết cho biết token quyết định bị pha loãng tới đâu, chứ chưa cho biết nó đang được đoán đúng hay sai.
E: Một token quyết định bị chia cho hàng chục token dễ đoán. Trong ví dụ của bài, loss trung bình $0{,}037$ đi cùng với việc quên gọi 70% số lần, còn loss riêng ở token ấy là $1{,}204$.
S: TC2.3
[[/]]
