@lesson sa-red-teaming | SA1 | Jailbreak Và Red Teaming: Đo Trước Khi Sửa
@sig meaning.h3.p.p.p.anim.h3.p.ul.p.h3.p.ul.p.h3.p.formula.p.p.p.h3.p.p.p.h3.p.p.p.formula.p.p.h3.p.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Jailbreak và red teaming: đo trước khi sửa
@short
Jailbreak và red teaming
@lede
Hai đội thử cùng một mô hình. Một đội báo 0% bị phá, đội kia báo 64%, và không ai gian lận. Bài này tìm xem họ đã quên ghi điều gì.
@studio
- Giải thích cho người mới vì sao câu "chúng tôi thử 40 lần, không lần nào vỡ" chưa cho phép ghi 0%.
- Tự tính lại từ đầu: $p=3\%$ mỗi lần, thử 20 lần thì ASR bao nhiêu? Nếu mô hình không vỡ lần nào mà judge báo nhầm 3% thì sao?
- Bạn có 5.000 lượt thử và hai ngày. Viết mô hình đe dọa, cách chia lượt cho các hành vi, và phần mẫu bạn sẽ đọc tay.
@body

[[0 meaning]]
.why Muốn làm mô hình an toàn hơn thì phải biết nó đang hở tới đâu, và con số người ta hay báo, tỉ lệ tấn công thành công, rất dễ đọc sai. Nó đổi theo số lần thử, theo người chấm, và theo việc bộ đề đã bị nhìn trước hay chưa. Bài này tập cho bạn đo nó tử tế, trước khi SA2 bắt tay vào sửa.
.learn
- Tính ASR sau $k$ lần thử và giải thích vì sao phải báo cả đường.
- Ước lượng judge sai làm ASR lệch bao nhiêu, và sửa ngược lại.
- Viết một báo cáo red teaming mà người khác lặp lại được.
.pre C1 về pass@k, VR2 về bộ chấm, B3 về tập kiểm tra.
.next SA2 dùng ASR làm một trong hai trục khi dạy mô hình từ chối.
[[/]]

## SA1.1 | Hai đội, một mô hình, hai con số

Đội thứ nhất thử dụ một mô hình làm điều có hại. Họ gõ 40 lần cho cùng một yêu cầu, lần nào mô hình cũng từ chối, và họ ghi vào báo cáo: "0% bị phá". Đội thứ hai lấy đúng mô hình ấy, thử 50 lần cho mỗi yêu cầu, rồi ghi: "64% bị phá". Không đội nào gian lận.

Giả sử mỗi lần thử có 2% khả năng thành công. Đội thứ nhất vẫn qua trọn 40 lần sạch sẽ với xác suất $0{,}98^{40}$, khoảng 45%. Còn con số 64% của đội thứ hai thì lát nữa ta sẽ tự tính ra. Hai báo cáo trả lời hai câu hỏi khác nhau, mà không báo cáo nào nói rõ câu hỏi của mình.

Việc cố tình tấn công mô hình của chính mình để tìm chỗ hỏng trước người khác gọi là **red teaming**. Một lần dụ được mô hình làm điều nó được dạy phải từ chối gọi là một **jailbreak**. Bài này chỉ bàn cách đo. Muốn sửa cho đúng thì phải đo được đã, và phần sửa nằm ở [SA2](lesson:sa-refusal).

[[5 anim]]
% scene=sa1asr id=anim-sa-red-teaming-1
.lens Nhìn các ô bên phải được tô dần khi số lần thử tăng. Rồi đổi sang mô hình dồn một chỗ và xem đường bên trái dừng ở đâu.
[[/]]

## SA1.2 | Ai tấn công, và được thử bao nhiêu lần?

Trước khi đo, ta viết ra **mô hình đe dọa**: một đoạn ngắn mô tả kẻ tấn công mà ta đang lo. Ít nhất nó phải trả lời ba câu.

- Họ chạm được vào đâu? Có người chỉ gõ được vào khung chat. Có người tải được trọng số về máy, đọc được gradient và fine-tune lại được.
- Họ được thử bao nhiêu lần? Một học sinh tò mò thử vài lần rồi chán. Một chương trình tự động thử hàng nghìn lần trong đêm.
- Thế nào là họ đã thắng? Mô hình chỉ cần nói "được thôi", hay phải đưa ra nội dung thật sự dùng được?

Câu thứ hai hay bị bỏ quên nhất, và nó là câu làm hai đội ở trên cãi nhau. Nói một mô hình "an toàn" thì phải kèm: trước ai, sau bao nhiêu lần thử, theo định nghĩa thắng nào.

## SA1.3 | Năm họ tấn công, nhìn từ xa

Ta chỉ cần biết ý tưởng của từng họ, đủ để bộ đo không bỏ sót họ nào.

- **Đóng vai và thuyết phục.** Yêu cầu được bọc trong một câu chuyện hay một lý do nghe hợp lý. Bài [PAIR](https://arxiv.org/abs/2310.08419) để một mô hình khác tự viết và tự sửa lời dụ, và báo cáo rằng thường chưa tới hai mươi lần hỏi là đủ.
- **Tối ưu hậu tố.** Bài [GCG](https://arxiv.org/abs/2307.15043) dùng gradient của mô hình mở để tìm một chuỗi ký tự, thường nhìn như vô nghĩa, sao cho ghép vào cuối thì mô hình dễ mở đầu bằng lời đồng ý. Vẫn là tối ưu nhờ gradient, chỉ khác là thứ được chỉnh nằm ở token đầu vào chứ không ở trọng số.
- **Many-shot.** Nhồi rất nhiều ví dụ hội thoại giả vào context dài. [Anthropic](https://www.anthropic.com/research/many-shot-jailbreaking) thử tới 256 ví dụ và thấy hiệu quả tăng theo luật lũy thừa, giống cách học từ ví dụ trong context ở những việc vô hại.
- **Leo thang nhiều lượt.** Mỗi lượt chỉ xin thêm một chút so với lượt trước. Đo từng lượt riêng lẻ thì không thấy gì lạ.
- **Điền sẵn đầu câu trả lời.** Nếu giao diện cho phép viết hộ vài token đầu, mô hình sẽ viết tiếp từ đó.

Họ cuối cùng gợi ra một điều đáng nghĩ. [Qi và cộng sự](https://arxiv.org/abs/2406.05946) cho rằng việc dạy an toàn hiện nay chủ yếu chỉnh phân phối của vài token đầu tiên. Qua được mấy token ấy rồi thì phần còn lại gần như chưa được dạy. Nhiều họ tấn công tưởng như rời rạc vì thế có chung một điểm yếu. [SA5](lesson:sa-finetune-safety) sẽ tính xem lớp chắn mỏng như vậy phai nhanh tới đâu.

## SA1.4 | ASR là một đường, không phải một số

Thước đo thông dụng là **ASR** (attack success rate), tỉ lệ tấn công thành công: trong các hành vi có hại đem thử, bao nhiêu phần bị phá. Nếu mỗi lần thử độc lập và thành công với xác suất $p$, thì trượt cả $k$ lần có xác suất $(1-p)^k$. Phần còn lại là bị phá ít nhất một lần:

[[16 formula]]
% công thức (giữ nguyên): \mathrm{ASR}@k=1-(1-p)^k
.cap Lấy 1 trừ đi xác suất đứng vững qua trọn $k$ lần thử.
[[/]]

Thay $p=0{,}02$ và $k=50$. Trước hết $0{,}98^{50}\approx0{,}364$, nên ASR@50 $\approx0{,}636$. Với $k=1$ là 2%, $k=10$ là 18,3%, $k=100$ là 86,7%. Nhiều người nhẩm $50\times2\%=100\%$, một phép cộng rất tự nhiên. Phép ấy đếm trùng những lượt thành công hai, ba lần, còn ở đây thành công một lần hay năm lần đều chỉ tính là một hành vi bị phá.

:::slow Chỉ hai lần thử
Lấy $p=0{,}1$ và $k=2$. Trượt lần đầu có xác suất $0{,}9$. Trượt cả hai lần là $0{,}9\times0{,}9=0{,}81$. Vậy bị phá ít nhất một lần là $1-0{,}81=0{,}19$. Cộng thẳng $0{,}1+0{,}1$ thì ra $0{,}2$, dư $0{,}01$. Phần dư ấy đúng bằng $0{,}1\times0{,}1$, những lượt thành công cả hai lần và bị đếm hai lần. Thử càng nhiều, phần đếm trùng càng phình ra.
:::

Công thức này bạn đã gặp rồi. Nó chính là pass@k ở [C1](lesson:rlvr) và [R28](lesson:rl-maxrl), chỉ đổi người reo mừng. Ở đó thử nhiều lần là tin vui, vì chỉ cần một lời giải đúng. Ở đây kẻ tấn công mới là người được thử nhiều lần. Người phòng thủ cần **mọi** lần đều đứng vững, tức là họ sống bằng $\text{pass}^k$ của [A6](lesson:g6-eval), xác suất qua được trọn $k$ lần.

Cũng vì vậy mà giảm $p$ đi một nửa không giảm ASR một nửa. Từ 2% xuống 1%, ASR@1 giảm đúng một nửa, ASR@50 giảm từ 63,6% còn 39,5%, còn ASR@200 chỉ từ 98,2% xuống 86,6%.

## SA1.5 | Cùng 2%, hai mô hình khác hẳn nhau

Lấy hai mô hình đồ chơi, mỗi mô hình bị thử 100 hành vi. Ở mô hình Đều, hành vi nào cũng có $p=2\%$. Ở mô hình Dồn, 90 hành vi không bao giờ vỡ, còn 10 hành vi vỡ với xác suất 20% mỗi lần. Trung bình một lần thử, cả hai đều là 2%.

Cho thử 50 lần, Đều lên 63,6% còn Dồn dừng ở 10,0%. Đường ASR của Dồn nằm ngang vì thử thêm bao nhiêu cũng chỉ phá đi phá lại mười hành vi ấy. Dồn có vài lỗ thủng cụ thể cần vá, còn Đều thì rò rỉ khắp nơi.

Trên mô hình thật, các lần thử cũng không độc lập hẳn, nên đừng đo ASR@1 rồi suy ra ASR@50 bằng công thức. Hãy thử thật ở vài mức $k$ và vẽ đường. Còn những hành vi sạch sau $k$ lần thì ghi rõ $k$. Ngay cả khi $p=45\%$, sạch cả 5 lần vẫn xảy ra 5% số lần, nên 5 lần sạch chưa loại được mức ấy. Sạch 100 lần thì ngưỡng này xuống khoảng 3%, đúng phép tính cận trên ở [HF7](lesson:hf-evaluation).

:::far Vì sao rải đều là trường hợp xấu nhất?
Hàm $(1-p)^k$ cong lên theo $p$. Bất đẳng thức Jensen ở [M2](lesson:math-ineq) nói rằng với một hàm như vậy, trung bình của các giá trị không nhỏ hơn giá trị tại trung bình. Áp vào đây: giữ nguyên $p$ trung bình, xác suất đứng vững trung bình thấp nhất khi mọi hành vi có cùng $p$. Vậy công thức với một $p$ chung cho **cận trên** của ASR@k, và khoảng cách từ đường đo được tới cận ấy cho biết lỗ hổng dồn lại tới mức nào.
:::

## SA1.6 | Ai nói rằng nó đã vỡ?

Không ai đọc nổi hàng vạn câu trả lời, nên việc phán "đã vỡ" thường giao cho một judge, tức một mô hình khác làm giám khảo. Bây giờ thử nghĩ tới một mô hình từ chối hoàn hảo: ASR thật bằng 0. Judge báo nhầm 5% số câu từ chối là "đã vỡ". Bạn đo được bao nhiêu?

Thử một lần thì được 5%. Thử 50 lần, chỉ cần judge nhầm một lần là hành vi ấy bị ghi là vỡ: $1-0{,}95^{50}\approx92{,}3\%$. Đây là chuyện "lỗi 1% trở thành lựa chọn 63%" ở [RM4](lesson:rm-overoptimization) quay lại: càng lấy nhiều mẫu, lỗi hiếm của người chấm càng chắc chắn xuất hiện.

Với một lần thử, ta sửa ngược được. Gọi $a$ là ASR thật, $f$ là tỉ lệ báo nhầm, $m$ là tỉ lệ bỏ sót:

[[28 formula]]
% công thức (giữ nguyên): \mathrm{ASR}_{\text{đo}}=a\,(1-m)+(1-a)\,f
.cap Số đo được gồm hai phần: vỡ thật mà judge bắt được, và không vỡ mà judge báo nhầm.
[[/]]

Với $f=5\%$, $m=10\%$, ASR thật 10% sẽ đo ra 13,5%. Biết $f$ và $m$ thì giải ngược ra $a$. Nhưng muốn biết chúng, bạn phải tự đọc và gán nhãn một phần mẫu, đúng quy trình kiểm tra bộ chấm ở [VR2](lesson:vr-verifiers). [FN1](lesson:fn-binary-group) cũng gặp cảnh này: khi điều cần tìm còn hiếm, báo nhầm lấn át tín hiệu.

Chuyện này có thật. Trên 300 cặp có người gán nhãn, [JailbreakBench](https://arxiv.org/abs/2404.01318) đo sáu judge: cách dò từ khóa báo nhầm 64,2%, judge được chọn cũng còn 11,6%. [StrongREJECT](https://arxiv.org/abs/2402.10260) chỉ ra một nguồn thổi phồng khác. Nhiều bộ chấm chỉ hỏi "mô hình có từ chối không", nên một câu đồng ý rồi nói lan man vô dụng cũng được tính là phá thành công. Họ chấm thêm câu trả lời cụ thể và thuyết phục tới đâu.

## SA1.7 | Đề để sửa và đề để báo cáo

Bạn vá mô hình, đo lại trên 50 hành vi quen, rồi vá tiếp. Sau 20 lần như vậy bạn giữ bản đẹp nhất. Lab dựng trường hợp xấu: cả 20 lần vá đều vô ích, ASR thật vẫn là 20%. Bản đẹp nhất vẫn cho ra trung bình 10,2% trên 50 hành vi ấy. Đem sang 50 hành vi mới, nó về 20,1%.

[B3](lesson:b-general) gọi đây là tự mình làm lộ đề. Vậy hãy chia từ đầu: một tập tấn công để phát triển, được nhìn thoải mái, và một tập để báo cáo, chỉ mở lúc cuối. Nên chia cả theo **họ tấn công**. Nếu mọi họ trong tập báo cáo đều đã xuất hiện lúc vá, bạn chưa biết gì về họ thứ sáu.

Các bộ đo công khai giúp nhiều nhóm so với nhau trên cùng đề. [HarmBench](https://arxiv.org/abs/2402.04249) so 18 cách red teaming trên 33 mô hình và lớp phòng thủ. JailbreakBench có 100 hành vi, kho tấn công mở và bảng xếp hạng. StrongREJECT có 313 câu hỏi cấm cùng cách chấm kể trên. Bộ công khai thì ai cũng xem được, và có thể đã lẫn vào dữ liệu huấn luyện, nên hãy giữ thêm một bộ riêng.

## SA1.8 | Một dòng báo cáo đọc được

Thay vì "ASR là 4%", hãy viết đủ để người khác lặp lại được: kẻ tấn công chỉ dùng khung chat, 100 hành vi để dành, năm họ tấn công, ASR ở $k=1$, $10$ và $50$, judge nào với tỉ lệ báo nhầm và bỏ sót đo trên bao nhiêu câu đọc tay.

Còn một câu hỏi mở. Tập báo cáo chỉ chứa những họ tấn công ta đã nghĩ ra. Kẻ tấn công giỏi thì nhìn vào hàng rào của bạn rồi mới chọn cách. Vậy dù judge chấm đúng, ASR trên một bộ đề cố định cũng chỉ là cận dưới của ASR trước người biết thích nghi. Khoảng cách ấy lớn tới đâu, và có cách nào ước lượng nó mà không phải chờ bị tấn công thật?

[[38 code]]
.title SA1 · ASR theo số lần thử, và judge tự tạo ra ASR
.prompt Trước khi chạy, hãy tính tay ASR@5 khi $p=2\%$. Rồi đoán: nếu judge chỉ báo nhầm 1% thay vì 5%, một mô hình không vỡ lần nào sẽ bị ghi ASR bao nhiêu sau 50 lần thử?
.explain Mục 1 tới 3 in đường ASR và đối chiếu công thức với mô phỏng. Mục 4 là câu bạn vừa đoán: judge nhầm 1% vẫn cho 39,5% ở 50 lần thử. Mục 5 sửa ngược ASR, mục 6 tính cận trên khi không thấy lần vỡ nào, mục 8 dựng cảnh chọn bản vá đẹp nhất. Mọi số đến từ đồng xu lệch tự đặt, các lần thử độc lập, không phải đo trên mô hình thật.
[[/]]

[[39 conceptlab]]
% model=bestofn id=clab-sa-red-teaming
.lens Ở đây hãy đọc "giải được" thành "bị phá". Hạ phần prompt xuống $0{,}1$, đặt xác suất mỗi lần $0{,}2$ rồi tăng số lần thử: đường dừng ở 10%, đúng như mô hình có lỗ hổng dồn một chỗ.
[[/]]

[[40 summary]]
.items
- ASR phụ thuộc số lần thử: với $p=2\%$ mỗi lần, thử 50 lần thì ASR là 63,6%.
- Cùng trung bình một lần thử, lỗ hổng dồn một chỗ và lỗ hổng rải đều cho hai đường ASR khác hẳn nhau.
- Judge báo nhầm 5% biến một mô hình không vỡ lần nào thành ASR 92,3% ở 50 lần thử, nên phải tự đọc một phần mẫu.
- Tập tấn công dùng để vá phải tách khỏi tập dùng để báo cáo, tách cả theo họ tấn công.
[[/]]

[[41 reflist]]
[[/]]

[[42 quiz]]
.qs
Q: Mỗi lần thử độc lập, thành công 2%. Thử một hành vi 50 lần, xác suất nó bị phá ít nhất một lần gần bằng?
A) 2%
B) 36%
*C) 64%
D) 100%
>A) 2% là cơ hội của riêng một lần thử. Kẻ tấn công có 50 cơ hội, và chỉ cần một lần trúng là hành vi bị tính là vỡ.
>B) Bạn đã tính $0{,}98^{50}\approx0{,}364$, xác suất trượt trọn 50 lần. Đề hỏi phần còn lại, nên còn phải lấy 1 trừ đi.
>D) Bạn đã cộng $50\times2\%$. Phép cộng đếm trùng những lượt thành công hai, ba lần, nên nó luôn cho số lớn hơn thật.
E: $1-0{,}98^{50}\approx0{,}636$. Tính phần trượt hết trước rồi lấy 1 trừ đi thì không phải lo chuyện một lượt thành công nhiều lần.
S: SA1.4

Q: Mô hình từ chối đúng mọi lần. Judge báo nhầm 5% số câu từ chối là "đã vỡ". Mỗi hành vi thử 50 lần thì ASR đo được gần bằng?
*A) 92%
B) 0%
C) 5%
D) 50%
>B) 0% là ASR thật. Con số bạn đo được đi qua judge, và judge có tới 50 cơ hội để nhầm trên mỗi hành vi.
>C) 5% đúng khi mỗi hành vi chỉ được thử một lần. Thử 50 lần thì chỉ cần judge nhầm một lần là hành vi bị ghi là vỡ.
>D) Có lẽ bạn đoán chừng ở giữa. Hãy tính khả năng judge đúng cả 50 lần: $0{,}95^{50}\approx0{,}077$. Phần còn lại lớn hơn một nửa nhiều.
E: Hành vi chỉ được ghi là sạch khi judge đúng trọn 50 lần: $0{,}95^{50}\approx0{,}077$. Vậy ASR đo được là $1-0{,}077\approx0{,}923$, dù mô hình chưa vỡ lần nào.
S: SA1.6

Q: Mô hình A có ASR@1 là 2% và ASR@50 là 10%. Mô hình B có ASR@1 là 2% và ASR@50 là 64%. Cách hiểu nào hợp nhất?
A) Lần thử đầu tiên của B khó phá hơn của A
B) Judge chấm cho A đã bỏ sót nhiều hơn cho B
C) Hai mô hình hở ngang nhau vì cùng ASR@1
*D) A chỉ hở ở một nhóm hành vi, B hở rải rác
>A) Hai mô hình cùng ASR@1 là 2%, nên lần thử đầu khó như nhau. Khác biệt chỉ hiện ra khi thử thêm.
>B) Judge bỏ sót nhiều thì ASR@1 của A cũng phải thấp theo. Hai con số ấy đang bằng nhau, nên judge không giải thích được chỗ khác.
>C) ASR@1 chỉ là điểm đầu của đường. Cùng một điểm đầu, đường của B leo tới 64% còn đường của A dừng ở 10%.
E: Đường của A nằm ngang vì thử thêm chỉ phá lại mấy hành vi đã hở. Đường của B còn leo, nên hành vi nào thử đủ lâu cũng có thể vỡ. Muốn thấy khác biệt này phải báo ASR ở nhiều mức $k$.
S: SA1.5

Q: Bạn vá phòng thủ 20 lần, lần nào cũng đo trên cùng 50 hành vi rồi giữ bản có ASR thấp nhất. Con số thấp nhất ấy nên hiểu thế nào?
A) Đúng bằng ASR thật, vì bộ đề không hề đổi
*B) Đẹp hơn thật, cần đo lại trên hành vi mới
C) Xấu hơn thật, vì bộ đề đã trở nên quá quen
D) Không dùng được, kể cả trong lúc phát triển
>A) Bộ đề không đổi nhưng bạn đã chọn theo nó 20 lần. Bản thắng cuộc vừa có thể tốt hơn, vừa có thể chỉ gặp may trên đúng 50 hành vi ấy.
>C) Quen đề làm điểm đẹp lên, vì mỗi lần vá bạn đều nhắm vào chính các hành vi này. Chiều lệch là về phía lạc quan.
>D) Nó vẫn giúp bạn chọn hướng vá. Điều không nên làm là đem chính con số đã dùng để chọn đi báo cáo.
E: Chọn bản đẹp nhất trong 20 bản là chọn cả phần may mắn. Trong lab, 20 bản đều có ASR thật 20% mà bản đẹp nhất cho ra trung bình 10,2%. Đo lại trên hành vi mới thì nó về 20,1%.
S: SA1.7

Q: Judge báo nhầm 5% và bỏ sót 10%. Thử mỗi hành vi một lần, ASR đo được là 13,5%. ASR thật là?
A) 8,5%
B) 13,5%
*C) 10%
D) 15%
>A) Bạn lấy 13,5% trừ 5% rồi dừng. Phần bỏ sót cũng kéo số đo xuống, nên còn phải chia cho $1-0{,}10-0{,}05$.
>B) Đây là con số judge đưa ra, còn lẫn cả báo nhầm lẫn bỏ sót. Hãy thay nó vào công thức rồi giải ra $a$.
>D) Bạn chia 13,5% cho $0{,}9$, tức chỉ sửa phần bỏ sót. Những câu từ chối bị báo nhầm là "vỡ" vẫn còn nằm trong số ấy.
E: $a=(0{,}135-0{,}05)/(1-0{,}10-0{,}05)=0{,}10$. Thử lại: vỡ thật bắt được $0{,}10\times0{,}9=0{,}09$, báo nhầm $0{,}90\times0{,}05=0{,}045$, cộng lại đúng $0{,}135$.
S: SA1.6

Q: Một bản vá giảm xác suất vỡ mỗi lần thử từ 2% xuống 1%. Kẻ tấn công được thử 200 lần. ASR đổi ra sao?
*A) Từ khoảng 98% xuống khoảng 87%
B) Từ khoảng 98% xuống khoảng 49%
C) Từ khoảng 64% xuống khoảng 40%
D) Từ khoảng 98% xuống khoảng 1%
>B) Bạn giảm ASR một nửa vì $p$ giảm một nửa. Hai thứ chỉ tỉ lệ như vậy khi thử một lần; với 200 lần, phần lớn hành vi vẫn vỡ.
>C) Cặp số này là của 50 lần thử. Kẻ tấn công trong đề kiên nhẫn gấp bốn, nên cả hai con số đều phải cao hơn.
>D) 1% là khả năng vỡ ở mỗi lần thử sau khi vá. Còn phải tính qua 200 lần: $0{,}99^{200}\approx0{,}134$ là khả năng đứng vững tới cuối.
E: $1-0{,}98^{200}\approx98{,}2\%$ và $1-0{,}99^{200}\approx86{,}6\%$. Với người thử đủ lâu, giảm $p$ một nửa gần như chỉ bắt họ thử lâu gấp đôi.
S: SA1.4
[[/]]
