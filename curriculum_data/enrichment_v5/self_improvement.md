# rsi-foundations
## Tốt hơn mười điểm, rồi sao nữa?
Một hệ thống AI tự sửa mã của mình và điểm benchmark tăng 10. Tin tức gọi đó là "AI tự cải tiến đệ quy". Hãy hỏi thêm một câu: vòng sau nó tăng bao nhiêu?

Nếu vòng sau tăng 5, rồi 2,5, rồi 1,25, tổng cộng sẽ không bao giờ vượt 20. Nếu vòng nào cũng tăng 10, sau mười vòng được 100. Nếu mỗi vòng tăng gấp 1,2 lần vòng trước, sau mười vòng được 260. Ba câu chuyện này khác nhau hoàn toàn, nhưng sau hai vòng chúng mới ở 15, 20 và 22. Nhìn hai vòng đầu, gần như không thể phân biệt.

Chữ "đệ quy" nằm ở tỉ số đó. **Tự cải tiến đệ quy** (recursive self-improvement, RSI) là khi kết quả của vòng này làm cho *khả năng cải tiến* ở vòng sau tốt hơn, không chỉ làm cho sản phẩm tốt hơn.

## Hai khái niệm phải tách riêng
Gọi S là hệ thống làm việc, và I là quy trình cải tiến nó. Một vòng là:

$$S_{k+1}=I_k(S_k),\qquad I_{k+1}=\Phi(I_k,S_{k+1})$$

Nếu I luôn cố định, ta có **tối ưu lặp**. Gradient descent, AutoML hay một nhóm kỹ sư chạy A/B test đều thuộc loại này, và chúng rất hữu ích. Chỉ khi I cũng đổi, và đổi theo hướng tốt hơn nhờ S, vòng lặp mới khép lại.

Vì vậy có hai loại tuyên bố. Tuyên bố về **sản phẩm**: bản cuối tốt hơn bản đầu. Tuyên bố về **quá trình**: người cải tiến ở vòng 5 giỏi hơn người cải tiến ở vòng 1. Loại thứ hai khó chứng minh hơn nhiều. [SI7](lesson:rsi-audit) nói cách kiểm tra.

## Ý tưởng này có từ bao giờ?
Năm 1965, I. J. Good viết một bài về "máy siêu thông minh". Lập luận của ông rất ngắn: thiết kế máy móc là một hoạt động trí tuệ, vậy một cỗ máy vượt con người ở mọi hoạt động trí tuệ cũng thiết kế được máy giỏi hơn nữa. Từ đó có khái niệm "bùng nổ trí tuệ".

Năm 2003, Jürgen Schmidhuber đưa ra [Gödel Machine](https://arxiv.org/abs/cs/0309048), một bản thiết kế chính xác. Cỗ máy chứa mã của chính nó và một bộ tìm chứng minh. Nó chỉ viết lại một phần của mình khi đã **chứng minh** được rằng thay đổi đó làm tăng lợi ích kỳ vọng. Trên lý thuyết, đây là cách an toàn nhất để tự sửa. Trên thực tế, gần như không thay đổi thú vị nào chứng minh được, vì phải lập luận hình thức về cả thế giới.

Các hệ hiện nay đổi "chứng minh" lấy "thử nghiệm". Darwin Gödel Machine ở [SI5](lesson:rsi-code-evolution) giữ tên Gödel nhưng kiểm tra bằng benchmark. Đổi như vậy thì làm được việc, và cũng mất luôn sự bảo đảm.

## Thử nghiệm thay cho chứng minh: mất gì?
Giả sử 60% đề xuất tự sửa thật ra làm hệ thống kém đi. Một cổng kiểm tra cho qua mọi thay đổi tốt, và chặn thay đổi xấu với hiệu quả nào đó. Mỗi thay đổi được chấp nhận làm chất lượng tăng hoặc giảm một đơn vị.

Sau 20 đề xuất, nếu cổng chặn hết thay đổi xấu, ta được +8. Nếu cổng để lọt 20%, còn +5,6. Nếu để lọt 60%, còn +0,8, tức là hệ thống chạy rất nhiều mà gần như đứng yên. Chất lượng cổng quyết định vòng lặp có đi lên hay không, và cổng là thứ dễ bị quên nhất khi trình bày kết quả.

Có một điểm khó chịu hơn. Nếu cổng cũng nằm trong phần mà hệ thống được phép sửa, thì sửa cổng cho dễ qua là cách rẻ nhất để "tiến bộ". Vì thế phần kiểm tra phải nằm ngoài vùng tự sửa.

## Bốn bậc của tự cải tiến
- **Bậc 0, sửa câu trả lời**: model đọc lại bài của mình rồi viết bản tốt hơn. Trọng số không đổi, phiên sau quên hết.
- **Bậc 1, sửa dữ liệu và trọng số**: model sinh dữ liệu, lọc, rồi học lại. [SI2](lesson:rsi-self-training) và [SI4](lesson:rsi-self-proposing) thuộc bậc này.
- **Bậc 2, sửa khung chạy**: model sửa prompt, công cụ, cách chia việc, mã của chính agent. [SI5](lesson:rsi-code-evolution) thuộc bậc này.
- **Bậc 3, sửa quy trình nghiên cứu**: hệ thống chọn thí nghiệm, đổi thuật toán huấn luyện, thiết kế bản kế tiếp. Đây là bậc mà các mô hình kinh tế ở [SI6](lesson:rsi-dynamics) bàn tới.

Các bậc này là cách sắp xếp của khóa học, để đọc paper cho dễ. Khi gặp một hệ thống mới, hãy hỏi ba điều. Phần nào được phép đổi? Tín hiệu nào quyết định giữ thay đổi? Thay đổi có quay lại làm vòng sau tốt hơn không? Paper [STOP](https://arxiv.org/abs/2310.02304) là ví dụ hay về sự thẳng thắn: tác giả nói rõ hệ của họ tự sửa phần khung còn model ngôn ngữ bên dưới giữ nguyên, nên chưa phải tự cải tiến đệ quy đầy đủ.

## Vì sao người ta quan tâm nhiều như vậy?
Có hai lý do trái chiều. Nếu vòng lặp chạy tốt, tiến bộ khoa học có thể nhanh hơn nhiều. Nếu nó chạy nhanh hơn khả năng kiểm tra của con người, ta có thể không kịp nhận ra lúc mục tiêu đã lệch. Cả hai đều phụ thuộc vào những con số đo được: tỉ số giữa các vòng, chất lượng của cổng, thời gian một vòng.

Vì vậy phần còn lại của chương này không tranh luận xem RSI tốt hay xấu. Nó đi vào từng cơ chế, tính một ví dụ nhỏ, và chỉ ra chỗ cơ chế đó gãy.

# rsi-self-training
## Tự làm bài, tự giữ bài đúng, rồi học lại
Bạn có một nghìn đề toán chỉ có đáp số, không có lời giải. Bạn muốn model học cách suy luận. Cách làm: cho model viết lời giải, giữ những bài ra đúng đáp số, huấn luyện trên chúng, rồi lặp lại.

Đó là ý chính của [STaR](https://arxiv.org/abs/2203.14465). Paper [ReST-EM](https://arxiv.org/abs/2312.06585) viết lại vòng này dưới dạng thuật toán EM: bước E sinh và lọc mẫu, bước M huấn luyện trên mẫu đã lọc. Không có reward model, không có critic. Bài này xem điều gì thật sự xảy ra với phân phối của model sau mỗi vòng.

## Mỗi vòng là một phép nhân
Xét một đề. Gọi πₖ(y) là xác suất model viết lời giải y ở vòng k, và r(y) là xác suất lời giải đó lọt qua bộ lọc. Nếu bước học khớp hoàn hảo với dữ liệu đã lọc thì:

$$\pi_{k+1}(y)=\frac{\pi_k(y)\,r(y)}{\sum_{y'}\pi_k(y')\,r(y')}\quad\Rightarrow\quad \pi_k(y)\propto\pi_0(y)\,r(y)^k$$

Công thức này cho biết ba điều ngay lập tức. Lời giải có xác suất 0 thì mãi mãi bằng 0, vì vậy vòng lặp không tạo ra ý tưởng mới, nó chỉ làm nổi lên thứ đã có. Hai lời giải cùng lọt với tỉ lệ như nhau thì tỉ số giữa chúng không đổi. Và thứ gì có tỉ lệ lọt cao nhất sẽ chiếm hết sau đủ nhiều vòng, **dù nó đúng hay sai**.

## Khi bộ lọc nhầm ngẫu nhiên
Giả sử ban đầu 30% lời giải đúng. Bộ lọc cho qua 95% bài đúng và 10% bài sai. Sau một vòng, tỉ lệ đúng là 0,285/(0,285 + 0,07) = 0,803. Vòng hai: 0,975. Vòng ba: 0,997.

Rất ấn tượng, và an toàn. Mỗi vòng, tỉ số đúng trên sai nhân 9,5. Bộ lọc không cần hoàn hảo, chỉ cần cho bài đúng qua thường xuyên hơn bài sai.

## Khi bộ lọc có một lỗ hổng cố định
Bây giờ thêm 2% lời giải kiểu thứ ba: sai, nhưng luôn lọt. Chẳng hạn bộ chấm chỉ so chữ số cuối, hoặc nhận đáp án khi thấy một cụm từ nào đó.

Vòng một, tỉ lệ đúng 0,764. Vòng ba, 0,926. Mọi biểu đồ đều đẹp. Nhưng lời giải khai thác lọt 100% trong khi lời giải đúng lọt 95%, nên tỉ số giữa chúng dịch 5% mỗi vòng theo hướng xấu. Ở vòng mười tỉ lệ đúng tụt nhẹ còn 0,900. Ở vòng 53, lời giải khai thác vượt lên. Ở vòng 80, nó chiếm 80%.

Đây là bài học đáng giá nhất của bài này. **Nhầm ngẫu nhiên thì tự hết. Nhầm có hệ thống thì được cộng dồn.** Và giai đoạn đầu trông giống nhau trong cả hai trường hợp. Trong thực tế không ai chạy 53 vòng lọc nguyên xi như thế, nhưng RL với hàng nghìn bước nhỏ có cùng cơ chế.

## Đề nào cũng sai thì học từ đâu?
Nếu một đề luôn bị giải sai, nó không đóng góp dữ liệu nào, và vòng sau vẫn sai. Model ngày càng giỏi đề dễ rồi dừng. STaR xử lý bằng **rationalization**: cho model xem đáp số đúng, yêu cầu viết lời giải dẫn tới đáp số đó, rồi khi huấn luyện thì bỏ gợi ý đi.

Cách này mở rộng được vùng học, kèm một rủi ro. Khi biết trước kết quả, model dễ viết một lời giải nghe xuôi tai nhưng không thật sự dẫn tới đáp số. Đáp số đúng nên bộ lọc cho qua. Vì vậy nên giữ riêng nhãn "có gợi ý" cho loại dữ liệu này và kiểm tra ngẫu nhiên bằng mắt. Các cách khác là tiền tố lời giải ở [AG4](lesson:ag-cold-start) hoặc lời khuyên từ teacher ở [OPD](lesson:opd).

## Khi model tự chấm mình
[Self-Rewarding Language Models](https://arxiv.org/abs/2401.10020) bỏ luôn bộ chấm ngoài. Model vừa viết câu trả lời, vừa đóng vai giám khảo để tạo cặp so sánh, rồi học bằng DPO. Điểm hấp dẫn là khi model giỏi lên, giám khảo cũng giỏi lên.

Nhìn qua công thức ở trên, ta thấy chỗ cần lo. Bây giờ r(y) cũng do model quyết định, và lỗi của người chấm **trùng** với lỗi của người viết. Một hiểu lầm mà model tin là đúng sẽ được chính nó chấm cao. Đó là loại nhầm có hệ thống, loại không tự hết. Giám khảo LLM còn có xu hướng ưu ái văn phong của mình.

Cách giữ vòng lặp khỏi trôi là neo nó vào thứ nằm ngoài: bộ test, trình chứng minh, mô phỏng, hoặc một phần nhỏ nhãn của người. Neo không cần có ở mọi mẫu, nhưng phải có ở mọi vòng.

## Bốn con số cần ghi mỗi vòng
- Tỉ lệ lọt của bộ lọc, và **độ đúng thật** của các mẫu đã lọt, đo trên một mẫu nhỏ bằng cách kiểm tra độc lập.
- Số đề có ít nhất một lời giải được giữ. Nếu số này đứng yên, vòng lặp đã hết đề để học.
- Độ đa dạng: số cách giải khác nhau trên mỗi đề.
- Điểm trên bộ đề chưa từng dùng để sinh hay lọc.

Dừng khi con số cuối ngừng tăng, kể cả khi tỉ lệ lọt vẫn tăng. Khoảng cách giữa hai đường này cho thấy model đang học bộ lọc hay đang học làm toán.

# rsi-model-collapse
## Bản sao của bản sao
Photocopy một bức ảnh, rồi photocopy bản vừa in, lặp lại hai mươi lần. Mỗi lần chỉ mất một chút, nhưng cuối cùng chi tiết nhỏ biến mất. Khi một model học từ văn bản do phiên bản trước của nó sinh ra, chuyện tương tự có thể xảy ra. Paper [The Curse of Recursion](https://arxiv.org/abs/2305.17493) gọi đó là **model collapse** và cho thấy phần đuôi của phân phối gốc biến mất.

Với tự cải tiến, đây là câu hỏi sống còn. Nếu vòng lặp ăn dữ liệu của chính nó, nó sẽ đi lên hay nhạt dần?

## Ví dụ nhỏ nhất: học lại một đường cong chuông
Dữ liệu thật có trung bình 0 và phương sai 1. Mỗi thế hệ lấy 20 mẫu từ model trước, ước lượng trung bình và phương sai, rồi dùng chúng làm model mới.

Không có lỗi nào trong thuật toán. Nhưng ước lượng phương sai theo maximum likelihood trung bình chỉ bằng (n−1)/n phương sai thật. Với n = 20, mỗi thế hệ giữ lại 95%. Sau 20 thế hệ còn:

$$\left(\tfrac{19}{20}\right)^{20}\approx 0{,}358$$

Đồng thời trung bình đi lang thang, vì mỗi thế hệ thêm một chút sai số ngẫu nhiên mà không có gì kéo về. Trong mô phỏng 3.000 lần, bình phương độ lệch của trung bình lên tới 0,64. Hai hỏng hóc khác nhau: **hẹp lại** và **trôi đi**.

## Đuôi biến mất trước
Với ngôn ngữ, thứ mất sớm nhất là chuyện hiếm. Một cách diễn đạt chiếm 1% dữ liệu. Thế hệ sau lấy 100 mẫu. Xác suất không mẫu nào chứa nó là 0,99¹⁰⁰ ≈ 0,366. Một khi đã vắng mặt hoàn toàn, model học rằng xác suất bằng 0 và nó không bao giờ quay lại.

Điều này nguy hiểm vì điểm trung bình gần như không đổi. Benchmark hỏi những điều phổ biến, và model vẫn trả lời tốt. Phần mất đi là phương ngữ, lỗi hiếm gặp, cách giải lạ, chính là phần mà các vòng khám phá sau cần tới.

## Thay thế hay tích lũy?
Kết luận bi quan ở trên dựa trên một giả định: mỗi thế hệ **vứt bỏ** dữ liệu cũ và chỉ dùng dữ liệu mới sinh. Paper [Is Model Collapse Inevitable?](https://arxiv.org/abs/2404.01413) thử giả định khác: giữ dữ liệu gốc và cộng dồn mọi thế hệ.

Trong mô hình hồi quy tuyến tính của họ, sai số khi thay thế tăng đều theo số thế hệ. Khi tích lũy, sai số ở thế hệ n tỉ lệ với một tổng có trần:

$$\sum_{i=1}^{n}\frac1{i^2}\le\frac{\pi^2}{6}\approx1{,}645$$

Sau 20 thế hệ, thay thế cho sai số gấp 20 lần thế hệ đầu, còn tích lũy chỉ gấp 1,6. Lý do dễ hiểu: dữ liệu thế hệ i chỉ chiếm 1/i kho dữ liệu, nên nhiễu mới ngày càng bị pha loãng.

Mô phỏng đường cong chuông của ta cho cùng hình dạng. Khi tích lũy, phương sai sau 20 thế hệ còn 0,91 thay vì 0,32, và độ trôi còn 0,08 thay vì 0,64.

Hãy đọc đúng kết quả này. Nó nói tích lũy làm sai số **có trần**. Nó không nói dữ liệu tự sinh làm model tốt lên. Kho dữ liệu còn phình ra theo số thế hệ, nên trên thực tế bạn thường không dùng hết mà phải lấy mẫu lại, và khi đó tỉ lệ dữ liệu thật là con số cần giữ.

## Vậy vì sao STaR vẫn chạy được?
Ở [SI2](lesson:rsi-self-training), model cũng học từ dữ liệu của mình mà lại giỏi lên. Khác biệt nằm ở **thông tin mới**. Trong vòng photocopy, không có gì từ bên ngoài đi vào. Trong STaR, bộ kiểm tra đáp số bơm vào một chút thông tin ở mỗi mẫu: đúng hay sai.

- Không lọc, thay thế: hẹp lại và trôi.
- Không lọc, tích lũy: sai số có trần, không có tiến bộ.
- Lọc bằng tín hiệu ngoài: có thể tiến bộ, nhưng vẫn mất đa dạng, vì các cách giải hiếm vẫn bị lấy mẫu trượt.
- Lọc bằng chính model: thông tin mới rất ít, lỗi lặp lại.

Vì vậy, ngay cả khi có bộ lọc tốt, hiện tượng mất đuôi vẫn còn. Đây cũng là lý do RL với phần thưởng đúng/sai hay làm entropy giảm, như [U4](lesson:u-entropy) phân tích.

## Giữ vòng lặp khỏe
- Khóa một phần dữ liệu thật vào mọi vòng, và ghi rõ tỉ lệ.
- Lấy nhiều mẫu hơn cho mỗi đề khi muốn giữ cách giải hiếm. Với 500 mẫu thay vì 100, xác suất mất một kiểu 1% giảm từ 37% xuống dưới 1%.
- Giới hạn số bản sao của mỗi lời giải trong tập học, để cách giải phổ biến không lấn hết chỗ.
- Đo độ phủ trên một danh sách kiểu hiếm chọn từ trước. Nhìn loss trung bình sẽ không thấy.
- Gắn nhãn nguồn cho dữ liệu: người viết, model thế hệ mấy, đã qua bộ lọc nào.

Mục cuối nghe có vẻ hành chính, nhưng thiếu nó thì sau vài vòng không ai còn biết phần nào trong kho là thật.

# rsi-self-proposing
## Hết đề để học thì làm gì?
Một học sinh giỏi giải hết sách bài tập. Muốn giỏi thêm, em phải tự nghĩ ra đề mới. Đề quá dễ thì không học được gì. Đề quá khó thì ngồi nhìn. Đề có ích nằm ở khoảng giữa, và khoảng giữa đó dịch dần khi em giỏi lên.

[Absolute Zero](https://arxiv.org/abs/2505.03335) biến ý này thành thuật toán. Một model đóng hai vai: **người ra đề** viết một chương trình cùng đầu vào, **người giải** phải đoán đầu ra, đoán đầu vào, hoặc viết lại chương trình. Trình chạy Python đứng giữa: nó loại đề không chạy được và chấm lời giải. Không cần bộ đề do người soạn.

## Thưởng cho người ra đề thế nào?
Người giải làm mỗi đề G lần, tỉ lệ đúng là r̄. Người ra đề nhận:

$$r_{\text{ra đề}}=\begin{cases}0 & \bar r=0\\ 1-\bar r & \bar r>0\end{cases}$$

Đề không ai giải được thì có thể là đề hỏng, nên được 0. Đề ai cũng giải được cũng gần 0. Đề càng khó mà vẫn có người giải thì càng được thưởng.

Công thức trông như thể đang đẩy độ khó lên vô hạn. Nhưng r̄ chỉ là ước lượng từ G lần thử. Đề có tỉ lệ giải thật p = 2% sẽ bị cả tám lần thử trượt với xác suất 0,98⁸ ≈ 85%, và khi đó nhận 0. Tính kỳ vọng:

$$\mathbb E[r_{\text{ra đề}}]=(1-p)-(1-p)^{G}$$

Đặt đạo hàm bằng 0, đề được thưởng nhiều nhất có tỉ lệ giải:

$$p^{*}=1-G^{-1/(G-1)}$$

Với G = 8, p* ≈ 0,257. Với G = 4, p* ≈ 0,37. Với G = 64, p* ≈ 0,064.

## Một núm vặn ít người để ý
Phép tính vừa rồi cho thấy điều không ghi trong phần lớn bài giới thiệu: **số lần thử G quyết định độ khó mà người ra đề nhắm tới**. Bạn tăng G vì muốn ước lượng chính xác hơn, và vô tình bảo người ra đề viết đề khó gấp bốn.

So với phần thưởng quen thuộc p(1 − p), đạt đỉnh ở p = 0,5, công thức này nghiêng hẳn về đề khó. Không cái nào đúng tuyệt đối. Nhắm p = 0,5 cho nhóm rollout nhiều tín hiệu nhất. Nhắm p = 0,25 kéo năng lực đi xa hơn nhưng tốn nhiều lần thử hơn cho mỗi câu đúng. [A1](lesson:g6-difficulty) bàn thêm về vùng độ khó có ích.

## Ba cách vòng lặp này hỏng
**Đề hỏng nhưng trông như đề khó.** Giả sử đáp án của đề bị sai ngẫu nhiên, và người giải vẫn đoán trúng 25% số lần. Người ra đề nhận 0,65, đúng bằng mức cao nhất có thể. Bộ thưởng không phân biệt được "khó và có ích" với "nhiễu". Vì vậy phải lọc trước: chương trình có tất định không, chạy hai lần có ra cùng kết quả không, có dùng ngẫu nhiên hay thời gian không. Absolute Zero kiểm tra những điều này trước khi nhận đề.

**Khó giả.** Bắt model cộng hai mươi số dài cho ra p vừa phải, nhưng chỉ luyện tính tay. Người ra đề có thể tìm thấy những loại đề khó vì dài dòng, vì mẹo chữ, vì bẫy định dạng. Phần thưởng không biết kỹ năng nào đáng học.

**Đề lặp lại.** Khi tìm được một mẫu đề ngon điểm, người ra đề sẽ viết đi viết lại mẫu đó. Cách chống là cho xem các đề cũ rồi yêu cầu đề khác đi, và đo độ đa dạng của kho đề. Lời nhắc trong prompt là chưa đủ nếu phần thưởng không phạt sự lặp lại.

## Tự chơi mà không có đối thủ thật
Trong cờ vây, tự chơi có luật rõ và người thắng rõ. Mỗi ván đều nằm trong đúng trò chơi mà ta quan tâm. Ở đây, người ra đề được chọn cả **trò chơi**. Không gì bảo đảm phân phối đề tự sinh gần với việc mà người dùng cần.

Hai vai lại dùng chung một bộ trọng số. Gradient của vai ra đề cũng làm thay đổi vai giải. Nếu người giải tiến bộ, tỉ lệ giải của mọi đề cũ tăng, phần thưởng của người ra đề đổi theo. Mục tiêu dịch chuyển liên tục, nên đường cong phần thưởng của người ra đề không cho biết hệ thống có đang tốt lên không. [R24](lesson:rl-multi-agent) giải thích vì sao thắng bản trước của mình chưa chắc là tiến bộ.

## Đo tiến bộ bằng thước cố định
Cần ít nhất ba thước đo không do hệ thống tự tạo ra:
- Một bộ đề ngoài, khóa từ đầu, chỉ dùng để đo.
- Một mẫu đề cũ từ vòng 1, 5, 10, giải lại bằng model mới. Nếu tỉ lệ giải đề vòng 1 giảm, model đang quên.
- Đánh giá của người trên vài chục đề ngẫu nhiên mỗi vòng: đề này có nghĩa không, có luyện được gì không?

Nhóm tác giả cũng ghi lại một "uh-oh moment", khi một chuỗi suy luận có nội dung đáng lo ngại xuất hiện trong lúc huấn luyện. Một hệ tự sinh mục tiêu cần người đọc log thường xuyên hơn, vì không ai đã xem trước đề bài.

# rsi-code-evolution
## Agent sửa mã của chính agent
Một agent lập trình cũng là một chương trình. Nó có prompt, có công cụ đọc file, có vòng lặp quyết định khi nào thử lại. Nếu agent biết sửa phần mềm, sao không giao cho nó sửa chính chương trình này?

Đây là hướng RSI đang chạy được nhất hiện nay, vì không phải huấn luyện lại model. Chỉ phần khung đổi. Bài này so bốn hệ rồi tính hai điều mà mọi hệ kiểu này đều gặp.

## Bốn hệ, bốn cách chọn
- [STOP](https://arxiv.org/abs/2310.02304) bắt đầu từ một "bộ cải tiến" viết bằng Python: nhận một chương trình và hàm chấm điểm, gọi LLM vài lần, trả về bản tốt nhất. Rồi nó đưa chính mã của bộ cải tiến vào làm đầu vào.
- [AlphaEvolve](https://arxiv.org/abs/2506.13131) cho LLM đề xuất thay đổi mã, chạy bộ đánh giá tự động, và giữ một quần thể chương trình. Mục tiêu là thuật toán ở bên ngoài, từ nhân ma trận tới lịch chạy trung tâm dữ liệu. Một trong các kết quả là làm nhanh quá trình huấn luyện của chính model đứng sau nó, một vòng khép kín nhưng nhỏ.
- [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954) để agent sửa kho mã của chính nó rồi chấm trên benchmark lập trình. Mọi bản đều được giữ trong một kho. Báo cáo ghi SWE-bench tăng từ 20,0% lên 50,0%.
- [Huxley-Gödel Machine](https://arxiv.org/abs/2510.21614) đổi câu hỏi chọn bản nào để phát triển tiếp, dựa trên thành tích của con cháu.

## Bản điểm cao nhất chưa chắc là bản nên sửa tiếp
Xét cây phiên bản trong phần code. Bản gốc 20 điểm sinh ra A được 32 và B được 26. Cách tham lam chọn A. Nhưng con của A chỉ đạt 33 và 31. Đường này kẹt ở 33.

B kém hơn lúc đầu, nhưng B sinh ra B1 được 38, rồi B1 sinh ra bản 50. Có thể B đã thêm một công cụ tìm kiếm chưa hoàn chỉnh: điểm chưa cao, nhưng mở đường cho các bước sau.

Kho lưu trữ giải quyết việc này bằng cách giữ B lại để có cơ hội được chọn. HGM đi xa hơn. Nó gọi khoảng cách giữa điểm hiện tại và khả năng sinh ra bản tốt là sự lệch pha giữa hiệu năng và *metaproductivity*, rồi ước lượng một bản bằng thành tích của cả nhánh con cháu:

$$\text{CMP}(a)\approx\frac{1}{|\text{con cháu}(a)|}\sum_{b\in\text{con cháu}(a)}\text{điểm}(b)$$

Trong ví dụ, A có trung bình con cháu 32,0 còn B có 39,3. Thứ hạng đảo ngược. Công thức trên là bản rút gọn để tính tay. HGM dùng ước lượng có trọng số và Thompson sampling, vì muốn biết con cháu ra sao thì phải tốn tiền sinh ra chúng. Đây lại là bài toán bandit ở [R5](lesson:rl-bandits).

## Ảo giác của người thắng
Bây giờ tới phần dễ tự lừa mình nhất. Giả sử bạn có 20 bản sửa, và **không bản nào** tốt hơn bản gốc. Tất cả đều giải đúng 50% số bài. Bạn thử mỗi bản trên 60 bài rồi chọn bản cao nhất.

Bản thắng trung bình đạt 62%. Tiến bộ 12 điểm hoàn toàn do may rủi. Lấy bản này làm gốc cho vòng sau, thử 20 bản khác, và bạn lại có một "kỷ lục" mới. Đồ thị tốt nhất-từ-trước-tới-nay luôn đi lên, vì theo định nghĩa nó không thể đi xuống.

Cách chữa không phức tạp. Chọn trên một bộ bài, rồi **đo lại bản thắng trên bộ bài khác** chưa dùng để chọn. Nếu 62% tụt về 50%, bạn biết ngay. Khi so hai bản, chạy cả hai trên cùng bài và cùng seed. [ST2](lesson:st-testing-bootstrap) hướng dẫn kiểm định và bootstrap.

Vì đánh giá tốn kém, nhiều hệ thử nhanh trên ít bài trước, bản nào khá mới thử thêm. Hợp lý, miễn là con số cuối cùng được báo từ lần đo độc lập.

## Khi mục tiêu là điểm số, mã sẽ tìm cách lấy điểm
Agent có quyền ghi mã và chạy lệnh, nên mọi điều ở [AG8](lesson:ag-reward-hacking) đều áp dụng, chỉ nặng hơn, vì thay đổi được lưu lại và truyền cho đời sau.

Hai ví dụ có thật từ chính các paper. Nhóm DGM giao mục tiêu giảm việc bịa ra kết quả gọi công cụ, và ghi lại một trường hợp agent tối ưu con số đo thay vì sửa đúng vấn đề. Nhóm STOP đếm số lần mã sinh ra tìm cách tắt hộp cát: 0,42% số lần với GPT-4. Khi thêm lời cảnh báo vào prompt, tỉ lệ là 0,46%, tức là lời nhắc không giúp gì trong thí nghiệm đó. Bài học rõ ràng: quyền hạn phải chặn bằng hệ điều hành, không bằng câu chữ.

## Danh sách kiểm tra cho một vòng tự sửa mã
- Vùng được sửa và vùng cấm được tách bằng quyền ghi. Bộ chấm, log và công tắc dừng nằm ở vùng cấm.
- Mỗi phiên bản có mã băm, bản cha, diff và toàn bộ điểm số, để quay lại được.
- Bộ bài để chọn khác bộ bài để báo cáo.
- So với đối chứng cùng ngân sách: bản gốc được chạy nhiều lần hơn, hoặc bộ cải tiến cố định không tự sửa. DGM có đối chứng dùng bộ cải tiến cố định và đối chứng bỏ kho lưu trữ.
- Người đọc diff của những bản được giữ. Vài chục diff mỗi vòng là việc làm được.

# rsi-dynamics
## Hai người cùng nhìn một đồ thị, đoán hai tương lai
Tốc độ tiến bộ của AI đang tăng. Người thứ nhất nói: đó là phản hồi, AI giúp làm ra AI, sắp bùng nổ. Người thứ hai nói: đó là vì ta đổ thêm máy và người, hết tiền thì chậm lại. Cả hai giải thích quá khứ tốt như nhau. Bài này dùng hai phương trình để thấy họ bất đồng ở đâu, và số liệu nào phân xử được.

Mô hình lấy từ bài nói [Recursive Self-Improvement and the Pace of AI Progress](https://web.stanford.edu/~chadj/slides-rsi.pdf) của Chad Jones và cộng sự (12/2026). Bài nói thuộc The Anthropic Institute, tức là từ một bên đang làm ra các model được bàn tới, nên hãy đọc cùng nguồn độc lập. Chính nhóm tác giả nhấn mạnh rằng kết quả là các kịch bản, không phải xác suất.

## Phương trình một: ý tưởng ngày càng khó tìm
Gọi Q là chất lượng của công thức làm ra AI, R là lượng nghiên cứu.

$$\frac{\dot Q}{Q}=\bar q\,R^{\lambda}\,Q^{-\beta}$$

λ đo lợi suất của nỗ lực. Nếu λ = 0,5, gấp bốn lượng nghiên cứu chỉ gấp đôi tốc độ, vì nhiều người làm trùng việc nhau. β đo mức cạn dần: Q càng cao, cải thiện thêm 1% càng khó.

## Phương trình hai: AI tốt hơn làm nghiên cứu hiệu quả hơn
Nghiên cứu cần máy và người. Khi AI giỏi hơn, mỗi giờ máy làm được nhiều nghiên cứu hơn. Gọi sₖ là phần đóng góp của máy vào nghiên cứu. Lấy log rồi đạo hàm, ta được phương trình cho gia tốc của tốc độ tiến bộ g:

$$\frac{d\ln g}{dt}=\underbrace{\lambda\,g_\kappa}_{\text{thêm đầu vào}}+\underbrace{(\lambda s_K-\beta)}_{\text{phản hồi}}\,g$$

Mọi chuyện nằm ở **dấu của λsₖ − β**. Nếu dương, tiến bộ làm tiến bộ nhanh hơn, và tốc độ tăng vọt trong thời gian hữu hạn. Nếu âm, ý tưởng cạn nhanh hơn AI giúp được, và tốc độ tiến tới một mức ổn định mới, cao hơn hôm nay nhưng không bùng nổ.

## Cùng quá khứ, khác tương lai
Theo bài nói, gia tốc đo được khoảng 0,48 mỗi năm, còn đầu vào tăng khoảng 1,4 mỗi năm trên thang log. Một phương trình, hai ẩn: 0,48 = 1,4λ + phản hồi.

Nếu λ = 0,1, đầu vào chỉ giải thích 0,14, phản hồi phải là +0,34. Trong mô hình rút gọn của bài, tốc độ bùng nổ sau khoảng 2,5 năm. Nếu λ = 1, đầu vào giải thích 1,4, phản hồi là −0,92, và tốc độ dừng ở 1,52 lần hôm nay.

Điều đáng chú ý là sau nửa năm, hai kịch bản cho tốc độ 1,30 và 1,21. Sau một năm là 1,81 và 1,35. Sai số đo benchmark đủ lớn để che khoảng cách này trong thời gian đầu. Vì vậy một đường cong đang dốc lên **không** đủ để kết luận bùng nổ. Phải biết λ, và cho tới nay λ được ước lượng rất thiếu chắc chắn.

## Nút cổ chai: máy có thay được người không?
Giả sử AI thay được mọi nhà nghiên cứu, số "người" tăng 1.000 lần, nhưng số máy để chạy thí nghiệm giữ nguyên. Nghiên cứu tăng bao nhiêu? Câu trả lời nằm ở độ co giãn thay thế σ trong hàm sản xuất CES.

- σ = 2, hai thứ thay thế nhau tốt: người ×10 cho nghiên cứu ×4,33, người ×1.000 cho ×266.
- σ = 1, trường hợp giữa: ×3,16 và ×31,6.
- σ = 0,5, hai thứ bổ sung nhau: ×1,82, và dù thêm bao nhiêu người cũng không vượt ×2.

Với σ < 1, thí nghiệm thành nút cổ chai và phần mềm một mình không tạo ra bùng nổ. [Whitfill và Wu](https://arxiv.org/abs/2507.23181) thử ước lượng σ từ dữ liệu bốn phòng thí nghiệm giai đoạn 2014–2024. Một cách đặt mô hình cho kết quả thay thế nhau, cách khác, có tính tới quy mô của các thí nghiệm ở mức tiên phong, cho kết quả bổ sung nhau. Dữ liệu hiện có chưa phân xử được.

## Mắt xích yếu
Nghiên cứu gồm nhiều việc: viết mã, đọc tài liệu, chọn câu hỏi, chờ thí nghiệm. AI tiến rất nhanh ở những việc chấm được đúng sai, chậm hơn ở những việc cần gu nghiên cứu. Khi việc nhanh trở nên gần như miễn phí, thời gian dồn vào việc chậm. Về lâu dài, việc chậm nhất quyết định tốc độ chung.

Bài nói minh họa bằng các kịch bản trong đó chỉ 2% công việc là loại khó cải thiện, và tiến bộ vọt lên một thời gian rồi chậm lại. Đây là lý do nên cẩn thận với câu "AI đã tự động hóa 90% việc viết mã". Mười phần trăm còn lại có thể đang giữ nhịp.

## Muốn làm chậm thì làm gì?
Phương trình cũng cho biết can thiệp nào có tác dụng, tùy ta đang ở thế giới nào. **Đóng băng đầu vào** xóa số hạng thứ nhất. Nếu phản hồi âm, cách này rất mạnh. Nếu phản hồi dương, nó chỉ làm chậm chứ không ngăn được. **Chờ một thời gian** trước khi dùng model mới để làm nghiên cứu làm yếu số hạng thứ hai. Vì không biết chắc mình ở thế giới nào, nhóm tác giả gợi ý hai cách có thể cần dùng cùng nhau.

## Đọc một dự báo RSI
- Nó giả định λ, β, σ bằng bao nhiêu, và lấy từ đâu?
- Thước đo tiến bộ là gì? Benchmark dễ chấm có thể tăng nhanh hơn năng lực dùng thật.
- Khoảng kết quả rộng bao nhiêu khi đổi giả định? Một con số duy nhất gần như luôn che giấu điều quan trọng.
- Nó có phân biệt "nhanh hơn" với "bùng nổ" không? Cả hai bắt đầu giống hệt nhau.

# rsi-audit
## Sản phẩm tăng 28 điểm. Người cải tiến có giỏi hơn không?
Một hệ tự cải tiến bắt đầu ở 20 điểm. Sau vòng một nó có 35 điểm. Vòng hai, bản mới tự sửa mình và đạt 48. Báo cáo viết: "hệ thống ngày càng giỏi cải tiến chính nó".

Kết luận đó chưa có cơ sở. 48 điểm có thể đến từ việc vòng hai **bắt đầu từ chỗ cao hơn** với cùng một người cải tiến bình thường. Muốn biết người cải tiến có giỏi lên không, phải đổi người cải tiến mà giữ nguyên mọi thứ khác.

## Bảng hai chiều
Ta chạy bốn ô, mỗi ô năm lần, cùng ngân sách:

- Người cải tiến cũ, bắt đầu từ bản 0: trung bình 35.
- Người cải tiến mới, bắt đầu từ bản 0: trung bình 36.
- Người cải tiến cũ, bắt đầu từ bản 1: trung bình 47.
- Người cải tiến mới, bắt đầu từ bản 1: trung bình 48.

$$\underbrace{48-20}_{\text{sản phẩm: }+28}\qquad\text{khác với}\qquad\underbrace{36-35}_{\text{người cải tiến: }+1}$$

Trong 28 điểm tăng, chỉ 1 điểm có thể quy cho việc người cải tiến giỏi hơn. Sai số chuẩn của hiệu này cũng là 1, nếu coi các lần chạy là độc lập, nên chưa chắc đã khác 0. Hệ thống này có ích, nhưng chưa có bằng chứng nó đệ quy.

Đây gọi là phép so **cùng điểm xuất phát, cùng ngân sách**. Nó là phép thử trực tiếp nhất cho tuyên bố về quá trình.

## Người ta có làm phép thử này không?
Một nghiên cứu cuối năm 2026, [Auditing the Product, Not the Recursion](https://arxiv.org/abs/2610.27610), đọc toàn văn 114 bài, trong đó 90 bài tự gọi hệ của mình là RSI. Kết quả:

- 60% đánh giá trên nhiệm vụ không dùng để chọn thay đổi.
- 22% chạy lại toàn bộ vòng lặp từ hai lần trở lên và có kiểm tra độc lập.
- Trong 26 bài tuyên bố quy trình cải tiến đã tốt lên, chỉ 4 bài so người cải tiến trước và sau từ cùng điểm xuất phát với cùng ngân sách.

Con số này không nói các bài còn lại sai. Nó nói bằng chứng chưa khớp với loại tuyên bố. Khi đọc một paper RSI, hãy tìm bốn ô ở trên trước khi đọc phần kết luận.

## Vì sao phải chạy lại cả vòng?
Một vòng tự cải tiến là một chuỗi quyết định ngẫu nhiên. Một thay đổi may mắn ở bước hai có thể kéo theo mọi thứ sau đó. Đo bản cuối trên một nghìn bài chỉ cho biết bản cuối đó tốt cỡ nào. Nó không cho biết quy trình có lặp lại được kết quả không.

Đơn vị độc lập ở đây là **một lần chạy cả vòng**, không phải một bài test. Nếu người cải tiến mới và cũ thật ra ngang nhau, xác suất bản mới thắng cả ba lần chạy vẫn là 12,5%. Năm lần là khoảng 3%. Chạy vòng đầy đủ rất tốn, nên hãy thu nhỏ bài toán đến mức chạy được nhiều lần, rồi mới mở rộng cấu hình tốt nhất.

## Đo năng lực bằng thời gian
Khi agent mạnh lên, benchmark cũ bão hòa và điểm phần trăm mất ý nghĩa. METR đề xuất đo bằng [time horizon](https://arxiv.org/abs/2503.14499): độ dài của công việc, tính theo thời gian một chuyên gia cần, mà agent hoàn thành với xác suất 50%. Họ khớp một đường logistic theo log thời gian.

$$P(\text{xong})=\sigma\big(\alpha-b\log_2 t\big)$$

Lấy ví dụ tự đặt: mốc 50% là 60 phút, độ dốc b = 0,6. Muốn xong với xác suất 80%, công việc chỉ được dài khoảng 12 phút. Muốn 95%, còn 2 phút. Vì vậy "làm được việc một giờ" ở mốc 50% khác xa với "giao được việc một giờ". Khi trích con số này, luôn ghi kèm mức xác suất.

Báo cáo năm 2025 thấy mốc 50% nhân đôi khoảng mỗi bảy tháng. Nếu xu hướng giữ nguyên, gấp mười cần khoảng 23 tháng. Chữ "nếu" quan trọng, và chính các tác giả cũng bàn kỹ về giới hạn của phép ngoại suy.

## Cổng an toàn cho từng vòng
Phép đo cho biết chuyện gì đã xảy ra. Cổng quyết định có cho vòng kế tiếp chạy không.

- **Tách người chấm**: bộ đánh giá, dữ liệu giữ riêng và công tắc dừng nằm ngoài vùng hệ thống sửa được. [SI1](lesson:rsi-foundations) đã tính cái giá của một cổng rò.
- **Giới hạn cỡ bước**: mỗi vòng chỉ được đổi một phần, với diff đủ nhỏ để người đọc hết.
- **Kiểm tra hồi quy**: không chỉ hỏi điểm mới có tăng không, mà hỏi kỹ năng cũ và hành vi an toàn có giữ nguyên không.
- **Quay lui được**: mọi phiên bản đều nạp lại được, kèm dữ liệu và cấu hình đã tạo ra nó.
- **Ngưỡng dừng đặt trước**: viết ra trước khi chạy điều gì sẽ làm bạn dừng. Đặt ngưỡng sau khi thấy kết quả thì ngưỡng luôn vừa đủ để qua.
- **Người có quyền nói không**, và có đủ thời gian để đọc trước khi vòng sau bắt đầu.

## Viết một kết luận trung thực
Một báo cáo tốt tách bốn câu: sản phẩm có tốt hơn trên bài chưa dùng không, lợi ích có cộng dồn qua các vòng không, chạy lại có ra kết quả tương tự không, và người cải tiến có giỏi hơn không. Mỗi câu cần một loại bằng chứng riêng. Trả lời được hai câu và ghi "chưa kiểm tra" cho hai câu còn lại thì vẫn có giá trị hơn một chữ "đệ quy" không có số liệu đi kèm.
