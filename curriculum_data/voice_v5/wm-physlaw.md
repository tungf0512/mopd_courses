@lesson wm-physlaw | W6 | Video generation có phải World Model? — Góc nhìn quy luật vật lý
@sig meaning.p.h3.cards2.viz.key.warn.code.anim.conceptlab.h3.p.h3.code.h3.ul.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Mô hình sinh video có hiểu vật lý không?
@short
Video AI có hiểu vật lý không?
@lede
Một mô hình vẽ ra quả bóng rơi trông rất thật. Nó đã nắm quy luật rơi, hay chỉ nhớ những quả bóng tương tự? Nhìn bằng mắt khó phân biệt, nên bài này dạy bạn cách đặt phép thử.
@studio
- Một bạn nói: "PhyWorld cho thấy AI không bao giờ học được vật lý, vì mô hình còn đoán sai cả khối lượng của vật đứng yên." Bạn sẽ sửa hai ý trong câu này thế nào?
- Tự tính động lượng và động năng của hai kết quả va chạm trong bài, rồi suy ra phương sai $0{,}02$ của vận tốc đo được, kèm đơn vị.
- Thiết kế một phiếu thử nghiệm: giả định vật lý là gì, biến nào bị che, yếu tố nào được đổi còn yếu tố nào giữ nguyên, thước đo nhiễu bao nhiêu, và mỗi câu hỏi được sinh mấy mẫu?
@body

[[0 meaning]]
.why Video đẹp dễ làm ta tin rằng mô hình hiểu thế giới. Bài báo PhyWorld kiểm tra niềm tin đó bằng những thí nghiệm có kiểm soát. Ta dùng nó làm ví dụ để học một kỹ năng rộng hơn: biết yếu tố nào được giữ lại, thông tin nào bị che, định luật nào thật sự áp dụng và thước đo của mình nhiễu tới đâu.
.learn
- Phân biệt ba kiểu kiểm tra: cùng phân phối, tổ hợp mới của yếu tố quen, và giá trị vượt miền đã học.
- Tách lỗi của mô hình khỏi thông tin bị che, nhiễu đo và sai số tính toán.
- Tính động lượng, động năng, và thiết kế những cặp thử chỉ khác nhau một yếu tố.
- Phát biểu kết luận đúng phạm vi, và nối thước đo vật lý với việc lập kế hoạch.
.pre B3 về tổng quát hóa; W1 và R12 về quan sát không đầy đủ; PB2 về phương sai của phép đo; W5 và O8 về lúc mô hình được dùng để hành động. N4 sẽ giải thích mô hình sinh ảnh và video.
.next B6 bàn về cây thước dùng để chấm câu trả lời, thứ còn dễ sai hơn thước đo vận tốc; CS1 và CS2 biến lời khuyên "đổi một thứ mỗi lần" thành cách thiết kế thí nghiệm và đọc bằng chứng.
[[/]]

Khi các mô hình sinh video như Sora xuất hiện, nhiều người hỏi liệu chúng có đang trở thành trình mô phỏng thế giới. Kang, Yue và cộng sự thử trả lời một phần câu hỏi ấy trong bài **How Far Is Video Generation from World Model: A Physical Law Perspective** (ICML 2025, bản arXiv đầu tiên năm 2024). Họ huấn luyện mô hình diffusion (loại mô hình sinh ảnh bằng cách khử nhiễu dần) dự đoán video trong một thế giới 2D đơn giản, nơi mọi quy luật đều biết trước.

## W6.1 | Ba mức khó của một bài kiểm tra

Muốn biết một học sinh hiểu bài hay học vẹt, bạn sẽ không cho lại đúng bài tập đã chữa. Bạn đổi số, ghép hai dạng bài với nhau, rồi hỏi một trường hợp chưa từng nhắc tới. Tập kiểm tra ở B3 thường chỉ làm việc đầu tiên: câu mới, cùng loại. PhyWorld đi tiếp hai việc sau, nên có ba mức.

[[3 cards2]]
.cards
- Cùng phân phối (ID) :: Dữ liệu kiểm tra được sinh ra giống lúc huấn luyện. Bài báo cho biết mô hình làm tốt ở mức này trong các thiết lập của họ, dù điều đó không có nghĩa mọi video đều hoàn hảo.
- Tổ hợp mới :: Từng yếu tố đều quen, nhưng cách ghép chúng thì chưa gặp. Đây cũng là một kiểu lệch phân phối, được tách riêng để xem mô hình có biết ghép các phần đã học không.
- Ngoài miền giá trị (OOD) :: Một đại lượng, ví dụ vận tốc, vượt hẳn khoảng đã học. Bài báo ghi nhận mô hình thất bại ở đây trong các thí nghiệm của họ. Đó là quan sát, chưa phải định lý rằng tăng quy mô sẽ luôn vô ích.
[[/]]

[[4 viz]]
% id=physlaw
[[/]]

:::key Dấu hiệu của việc "học theo ca đã gặp"
Các phép thử có kiểm soát của tác giả gợi ý rằng mô hình dựa vào những ca giống nhất đã thấy, và khá nhạy với vẻ bề ngoài. Trong các so sánh ấy, thứ tự ưu tiên là màu, kích thước, vận tốc rồi tới hình dạng. Đây là một cách diễn giải được dữ liệu ủng hộ. Nó không có nghĩa là bên trong mạng có một thuật toán láng giềng gần nhất, hay mọi mô hình sau này sẽ giữ đúng thứ tự đó.
:::

:::warn Bốn câu hỏi khác nhau về cùng một video
Video trông có **thật** không? Dự đoán có **đúng** với những gì xảy ra không? Nó có **tuân theo vật lý** không? Và nó có giúp **lập kế hoạch** tốt hơn không? Đạt điểm cao ở một câu chưa trả lời giúp ba câu còn lại. Đây là chỗ nhiều cuộc tranh luận về mô hình thế giới bị rối.
:::

Để thấy "học theo ca đã gặp" hỏng ra sao, ta thử với mô hình đơn giản nhất có thể: khi được hỏi, nó tìm ví dụ gần nhất rồi chép đáp án.

[[7 code]]
.title Láng giềng gần nhất: giỏi trong nhà, lạc khi ra ngoài
.prompt Cho mô hình láng giềng gần nhất học hàm $\sin$ trên $[0,2\pi]$, rồi hỏi nó trong khoảng ấy và ở khoảng $[2\pi,4\pi]$. Trước khi chạy, hãy đoán: tăng dữ liệu từ 50 lên 5.000 điểm thì sai số ở mỗi khoảng thay đổi thế nào?
.explain Trong miền đã học, sai số giảm từ khoảng $0{,}029$ xuống gần 0. Ngoài miền, nó đứng yên quanh $0{,}62$ tới $0{,}65$. Lý do là mọi câu hỏi nằm bên phải khoảng huấn luyện đều có chung một láng giềng ở sát mép, nên mô hình trả cùng một đáp án cho mọi nơi. Đổi seed thì các con số xê dịch. Ví dụ này do bài tự dựng, không phải đường cong trong PhyWorld và cũng không cho biết mô hình diffusion hoạt động bên trong ra sao.
[[/]]

[[8 anim]]
% scene=rollouterr id=anim-wm-physlaw-1
.lens Vài khung hình đầu trông rất ổn. Hãy theo dõi sai số tích lũy khi mô hình phải tự chạy tiếp thật lâu.
[[/]]

[[9 conceptlab]]
% model=model_bias id=wm-physlaw-lab-1
.lens Khi mô hình được dùng để chọn hành động, một dự đoán sai có thể thành một lựa chọn sai. Ví dụ hai hành động này cho thấy khoảng cách giữa điểm mô hình hứa và điểm thật; nó không đo khả năng vật lý của mô hình video.
[[/]]

## W6.2 | Vì sao phải dựng một thế giới đồ chơi?

Ví dụ hàm $\sin$ ở trên kết luận được gọn gàng vì ta biết sẵn đáp án ở mọi điểm. Với video quay ngoài đời, bạn không biết khối lượng, lực ma sát, và cũng khó biết mô hình đã từng xem cảnh tương tự hay chưa. Trong một thế giới 2D tự dựng thì biết hết. Tác giả có thể đổi riêng từng yếu tố, chia dữ liệu theo ý muốn, tăng dần cỡ mô hình và lượng dữ liệu, rồi xem ba mức kiểm tra thay đổi ra sao.

Khi cần trích con số cụ thể, hãy mở bài báo gốc để lấy đúng thước đo và đúng phiên bản. Từ đây trở đi, các ví dụ là của khóa học, nhằm luyện cho bạn cách thiết kế phép thử.

## W6.3 | Hai học sinh, một bài toán chuyển động đều

Mô hình chép láng giềng thua khi ra ngoài. Câu hỏi tự nhiên là mô hình nào thì thắng, và nhờ đâu. Ta cho hai "học sinh" cùng học một quy luật rất đơn giản. Học sinh thứ nhất nhớ các ví dụ và lấy trung bình 5 ví dụ gần nhất. Học sinh thứ hai tin rằng đáp án là một công thức bậc nhất và đi tìm hệ số. Trong lớp, hai bạn điểm ngang nhau. Hãy xem chuyện gì xảy ra khi đề thi ra ngoài phạm vi.

[[13 code]]
.title Chuyển động đều: nhớ ví dụ hay tìm công thức?
.prompt Vị trí sau 10 bước là $x_0+10v$, với vận tốc lúc huấn luyện nằm trong $[1,2]$. Hãy so mô hình lấy trung bình 5 ví dụ gần nhất với hồi quy tuyến tính, tại $v=1{,}5$ (trong miền) và $v=4{,}0$ (ngoài miền). Đoán trước đáp án của mô hình thứ nhất ở $v=4$.
.explain Ở $v=1{,}5$ đáp án đúng là $17{,}0$, hai mô hình cho $17{,}1$ và $17{,}0$. Ở $v=4{,}0$ đáp án đúng là $42{,}0$: mô hình nhớ ví dụ chỉ cho $21{,}9$ vì láng giềng nhanh nhất của nó cũng chỉ tới $v=2$, còn hồi quy vẫn cho $42{,}0$. Hồi quy thắng vì quy luật thật đúng là bậc nhất, tức nó được trao sẵn một giả định đúng.
[[/]]

## W6.4 | Rút ra được gì, và chưa rút ra được gì?

- **Về bài báo:** kết luận gắn với các mô hình, lượng dữ liệu, ngân sách huấn luyện và cách chia tập đã thử. Nó không nói rằng mọi mô hình video đều bất khả.
- **Về dữ liệu:** nhiều dữ liệu và dữ liệu phủ rộng là hai chuyện khác nhau. Cái nào quan trọng hơn còn tùy bài toán và loại mô hình.
- **Về kiến thức cài sẵn:** đưa quy luật vật lý hoặc trình mô phỏng vào mô hình có thể giúp, miễn là giả định đúng và phép đo đủ sạch.
- **Về LLM:** câu hỏi về độ phủ, cách chọn mẫu và cách đánh giá thì giống nhau. Nhưng kết quả trên video 2D không đủ để kết luận gì về trần năng lực của RL với phần thưởng kiểm chứng được (RLVR).

## W6.5 | Đổi một thứ mỗi lần

Giả sử mô hình của bạn trượt bài kiểm tra ngoài miền, và bạn muốn biết vì sao. Nếu bạn vừa tăng vận tốc, vừa đổi màu, vừa đổi hình dạng thì không ai trả lời được. Huấn luyện với $v\in[1,2]$ rồi hỏi $v=4$, giữ hình và màu quen thuộc, là kiểm khả năng ngoại suy vận tốc. Hỏi hình vuông màu đỏ khi trước đó chỉ thấy hình tròn đỏ và hình vuông xanh là kiểm khả năng ghép. Vì vậy, hãy lập bảng miền giá trị của từng yếu tố và chốt cách chia **trước** khi huấn luyện.

Trở lại ví dụ chuyển động đều với $x_0=2$, $v=4$. Sau 10 bước vị trí thật là $2+10\times4=42$. Nếu láng giềng gần nhất có $x_0=2$, $v=2$ thì mô hình chép ví dụ sẽ trả lời $2+10\times2=22$. Mô hình bậc nhất $y=w_0x_0+w_1v+b$ có thể tìm ra $w_0=1$, $w_1=10$, $b=0$, viết gọn là $[1,10,0]$, và trả lời đúng. Nhưng nếu quy luật thật là phi tuyến, cũng mô hình bậc nhất ấy sẽ ngoại suy sai một cách rất tự tin. "Học theo quy luật" chỉ tốt khi quy luật nó tin là đúng.

Còn chấm điểm bằng gì? Hãy đo trên trạng thái: vận tốc có đổi khi không có lực không, động lượng của hệ kín lệch bao nhiêu, vật ở đâu sau va chạm. Một video trông thật vẫn có thể giấu sai lệch nhỏ cộng dồn theo thời gian. Mỗi định luật lại có điều kiện áp dụng, và ta sẽ xem kỹ ở W6.8.

## W6.6 | Một kết quả thí nghiệm nói được tới đâu?

Đọc xong bài báo, người ta dễ tóm tắt bằng một câu gọn: "AI sinh video không hiểu vật lý." Câu ấy nói nhiều hơn dữ liệu cho phép. Dữ liệu nói về một số họ mô hình, một số ngân sách huấn luyện và một thế giới 2D. Cả khi mô hình trượt lẫn khi nó đỗ, bạn đều phải nói rõ mình định nghĩa "hiểu vật lý" bằng phép đo nào.

Sora là một phần lý do khiến câu hỏi này được quan tâm. Tuy vậy, không thể lấy kết quả của mô hình 2D trong phòng thí nghiệm gán cho một sản phẩm thương mại chưa được thử cùng cách. Các đường cong tương tác và ví dụ láng giềng gần nhất trong bài học này cũng chỉ là minh họa, không trích từ bảng số của bài báo.

## W6.7 | Có khi mô hình sai vì đề bài thiếu dữ kiện

Hai chiếc hộp giống hệt nhau nằm yên trên sàn. Một chiếc nặng 1 kg, chiếc kia 2 kg. Bạn xem video hai chiếc hộp nằm yên bao lâu cũng không phân biệt được chúng. Giờ ta đẩy mỗi hộp bằng lực 2 N, bỏ qua ma sát. Theo $a=F/m$, hộp nhẹ tăng tốc $2\ \text{m/s}^2$, hộp nặng tăng tốc $1\ \text{m/s}^2$.

Mô hình chỉ được xem đoạn đứng yên thì không cách nào chắc chắn đoán đúng cho cả hai. Lỗi ở đây là **thiếu thông tin**, thêm bao nhiêu video hộp đứng yên cũng không chữa được. Tấm ảnh quả bóng ở W1.8 cũng vậy, chỉ khác là ở đó thứ bị che là vận tốc, còn ở đây là khối lượng. Vận tốc theo chiều sâu hay lực bên ngoài cũng có thể bị che như vậy. Muốn khắc phục, ta cho xem thêm lịch sử, cho phép tác động thử, hoặc để mô hình đưa ra một phân phối các khả năng.

Vì thế, trước khi nói "mô hình vi phạm định luật Newton", hãy hỏi hai câu. Lực có được cho mô hình biết không? Khối lượng có suy ra được từ những gì nó đã xem không? Nếu câu trả lời là không, một dự đoán duy nhất bị sai chưa nói lên điều gì. Điều đáng chấm là mô hình có bày tỏ được sự không chắc chắn hay không.

## W6.8 | Định luật nào cũng có điều kiện đi kèm

Đề bài đủ dữ kiện rồi thì vẫn còn một chỗ dễ kết tội oan: chính bộ chấm. Có người viết quy tắc "động năng thay đổi thì trừ điểm". Bộ chấm ấy sẽ trừ điểm cả một quả bóng rơi hoàn toàn đúng. Khi rơi, động năng tăng vì thế năng giảm, và cơ năng vẫn bảo toàn. Vậy trước khi chấm, phải biết định luật áp dụng khi nào:

- Vận tốc không đổi chỉ khi tổng lực bằng 0, xét trong hệ quy chiếu quán tính, tức góc nhìn của người không bị tăng tốc.
- Động lượng (khối lượng nhân vận tốc) của **cả hệ** bảo toàn khi không có xung lực từ bên ngoài. Động lượng của riêng một vật thì đổi khi nó va vào vật khác.
- Động năng bảo toàn trong va chạm đàn hồi, còn va chạm nói chung thì không.

Ta thử với số. Hai vật cùng khối lượng $m=1$, vận tốc trước va chạm là $u=(2,0)$. Động lượng bằng $1\times2+1\times0=2$, động năng bằng $\tfrac12\times2^2=2$. Mô hình đưa ra hai phương án:

- $v=(0,2)$: động lượng $2$, động năng $2$. Khớp với va chạm đàn hồi.
- $v=(1,1)$: động lượng vẫn $2$, nhưng động năng $\tfrac12+\tfrac12=1$. Sai nếu đề bài nói đàn hồi hoàn toàn, nhưng hợp lý nếu hai vật dính vào nhau.

Nếu chỉ kiểm động lượng, hai phương án ngang điểm. Một đại lượng bảo toàn không đủ để xác định toàn bộ chuyển động.

## W6.9 | Sai số đến từ mô hình hay từ cây thước?

Muốn kiểm động lượng thì phải có vận tốc, mà video không ghi sẵn vận tốc. Ta phải tìm vị trí vật ở hai khung hình rồi lấy hiệu chia cho thời gian, và phép đo vị trí nào cũng có sai số. Gọi $\sigma_x$ là độ lệch chuẩn của sai số vị trí, độc lập giữa hai khung, và $\Delta t$ là khoảng cách giữa hai khung. Hai sai số độc lập thì phương sai cộng lại, kể cả khi ta lấy hiệu, nên hiệu có phương sai $\sigma_x^2+\sigma_x^2=2\sigma_x^2$. Chia một số cho $\Delta t$ thì phương sai của nó chia cho $\Delta t^2$:

$$\operatorname{Var}(\text{sai số vận tốc})=\frac{2\sigma_x^2}{\Delta t^2}$$

Với $\sigma_x=0{,}01$ m và $\Delta t=0{,}1$ s, phương sai là $2\times0{,}0001/0{,}01=0{,}02\ (\text{m/s})^2$. Vị trí chỉ lệch cỡ một xentimét mà vận tốc đã lệch cỡ $0{,}14$ m/s. Điều trái trực giác là quay nhiều khung hình hơn mỗi giây, với cùng sai số vị trí, lại làm vận tốc tức thời **nhiễu hơn**, vì $\Delta t$ nhỏ đi.

:::slow Trừ đi sao nhiễu không bớt?
Cho mỗi lần đo lệch $+1$ hoặc $-1$ xentimét, may rủi như tung đồng xu. Phương sai của một lần đo là $1$. Lấy lần sau trừ lần trước, có bốn khả năng đều nhau: $0$, $+2$, $-2$, $0$. Bình phương rồi lấy trung bình: $(0+4+4+0)/4=2$.

Gấp đôi chứ không triệt tiêu. Phép trừ chỉ xóa được sai số khi hai lần đo lệch **giống nhau**, ví dụ cây thước dán lệch một đoạn cố định.
:::

Do đó, hãy thử cây thước trước khi thử mô hình. Chạy bộ dò vị trí trên video từ trình mô phỏng, nơi biết trước đáp án, để biết nó nhiễu bao nhiêu và hỏng khi nào, chẳng hạn khi vật bị che. Bản thân trình mô phỏng cũng có sai số do chia thời gian thành bước: giảm bước xuống và xem kết quả có hội tụ không.

Ngưỡng đỗ trượt cũng cần đơn vị và thang đo. Lệch $0{,}1$ m là nhiều với vật đi $0{,}2$ m, và không đáng kể với vật đi 100 m. Nếu bạn dùng sai số tương đối, hãy nói rõ xử lý thế nào khi mẫu số gần 0.

## W6.10 | Những cặp video chỉ khác nhau đúng một điểm

Đề đủ dữ kiện, định luật đúng điều kiện, thước đã kiểm: giờ mới tới lúc ra đề. Liệt kê các yếu tố: vận tốc, khối lượng, hình dạng, màu, ma sát, góc máy, độ dài video. Với từng yếu tố, ghi miền lúc huấn luyện và miền lúc kiểm tra. Bảng này cho thấy ngay đâu là tổ hợp mới (từng yếu tố vẫn trong miền cũ), đâu là ngoại suy (như vận tốc từ $[1,2]$ lên 4).

Tiếp theo, tạo các cặp video chỉ khác nhau một yếu tố. Đổi màu quả bóng, giữ nguyên mọi thứ: quỹ đạo phải **không đổi**. Giữ hình ảnh, đổi khối lượng hoặc lực: quỹ đạo phải **đổi đúng hướng và đúng mức**. Loại thứ nhất kiểm mô hình có bị vẻ ngoài đánh lừa không, loại thứ hai kiểm nó có phản ứng với nguyên nhân thật không. Thiếu loại thứ hai, một mô hình luôn trả lời giống nhau cũng qua được bài thử.

Có một cái bẫy: màu chỉ là chuyện trang trí khi trình mô phỏng quy định như thế. Nếu trong thế giới ấy màu đỏ nghĩa là bề mặt trơn, quỹ đạo *phải* đổi theo màu. Hãy thiết kế phép thử theo cách dữ liệu được sinh ra, đừng theo cảm giác của mắt.

:::far Cùng mẹo ấy, dùng để thử một bộ chấm
Lấy một lời giải toán. Thêm vào một câu xã giao: điểm của bộ chấm nên đứng yên. Trả lại như cũ rồi đổi đáp số thành sai: điểm phải tụt. Câu xã giao là "màu quả bóng", đáp số là "khối lượng". B6 sẽ kể về những reward model hơi thích câu dài, tức là trượt ngay phép thử đầu. Với bộ chấm của mình, bạn xếp yếu tố nào vào nhóm "màu", và ai là người quyết định?
:::

## W6.11 | Đừng chấm bằng mẫu đẹp nhất

Mỗi câu hỏi nên được mô hình trả lời mấy lần, và lấy lần nào để chấm? Khi trạng thái đã biết và thế giới là tất định, chỉ có một tương lai đúng, nên đo khoảng cách quỹ đạo là hợp lý. Khi điều kiện đầu bị che hoặc thế giới có ngẫu nhiên, nhiều tương lai cùng hợp lệ. Mẫu sinh ra không trùng với điều đã xảy ra thì chưa chắc là sai. Nhưng một mô hình đoán mọi thứ đều có thể cũng không đáng được điểm, dù trong đống dự đoán ấy có một cái đúng. Ta cần thước đo dành cho dự báo xác suất, kiểu log-loss ở IT3: rải xác suất khắp nơi cũng mất điểm, mà chắc nịch vào chỗ sai thì mất nhiều hơn.

Hãy cẩn thận với các buổi trình diễn. Chất lượng trung bình, xác suất vi phạm vật lý và "mẫu tốt nhất trong $K$ mẫu" là ba con số khác nhau. Con số thứ ba là anh em với pass@k ở R28: thử càng nhiều lần thì càng dễ có một lần đẹp. Sinh $K$ video rồi chọn cái đẹp nhất, sau đó so với mô hình khác chỉ sinh một, là so hai ngân sách khác nhau. Báo cáo nên ghi $K$, seed, số mẫu hỏng, độ tin cậy của bộ dò và cách xử lý khi vật biến mất giữa chừng.

## W6.12 | Phép thử cuối: có dùng để lập kế hoạch được không?

Nếu mục đích là điều khiển, cách kiểm trực tiếp nhất là đặt mô hình vào một bộ lập kế hoạch cố định, để nó so các hành động, rồi xem kết quả trong trình mô phỏng hoặc trên robot thật. Hai mốc so sánh giúp đọc kết quả, cũng là hai mốc ta đã đặt quanh MuZero ở W3.15. So với bộ lập kế hoạch dùng trình mô phỏng chính xác, bạn biết mô hình làm mất bao nhiêu điểm. So với policy không lập kế hoạch, bạn biết việc tìm kiếm giúp được bao nhiêu. Giữ nguyên dữ liệu, lượng tính toán và số lần chọn, đồng thời để ý những vùng mà bộ lập kế hoạch lợi dụng chỗ mô hình sai.

Kết quả có thể gây bất ngờ theo cả hai chiều. Mô hình giữ đúng vài định luật vẫn có thể nhầm vật này với vật kia hoặc sai thời điểm, làm kế hoạch đổ vỡ. Ngược lại, điều khiển tốt trong một nhiệm vụ hẹp chưa cho thấy mô hình nắm mọi quy luật.

Bài tập cuối: hãy viết một phiếu thử trước khi chạy bất cứ thứ gì. Phiếu gồm giả thuyết, biến quan sát được và biến bị che, yếu tố được đổi, miền huấn luyện và kiểm tra, thước đo kèm đơn vị, độ không chắc chắn, và kết quả nào thì coi là thất bại.

[[41 code]]
.title W6 · Tính tay: va chạm, khối lượng ẩn và nhiễu đo
.prompt Trước khi chạy, hãy tính: động lượng và động năng trước va chạm và của hai phương án ở W6.8; gia tốc của hai hộp ở W6.7; phương sai của vận tốc ở W6.9. Sau đó thử giảm $\Delta t$ một nửa và đoán phương sai mới.
.explain Trước va chạm là $(2,2)$, phương án đàn hồi $(2,2)$, phương án kia $(2,1)$. Gia tốc là $2$ và $1\ \text{m/s}^2$. Phương sai là $0{,}02\ (\text{m/s})^2$; giảm $\Delta t$ một nửa thì nó tăng gấp bốn. Đây là các ví dụ cơ học do bài đặt ra, không phải thí nghiệm của PhyWorld.
[[/]]

[[42 summary]]
.items
- PhyWorld là thí nghiệm có kiểm soát về ba mức kiểm tra: cùng phân phối, tổ hợp mới và ngoài miền giá trị. Kết luận của nó gắn với những gì đã được thử.
- Dấu hiệu "học theo ca đã gặp" là một cách diễn giải có dữ liệu ủng hộ, chưa phải lời khẳng định về thuật toán bên trong hay giới hạn vĩnh viễn.
- Trước khi kết tội mô hình, hãy loại trừ ba thủ phạm khác: thông tin bị che, định luật dùng sai điều kiện, và nhiễu của phép đo hoặc của trình mô phỏng.
- Video trông thật, tuân theo vật lý và giúp lập kế hoạch là những chuyện khác nhau, mỗi chuyện cần một phép đo riêng.
[[/]]

[[43 reflist]]
[[/]]

[[44 quiz]]
.qs
Q: Kết quả ngoài miền của PhyWorld áp dụng cho phạm vi nào?
*A) Các mô hình, quy mô, cách chia tập và thước đo đã được thử.
B) Mọi kiến trúc trong tương lai, kể cả loại chưa ai thử.
C) Mọi loại RL với phần thưởng kiểm chứng được, ở mọi lĩnh vực.
D) Bất kỳ sản phẩm sinh video thương mại nào.
E: Thí nghiệm cho biết chuyện gì xảy ra trong thiết lập của nó. Muốn nói về một mô hình hay môi trường khác thì phải có thí nghiệm tương ứng.

Q: Ví dụ láng giềng gần nhất và hồi quy tuyến tính trên chuyển động đều cho ta thấy điều gì?
A) Mô hình diffusion chắc chắn chạy láng giềng gần nhất ở bên trong.
B) Mô hình tuyến tính học được mọi định luật vật lý.
C) Thêm dữ liệu loại nào cũng không bao giờ giúp ngoại suy.
*D) Giả định cài sẵn trong mô hình quyết định nó ngoại suy ra sao.
E: Hồi quy đúng ở $v=4$ vì quy luật thật vốn là bậc nhất. Với quy luật phi tuyến, nó cũng sẽ sai. Ví dụ này không nói gì về bên trong mô hình video.

Q: Dựa vào đâu để xếp một phép thử vào loại cùng phân phối, tổ hợp mới hay ngoài miền?
A) Dựa vào việc video sinh ra trông có đẹp không.
B) Dựa vào nhãn, vì mọi bài báo dùng ba từ này giống nhau.
*C) Dựa vào miền của từng yếu tố và cách chúng được ghép lúc huấn luyện.
D) Chỉ có loại ngoài miền mới là lệch phân phối.
E: Tổ hợp mới giữ từng yếu tố trong miền cũ nhưng đổi cách ghép, nên nó cũng là một kiểu lệch phân phối. Muốn biết rõ, phải xem bảng yếu tố chứ không xem nhãn.

Q: Bài báo tìm thấy dấu hiệu mô hình "học theo ca đã gặp". Nên hiểu điều này thế nào?
A) Từ nay không cần các phép thử có kiểm soát nữa.
*B) Đó là cách diễn giải được các phép thử của bài báo ủng hộ.
C) Mọi mạng nơ-ron đều có mã nguồn giống láng giềng gần nhất.
D) Mọi mô hình video chỉ ghi nhớ nguyên từng khung hình.
E: Hành vi trông giống dựa vào ca gần nhất không cho biết mạng tính toán bằng thuật toán nào, và cũng chưa nói gì về các mô hình khác.

Q: Video trông thật, tuân theo vật lý và giúp lập kế hoạch: đo một cái có thay được hai cái kia không?
*A) Không, mỗi chuyện cần thước đo riêng với giả định rõ ràng.
B) Có, vì video đẹp thì hành động chọn theo nó cũng tối ưu.
C) Có, chỉ cần một đại lượng bảo toàn là đủ biết mọi trạng thái sau đó đúng.
D) Có, vì loss trên điểm ảnh đã bao gồm cả ba.
E: Video có thể rất đẹp mà sai vận tốc, hoặc giữ đúng động lượng mà nhầm vật. Bộ lập kế hoạch lại cần đúng những chi tiết liên quan tới nhiệm vụ.

Q: Hai vật khối lượng 1, vận tốc trước va chạm $(2,0)$, sau va chạm $(1,1)$. Động lượng và động năng thay đổi thế nào?
A) Cả hai đều giữ nguyên.
B) Động lượng giảm một nửa, động năng giữ nguyên.
C) Kết quả này vi phạm mọi định luật va chạm.
*D) Động lượng vẫn là 2, động năng giảm từ 2 xuống 1.
E: Kết quả này không thể là va chạm đàn hồi hoàn toàn, nhưng hợp lý với va chạm mà hai vật dính vào nhau. Vì thế chỉ kiểm động lượng là chưa đủ.

Q: Hai hộp đứng yên trông giống hệt nhau, nặng 1 kg và 2 kg. Đẩy mỗi hộp bằng lực 2 N thì gia tốc là bao nhiêu?
A) Cả hai bằng 0, vì video cho thấy chúng đứng yên.
B) Không có gì phải phân vân, vì vật lý là tất định.
*C) $2$ và $1\ \text{m/s}^2$, và đoạn video đứng yên không cho biết hộp nào nặng.
D) Cả hai bằng $2\ \text{m/s}^2$, vì trông giống nhau.
E: $a=F/m$ cho $2/1$ và $2/2$. Vật lý tất định nhưng khối lượng bị che, nên mô hình chỉ xem đoạn đứng yên không thể chắc chắn.

Q: Sai số vị trí độc lập có $\sigma_x=0{,}01$ m, hai khung cách nhau $0{,}1$ s. Phương sai của vận tốc đo được là bao nhiêu?
A) 0, vì quỹ đạo của trình mô phỏng là tất định.
*B) $0{,}02\ (\text{m/s})^2$
C) $0{,}0001\ (\text{m/s})^2$
D) $2\ \text{m}^2$
E: $2\sigma_x^2/\Delta t^2=2\times0{,}0001/0{,}01=0{,}02$. Quỹ đạo thật không ngẫu nhiên, nhưng phép đo thì có, và chia cho $\Delta t$ nhỏ làm nhiễu lớn lên.

Q: Ta đổi màu vật và yêu cầu quỹ đạo giữ nguyên. Phép thử này hợp lệ khi nào?
*A) Khi trong thế giới đang mô phỏng, màu không ảnh hưởng tới chuyển động.
B) Luôn hợp lệ, kể cả khi màu quy định ma sát.
C) Khi mô hình đủ lớn thì không cần giả định nào.
D) Khi đổi màu cũng đồng thời đổi khối lượng và lực.
E: Phép thử phải dựa vào cách dữ liệu được sinh ra. Nếu màu quyết định ma sát, một mô hình tốt phải cho quỹ đạo khác đi.
[[/]]
