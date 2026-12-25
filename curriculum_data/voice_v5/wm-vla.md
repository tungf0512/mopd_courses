@lesson wm-vla | W5 | Embodied AI & Vision-Language-Action (VLA)
@sig meaning.h3.p.anim.conceptlab.h3.p.ul.key.h3.p.p.viz.code.h3.cards2.p.h3.p.h3.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Từ câu lệnh tới cánh tay robot: các mô hình Vision-Language-Action
@short
Robot nghe lời: mô hình VLA
@lede
"Nhấc giúp tôi chiếc cốc đỏ." Với bạn, câu này đủ rõ. Với robot, nó phải biến thành những con số có đơn vị, có hệ tọa độ, gửi đi nhiều lần mỗi giây. Bài này đi theo chặng đường từ câu nói tới chuyển động.
@studio
- Một bạn nói: "Hai robot đều nhận vector 7 chiều nên trộn dữ liệu được ngay, và đã dự đoán theo chunk thì thôi dùng diffusion." Bạn sẽ gỡ hai nhầm lẫn này thế nào?
- Tự tính lại ba kết quả: quãng đường $0{,}005$ m, hai khoảng thời gian $0{,}5$ và $0{,}1$ giây, và vì sao dự đoán bằng 0 lại tối ưu theo MSE khi có hai cách đi $\pm1$.
- Lập bảng kiểm cho một thí nghiệm nhiều robot: đơn vị và hệ tọa độ, bộ thống kê chuẩn hóa, trọng số từng nguồn, độ trễ phản hồi, số lần thất bại và số lần người phải can thiệp.
@body

[[0 meaning]]
.why Các mô hình VLA mang hiểu biết từ ảnh và ngôn ngữ vào việc điều khiển robot. Muốn dùng được chúng, bạn phải biết một hành động gồm những con số gì, đo bằng đơn vị nào, thực hiện nhanh tới đâu. Rất nhiều thất bại của robot nằm ở những chi tiết ấy, trước cả khi bàn tới kiến trúc mạng.
.learn
- Phân biệt mô hình VLA, mô hình môi trường có hành động và bộ điều khiển cấp thấp.
- Kiểm tra đơn vị, hệ tọa độ, chuẩn hóa, và tính được khoảng thời gian robot chạy mà không nhìn lại.
- Giải thích vì sao lấy trung bình hai cách làm đúng có thể ra một cách làm sai.
- Thiết kế cách lấy mẫu từ nhiều robot, cách đánh giá trong vòng kín và cách so chi phí với chất lượng.
.pre O2 về bắt chước và chuyện lấy trung bình hai hướng đi; O6 về trọng số dữ liệu; W1 về mô hình môi trường; SF2 về phần nào của chuỗi được giám sát. N4 sẽ dạy diffusion từ đầu.
.next W6 thử xem mô hình sinh video có nắm quy luật vật lý không; R17 về chi phí và ràng buộc, thứ robot thật không né được; A5 về ranh giới giữa agent và môi trường.
[[/]]

## W5.1 | Dạy robot bằng cách làm mẫu

Cách tự nhiên nhất để dạy robot là làm mẫu cho nó xem. Người điều khiển cánh tay nhấc cốc vài trăm lần, ta ghi lại ảnh và hành động, rồi huấn luyện mạng đoán hành động từ ảnh. Đó chính là behavior cloning (BC) ở O2, với trạng thái là ảnh camera và hành động là lệnh cho cánh tay.

Chỗ khó cũng là chỗ khó cũ. Robot tự làm thì lệch một chút, rơi vào một tư thế mà người làm mẫu chưa từng gặp, rồi từ đó lệch thêm. Phương pháp DAgger xử lý bằng cách để robot tự chạy, rồi hỏi chuyên gia "ở chỗ này thì nên làm gì?". Cách này đem về thông tin mới, nên không còn là học từ một bộ dữ liệu cố định nữa.

Một hướng khác là giảm số lần phải quyết định. Với **action chunking**, mỗi lần nhìn, robot dự đoán cả một đoạn hành động thay vì một bước. Đổi lại, chuyển động chưa chắc mượt và sai số vẫn có thể cộng dồn. Ngay từ đây, hãy tách hai con số: dự đoán bao nhiêu bước, và thực hiện bao nhiêu bước trước khi nhìn lại.

[[3 anim]]
% scene=vla id=anim-wm-vla-1
.lens Đổi số bước robot làm sau mỗi lần nhìn, rồi xem nó mất bao lâu mới nhận ra vật đã bị dời đi.
[[/]]

[[4 conceptlab]]
% model=model_bias id=wm-vla-lab-1
.lens Nếu robot được luyện trong một mô hình môi trường học được, nó có thể tìm ra chỗ mô hình lạc quan sai. Ví dụ hai hành động này chỉ cho thấy khoảng cách giữa điểm mô hình hứa và điểm thật, không mô phỏng một VLA hay va chạm thật.
[[/]]

## W5.2 | Khi mô hình ngôn ngữ học cách cử động

Một mạng học từ vài trăm lần làm mẫu biết nhấc đúng chiếc cốc ấy, nhưng chưa chắc hiểu "đồ uống" hay "cái ở bên trái". Mô hình ngôn ngữ và thị giác thì đã học những khái niệm đó từ web. VLA nối hai bên lại: nhận ảnh camera và câu lệnh, trả ra hành động. Bốn cái tên sau hay được nhắc tới:

- **RT-1** là một Transformer điều khiển robot, biểu diễn hành động dưới dạng rời rạc. Kết quả của nó gắn với loại robot, dữ liệu quan sát và tần số điều khiển trong bài báo.
- **RT-2** tiếp tục huấn luyện một mô hình ngôn ngữ và thị giác trên cả dữ liệu robot lẫn dữ liệu web, và viết hành động dưới dạng token. Bài báo quan sát thấy hiểu biết ngữ nghĩa chuyển được sang một số nhiệm vụ của họ, chưa phải sang mọi kỹ năng mới.
- **Open X-Embodiment** gộp hơn một triệu quỹ đạo từ 22 loại robot về chung một định dạng, kèm nghiên cứu mô hình trên đó. Chuẩn hóa hành động và ý nghĩa của từng loại robot vẫn phải xử lý riêng.
- **OpenVLA bản gốc (2024)** có 7B (bảy tỉ) tham số, dùng Llama 2 cùng đặc trưng ảnh ghép từ DINOv2 và SigLIP, huấn luyện trên 970 nghìn lần làm mẫu theo bài báo. Các bản sau với hành động liên tục hoặc nén token là những công thức khác.

:::key Viết hành động thành token thì được gì?
Khi hành động là token, ta dùng lại được nguyên khung mô hình ngôn ngữ cùng một phần hiểu biết nó đã học. Đổi lại, ta vẫn cần dữ liệu robot, chuẩn hóa hành động và cách dịch token thành lệnh cho bộ điều khiển. Sau khi tinh chỉnh, mô hình cũng có thể quên bớt những gì nó từng biết.
:::

## W5.3 | DeeR-VLA: việc dễ thì nghĩ ít

Mượn khung mô hình ngôn ngữ cũng là mượn luôn cái giá phải chạy nó, nhiều lần mỗi giây. Mà đưa tay qua khoảng trống khác hẳn với luồn chìa vào ổ khóa, nên không phải khoảnh khắc nào cũng cần cả mô hình lớn. DeeR-VLA (Yang Yue và cộng sự) đặt nhiều lối ra ở các tầng khác nhau. Khi tiêu chí dừng được thỏa, mô hình trả lời sớm và bỏ qua các tầng còn lại.

Trên CALVIN, một bộ bài thử tay máy làm theo câu lệnh trong mô phỏng, bài báo báo cáo giảm 5,2 tới 6,5 lần lượng tính toán của phần **LLM** và giảm 2 tới 6 lần bộ nhớ GPU của phần LLM, với chất lượng theo cách so sánh của tác giả. Hãy để ý chữ "phần LLM". Một robot thật còn tốn thời gian cho bộ mã hóa ảnh, bộ điều khiển và truyền dữ liệu, nên tính toán giảm 6 lần chưa có nghĩa là phản ứng nhanh hơn 6 lần hay tốn điện ít hơn 6 lần. Cũng đừng coi mọi nhiệm vụ đều phần lớn là dễ, hay coi một điểm tự tin là đủ để dừng sớm an toàn.

[[12 viz]]
% id=deer
[[/]]

[[13 code]]
.title Thoát sớm tiết kiệm được bao nhiêu?
.prompt Giả sử phần lớn tình huống là dễ. Hãy ước lượng lượng tính toán trung bình khi cho phép thoát sớm, so với luôn chạy hết mô hình (8 đơn vị), rồi tính hệ số tiết kiệm. Thử tăng ngưỡng tự tin và đoán trước kết quả.
.explain Mã in ra trung bình khoảng $1{,}31$ đơn vị, tức tiết kiệm khoảng $6{,}1$ lần. Con số này gần với bài báo chỉ là tình cờ: phân phối độ khó, công thức độ tự tin và chi phí mỗi lối ra đều do bài này tự đặt. Hãy dùng nó để hiểu cách tính trung bình, đừng xem như kết quả của DeeR-VLA.
[[/]]

## W5.4 | Ba câu hỏi độc lập khi thiết kế đầu ra

Đọc các bài báo về robot, bạn sẽ gặp những câu kiểu "dùng token hay dùng chunk hay dùng diffusion?". Câu hỏi ấy trộn ba lựa chọn khác nhau. Tách chúng ra thì dễ so sánh hơn nhiều.

[[15 cards2]]
.cards
- Rời rạc hay liên tục? :: Hành động được chia thành các ô rồi gọi bằng token, hay giữ nguyên là số thực. Chia ô thì phải nói rõ cách cắt ngưỡng, đơn vị và cách dịch ngược.
- Một bước hay cả đoạn? :: Mỗi lần nhìn, policy dự đoán một hay nhiều hành động. Số bước thực hiện có thể ít hơn số bước dự đoán. ACT là một công thức dự đoán theo đoạn.
- Phân phối dạng nào? :: Hồi quy ra một giá trị, sinh từng token, dùng biến ẩn, hoặc diffusion và flow. Mỗi cách giữ được mức độ đa dạng khác nhau, và đều có thể kết hợp với dự đoán theo đoạn.
[[/]]

Câu hỏi thứ ba hay bị xem nhẹ. Nếu mô hình chỉ đưa ra một giá trị và học bằng sai số bình phương trung bình (MSE), nó sẽ học trung bình của các cách làm. W5.11 sẽ cho thấy trung bình của hai đường vòng quanh vật cản lại đâm thẳng vào vật cản. Một mô hình giữ được nhiều cách làm sẽ tránh chuyện đó nếu học đúng, còn an toàn và khả thi thì vẫn phải kiểm riêng.

## W5.5 | Vì sao dữ liệu robot đắt đến thế?

Chọn đầu ra kiểu nào thì cũng phải có dữ liệu để học, và ở đây robot thiệt thòi so với LLM. Văn bản thì ta có cả Internet. Còn mỗi lần làm mẫu của robot cần một robot thật, một người điều khiển, ảnh và lệnh ghi đồng bộ, cùng thông tin về chính robot ấy. Vì thế người ta tìm nguồn bổ sung, và nguồn nào cũng thiếu một thứ:

- Video con người cho thấy cách làm, nhưng không kèm lệnh cho động cơ.
- Trình mô phỏng cho nhiều dữ liệu, nhưng va chạm trong đó chưa chắc giống ngoài đời.
- Dữ liệu từ nhiều robot rất đa dạng, nhưng chỉ có ích khi ý nghĩa của hành động được thống nhất.
- Mô hình ngôn ngữ và thị giác cho hiểu biết về đồ vật, chứ chưa biết cử động.

## W5.6 | Sau khi bắt chước xong, dùng RL để giỏi thêm

Bắt chước thường chỉ đưa robot tới gần trình độ người làm mẫu, cũng như SFT đưa LLM tới gần người viết đáp án. RL cho nó cơ hội tự thử và sửa, với kinh nghiệm lấy từ robot thật, trình mô phỏng hoặc mô hình môi trường học được. Mỗi nguồn có vùng phủ và sai số riêng.

Ở robot, vài khó khăn trở nên rất cụ thể: phần thưởng thưa, ai đó phải xếp đồ lại sau mỗi lần thử, va chạm có thể làm hỏng máy, và kỹ năng cũ có thể bị quên. Không phải VLA nào cũng đi theo một con đường tiền huấn luyện, SFT rồi RL, và tinh chỉnh thêm cũng không bảo đảm robot giỏi hơn ngoài những gì đã được dạy.

## W5.7 | Token 128 nghĩa là gì, và một giây nhìn được mấy lần?

Giả sử mô hình in ra token 128. Đó là vị trí khớp, vận tốc, mô-men xoắn hay một độ dời? Tự token không trả lời được, cũng như ID 128 của hai tokenizer là hai mẩu chữ khác nhau. Phải dịch ngược theo đúng bộ thống kê, đúng robot và đúng hệ tọa độ của tập dữ liệu. Nếu lúc huấn luyện độ dời tính theo hệ của camera mà lúc dùng lại hiểu là hệ của căn phòng, lệnh vẫn đúng định dạng, còn tay robot đi sai hướng.

Việc chia ô cũng làm mất chút độ chính xác, và ta tính được mất bao nhiêu. Chia đều khoảng $[-1,1]$ thành 256 ô thì mỗi ô rộng $2/256=0{,}0078125$. Nếu dịch ngược về tâm ô, sai số mỗi chiều tối đa là nửa ô, khoảng $0{,}00390625$. Gộp 7 chiều, khoảng cách Euclid tối đa là $\sqrt7\times0{,}00390625\approx0{,}01033$. Con số này sống trong tọa độ đã chuẩn hóa, và chưa có nghĩa vật lý chung vì các chiều mang đơn vị khác nhau. Nó cũng chưa tính lỗi nhìn, lỗi của policy hay lỗi hiệu chỉnh robot.

:::slow Nửa ô và $\sqrt7$ từ đâu ra?
Lấy số tròn. Chia đoạn từ 0 tới 8 thành 4 ô, mỗi ô rộng 2, tâm ở 1, 3, 5, 7. Giá trị $2{,}4$ rơi vào ô thứ hai và được đọc lại là 3, lệch $0{,}6$. Tệ nhất là khi nó nằm sát mép ô: lệch 1, đúng nửa ô.

Có hai chiều cùng lệch tệ nhất thì theo Pythagoras, khoảng cách là $\sqrt{1^2+1^2}=\sqrt2$. Bảy chiều cho $\sqrt7$ lần nửa ô.
:::

Nửa sau của câu hỏi là thời gian. Dự đoán đoạn dài giúp gọi mạng ít hơn, nhưng robot phải hành động theo hình ảnh cũ lâu hơn. Tần số 20 Hz là 20 hành động mỗi giây, nên thực hiện liền 10 hành động nghĩa là nửa giây không nhìn lại. Nếu có người đặt tay vào giữa đường trong nửa giây ấy, kế hoạch cũ trở nên nguy hiểm. Trộn các đoạn chồng nhau, hoặc chỉ làm vài bước đầu rồi lập lại kế hoạch, có thể giúp, và cần đo trên bài toán cụ thể.

## W5.8 | Biết cử động chưa phải là biết mô phỏng

W4.8 đã tách hai việc: biết nên làm gì, và biết chuyện gì sẽ xảy ra. VLA đứng về phía thứ nhất. Nó học từ ảnh, câu lệnh, có khi thêm cảm giác khớp và lịch sử, để ra hành động. Nó không cần vẽ được khung hình tiếp theo mà vẫn điều khiển tốt. Chiều ngược lại cũng thế: một mô hình sinh video rất đẹp, nếu không gắn với hành động đã hiệu chỉnh, chưa điều khiển được robot nào. Mô hình môi trường cho điều khiển phải trả lời được "nếu làm khác đi thì sao", và đó là điều ta gặp ở Dreamer (W2) chứ không mặc định có ở mọi VLA.

Cũng nên nhớ rằng ảnh chỉ là một phần của tình huống. Vận tốc khớp, lực tiếp xúc, món đồ bị che đều nằm ngoài khung hình. Câu "nhấc chiếc cốc" lại càng không quy định lực cho từng động cơ. Vì vậy, khi so hai VLA về khả năng tổng quát hóa, hãy tách phần hiểu cảnh và mục tiêu khỏi phần thực thi ở cấp thấp.

## W5.9 | Bảy con số, và một lỗi lệch 20 lần

Một vector 7 chiều thường gồm độ dời vị trí, độ xoay và lệnh cho kẹp, nhưng không phải tập dữ liệu nào cũng định nghĩa giống nhau. Tư thế tuyệt đối, độ dời, vận tốc và mô-men xoắn là những đại lượng khác hẳn.

Hãy xem một lần nhầm đơn vị tốn kém ra sao. Vận tốc $0{,}1$ m/s giữ trong $0{,}05$ giây đưa tay robot đi lý tưởng $0{,}1\times0{,}05=0{,}005$ m, tức nửa xentimét. Nếu bộ điều khiển lại hiểu $0{,}1$ là độ dời tính bằng mét, tay robot lao đi 10 xentimét, lệch 20 lần. Chuẩn hóa dữ liệu không cứu được, vì lỗi nằm ở ý nghĩa của con số.

Hệ tọa độ cũng vậy. Nếu camera xoay $90^\circ$ quanh trục $z$ so với căn phòng, độ dời $(1,0,0)$ theo camera trở thành $(0,1,0)$ theo phòng, với quy ước xoay ta chọn. Còn độ xoay thì không thể cứ cộng từng thành phần như vị trí: phải hợp các phép xoay theo đúng thứ tự.

Cuối cùng, cùng một tư thế đích, bộ điều khiển theo vị trí, theo vận tốc hay theo trở kháng (chỉnh cánh tay cứng hay mềm khi chạm vật) sẽ cho chuyển động khác nhau. Vậy tập dữ liệu cần đi kèm tần số, hệ tọa độ, quy ước xoay, giới hạn của robot và cách đồng bộ thời gian.

## W5.10 | Cùng 256 ô, hai độ chính xác khác nhau

Phép tính nửa ô ở W5.7 dựa trên khoảng đã chuẩn hóa. Đổi về đơn vị thật thì sao? Nếu khoảng gốc là $[-0{,}1;\,0{,}1]$ m, chia 256 ô, nửa ô bằng $0{,}000390625$ m, chưa tới nửa milimét. Cũng 256 ô ấy đặt lên góc xoay sẽ cho một sai số tính bằng độ, và hai sai số này không so với nhau được.

Còn một nguồn sai số nữa mà phép tính trên bỏ qua. Nhiều công thức huấn luyện cắt dữ liệu theo phân vị trước khi chuẩn hóa. Hành động nằm ngoài khoảng bị cắt mất phần thừa, và phần mất ấy có thể lớn hơn nửa ô nhiều.

Độ chính xác là chuyện của trục thứ nhất ở W5.4: rời rạc hay liên tục. Giữ được một hay nhiều cách làm lại thuộc về trục phân phối, và chia ô không làm mất khả năng ấy: policy sinh từng token cũng có thể giữ nhiều cách làm. ACT dự đoán theo đoạn và dùng biến ẩn khi huấn luyện. Diffusion Policy thì kết hợp diffusion trên hành động với việc chỉ thực hiện vài bước rồi lập lại kế hoạch. Đoạn hành động và diffusion rõ ràng đi cùng nhau được.

## W5.11 | Hai cách đều đúng, trung bình lại sai

Chiếc xe ở O2.7 đã lao vào cái cây vì học trung bình. Robot gặp đúng chuyện ấy, và lần này ta viết hẳn hàm loss ra để thấy vì sao không chọn được chỗ khác. Trước mặt robot là một vật cản. Ở đúng tình huống ấy, người làm mẫu đi vòng trái (hành động $-1$) một nửa số lần, vòng phải ($+1$) nửa còn lại. Ta bắt mô hình đưa ra một con số $u$ duy nhất và tính sai số bình phương kỳ vọng:

$$\frac{(u+1)^2+(u-1)^2}{2}=u^2+1$$

Khai triển hai bình phương, $+2u$ và $-2u$ triệt tiêu nhau nên chỉ còn $u^2$ và $1$. Giá trị nhỏ nhất nằm ở $u=0$, tức là đi thẳng vào vật cản. Chọn $\pm1$ thì sai số là 2, còn chọn 0 chỉ là 1. Mô hình đã tối ưu đúng loss ta giao; loss ấy không biết gì về vật cản.

Có hai lối thoát. Một là dùng mô hình giữ được cả hai cách đi. Hai là cho thêm thông tin để biết lúc nào nên đi trái, lúc nào nên đi phải. Giữ được cả hai cách vẫn chưa đủ: robot có thể đổi ý giữa chừng, hoặc trộn hai đoạn hợp lệ thành một đoạn không hợp lệ. Trước khi lấy trung bình, hãy hỏi con số đang được trung bình là lệnh động cơ, tư thế đích hay một biến ẩn, vì hình học của chúng khác nhau.

:::far Forward KL cũng đi vào giữa
Dùng MSE là ngầm giả định nhiễu Gauss (F2), và tối đa likelihood trên dữ liệu là làm nhỏ forward KL từ dữ liệu tới mô hình. Mục 4.13 của [bài 4](lesson:kl) sẽ cho một student Gauss học teacher có hai đỉnh ở $-m$ và $m$: tâm tốt nhất của nó là 0, giữa hai đỉnh, y như robot ở đây. Đổi Gauss thành bảng xác suất trên các ô hành động thì cross-entropy giữ được cả hai đỉnh. Lúc ấy bạn sẽ bốc mẫu, lấy ô cao nhất, hay lại lấy trung bình?
:::

## W5.12 | Nhìn bao xa, làm bao lâu

Nửa giây "mù" ở W5.7 xảy ra vì robot làm hết những gì nó dự đoán. Tách hai con số ra thì tránh được. Gọi $O$ là số quan sát được nhìn, $H$ là số hành động được dự đoán, và $E\le H$ là số hành động được thực hiện trước khi lấy quan sát mới. Với bộ điều khiển 20 Hz, $H=10$, $E=2$, ta có hai khoảng thời gian: dự đoán xa $10/20=0{,}5$ giây, nhưng chỉ chạy "nhắm mắt" $2/20=0{,}1$ giây. Nhìn thấy $H=10$ mà kết luận robot mù trong mười bước là đọc nhầm số.

Độ trễ thật còn lớn hơn $E$ chia cho tần số. Nếu tính toán mất 80 ms và hình ảnh khi tới nơi đã cũ 30 ms, cả hai phải được cộng vào: chạy hết đoạn hai hành động thì robot đang dựa vào cảnh của $0{,}03+0{,}08+0{,}1=0{,}21$ giây trước. Chạy tính toán song song với chuyển động giúp robot không đứng chờ, nhưng hình ảnh vẫn cũ đi.

Vì vậy cần quy định rõ: các đoạn chồng nhau thì trộn thế nào, đoạn quá cũ thì bỏ khi nào, hành động thực hiện lúc nào được ghi giờ ra sao. Khi tỉ lệ thành công thấp, hãy tách bốn nguyên nhân: nhìn sai, dịch hành động sai, lệnh quá cũ, hay tình huống khác lúc huấn luyện.

## W5.13 | Gộp dữ liệu nhiều robot mà không trộn nhầm

Mọi quy ước ở trên đều phải nhân lên khi dữ liệu tới từ nhiều robot. Open X-Embodiment cho chúng một định dạng chung. Định dạng chung nghĩa là các tệp mở được như nhau; đơn vị hành động, góc đặt camera và quy ước kẹp vẫn có thể khác. Vì thế mã chạy OpenVLA chính thức có bước đảo chuẩn hóa theo từng tập dữ liệu. Lấy nhầm bộ thống kê của robot khác, bạn được một hành động đúng kích thước mà sai độ lớn.

Tiếp theo là chuyện robot nào được học nhiều. Phép tính y hệt chuyện bốc theo ván hay theo bước ở W4.11, chỉ thay ván bằng robot. Robot thứ nhất có 1.000 bước, robot thứ hai có 100. Bốc đều theo bước, robot thứ nhất nhận trọng số gấp khoảng 10 lần. Bốc robot trước rồi mới bốc bước, hai robot ngang nhau. Cách nào đúng tùy bạn định dùng mô hình trên robot nào.

Khi chia tập kiểm tra, hãy chia theo buổi thu, theo đồ vật, theo cảnh hoặc theo robot, đúng với điều bạn muốn kiểm. Hai khung hình cạnh nhau gần như giống hệt, nên chia chúng về hai phía thì điểm kiểm tra sẽ đẹp mà không nói gì về robot mới. Biến đổi ảnh để tăng dữ liệu cũng không dạy được robot về những va chạm nó chưa từng gặp.

## W5.14 | Thêm thông tin hay chỉ đổi loss?

Trở lại vấn đề ở W5.1: học từ tình huống của chuyên gia, nhưng phải làm trong tình huống do chính robot gây ra. DAgger bù vào chỗ thiếu bằng cách hỏi chuyên gia ở những nơi robot thật sự đi tới. Bài 3 sẽ dùng lại ý này cho LLM: student tự viết, teacher chấm ngay trên bài student viết. Đó là quyền tiếp cận thêm thông tin, và không phải lúc nào cũng có: tình huống nguy hiểm hoặc không khôi phục lại được thì khó mà hỏi. Nếu bạn chỉ có dữ liệu cố định, đừng tự gán nhãn chuyên gia cho những tình huống chưa ai làm mẫu.

RL cũng thêm thông tin, với sai số của từng nguồn. Bộ chấm tự động có thể nhầm thất bại thành thành công. Trình mô phỏng lệch với vật lý thật. Mô hình học được thì có thể bị robot khai thác chỗ sai. Vì vậy hãy chấm bằng kết quả nhiệm vụ thật trong một ngân sách thời gian, và ghi riêng va chạm, vi phạm ràng buộc, số lần người phải can thiệp và cách robot tự phục hồi. Điểm cao trong mô phỏng chưa phải điểm của robot ngoài đời.

## W5.15 | Đọc một con số tiết kiệm cho đúng

"Nhanh hơn 6 lần" có thể nói về rất nhiều thứ: số phép tính trung bình, bộ nhớ cao nhất, độ trễ ở mức p95, điện năng, hay thời gian xong việc. Một lối thoát sớm rẻ hơn mà khiến robot phải lập lại kế hoạch nhiều hơn có thể chẳng tiết kiệm gì cho cả nhiệm vụ. Điểm tự tin dùng để thoát sớm cũng cần được kiểm xem nó có thật sự báo trước thất bại hay không.

Khi so hai hệ thống, hãy giữ nguyên bộ nhiệm vụ, seed khởi tạo, dữ liệu hình ảnh, tần số điều khiển và tiêu chí chất lượng. Báo cáo cả những lần hỏng và những lần cần người giúp, đừng chỉ chiếu video thành công. OFT, FAST hay các policy dùng flow là những công thức khác OpenVLA gốc, nên đừng ghép cách mã hóa của bản này với tốc độ của bản kia thành một hệ thống không tồn tại.

[[49 code]]
.title W5 · Tính tay: đơn vị, thời gian và trọng số
.prompt Trước khi chạy, hãy tự tính: quãng đường của vận tốc $0{,}1$ m/s trong $0{,}05$ giây; độ dời $(1,0,0)$ sau khi xoay $90^\circ$ quanh trục $z$; nửa ô khi chia $[-0{,}1;\,0{,}1]$ m thành 256 ô; hai khoảng thời gian ở W5.12; và MSE khi dự đoán $-1$, $0$, $1$.
.explain Kết quả khớp với các con số trong bài. MSE lần lượt là 2, 1, 2, nên 0 thắng dù đó là hướng đâm vào vật cản. Hai cách lấy mẫu cho trọng số khoảng $0{,}909$ và $0{,}091$, so với $0{,}5$ và $0{,}5$. Mã chỉ làm số học trên ví dụ của bài và không gửi lệnh tới robot nào.
[[/]]

[[50 summary]]
.items
- VLA là một policy biến ảnh và câu lệnh thành hành động. Muốn nó mô phỏng được hậu quả của hành động thì phải học và kiểm thêm.
- Đơn vị, hệ tọa độ, bộ điều khiển, tần số và chuẩn hóa quyết định ý nghĩa của hành động. Vector đúng kích thước là chưa đủ.
- Cách biểu diễn, độ dài đoạn hành động và dạng phân phối là ba lựa chọn riêng, có thể kết hợp với nhau.
- Trọng số giữa các robot và cách chia tập kiểm tra phải khớp với nơi bạn định dùng mô hình.
- Con số tiết kiệm của DeeR-VLA nói về phần LLM trên CALVIN. Độ trễ, điện năng và hiệu quả của cả robot phải đo riêng.
[[/]]

[[51 reflist]]
[[/]]

[[52 quiz]]
.qs
Q: Hai hành động $-1$ và $+1$ xuất hiện ngang nhau ở cùng một tình huống. Mô hình đưa ra một giá trị và học bằng MSE sẽ chọn gì?
A) Nó cho thấy mọi policy có phân phối liên tục đều thất bại.
*B) Nó chọn 0, và có thể đi thẳng vào vật cản.
C) Nó chọn một trong hai hướng, vì trung bình luôn khả thi.
D) Nó không có nghiệm tối ưu vì hai mẫu mâu thuẫn nhau.
E: Sai số kỳ vọng là $u^2+1$, nhỏ nhất tại $u=0$. Loss không biết gì về vật cản, nên tối ưu theo loss vẫn có thể là một hành động tồi.

Q: Dữ liệu của nhiều robot đã chung một định dạng. Trộn hành động lại được chưa?
*A) Chưa, vì đơn vị, hệ tọa độ, kẹp và tần số có thể khác nhau.
B) Được, vì vector cùng độ dài thì mang cùng ý nghĩa.
C) Được, miễn là mô hình ngôn ngữ đủ lớn để tự hiểu.
D) Chưa, và học từ nhiều robot sẽ không bao giờ khả thi.
E: Định dạng chung chỉ giúp đọc tệp như nhau. Trước khi trộn, phải thống nhất ý nghĩa hành động và dùng đúng bộ thống kê chuẩn hóa của từng nguồn.

Q: RT-2 và OpenVLA viết hành động thành token. Cách này mang lại điều gì?
A) Biến văn bản thuần thành mô-men xoắn đã hiệu chỉnh mà không cần dữ liệu robot.
B) Loại bỏ độ trễ của phần nhìn và bộ điều khiển.
C) Làm cho token 128 có cùng đơn vị ở mọi robot.
*D) Dùng lại được khung mô hình ngôn ngữ, nhưng vẫn cần dữ liệu robot.
E: Token chỉ là cách ghi hành động. Mô hình vẫn phải học từ robot, token vẫn phải được dịch về đơn vị thật, và một phần hiểu biết cũ có thể mất đi khi tinh chỉnh.

Q: Mô tả nào đúng về Open X-Embodiment?
A) Một bộ điều khiển dùng được ngay mà không cần chuẩn hóa.
B) Lời bảo đảm rằng mọi robot làm được mọi nhiệm vụ mới.
*C) Bộ dữ liệu và mô hình chung, trong đó quy ước hành động vẫn có thể khác nhau.
D) Trình mô phỏng chính xác của mọi robot ngoài đời.
E: Nó gộp quỹ đạo của 22 loại robot để học chung. Đơn vị, camera và quy ước kẹp của từng nguồn vẫn cần xử lý.

Q: DeeR-VLA báo cáo giảm 5,2 tới 6,5 lần lượng tính toán. Nên đọc con số này thế nào?
A) Độ trễ của robot cũng giảm đúng từng ấy lần.
*B) Đó là phần LLM, đo trên CALVIN theo cách của bài báo.
C) Mọi robot đều chạy nhanh hơn và ít tốn điện hơn từng ấy lần.
D) Ít phép tính hơn thì tỉ lệ thành công chắc chắn giữ nguyên.
E: Bộ mã hóa ảnh, bộ điều khiển và truyền dữ liệu nằm ngoài con số đó. Muốn biết độ trễ và điện năng của cả hệ thống thì phải đo riêng.

Q: Vận tốc $0{,}1$ m/s giữ trong $0{,}05$ giây đi được bao xa?
*A) $0{,}005$ m
B) $0{,}1$ m
C) $2$ m
D) $0{,}05$ m
E: $0{,}1\times0{,}05=0{,}005$ m. Nếu hiểu nhầm $0{,}1$ là độ dời tính bằng mét, tay robot đi xa gấp 20 lần dự định.

Q: Bộ điều khiển chạy 20 Hz, dự đoán 10 hành động, thực hiện 2 rồi lập lại kế hoạch. Hai khoảng thời gian là gì?
A) Cả hai đều là $0{,}5$ giây.
B) Cả hai đều là 10 giây.
C) Dự đoán $0{,}1$ giây, thực hiện $0{,}5$ giây.
*D) Dự đoán $0{,}5$ giây, thực hiện $0{,}1$ giây.
E: $10/20=0{,}5$ và $2/20=0{,}1$. Đây mới là thời gian theo tần số điều khiển; độ trễ của tính toán và truyền dữ liệu phải cộng thêm.

Q: Dự đoán theo đoạn và diffusion có loại trừ nhau không?
A) Có, vì đoạn hành động luôn phải học bằng MSE.
B) Không, và mọi cách kết hợp đều an toàn.
*C) Không, một bên nói về độ dài, một bên nói về cách sinh.
D) Có, vì diffusion chỉ sinh được một hành động mỗi lần.
E: Diffusion Policy là ví dụ kết hợp cả hai: sinh một đoạn hành động bằng diffusion, làm vài bước rồi lập lại kế hoạch.

Q: So với bắt chước hành vi trên dữ liệu cố định, DAgger thêm điều gì?
A) Bảo đảm robot không bao giờ rơi vào tình huống lạ.
*B) Nhãn của chuyên gia ở chính những nơi robot đã đi tới.
C) Một loss mới tính trên đúng những dòng dữ liệu cũ.
D) Nhãn chuyên gia tự sinh ra mà không cần hỏi ai.
E: Nó cần quyền hỏi chuyên gia trong lúc robot chạy. Thông tin mới đến từ đó, và đó cũng là lý do không phải lúc nào cũng dùng được.
[[/]]
