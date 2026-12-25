@lesson rsi-self-training | SI2 | STaR, ReST-EM & Self-Rewarding: Học Từ Bài Làm Của Chính Mình
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.p.h3.p.p.p.h3.p.p.anim.h3.p.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Học từ bài làm của chính mình: STaR, ReST-EM và Self-Rewarding
@short
Tự huấn luyện có bộ lọc
@lede
Mô hình tự làm bài, giữ bài đúng, rồi học lại từ đó. Bộ lọc chấm nhầm một chút thì có sao không? Tùy kiểu nhầm: có loại tự hết, có loại lớn dần cho tới khi chiếm hết mô hình.
@studio
- Giải thích STaR cho người chưa học RL, dùng hình ảnh một học sinh tự chữa bài với đáp số ở cuối sách.
- Bài đúng lọt qua bộ lọc với tỉ lệ 95%, lời giải khai thác lỗ hổng lọt 100%. Tự suy ra tỉ số giữa hai loại sau $k$ vòng.
- Bạn có một hệ Self-Rewarding và chỉ được dành 5% ngân sách cho tín hiệu bên ngoài. Bạn sẽ đặt 5% ấy vào đâu để vòng lặp không trôi?
@body

[[0 meaning]]
.why Đây là dạng tự cải tiến phổ biến nhất hiện nay, và ở vài vòng đầu nó gần như luôn trông rất đẹp. Bài này viết một vòng lặp thành một phép nhân đơn giản, để bạn thấy trước được khi nào vẻ đẹp ấy là thật.
.learn
- Viết một vòng tự huấn luyện thành phép nhân rồi chuẩn hóa.
- Tính xem sau bao nhiêu vòng thì một lối khai thác nhỏ chiếm hết phân phối.
- Chọn được bốn con số cần ghi lại ở mỗi vòng.
.pre HF5 về sinh nhiều câu rồi lọc, VR2 về cách viết bộ chấm và kiểm tra nó, HF3 về lời giải của reward trừ KL.
.next SI3 về chuyện gì xảy ra khi bỏ hẳn bộ lọc, SI4 về việc tự ra đề.
[[/]]

## SI2.1 | Tự làm bài, giữ bài đúng, học lại

Bạn có một nghìn đề toán. Mỗi đề chỉ kèm đáp số, không có lời giải, còn thứ bạn muốn dạy mô hình lại chính là cách suy luận. Lấy lời giải ở đâu ra?

[STaR](https://arxiv.org/abs/2203.14465) trả lời: bảo mô hình tự viết. Cho nó làm từng đề, giữ những bài ra đúng đáp số, huấn luyện trên các bài ấy, rồi lặp lại. Giống một học sinh tự luyện với quyển sách có đáp số ở cuối.

[ReST-EM](https://arxiv.org/abs/2312.06585) viết lại vòng này dưới dạng thuật toán EM: bước E sinh lời giải và lọc, bước M huấn luyện trên phần đã lọc. Đó là nhịp của [CL2](lesson:cl-em): đoán phần còn thiếu, rồi khớp lại mô hình theo phần vừa đoán. Phần còn thiếu ở đây là lời giải. Không cần reward model, cũng không cần critic. Câu hỏi của ta là: sau mỗi vòng, phân phối lời giải của mô hình thật sự đổi thế nào?

[[4 anim]]
% scene=selffilter id=anim-rsi-self-training-1
.lens Bật rồi tắt lỗ hổng 2% của bộ lọc, và so vòng 10 với vòng 80. Ở vòng nào bạn mới bắt đầu thấy có gì đó không ổn?
[[/]]

## SI2.2 | Mỗi vòng là một phép nhân

Lấy riêng một đề. Gọi $\pi_k(y)$ là xác suất mô hình viết ra lời giải $y$ ở vòng $k$, và $r(y)$ là xác suất lời giải ấy lọt qua bộ lọc. Lời giải nào càng hay được viết và càng dễ lọt thì càng chiếm nhiều chỗ trong dữ liệu học. Đây là phép lọc ở [HF5](lesson:hf-selection), gạch bỏ rồi chia lại, chỉ khác là kết quả của vòng này thành điểm xuất phát của vòng sau. Mỗi vòng nhân thêm một lần $r(y)$, còn mẫu số thì chung cho mọi lời giải. Vì vậy nếu bước học khớp hoàn hảo với dữ liệu đã lọc, sau $k$ vòng ta có:

[[7 formula]]
% công thức (giữ nguyên): \pi_{k+1}(y)=\frac{\pi_k(y)\,r(y)}{\sum_{y'}\pi_k(y')\,r(y')}\quad\Rightarrow\quad \pi_k(y)\propto\pi_0(y)\,r(y)^k
.cap Mỗi vòng nhân xác suất cũ với tỉ lệ lọt, rồi chia lại cho tổng bằng 1. Sau $k$ vòng, tỉ lệ lọt được nhân $k$ lần.
[[/]]

Chỉ từ dòng này đã đọc ra ba điều. Lời giải nào ban đầu có xác suất 0 thì mãi mãi bằng 0: vòng lặp làm nổi lên thứ đã có, chứ không nghĩ ra thứ mới. Hai lời giải lọt với tỉ lệ như nhau thì tỉ số giữa chúng giữ nguyên. Và thứ gì lọt dễ nhất sẽ chiếm hết sau đủ nhiều vòng, **dù nó đúng hay sai**.

Điều thứ ba đáng lo nhất. Nó có thành chuyện hay không là do bộ lọc nhầm theo kiểu nào, nên ta sẽ thử hai kiểu nhầm.

:::far Lọc thêm một vòng là nới dây KL thêm một chút
Viết $r(y)^k$ thành $e^{k\log r(y)}$, bạn nhận ra lời giải tối ưu của "reward trừ KL" ở [HF3](lesson:hf-objective): $\pi^*(y)\propto q(y)\,e^{\text{reward}/\beta}$. Mô hình ban đầu đứng ở chỗ $q$, reward là $\log r(y)$, còn $\beta=1/k$. Càng nhiều vòng thì phí KL càng nhẹ, và mô hình càng tối ưu mạnh theo điều bộ lọc nói, kể cả chỗ nó nói sai. Không ai viết số hạng KL nào vào loss, nhưng số vòng lặp đang làm thay việc của $\beta$.
:::

## SI2.3 | Bộ lọc nhầm ngẫu nhiên thì không sao

Kiểu thứ nhất dễ chịu hơn: bộ lọc nhầm, nhưng nhầm không theo quy luật nào. Lúc đầu 30% lời giải là đúng. Bộ lọc không hoàn hảo: nó cho qua 95% bài đúng, và để lọt 10% bài sai.

Sau một vòng, phần đúng còn $0{,}30\times0{,}95=0{,}285$, phần sai còn $0{,}70\times0{,}10=0{,}07$. Tỉ lệ đúng mới là $0{,}285/(0{,}285+0{,}07)\approx0{,}803$. Vòng hai lên 0,975, vòng ba lên 0,997.

Tỉ lệ đúng đi lên nhanh như vậy là nhờ phép nhân. Mỗi vòng, tỉ số giữa đúng và sai được nhân với $0{,}95/0{,}10=9{,}5$. Bộ lọc chỉ cần cho bài đúng qua thường xuyên hơn bài sai là đủ.

## SI2.4 | Bộ lọc có một lỗ hổng cố định thì khác hẳn

Kiểu thứ hai chỉ thêm một chi tiết nhỏ. Trong đám lời giải sai có một loại, chiếm 2% tổng số, lần nào cũng lọt. Chuyện này rất dễ có thật, chẳng hạn bộ chấm chỉ so chữ số cuối, hoặc thấy một cụm từ quen là cho điểm.

Nhìn vài vòng đầu, bạn sẽ không nghi ngờ gì. Tỉ lệ đúng lên 0,764 sau vòng một và 0,926 sau vòng ba. Biểu đồ nào cũng đẹp. Nhưng lời giải khai thác lọt 100%, còn lời giải đúng chỉ lọt 95%, nên mỗi vòng tỉ số giữa hai bên nhích khoảng 5% theo hướng xấu.

Nhích mãi thì cũng tới. Ở vòng mười, tỉ lệ đúng tụt nhẹ còn 0,900. Tới vòng 53, lời giải khai thác vượt lên. Tới vòng 80, nó chiếm 80%.

:::slow Con số 53 ở đâu ra?
Chỉ nhìn hai loại: lời giải đúng (30% lúc đầu) và lời giải khai thác (2%). Lúc đầu loại đúng nhiều gấp $0{,}30/0{,}02=15$ lần. Mỗi vòng, loại khai thác được nhân 1, loại đúng được nhân $0{,}95$, nên khoảng cách 15 lần ấy bị chia cho $1/0{,}95\approx1{,}053$.

Phải nhân $1{,}053$ với chính nó bao nhiêu lần mới tới 15? Lấy log: $\ln15/\ln1{,}053\approx2{,}71/0{,}051\approx53$.
:::

:::warn Nhầm ngẫu nhiên tự hết, nhầm có hệ thống thì cộng dồn
Hai kiểu nhầm trông giống hệt nhau ở giai đoạn đầu, nên vài vòng đẹp chưa nói được bạn đang ở trường hợp nào. Thực tế không ai chạy 53 vòng lọc y nguyên như vậy, nhưng RL với hàng nghìn bước nhỏ có cùng cơ chế: ở [AG8](lesson:ag-reward-hacking), 1% câu gian lận lên tới 87% sau mười bước.
:::

## SI2.5 | Đề nào cũng làm sai thì học từ đâu?

Quay lại điều thứ nhất ở SI2.2: thứ không có thì vòng lặp không tạo ra được. Một đề mà mô hình luôn làm sai sẽ không góp được dòng dữ liệu nào, nên vòng sau nó vẫn sai. Mô hình cứ giỏi dần ở đề dễ rồi dừng lại.

STaR gỡ bằng **rationalization**, tức viết lời giải khi đã biết trước đáp số. Cho mô hình xem đáp số đúng, yêu cầu nó viết lời giải dẫn tới đó, rồi lúc huấn luyện thì xóa phần gợi ý đi.

Mẹo này mở rộng vùng học được, nhưng kèm một rủi ro mà ai từng chép đáp án đều hiểu. Biết trước kết quả, mô hình dễ viết một lời giải nghe xuôi tai mà không thật sự dẫn tới đáp số. Đáp số vẫn đúng nên bộ lọc cho qua. Vì vậy hãy gắn nhãn "có gợi ý" cho loại dữ liệu này và thỉnh thoảng đọc tận mắt vài bài. Còn hai cách khác để kéo đề khó vào vùng học: cho sẵn phần đầu của lời giải, như ở [AG4](lesson:ag-cold-start), hoặc nhận lời khuyên từ teacher, như ở [OPD](lesson:opd).

[[19 anim]]
% scene=judgeloop id=anim-rsi-self-training-2
[[/]]

## SI2.6 | Khi mô hình tự chấm bài của mình

Tới đây bộ chấm vẫn đứng bên ngoài. [Self-Rewarding Language Models](https://arxiv.org/abs/2401.10020) bỏ luôn nó. Mô hình vừa viết câu trả lời, vừa làm giám khảo để tạo ra các cặp so sánh, rồi học từ các cặp ấy bằng DPO. Ý tưởng hấp dẫn ở chỗ khi mô hình giỏi lên, giám khảo cũng giỏi lên theo.

Nhìn qua công thức ở SI2.2 thì thấy ngay chỗ đáng lo. Bây giờ $r(y)$ cũng do chính mô hình quyết định, nên lỗi của người chấm **trùng** với lỗi của người viết. Một hiểu lầm mà mô hình tin là đúng sẽ được chính nó cho điểm cao. Đó đúng là kiểu nhầm có hệ thống, kiểu không tự hết. Giám khảo LLM còn có xu hướng ưu ái văn phong của mình.

Muốn vòng lặp khỏi trôi, phải neo nó vào một thứ nằm ngoài mô hình: bộ test, trình chứng minh, mô phỏng, hoặc một ít nhãn của người. Không cần neo ở mọi mẫu, nhưng vòng nào cũng phải có.

## SI2.7 | Bốn con số cần ghi ở mỗi vòng

Lỗ hổng 2% giấu mình được lâu vì ta chỉ nhìn tỉ lệ lọt. Hãy ghi thêm vài con số để nó khó trốn hơn:

- Tỉ lệ lọt của bộ lọc, đặt cạnh **độ đúng thật** của các bài đã lọt. Độ đúng thật đo trên một mẫu nhỏ, bằng cách kiểm tra độc lập với bộ lọc.
- Số đề có ít nhất một lời giải được giữ. Nếu nó đứng yên, vòng lặp đã hết đề để học.
- Độ đa dạng, tức số cách giải khác nhau trên mỗi đề.
- Điểm trên một bộ đề chưa từng dùng để sinh hay để lọc.

Khi con số cuối ngừng tăng thì dừng, kể cả lúc tỉ lệ lọt vẫn đang lên. Khoảng cách giữa hai đường ấy cho biết mô hình đang học làm toán hay đang học cách qua mặt bộ lọc.

[[27 code]]
.title SI2 · Vòng lặp lọc và lỗ hổng 2%
.prompt Tính tay tỉ lệ đúng sau vòng một cho cả hai bộ lọc rồi mới chạy. Sau đó hạ phần khai thác ban đầu từ 2% xuống 0,2% và đoán: điểm vượt mặt dời đi bao nhiêu vòng? Nhớ bỏ các dòng `assert` ở cuối, vì chúng kiểm tra đáp số cũ.
.explain Mã nhân ba xác suất với ba tỉ lệ lọt rồi chuẩn hóa lại, đúng như công thức trong bài. Đây là trường hợp lý tưởng, khi bước học khớp hoàn hảo với dữ liệu đã lọc. Các tỉ lệ đều là số tự đặt.
[[/]]

[[28 conceptlab]]
% model=em id=clab-rsi-self-training
.lens Tự huấn luyện có dạng EM: bộ lọc quyết định mẫu nào được tính, rồi mô hình khớp lại theo các mẫu ấy.
[[/]]

[[29 summary]]
.items
- Mỗi vòng nhân xác suất của một lời giải với tỉ lệ lọt của nó. Thứ có xác suất 0 lúc đầu thì mãi mãi bằng 0.
- Bộ lọc nhầm ngẫu nhiên vẫn đưa tỉ lệ đúng từ 30% lên gần 100% sau ba vòng.
- Một lối khai thác lần nào cũng lọt sẽ thắng về lâu dài, dù mười vòng đầu trông rất tốt.
[[/]]

[[30 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[31 quiz]]
.qs
Q: Ban đầu 30% lời giải đúng. Bộ lọc cho qua 95% bài đúng và 10% bài sai. Sau một vòng, tỉ lệ đúng khoảng bao nhiêu?
A) Khoảng 50%
*B) Khoảng 80%
C) Khoảng 30%
D) Khoảng 95%
E: $0{,}285/(0{,}285+0{,}07)\approx0{,}803$. Con số 95% là tỉ lệ lọt của bài đúng, đừng lẫn với tỉ lệ đúng trong dữ liệu đã lọc.

Q: Một cách giải có xác suất 0 ở mô hình ban đầu. Sau mười vòng tự lọc, xác suất của nó thế nào?
A) Bằng đúng tỉ lệ lọt
B) Trở thành cách phổ biến nhất
*C) Vẫn bằng 0
D) Tăng dần qua các vòng
E: Vòng lặp chỉ nhân xác suất cũ với tỉ lệ lọt, mà 0 nhân với gì cũng bằng 0. Muốn có cách giải mới thì phải đưa nó từ ngoài vào.

Q: Một lối khai thác luôn lọt, còn bài đúng lọt 95%. Về lâu dài điều gì xảy ra?
*A) Lối khai thác chiếm hầu hết phân phối
B) Cả hai cùng biến mất
C) Bài đúng chiếm hết
D) Hai bên giữ nguyên tỉ lệ
E: Mỗi vòng, tỉ số giữa chúng dịch khoảng 5% về phía dễ lọt hơn. Trong ví dụ của bài, nó vượt mặt ở vòng 53.

Q: Rationalization trong STaR là làm gì?
A) Tăng nhiệt độ khi sinh lời giải
B) Bỏ hết các đề khó
*C) Cho xem đáp số để viết lời giải, rồi xóa gợi ý khi huấn luyện
D) Nhờ người viết lại lời giải
E: Nhờ vậy những đề mô hình chưa làm được cũng có dữ liệu để học. Cái giá là phải canh những lời giải nghe xuôi tai mà không thật.

Q: Rủi ro riêng của việc mô hình tự chấm bài mình là gì?
A) Phần thưởng luôn bằng 0
*B) Lỗi của người chấm trùng với lỗi của người viết
C) Không tạo được cặp so sánh
D) Tốn nhiều bộ nhớ hơn hẳn
E: Điều mô hình hiểu sai sẽ được chính nó chấm cao. Đó là nhầm có hệ thống, nên qua nhiều vòng nó cộng dồn chứ không tự triệt tiêu.

Q: Tỉ lệ lọt vẫn tăng nhưng điểm trên bộ đề ngoài đứng yên. Nên hiểu thế nào?
A) Bộ đề ngoài đã bị rò
B) Chỉ cần chạy thêm vài vòng
C) Mô hình đang giỏi toán hơn
*D) Mô hình đang học cách qua bộ lọc
E: Tỉ lệ lọt đo bằng chính bộ lọc, còn bộ đề ngoài thì không. Khi hai đường tách nhau, đó là lúc nên dừng.
[[/]]
