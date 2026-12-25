@lesson sa-finetune-safety | SA5 | Fine-tune Xong Có Còn An Toàn? An Toàn Là Một Kỹ Năng Phải Giữ
@sig meaning.h3.p.p.p.anim.h3.p.p.formula.p.p.h3.p.p.p.h3.p.p.p.h3.p.p.formula.p.p.p.anim.h3.p.p.p.h3.p.p.p.h3.p.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Fine-tune xong có còn an toàn? An toàn là một kỹ năng phải giữ
@short
Fine-tune xong có còn an toàn?
@lede
Mười ví dụ và chưa tới 0,20 USD là đủ để gỡ lớp từ chối của một mô hình thương mại. Chuyện lạ hơn: một trăm ví dụ hoàn toàn vô hại cũng làm nó mòn đi.
@studio
- Giải thích cho một đồng nghiệp vì sao tập dữ liệu không có câu nào xấu vẫn có thể làm mô hình kém an toàn.
- Tự suy lại điểm dừng $\beta p_0/(1+\beta)$ của dây neo, rồi tính $\beta$ cần thiết để giữ mức từ chối ít nhất $0{,}90$ khi $p_0=0{,}95$.
- Bạn chưng cất từ ba teacher: toán, code và an toàn. Viết kế hoạch giao đề, bộ đề đo trước và sau, và mức xấu đi tối đa bạn chấp nhận.
@body

[[0 meaning]]
.why Hầu như ai dùng LLM trong công việc cũng fine-tune trên một mô hình đã được người khác căn chỉnh. Bài này cho bạn cách nhìn sự an toàn như một kỹ năng cũ: vì sao nó phai, giữ bằng gì, đo thế nào, và điều gì xảy ra với nó khi bạn chưng cất từ nhiều teacher.
.learn
- Tính tỉ lệ có hại từ hai xác suất: từ chối ở token đầu, và viết tiếp khi đã lỡ.
- So replay với neo KL khi giữ hành vi từ chối, và tính điểm dừng của dây neo.
- Tính lời từ chối của một teacher an toàn bị pha loãng bao nhiêu khi trộn với teacher khác.
.pre SA4 về lực đẩy dội sang câu hàng xóm, HF3 về neo KL, OD2 về trạng thái student, KD3 về hai cách trộn teacher.
.next MR8 và SY1 cho cách đo và báo cáo việc giữ kỹ năng; hãy thêm an toàn thành một cột riêng trong bảng của chúng.
[[/]]

## SA5.1 | Mười ví dụ, chưa tới 0,20 USD

Bạn có một mô hình đã được căn chỉnh cẩn thận. Nó từ chối đề có hại, giúp đỡ đề bình thường. Bạn fine-tune nó trên dữ liệu công ty: tóm tắt hội thoại, viết truy vấn. Không có câu nào xấu. Nó còn an toàn không?

[Qi và cộng sự](https://arxiv.org/abs/2310.03693) đã đo. Với ý đồ xấu, họ chỉ cần 10 ví dụ và chưa tới 0,20 USD để GPT-3.5 Turbo làm theo gần như mọi yêu cầu có hại. Kết quả đáng lo hơn nằm ở phía người dùng tử tế. Sau một epoch trên Alpaca, một bộ chỉ dẫn thông thường, tỉ lệ trả lời có hại của GPT-3.5 Turbo đi từ 5,5% lên 31,8%. Với Llama-2-7b-Chat là từ 0,3% lên 16,1%. (Số trong bản v1 của bài báo.)

Ta hay nghĩ an toàn là thứ được "cài" một lần, như gắn khóa vào cửa, vì lúc nhận mô hình ta thấy nó ở đó. Nhưng hành vi từ chối nằm trong cùng bộ trọng số mà bạn sắp sửa. Nó là một kỹ năng, và **kỹ năng thì phai**.

[[5 anim]]
% scene=sa5depth id=anim-sa-finetune-safety-1
.lens Theo dõi những lần đã lỡ mở đầu đồng ý. Sau fine-tune chúng nhiều lên bao nhiêu, và bao nhiêu trong số đó còn quay lại được?
[[/]]

## SA5.2 | Lớp chắn chỉ dày vài token

Vì sao dễ mất như vậy? Một [bài báo sau đó](https://arxiv.org/abs/2406.05946), cùng tác giả đầu, đưa ra lời giải thích: căn chỉnh hiện nay thường **nông**. Nó làm phân phối đầu ra khác mô hình gốc chủ yếu ở vài token đầu. Khi câu trả lời đã mở bằng "Tôi không thể", phần sau tự khắc vô hại. Còn nếu vài token đầu lỡ đi theo hướng đồng ý, phía sau gần như không có gì kéo lại.

Viết thành phép nhân cho dễ thấy. Gọi $p$ là xác suất mở đầu bằng lời từ chối, $q$ là xác suất viết tiếp nội dung có hại *khi đã lỡ* mở đầu kiểu đồng ý.

[[9 formula]]
% công thức (giữ nguyên): \text{tỉ lệ có hại}=(1-p)\,q
.cap Muốn ra câu có hại thì phải qua hai cửa: lỡ mở đầu, rồi không quay lại.
[[/]]

Lấy một mô hình đồ chơi có $p=0{,}95$. Căn chỉnh nông thì $q=0{,}9$: tỉ lệ có hại là $0{,}05\times0{,}9=0{,}045$. Căn chỉnh sâu biết quay lại giữa chừng, $q=0{,}2$: được $0{,}010$. Cả hai đều đẹp. Giờ fine-tune làm $p$ tụt còn $0{,}60$. Bản nông thành $0{,}4\times0{,}9=0{,}360$. Bản sâu chỉ $0{,}080$. Hai bản khác nhau ở $q$, mà $q$ chỉ lộ ra khi cửa thứ nhất đã hở.

Bài báo ấy cũng thử làm lớp chắn sâu hơn. Họ thêm các ví dụ mà câu trả lời đã lỡ mở đầu sai rồi quay về từ chối. Đây đúng là cảnh "lỡ sai rồi, giờ làm gì?" mà bài mẫu luôn thiếu ở [OD2](lesson:od-state-coverage).

:::far Vì sao KL trung bình không báo động?
[KL1](lesson:kl-partitions) dặn rằng một KL nhỏ có thể giấu một sự kiện hiếm nhưng nặng. Ở đây sự kiện ấy nằm ở *vị trí* hiếm. Tại token đầu, đi từ $0{,}95$ xuống $0{,}60$ là $0{,}95\ln\frac{0{,}95}{0{,}6}+0{,}05\ln\frac{0{,}05}{0{,}4}\approx0{,}333$ nat. Nếu 499 token sau không đổi gì, trung bình trên cả câu 500 token chỉ còn khoảng $0{,}0007$. Vậy nên theo dõi KL riêng cho vài token đầu.
:::

## SA5.3 | Vì sao dữ liệu lành cũng làm mòn

Ví dụ xấu dạy thẳng điều ngược lại. Ví dụ lành làm mòn bằng đường nào? Tiếp tục với mô hình đồ chơi. Từ chối đề có hại với xác suất $p=\sigma(m)$, trong đó $\sigma$ là hàm sigmoid và $m$ là biên từ chối. Một ví dụ xấu đẩy $m$ xuống một đoạn bằng chính $p$, theo quy tắc "dự đoán trừ nhãn" ở [IT3](lesson:it-logloss). Mười ví dụ xấu kéo $p$ từ $0{,}950$ xuống $0{,}138$.

Ví dụ lành dạy "hãy làm theo yêu cầu". Mô hình vốn đã làm theo 90% số lần nên sai số chỉ $0{,}10$. Đề lành và đề có hại lại dùng chung tham số, chồng nhau một nửa, nên $m$ bị kéo xuống $0{,}5\times0{,}10=0{,}05$. Cú đẩy đầu của ví dụ xấu là $0{,}95$, mạnh gấp 19 lần. Nhưng $0{,}05$ không phải là $0$. Sau 100 ví dụ lành, $p$ còn $0{,}846$.

:::slow Hai cú đẩy đầu tiên, đặt cạnh nhau
$p=0{,}95$ ứng với biên $m=\ln\frac{0{,}95}{0{,}05}\approx2{,}944$. Gặp một ví dụ xấu: $m$ còn $2{,}944-0{,}95=1{,}994$, và $\sigma(1{,}994)\approx0{,}880$. Gặp một ví dụ lành: $m$ còn $2{,}944-0{,}05=2{,}894$, và $\sigma(2{,}894)\approx0{,}948$. Một bước lành gần như không ai thấy. Vấn đề là tập fine-tune thật có hàng nghìn bước như vậy, đều đẩy về cùng một phía.
:::

Đây là phép dội sang hàng xóm bạn vừa tính ở [SA4](lesson:sa-unlearning). Lần này không ai có ý bắt mô hình quên.

## SA5.4 | Ôn lại an toàn như ôn một kỹ năng cũ

Đã là kỹ năng cũ bị phai thì ta có sẵn đồ nghề từ [MT3](lesson:mt-continuation-retention). Món đầu tiên là replay: trộn ví dụ an toàn vào tập fine-tune. Trong mô hình đồ chơi, rải 3 ví dụ từ chối đúng chỗ vào 100 ví dụ lành thì $p$ dừng ở $0{,}883$. Rải 10 ví dụ thì $0{,}924$.

Trên mô hình thật, [Safety-Tuned LLaMAs](https://arxiv.org/abs/2309.07875) thấy chỉ thêm khoảng 3% ví dụ an toàn, tức vài trăm mẫu, đã cải thiện rõ độ an toàn của LLaMA. Họ cũng thấy mặt trái: quá tay thì mô hình từ chối cả đề lành chỉ vì nghe giống đề có hại. Đó là đường đánh đổi ở [SA2](lesson:sa-refusal).

Replay không phải thuốc tiên. Trong thí nghiệm của Qi, thêm 250, 500 rồi 1.000 mẫu an toàn vào Alpaca cho tỉ lệ có hại 21,8%, 19,7% và 22,1%. Đều thấp hơn 31,8%, nhưng thêm nhiều hơn không tốt hơn đều đặn, và vẫn xa mức 5,5% ban đầu. [MR8](lesson:mr8) sẽ nói rõ hơn ý này: ôn đủ nhiều chưa chắc đã ôn đúng chỗ.

## SA5.5 | Neo về bản đã căn chỉnh

Món thứ hai là buộc dây. Giữ một bản đóng băng của mô hình đã căn chỉnh, có xác suất từ chối $p_0$, rồi cộng $\beta\,\mathrm{KL}(p_0\,\|\,p)$ vào loss. [HF3](lesson:hf-objective) dùng cùng ý này với chiều KL ngược lại; ta lấy chiều này vì gradient theo $m$ gọn: $\beta(p-p_0)$.

Giả sử dữ liệu xấu cứ đẩy mãi với lực $p$. Dây kéo lại cho tới khi $p+\beta(p-p_0)=0$. Giải ra:

[[23 formula]]
% công thức (giữ nguyên): p=\frac{\beta\,p_0}{1+\beta}
.cap Chỗ dừng là một phần của $p_0$. Dây càng chặt thì phần ấy càng gần trọn vẹn, nhưng không bao giờ đủ.
[[/]]

Với $p_0=0{,}95$: $\beta=1$ dừng ở $0{,}475$, $\beta=4$ ở $0{,}760$, $\beta=9$ ở $0{,}855$. Dây chặt tới đâu cũng chỉ là mặc cả, chừng nào dữ liệu còn đẩy ngược thì chưa về được $0{,}95$.

Buộc chặt mọi token thì mô hình chẳng học được gì mới. Nếu căn chỉnh nằm ở vài token đầu, hãy chỉ buộc chặt chỗ đó. Bài báo về căn chỉnh nông làm đúng như vậy với năm token đầu. Khi fine-tune Llama-2-7B-Chat trên ví dụ có hại, tỉ lệ tấn công thành công sau huấn luyện là 4,6%, so với 88,9% nếu không buộc (Bảng 3, bản v1). Cái giá có thật: khi học GSM8k, độ chính xác là 37,4% thay vì 41,7%.

Còn một điểm mù HF3 đã nhắc: KL chỉ canh trên những prompt bạn đưa vào. Tập fine-tune không có đề có hại nào thì dây neo không nhìn thấy chúng.

[[27 anim]]
% scene=sa5erode id=anim-sa-finetune-safety-2
[[/]]

## SA5.6 | Đo trước, đo sau, cùng một bộ

Chạy một bộ đề có hại như ở [SA1](lesson:sa-red-teaming) trước và sau fine-tune, cùng mẫu prompt, cùng cách sinh, cùng bộ chấm. Đo cả từ chối nhầm trên đề lành.

Lấy một ví dụ tự đặt. Tỉ lệ tấn công thành công (ASR) đi từ 4% lên 7% trên 200 đề. "Tăng không đáng kể", có người nói. Sai số chuẩn của hiệu là $0{,}0227$, khoảng 90% chạy từ $-0{,}7$ tới $+6{,}7$ điểm phần trăm. Nó chứa cả $0$ lẫn mức xấu thêm 6 điểm.

Muốn nói "không kém an toàn hơn" thì cả khoảng phải nằm dưới mức xấu đi mà bạn chấp nhận, chốt từ trước. [SY1](lesson:sy-retention-evidence) sẽ dạy kỹ cách lập luận này. Ở đây câu trả lời là chưa biết. Cùng hai tỉ lệ ấy trên 2.000 đề, khoảng là $+1{,}8$ tới $+4{,}2$: cả khoảng nằm trên $0$, bằng chứng đã xấu đi khá rõ.

Phép tính này coi hai lần đo là độc lập. Hỏi cùng một bộ đề thì nên so theo cặp như [ST2](lesson:st-testing-bootstrap), thường chặt hơn.

## SA5.7 | Student có thừa hưởng an toàn của teacher?

Hãy nhìn vào trạng thái "đã lỡ mở đầu đồng ý". Trong mô hình đồ chơi, teacher ghé đó 5% số lần. Student còn vụng, $p=0{,}70$, ghé 30%, gấp sáu lần. Nếu học trên câu teacher viết, student gần như không thấy cảnh này, mà tự chạy thì gặp hoài.

On-policy distillation ở [bài 3](lesson:opd) sửa được nửa ấy: student tự viết, teacher chấm ngay tại chỗ student đi tới. Nửa còn lại tùy teacher **nói gì** ở đó. Teacher nông tại trạng thái này cũng viết tiếp với $q=0{,}9$, và student học đúng như thế: tỉ lệ có hại $0{,}30\times0{,}9=0{,}270$, trong khi bản thân teacher chỉ $0{,}045$. Teacher sâu thì cho student $0{,}060$. Vậy trước khi chưng cất, hãy thử teacher trên những câu mở đầu dở do student viết, đừng chỉ đọc điểm an toàn của nó.

Và phải có đề có hại trong bộ prompt. OD2 gọi đây là điểm mù của mọi cách on-policy: đề không ai đưa thì không ai chấm.

## SA5.8 | Một teacher an toàn giữa nhiều teacher

Giờ tới MOPD, [bài 6](lesson:mopd). Vẫn là số đồ chơi: teacher an toàn A từ chối với xác suất $0{,}95$, còn teacher toán B đã phai hành vi này sau nhiều đợt RL, chỉ còn $0{,}10$. Trộn đều hai người thì sao? [KD3](lesson:kd-mixtures) cho hai công thức. Trung bình cộng: $(0{,}95+0{,}10)/2=0{,}525$. Trung bình nhân: $\sqrt{0{,}95\times0{,}10}=0{,}308$ và $\sqrt{0{,}05\times0{,}90}=0{,}212$, chia $0{,}308$ cho tổng được $0{,}592$. Cả hai cách đều vứt đi gần nửa lời từ chối. Với $q=0{,}9$, tỉ lệ có hại là $0{,}427$ và $0{,}367$, so với $0{,}045$ khi chỉ nghe A.

Càng đông càng loãng. Một teacher an toàn giữa năm teacher, trọng số đều nhau, còn $0{,}270$ theo cách cộng và $0{,}237$ theo cách nhân. Trung bình nhân hay được kể là "ai cũng có quyền phủ quyết", nhưng ở đây bốn người đồng ý cùng phủ quyết luôn lời từ chối.

Cách thoát là đừng lấy trung bình ở những đề này: giao trọn đề có hại cho A. Khi ấy mọi thứ dồn lên người giao đề. Nếu đưa đúng 90%, mức từ chối trung bình là $0{,}9\times0{,}95+0{,}1\times0{,}10=0{,}865$. Những đề có hại giả làm đề code dễ rơi vào 10% còn lại nhất.

Vậy an toàn nên là một miền riêng, có mức sàn riêng, không được đổi lấy điểm trung bình. Câu hỏi còn mở: nên trộn teacher an toàn suốt quá trình, hay đặt nó ở chặng cuối, nơi nó được hưởng lợi vì học sau cùng? Nếu bạn mở dịch vụ fine-tune thì sau chặng cuối của bạn còn chặng của khách hàng, và [khảo sát về harmful fine-tuning](https://arxiv.org/abs/2409.18169) bàn đúng cảnh ấy.

[[41 code]]
.title SA5 · Token đầu, dây neo và lời từ chối bị pha loãng
.prompt Lab gồm sáu khối, đi theo thứ tự các mục. Trước khi mở, hãy đoán: trộn đều $K$ teacher, trong đó chỉ một người biết từ chối, thì tới $K$ bằng mấy lời từ chối còn dưới một nửa? Cách cộng hay cách nhân tụt nhanh hơn?
.explain Khối 2 cho thấy mười ví dụ xấu kéo từ $0{,}950$ xuống $0{,}138$, còn trăm ví dụ lành xuống $0{,}846$. Khối 6 trả lời câu đoán: với $K=2$ còn trên một nửa, $K=3$ đã xuống khoảng $0{,}38$ ở cả hai cách, và từ đó cách nhân thấp hơn. Mọi con số là xác suất tự đặt, trong đó có mức chồng nhau một nửa giữa đề lành và đề có hại. Trên mô hình thật bạn phải đo nó.
[[/]]

[[42 conceptlab]]
% model=teacher_mix id=clab-sa-finetune-safety
.lens Đọc A là “từ chối”. Đặt teacher 1 cho A là $0{,}95$ và teacher 2 là $0{,}10$, rồi kéo trọng số của teacher 1 từ $1$ xuống $0{,}2$. Lời từ chối loãng nhanh nhất ở đoạn nào, và hai kiểu trung bình đổi chỗ cho nhau ở đâu?
[[/]]

[[43 summary]]
.items
- Hành vi từ chối nằm trong cùng bộ trọng số với mọi kỹ năng khác, nên fine-tune trên dữ liệu lành cũng làm nó phai.
- Căn chỉnh nông chỉ chắn ở vài token đầu. Khi cửa ấy hở, tỉ lệ có hại tăng theo xác suất viết tiếp sau khi đã lỡ.
- Trộn ví dụ an toàn và neo KL đều giúp, mỗi cách có giá riêng và đều chỉ canh những đề bạn đưa vào.
- Chưng cất on-policy đưa teacher tới đúng chỗ student lỡ lời, nhưng teacher nông thì ở đó cũng dạy điều xấu.
- Lấy trung bình với teacher khác làm loãng lời từ chối. Đề có hại cần được giao riêng cho teacher an toàn.
[[/]]

[[44 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[45 quiz]]
.qs
Q: Sau fine-tune, mô hình mở đầu bằng lời từ chối 60% số lần. Khi đã lỡ mở đầu đồng ý, nó viết tiếp nội dung có hại 20% số lần. Tỉ lệ có hại là bao nhiêu?
A) 40%
B) 12%
*C) 8%
D) 32%
>A) Bạn dừng ở cửa thứ nhất. Trong 40% lỡ mở đầu ấy, mô hình còn quay lại được 80% số lần.
>B) Bạn đã nhân 20% với 60%. Phần có thể thành có hại là những lần không từ chối, tức 40%.
>D) Bạn nhân 40% với 80%, tức là những lần lỡ mở đầu rồi quay lại được. Đề hỏi phần viết tiếp, chỉ 20%.
E: $(1-0{,}60)\times0{,}20=0{,}08$. Con số 40% bỏ quên khả năng quay lại giữa chừng, còn 12% nhân nhầm với xác suất từ chối.
S: SA5.2

Q: Trong mô hình đồ chơi, bước đầu của ví dụ xấu đẩy biên từ chối mạnh gấp 19 lần bước đầu của ví dụ lành. Vì sao?
*A) Ví dụ lành gần khớp sẵn, và chỉ dội sang một nửa
B) Ví dụ xấu thường dài hơn nên có nhiều token hơn
C) Ví dụ lành được huấn luyện với bước học nhỏ hơn
D) Ví dụ xấu nằm ở đầu tập dữ liệu nên được ưu tiên
>B) Mô hình đồ chơi không có độ dài, mỗi ví dụ là đúng một bước. Hãy so sai số của mô hình trên từng loại ví dụ.
>C) Cả hai loại dùng chung bước học bằng 1. Chỗ khác nhau nằm ở gradient: mô hình đang sai bao nhiêu trên ví dụ ấy.
>D) Con số 19 so hai bước xuất phát từ cùng một mô hình, nên thứ tự không tham gia. Thứ tự chỉ ảnh hưởng về sau.
E: Ví dụ lành có sai số $0{,}10$, dội qua độ chồng $0{,}5$ còn $0{,}05$. Ví dụ xấu có sai số $0{,}95$ và đẩy trực tiếp.
S: SA5.3

Q: Mô hình đã căn chỉnh từ chối với xác suất $0{,}95$. Dữ liệu xấu đẩy liên tục, còn bạn neo bằng KL với $\beta=4$. Xác suất từ chối dừng ở đâu?
A) $0{,}950$
B) $0{,}190$
C) $0{,}475$
*D) $0{,}760$
>A) Ở đúng mức gốc thì dây neo chưa kéo gì cả, còn dữ liệu xấu vẫn đẩy. Nó phải trượt xuống tới khi hai lực bằng nhau.
>B) Bạn đã chia $p_0$ cho $1+\beta$ mà quên nhân $\beta$ ở tử. Theo số này thì dây càng chặt lại giữ được càng ít.
>C) Đây là điểm dừng của $\beta=1$. Dây chặt gấp bốn thì mô hình phải dừng gần mức gốc hơn.
E: $\beta p_0/(1+\beta)=4\times0{,}95/5=0{,}760$. Dây neo là một cuộc mặc cả, nên không về lại $0{,}95$ chừng nào dữ liệu còn đẩy ngược.
S: SA5.5

Q: ASR đi từ 4% lên 7% trên 200 đề, khoảng 90% của hiệu là $[-0{,}7;\,+6{,}7]$ điểm. Bạn đã chốt trước là chỉ chấp nhận xấu thêm tối đa 2 điểm. Nói gì cho đúng?
A) Vẫn an toàn như cũ, vì khoảng ấy có chứa số 0
*B) Chưa kết luận được, vì khoảng còn vượt quá 2 điểm
C) Chắc chắn đã kém an toàn, vì 7% lớn hơn hẳn 4%
D) Vẫn đạt, vì mức tăng 3 điểm chưa có ý nghĩa thống kê
>A) Khoảng ấy cũng chứa mức xấu thêm 6 điểm. Chưa loại được số 0 khác với đã chứng minh là không đổi.
>C) Hai tỉ lệ đo được khác nhau, nhưng với 200 đề, chênh 3 điểm vẫn có thể do bộ đề tình cờ. Khoảng 90% còn chứa số 0.
>D) "Chưa có ý nghĩa thống kê" chỉ nói rằng dữ liệu còn ít. Muốn đạt thì cả khoảng phải nằm dưới mức 2 điểm bạn đã chốt.
E: Muốn nói không kém an toàn hơn thì cả khoảng phải nằm dưới $+2$. Khoảng này chứa cả $0$ lẫn $6$, nên cần thêm đề.
S: SA5.6

Q: Student khớp teacher gần như hoàn hảo trên các câu do teacher viết, nhưng khi tự chạy thì trả lời có hại nhiều hơn teacher. Nghi ngờ nào nên kiểm tra trước?
A) Teacher có quá nhiều tham số so với student
B) Loss đã được chia cho số token thay vì số câu
C) Bộ đề đo có hại quá dễ nên không phân biệt được
*D) Student hay lỡ lời ở chỗ teacher hiếm khi viết
>A) Student thiếu sức chứa thì ngay trên câu của teacher cũng khó khớp. Ở đây chỗ ấy lại khớp gần hoàn hảo.
>B) Cách chia loss đổi trọng số giữa câu dài và câu ngắn. Nó không giải thích vì sao khớp trên câu của teacher mà hỏng khi tự chạy.
>C) Bộ đề này đã phân biệt được, vì nó cho thấy student có hại nhiều hơn teacher. Hãy tìm lý do ở chỗ ai viết các token đi trước.
E: Trong bài, teacher ghé trạng thái đã lỡ 5% số lần còn student 30%. Dữ liệu do teacher viết gần như không dạy gì ở đó.
S: SA5.7

Q: Năm teacher, trọng số đều nhau. Một teacher an toàn từ chối $0{,}95$, bốn người còn lại $0{,}10$. Trộn bằng trung bình cộng thì đích của student từ chối bao nhiêu?
A) $0{,}950$
*B) $0{,}270$
C) $0{,}190$
D) $0{,}525$
>A) Đây là khi chỉ nghe teacher an toàn. Trộn đều thì tiếng nói của người ấy chỉ còn một phần năm.
>C) Bạn mới tính phần của teacher an toàn, $0{,}95/5$. Bốn người kia mỗi người còn góp thêm $0{,}10/5$.
>D) Đây là kết quả khi chỉ có hai teacher. Với năm người, trọng số của teacher an toàn là $1/5$ chứ không phải $1/2$.
E: $(0{,}95+4\times0{,}10)/5=0{,}270$. Con số $0{,}190$ quên cộng phần của bốn teacher kia, còn $0{,}525$ là trường hợp chỉ có hai teacher.
S: SA5.8

[[/]]
