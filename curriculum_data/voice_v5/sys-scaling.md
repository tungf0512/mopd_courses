@lesson sys-scaling | S5 | Scaling Laws: Kaplan & Chinchilla
@sig meaning.p.mathdeep.h3.p.viz.key.code.note.anim.conceptlab.h3.gpulab.h3.p.h3.p.summary.reflist.h3.p.p.h3.p.p.h3.p.p.code.quiz
@title
Scaling law: đoán trước mô hình lớn từ mô hình nhỏ
@short
Scaling law: Kaplan và Chinchilla
@lede
Bạn có một ngân sách tính toán cố định. Nên làm mô hình to hơn, hay cho nó đọc nhiều dữ liệu hơn? Hai bài báo cách nhau hai năm đã trả lời khác hẳn nhau.
@studio
- Giải thích cho bạn mình ba thí nghiệm khác nhau: chỉ tăng cỡ mô hình, chỉ tăng dữ liệu, và giữ nguyên tổng compute. Vì sao phải ghi rõ loss đo theo đơn vị nào và dùng tokenizer nào?
- Tự khớp $L(N)=c+a(N/N_{\text{ref}})^{-\alpha}$ trên vài cấu hình, rồi dự đoán những cấu hình bạn đã cất riêng. Sai số cho biết điều gì?
- Lập kế hoạch cho một nghiên cứu scaling thật: ghi nguồn gốc từng điểm dữ liệu ra sao, đo độ bất định bằng cách nào? Nêu một kết luận mà dữ liệu giả lập trong lab không cho phép bạn rút ra.
@body

[[0 meaning]]
.why Huấn luyện mô hình lớn rất đắt, nên người ta muốn **đoán trước khi chi tiền**: huấn luyện vài mô hình nhỏ, khớp một đường cong, rồi kéo dài đường cong ấy để chọn cỡ mô hình và lượng dữ liệu. Trong bài này bạn tự làm một thí nghiệm như vậy ở cỡ nhỏ, hiểu quy tắc Chinchilla, và hiểu vì sao các mô hình ngày nay cố ý không theo quy tắc đó.
.learn
- Huấn luyện một dãy mô hình lớn dần và khớp một luật lũy thừa.
- Hiểu quy tắc khoảng 20 token cho mỗi tham số của Chinchilla và nó từ đâu ra.
- Giải thích vì sao các mô hình ngày nay được huấn luyện với nhiều token hơn thế rất nhiều.
- Nối scaling law của pretraining với scaling của RL.
.pre S1 vì từ đó có $C\approx6ND$, N5 vì lab huấn luyện những GPT nhỏ như bạn đã tự xây ở đó, LA2 về least squares để khớp đường cong.
.next B4 dạy mô hình đã pretrain biết trả lời. U6 dùng đường cong chữ S cho RL, D5 về thiết kế thí nghiệm.
[[/]]

Nếu bạn huấn luyện mô hình ngày càng lớn trên ngày càng nhiều dữ liệu, loss kiểm định giảm dần. Điều đáng chú ý là nó giảm khá *đều đặn*, theo một **luật lũy thừa**: cứ mỗi lần tăng gấp mười, phần loss còn giảm được lại nhỏ đi cùng một tỉ lệ. Lấy số mũ $0{,}05$ làm ví dụ: tăng gấp mười thì phần ấy còn $10^{-0{,}05}\approx0{,}89$, tăng gấp mười lần nữa thì lại nhân tiếp $0{,}89$. Nhờ sự đều đặn ấy, vài lần chạy nhỏ có thể cho ta hình dung về lần chạy lớn.

Gọi $N$ là số tham số, $D$ là số token huấn luyện, $C$ là tổng compute, tức tổng số phép tính. Hoffmann và cộng sự mô tả loss như sau:

[[2 mathdeep]]
% công thức (giữ nguyên): L(N,D) = \dfrac{A}{N^{\alpha}} + \dfrac{B}{D^{\beta}} + E
.name Loss theo số tham số và số token (Chinchilla)
.read
- A/N^{\alpha} :: Phần loss vì mô hình còn quá nhỏ. Thêm tham số thì phần này giảm.
- B/D^{\beta} :: Phần loss vì mô hình đọc chưa đủ. Thêm token thì phần này giảm.
- E :: Phần còn lại dù $N$ và $D$ lớn tới đâu, theo mô hình này. Đây là một hằng số được khớp từ dữ liệu, chưa phải phép đo chính xác entropy của ngôn ngữ.
.whole Loss được tách thành ba khoản: khoản thiếu tham số, khoản thiếu dữ liệu, và một mức sàn. Nhờ tách riêng, ta hỏi được mô hình đang thiếu gì.
.intuition Mô hình rất to mà đọc ít thì $B/D^\beta$ vẫn lớn: nó đang đói dữ liệu. Mô hình nhỏ mà đọc vô tận thì vẫn kẹt ở $A/N^\alpha$. Muốn loss thấp, phải lo cả hai khoản.
.origin Hoffmann và cộng sự (2022) khớp dạng cộng này theo $N$ và $D$. Kaplan và cộng sự (2020) nghiên cứu các dạng scaling liên quan. Hệ số và số mũ phụ thuộc vào thiết lập thí nghiệm của từng nhóm.
[[/]]

Ba khoản này gợi nhớ tới bias, variance và nhiễu ở [B3](lesson:b-general): thiếu vì mô hình quá đơn giản, thiếu vì dữ liệu quá ít, và phần không ai xóa được. Khác ở chỗ B3 chứng minh được đẳng thức của mình, còn dạng cộng ở đây là một giả thiết được khớp vào số đo.

## S5.1 | Chia ngân sách cho mô hình hay cho dữ liệu?

Compute để huấn luyện xấp xỉ $C\approx6ND$ như ở S1. Ngân sách đã chốt thì tích $ND$ cũng chốt: tăng $N$ gấp đôi thì $D$ phải còn một nửa. Theo công thức ở trên, bạn sẽ giảm được khoản này và làm phình khoản kia. Chỗ nào là vừa?

:::slow Thử chia một ngân sách tí hon
Rút công thức còn $L=\frac1N+\frac1D$, bỏ mức sàn, và cho ngân sách buộc $ND=16$. Dồn hết cho dữ liệu, $N=1$, $D=16$: loss là $1+0{,}0625=1{,}0625$. Dồn hết cho mô hình, $N=16$, $D=1$: vẫn $1{,}0625$. Chia $N=D=4$: chỉ còn $0{,}25+0{,}25=0{,}5$. Bỏ đói bên nào thì khoản của bên ấy cũng nuốt hết phần lời bên kia. Ở đây hai khoản có dạng giống hệt nhau nên điểm đẹp là $D=N$. Với hệ số và số mũ thật, điểm ấy dời sang chỗ khác.
:::

**Kaplan và cộng sự (2020)** khuyên nghiêng về mô hình lớn, dữ liệu tương đối ít. Hai năm sau, **Hoffmann và cộng sự (2022)**, trong bài báo quen gọi là Chinchilla, làm lại thí nghiệm kỹ hơn và ra lời khuyên khác: tăng $N$ và $D$ theo cùng tỉ lệ, với $D_{\text{optimal}}\approx20\,N_{\text{optimal}}$, tức khoảng 20 token cho mỗi tham số. Nhìn lại, nhiều mô hình lớn trước đó như GPT-3 hay Gopher có quá nhiều tham số so với số token chúng được đọc.

[[5 viz]]
% id=chinchilla
[[/]]

:::key Lời khuyên này đổi điều gì?
Với cùng một ngân sách, một mô hình nhỏ hơn nhưng đọc nhiều hơn thường đạt loss thấp hơn một mô hình to mà đọc thiếu. Các mô hình mở như LLaMA và Qwen đã đi theo hướng đọc rất nhiều token, vượt xa lời khuyên cũ của Kaplan.

Chúng thậm chí đi xa hơn cả Chinchilla, vì một lý do khác: mô hình nhỏ thì rẻ khi phục vụ hàng tỉ request. Ta sẽ quay lại chuyện này ở S5.3.
:::

Từ hai phương trình $C=6ND$ và $D=20N$, bạn giải ra được cấu hình cho mọi ngân sách. Thế $D$ vào: $C=6N\times20N=120N^2$, nên $N=\sqrt{C/120}$, và có $N$ thì có $D$.

[[7 code]]
.title Có ngân sách rồi, chọn $N$ và $D$ thế nào?
.prompt Cho $C=6ND$ và $D=20N$. Tính $N$ và $D$ cho ba ngân sách $10^{21}$, $10^{23}$ và $10^{25}$. Trước khi chạy, hãy đoán: ngân sách tăng 100 lần thì $N$ tăng mấy lần?
.explain Từ $10^{21}$ lên $10^{23}$, compute tăng 100 lần nhưng $N$ và $D$ chỉ tăng 10 lần mỗi thứ, vì cả hai tỉ lệ với $\sqrt C$. Tỉ lệ $D/N$ luôn bằng 20 đơn giản vì ta đã đặt nó như vậy. Với dữ liệu hay kiến trúc khác, con số tối ưu có thể khác 20.
[[/]]

:::note Còn learning rate thì sao?
Ta vừa chọn cỡ mô hình, nhưng learning rate và cách khởi tạo cũng thay đổi theo cỡ. Giá trị tốt nhất ở mô hình nhỏ thường không còn tốt ở mô hình lớn. **$\mu$P** (Maximal Update Parameterization) chỉnh khởi tạo và learning rate theo từng lớp, sao cho độ lớn của cập nhật vẫn ổn định khi mô hình rộng ra. Nhờ vậy, bạn dò siêu tham số ở mô hình nhỏ rồi mang thẳng sang mô hình lớn.
:::

[[9 anim]]
% scene=scaling id=anim-sys-scaling-1
.lens Mỗi nấc trên trục ngang là compute gấp 10. Loss mỗi lần chỉ còn lại cùng một tỉ lệ so với nấc trước, nên càng về sau càng phải trả nhiều cho một chút tiến bộ.
[[/]]

[[10 conceptlab]]
% model=evidence id=sys-scaling-lab-1
.lens Bạn thấy mô hình mới tốt hơn một chút. Kéo sai số chuẩn lên rồi xem: khi nào còn dám nói "không thua kém", khi nào chỉ dám nói "chưa thấy khác biệt"?
[[/]]

## S5.2 | Tự làm một nghiên cứu scaling cỡ nhỏ

Con số 20 là kết quả khớp của người khác. Muốn biết một lời đoán kiểu ấy chắc tới đâu, bạn nên tự vẽ một đường. Lab này dùng những GPT ký tự nhỏ, chạy được trên một GPU. Hãy cất riêng một mô hình trước khi khớp, để có cái mà kiểm tra lời đoán.

[[12 gpulab]]
.goal Huấn luyện 6 GPT ký tự, từ khoảng 13 nghìn tới khoảng 5 triệu tham số (không tính embedding), cùng số bước. Đo loss kiểm định, khớp $L(N)=c+aN^{-\alpha}$, rồi dùng nó để đoán mô hình lớn hơn.
.expect Đây là một bài tập khớp đường cong, nên kết quả có thể lộn xộn: loss có khi không giảm đều, số mũ có khi không dương. Hãy ghi loss của từng seed, số token, compute, phần dư, và sai số trên mô hình bạn đã cất riêng. Hằng số $c$ khớp từ sáu điểm chưa thể coi là entropy thật. Những dự đoán cho mô hình 10 tới 100 triệu tham số chỉ là kéo dài đường cong, cần kiểm chứng.
.map
- S5 · Kaplan: đếm tham số :: `n_params` chỉ đếm tham số của các khối Transformer. Kaplan và cộng sự cũng bỏ embedding ra ngoài, vì ở mô hình nhỏ nó làm lệch đường cong.
- S5.2 · Khớp định luật :: Ta thử nhiều giá trị `c` trên một lưới. Khi đã giữ $c$, $\log(L-c)$ là đường thẳng theo $\log N$, nên hồi quy tuyến tính cho ngay `alpha` và `a`.
- Bài F4.6 · Huấn luyện :: Mọi mô hình dùng AdamW, warmup 100 bước, bf16. Mô hình lớn dùng learning rate nhỏ hơn, vì learning rate tốt nhất thường giảm khi mô hình lớn lên.
- S5.5 · Giới hạn của thí nghiệm :: Mọi mô hình chạy cùng số bước, tức cùng lượng dữ liệu. Vậy ta đang xem loss theo $N$ khi $D$ cố định, chưa phải cách chia compute tối ưu. Với tập nhỏ như Shakespeare, mô hình lớn nhất có thể bắt đầu overfit và đường cong sẽ cong lên.
[[/]]

## S5.3 | Vì sao mô hình ngày nay đọc nhiều hơn Chinchilla tới gần trăm lần?

Hoffmann và cộng sự đã huấn luyện hơn 400 mô hình để đi tới con số khoảng 20 token cho mỗi tham số. Thế mà bài tập S1.4 cho thấy một mô hình cỡ 8 tỉ tham số được huấn luyện trên 15 nghìn tỉ token, tức khoảng 1.870 token mỗi tham số, gấp gần 100 lần. Theo lời khuyên ở S5.1 thì họ đang phí tiền.

Thật ra họ tối ưu một thứ khác. Chinchilla trả lời câu hỏi: "với tiền *huấn luyện* cố định, loss thấp nhất là bao nhiêu?" Huấn luyện thì chỉ trả tiền một lần, còn phục vụ hàng triệu người thì ngày nào cũng trả, và mô hình càng nhỏ càng rẻ ở khoản này. Vì vậy người ta cố ý chọn mô hình nhỏ và cho nó đọc thật lâu. Huấn luyện kém hiệu quả đi một chút, bù lại tiết kiệm nhiều về sau.

## S5.4 | Sang RL, đường cong đổi hình

Phần sau của khóa học là RL, và ở đó người ta cũng muốn đoán trước khi chi tiền. Có mang luật lũy thừa sang được không? Loss của pretraining có thể giảm dần mãi về phía mức sàn, nên luật ấy hợp với nó. Trong RL, thứ ta theo dõi thường là tỉ lệ làm đúng, một con số kẹt giữa 0 và 1. Lúc đầu nó tăng chậm, giữa chừng tăng nhanh, rồi chững lại gần một mức trần. ScaleRL (bài U6) vì thế dùng **đường cong chữ S**.

Cách nghĩ thì vẫn vậy: khớp trên những lần chạy nhỏ để đoán lần chạy lớn, và tách hai câu hỏi "trần ở đâu" với "tới trần nhanh cỡ nào". Cả hai loại đường cong có chung một điểm yếu là chỉ đáng tin quanh vùng đã đo. Kéo quá xa, hoặc đổi dữ liệu và công thức huấn luyện giữa chừng, lời đoán có thể sai hẳn.

[[17 summary]]
.items
- Bạn có thể khớp $L(N)=c+aN^{-\alpha}$ từ 6 mô hình nhỏ để đoán mô hình lớn hơn, nhưng dữ liệu ít thì lời đoán cũng yếu.
- Chinchilla: với compute cố định, tăng số tham số và số token theo cùng tỉ lệ, khoảng 20 token mỗi tham số.
- Các mô hình ngày nay đọc nhiều hơn mức đó để có mô hình nhỏ mà tốt, rẻ khi phục vụ.
- RL dùng đường cong chữ S (ScaleRL) vì tỉ lệ đúng có trần, còn tinh thần dự đoán từ lần chạy nhỏ thì vẫn giữ.
[[/]]

[[18 reflist]]
[[/]]

## S5.5 | Lab của ta thật ra trả lời câu hỏi nào?

Nhìn lại lab ở S5.2: sáu mô hình, cùng số bước. Nó cho biết loss đổi thế nào theo cỡ mô hình *khi lượng dữ liệu đứng yên*. Nó không cho biết tỉ lệ chia tốt nhất, vì mô hình lớn hơn đã tiêu nhiều compute hơn.

Có ba câu hỏi nghe gần giống nhau: chỉ tăng $N$ thì sao, chỉ tăng $D$ thì sao, và giữ nguyên $C$ rồi đổi cách chia thì sao. Lab trả lời câu thứ nhất, Chinchilla trả lời câu thứ ba. Muốn tự trả lời câu thứ ba, bạn cần nhiều cặp $(N,D)$ ở vài mức ngân sách, giữ nguyên những yếu tố khác, và ghi rõ compute được tính hay đo thế nào.

Bảng dữ liệu cho một nghiên cứu như vậy nên có: số tham số và cách đếm, số token thật, loss kiểm định, seed, cấu hình, cách chia dữ liệu, và nguồn gốc của từng điểm. Nếu số liệu là giả lập để tập khớp đường cong, hãy ghi chữ "giả lập" ở mọi bảng và hình. Lấy dữ liệu sinh từ một luật lũy thừa rồi tuyên bố đã xác nhận luật ấy thì chỉ là đi một vòng tròn.

## S5.6 | Khớp một phần, đoán phần còn lại

Trong lab phân tích, ta viết $L(N)=c+a(N/N_{\text{ref}})^{-\alpha}$. Chia cho $N_{\text{ref}}$ để các con số không quá chênh lệch khi giải; nó làm đổi $a$ nhưng không đổi $\alpha$. Hằng số $c$ là mức sàn, đừng tự gán bằng 0. Chương trình thử từng $\alpha$ trên một lưới cho trước. Khi $\alpha$ đã giữ yên, $(N/N_{\text{ref}})^{-\alpha}$ chỉ còn là một cột số, và $L$ là hàm bậc nhất theo $c$ và $a$. Vậy ta giải bình phương tối thiểu như ở LA2 để tìm hai số ấy, rồi bỏ những nghiệm vô lý. Đổi lưới, đổi khoảng hay đổi trọng số các điểm đều có thể đổi kết quả, nên hãy ghi chúng vào cấu hình.

Khớp đẹp trên những điểm đã thấy thì dễ. Muốn thử đường cong thật sự, hãy cất ít nhất hai cấu hình, không cho chúng tham gia khớp, rồi dùng đường cong đoán loss của chúng. Đây là *cấu hình* để dành, khác với tập kiểm định dùng để tính từng giá trị loss.

Đường cong đi qua sáu điểm rất đẹp vẫn có thể đoán sai xa ở mô hình lớn hơn nhiều. Hai dấu hiệu đáng ngại là phần dư có quy luật (chẳng hạn hai đầu dương, ở giữa âm), và $\alpha$ nhảy mạnh khi bỏ một điểm. Gặp chúng, hãy báo lại độ nhạy ấy và xem dạng hàm có hợp không, trước khi gọi kết quả là "định luật".

## S5.7 | Trung thực với nguồn số liệu và độ bất định

`scaling_analysis.py` chạy mặc định trên một bộ số giả lập có dán nhãn, và nhận file CSV nếu bạn có kết quả thật. Nó in ra cấu hình nào dùng để khớp, cấu hình nào để dành, giá trị dự đoán và phần dư. Thêm `--plot` thì có hình, nếu máy có Matplotlib. Chương trình không tự vẽ thanh sai số, vì một đường cong duy nhất không cho biết độ bất định.

Độ bất định đến từ hai nơi. Huấn luyện lại với seed khác cho loss khác: muốn biết khác bao nhiêu thì phải chạy lặp. Chấm trên bộ câu hỏi khác cũng cho điểm khác: muốn biết thì phải xét theo mẫu. Đừng lấy cái này thay cho cái kia.

Tự kiểm tra bằng hai tình huống. Bạn tăng $N$ nhưng giữ số bước và số token mỗi batch: $D$ không đổi còn $C$ tăng, nên đây không phải so sánh cùng compute. Bạn đổi tokenizer: loss trung bình mỗi token giờ đo theo một đơn vị khác, nên phải quy về bit mỗi byte như ở [LM2](lesson:lm-likelihood-eval) trên cùng cách đo, hoặc nói rõ sự khác biệt. Cuối cùng, hãy báo cả những lần khớp hỏng. Chọn đường cong hợp ý sau khi đã xem hết kết quả thì người đọc không còn cách nào biết bạn đoán giỏi hay chọn khéo.

[[28 code]]
.title Khớp trên một phần, kiểm tra trên phần để dành
.prompt Bộ số mặc định là giả lập, sinh ra để bạn tập. Hãy đọc hàm `fit_power_law` và trả lời: vì sao phải chia $N$ cho giá trị nhỏ nhất, và vì sao bỏ nghiệm có mức sàn âm?

Sau đó thử thu hẹp lưới $\alpha$ hoặc bỏ một điểm, rồi xem dự đoán cho các cấu hình để dành đổi bao nhiêu.
.explain Phần dư trên các cấu hình để dành mới là con số đáng đọc; sai số trên những điểm đã dùng để khớp luôn trông đẹp hơn thực tế. Vì số liệu là giả lập, kết quả chỉ kiểm tra cách phân tích, chưa nói gì về một mô hình có thật.
[[/]]

[[29 quiz]]
.qs
Q: Vì sao các mô hình ngày nay được huấn luyện với nhiều token hơn hẳn quy tắc Chinchilla?
A) Vì Chinchilla đã bị chứng minh là sai
*B) Vì Chinchilla chỉ tối ưu chi phí huấn luyện, còn mô hình nhỏ đọc lâu thì rẻ hơn nhiều khi phục vụ
C) Vì không tìm được đủ dữ liệu
D) Vì GPU ngày càng rẻ nên không cần tính toán
E: Huấn luyện trả tiền một lần, suy luận trả tiền mỗi ngày. Khi tính cả hai, chấp nhận huấn luyện kém hiệu quả một chút để có mô hình nhỏ hơn là đáng.

Q: Trong lab, vì sao không tính tham số embedding khi khớp đường cong?
A) Vì embedding không có tham số nào
*B) Vì ở mô hình nhỏ embedding làm lệch đường cong; Kaplan và cộng sự cũng đếm theo cách này
C) Vì embedding quá lớn, không đếm được
D) Vì embedding không được huấn luyện
E: Embedding phụ thuộc cỡ từ vựng, nên ở mô hình nhỏ nó chiếm tỉ lệ lớn một cách bất thường. Bỏ ra thì các mô hình so với nhau đều hơn.

Q: So với Kaplan (2020), kết luận chính của Chinchilla là gì?
A) Chỉ cần tăng số tham số
*B) Tăng tham số và dữ liệu theo cùng tỉ lệ, $D\approx20N$; nhiều mô hình trước đó đã đọc quá ít
C) Lượng dữ liệu không ảnh hưởng nhiều
D) Compute không ảnh hưởng tới loss
E: Với compute cố định, dồn hết vào tham số thì khoản $B/D^\beta$ phình ra. Chinchilla tìm ra điểm cân bằng ở khoảng 20 token mỗi tham số trong thiết lập của họ.

Q: Trong $L(N,D)=A/N^\alpha+B/D^\beta+E$, số hạng $E$ là gì?
A) Learning rate
*B) Mức sàn mà loss tiến tới, được ước lượng từ dữ liệu và thiết lập cụ thể
C) Số epoch
D) Cỡ batch
E: Khi $N$ và $D$ rất lớn, hai số hạng đầu tiến về 0 và còn lại $E$. Nó là kết quả của phép khớp, nên khớp từ sáu mô hình nhỏ thì đừng đọc nó như entropy thật của ngôn ngữ.

Q: $\mu$P giải quyết chuyện gì?
A) Giảm số phép tính của mỗi bước
*B) Chỉnh khởi tạo và learning rate theo lớp, để siêu tham số dò ở mô hình nhỏ dùng được cho mô hình lớn
C) Tăng cỡ từ vựng
D) Giảm dung lượng KV cache
E: Bình thường, learning rate tốt nhất thay đổi theo cỡ mô hình. $\mu$P giữ độ lớn của cập nhật ổn định khi mô hình rộng ra, nên không phải dò lại từ đầu.
[[/]]
