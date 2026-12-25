@lesson sys-accounting | S1 | Transformer Accounting: Tham số, FLOPs & Bộ nhớ
@sig frameworkmap.meaning.p.h3.p.mathdeep.anim.conceptlab.h3.p.key.viz.code.h3.p.h3.code.h3.p.summary.reflist.h3.p.p.p.p.p.h3.p.p.h3.p.h3.p.quiz
@title
Tính nhẩm một Transformer: tham số, FLOP và bộ nhớ
@short
Tính nhẩm tham số, FLOP, bộ nhớ
@lede
Mô hình này có chạy nổi trên máy của bạn không? Trước khi bật máy, một tờ giấy và ba phép đếm đã trả lời được gần hết: bao nhiêu tham số, bao nhiêu phép tính, bao nhiêu byte.
@studio
- Không nhìn lại bài, hãy chỉ cho một bạn mới vào nhóm cách đếm tham số của một mô hình kiểu LLaMA có GQA và SwiGLU. Dùng một ví dụ bằng số và nói rõ phép đếm nhanh này bỏ sót những gì.
- Bắt đầu từ câu "mỗi tham số tham gia một phép nhân và một phép cộng", tự suy ra $C\approx6ND$. Bước nào là quy ước đếm, bước nào là xấp xỉ, và khi nào phần attention bị bỏ qua trở nên đáng kể?
- Bạn có một máy tám GPU và muốn vừa fine-tune vừa sinh rollout. Dùng thêm kiến thức ở P3, P4 và FW3 để lập ngân sách bộ nhớ và thời gian, đưa ra một con số dự đoán, rồi nói phép đo nào sẽ cho thấy bạn đoán sai.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Trước khi chạy một thí nghiệm lớn, người làm nghiên cứu có kinh nghiệm **tính trên giấy** trước: mô hình bao nhiêu tham số, huấn luyện tốn bao nhiêu FLOP (mỗi phép cộng hay nhân hai số thực tính là một), cần bao nhiêu bộ nhớ, mất bao nhiêu giờ GPU. Vài dòng tính ấy cho biết thí nghiệm có vừa máy của bạn không. Chúng cũng giúp bạn giật mình đúng lúc khi một con số trong bài báo nghe không hợp lý.
.learn
- Tự đếm tham số của một mô hình kiểu LLaMA có GQA và SwiGLU.
- Ước lượng FLOP huấn luyện bằng $6ND$ và biết phần attention nào bị bỏ qua.
- Tính bộ nhớ cần cho huấn luyện, cho suy luận và cho KV cache.
- Hiểu MFU, tức tỉ lệ sức tính của GPU thật sự được dùng, và dùng nó để đổi FLOP ra giờ GPU.
.pre F7.4 (đếm tham số GPT), F5.4 (vì sao backward tốn khoảng gấp đôi forward), P1 (mô hình roofline).
.next S2 dùng con số KV cache của bài này để sinh chữ nhanh hơn. S4 chia mô hình ra nhiều GPU khi một máy không đủ. S5 hỏi có ngân sách FLOP rồi thì nên dồn vào tham số hay dữ liệu. D5.4 áp cả bài vào một máy tám GPU.
[[/]]

Các buổi phỏng vấn về hệ thống LLM hay hỏi kiểu này: "Mô hình 32 lớp, 4.096 chiều, train 15 nghìn tỉ token, tốn chừng bao nhiêu?" Người trả lời tốt không nhớ sẵn đáp án. Họ chỉ cần vài con số của kiến trúc ($n_{\text{layer}}$, $d_{\text{model}}$, cỡ từ điển, số token huấn luyện) và ba công thức ngắn. Hết bài này bạn cũng làm được như vậy.

## S1.1 | Đếm tham số: mỗi lớp khoảng $12d^2$

Muốn đếm tham số, ta mở lại khối Transformer ở [F7](lesson:g1-block) ra xem có những ma trận nào. Gọi $d$ là số chiều của mô hình.

Phần attention có bốn ma trận $Q$, $K$, $V$, $O$, mỗi cái cỡ $d\times d$, tổng cộng khoảng $4d^2$. Phần MLP kinh điển mở rộng lên $4d$ chiều rồi thu về, gồm hai ma trận, tức $2\times4d^2=8d^2$. MLP kiểu SwiGLU có ba ma trận, nhưng như [TF3](lesson:tf-block-geometry) đã tính, người ta thu chiều giữa về khoảng $\tfrac83d$ để $3\times\tfrac83d^2$ vẫn ra $8d^2$. Cộng lại, mỗi lớp góp khoảng $\mathbf{12d^2}$ tham số.

Còn bảng embedding: mỗi token trong từ điển một vector $d$ chiều, vậy thêm $\text{vocab}\times d$. Nếu mô hình dùng chung bảng này cho đầu ra (tied weights) thì chỉ tính một lần. Đếm xong tham số, ta có luôn cách ước lượng số phép tính:

[[5 mathdeep]]
% công thức (giữ nguyên): N \approx 12\,n_{\text{layer}}\,d_{\text{model}}^2 + \text{vocab}\times d_{\text{model}},\qquad C_{\text{train}} \approx 6ND
.name Đếm tham số và FLOP (xấp xỉ theo Kaplan và cộng sự)
.read
- 12\,n_{\text{layer}}\,d_{\text{model}}^2 :: Tham số nằm trong các lớp: mỗi lớp góp khoảng $12d^2$, gồm attention và MLP.
- \text{vocab}\times d_{\text{model}} :: Một bảng embedding. Nếu đầu ra dùng bảng riêng (không tied) thì cộng thêm một bảng cùng cỡ nữa.
- C_{\text{train}}\approx 6ND :: $N$ là số tham số, $D$ là số token huấn luyện. Hệ số 6 gồm 2 cho forward và 4 cho backward.
.whole Biết $N$ và $D$ là bạn có ngay độ lớn của chi phí huấn luyện một Transformer dense. Khi lập ngân sách chi tiết, hãy cộng thêm phần attention, phần tính lại do activation checkpointing, và chỉnh theo kiến trúc cụ thể.
.intuition Trong forward, mỗi tham số tham gia một phép nhân và một phép cộng cho mỗi token, tức khoảng $2N$ FLOP. Backward phải tính hai loại gradient, theo activation và theo trọng số, nên tốn gấp đôi: khoảng $4N$. Cộng lại là $6N$ cho mỗi token, nhân với $D$ token.
.origin Kaplan và cộng sự (Scaling Laws for Neural LM, 2020) và Hoffmann và cộng sự (Chinchilla, 2022) đều dùng $C\approx 6ND$. Từ đó nó thành cách quen thuộc để so lượng tính toán giữa các mô hình.
[[/]]

:::slow Vì sao lượt về lại tốn gấp đôi lượt đi?
Lấy một lớp bé xíu: đầu vào $2$ số, đầu ra $3$ số, ma trận $W$ có $6$ tham số. Lượt đi dùng mỗi tham số một lần, tức $6$ phép nhân. Lượt về nhận $3$ gradient của đầu ra và phải trả lời hai câu. Đầu vào nên đổi thế nào, để báo cho lớp dưới? Lại nhân với $W$, thêm $6$ phép. Còn $W$ nên đổi thế nào? Ghép $3$ gradient với $2$ đầu vào, thêm $6$ phép nữa. Đi $6$, về $12$.
:::

[[6 anim]]
% scene=memstack id=anim-sys-accounting-1
.lens Một mô hình 7 tỉ tham số chiếm bộ nhớ vào những việc gì? Xem từng tầng xếp lên, rồi đổi sang LoRA hoặc chỉ suy luận để thấy tầng nào biến mất.
[[/]]

[[7 conceptlab]]
% model=kv id=sys-accounting-lab-1
.lens Lab này đếm dung lượng của KV cache. Thử tăng gấp đôi độ dài chuỗi, rồi giảm số KV head đi một nửa, và đoán con số trước khi nhìn. Nhớ rằng đây mới là phần cache, chưa phải bộ nhớ của cả hệ thống.
[[/]]

## S1.2 | Vì sao mỗi tham số ngốn tới 16 byte khi huấn luyện?

Có số tham số rồi, bước tiếp là đổi nó ra byte. Một trọng số fp16 (số thực ghi bằng 16 bit) chỉ nặng 2 byte. Vậy một mô hình 1 tỉ tham số chắc chỉ cần 2 GB? Đúng khi suy luận. Còn khi huấn luyện, người ta thường dùng mixed-precision, tức là tính bằng 16 bit cho nhanh nhưng cập nhật bằng 32 bit cho chính xác. Cộng thêm Adam, mỗi tham số phải kéo theo:

- trọng số fp16: 2 byte;
- gradient fp16: 2 byte;
- **bản sao chủ fp32** của trọng số, để cập nhật cho chính xác: 4 byte;
- hai moment $m$ và $v$ của Adam, tức hai trung bình trượt mà [F4](lesson:g1-optim) dùng để chọn bước đi, dạng fp32: $4+4$ byte.

Cộng lại là **16 byte mỗi tham số**. Con số này nổi tiếng từ bài báo ZeRO (Rajbhandari và cộng sự, 2020). Nó giải thích vì sao mô hình vài tỉ tham số đã cần hàng chục GB chỉ để giữ *trạng thái mô hình*, khi ta còn chưa cộng activation.

:::key Vì sao phải giữ thêm một bản sao fp32?
Hãy cộng một số rất nhỏ vào một số khá lớn khi chỉ có vài chữ số để ghi: kết quả bị làm tròn về đúng số cũ. Trọng số FP16 hay BF16 gặp chuyện đó với những bước cập nhật nhỏ, dù bản thân bước cập nhật vẫn khác 0. Bản sao FP32 có đủ chữ số để gom dần các thay đổi ấy, rồi mới ép kiểu xuống cho forward và backward.

Đừng lẫn với underflow. Ở đây phép *cộng* làm mất thông tin, còn underflow là khi chính gradient nhỏ quá nên biến thành 0.
:::

[[11 viz]]
% id=paramflops
[[/]]

[[12 code]]
% code (giữ nguyên, rút gọn): gpt_params(12, 768, 50257)
.title Đếm tham số GPT-2-small và FLOP huấn luyện
.prompt GPT-2-small có 12 lớp, $d=768$, từ điển 50.257 token. Dùng $N\approx 12\,n_{\text{layer}}\,d^2+\text{vocab}\times d$ để đếm rồi so với con số thực tế khoảng 124 triệu. Sau đó tính FLOP để huấn luyện trên 10 tỉ token, và bộ nhớ theo quy tắc 16 byte mỗi tham số.
.explain Ta được $N\approx123{,}5$ triệu. Phần thiếu là positional embedding, bias và norm; riêng positional embedding đưa con số lên khoảng 124,3 triệu. Với 10 tỉ token, $6ND\approx7{,}4\times10^{18}$ FLOP. Quy tắc 16 byte cho khoảng 1,98 GB trạng thái mô hình, trong đó hai moment Adam chiếm khoảng 0,99 GB. Activation và bộ nhớ tạm phải cộng riêng.
[[/]]

## S1.3 | $6N$ bỏ quên điều gì?

Con số $6N$ FLOP mỗi token chỉ nhìn vào *tham số*. Trong Transformer lại có một phép tính không dùng tham số nào: lấy query nhân key để ra bảng điểm attention.

Mỗi token phải so query của nó với key của các token trong ngữ cảnh, và mỗi lần so là một tích vô hướng dài $d$. Tính cho mỗi token, phần ấy vì thế tỉ lệ với số lớp nhân độ dài ngữ cảnh nhân số chiều (Kaplan và cộng sự, 2020). Với ngữ cảnh vài nghìn token và mô hình vài tỉ tham số, nó nhỏ so với $6N$ nên thường được bỏ qua. Với ngữ cảnh hàng trăm nghìn token, nó trở nên đáng kể, và ai vẫn dùng $6ND$ sẽ ước lượng thiếu.

:::far Ngữ cảnh dài bao nhiêu thì attention đuổi kịp $6N$?
Bạn tự tính được. Mỗi token và mỗi lớp, nhân query với $T$ key tốn khoảng $2dT$ FLOP, trộn $T$ value tốn thêm $2dT$; kể cả backward thì nhân ba, thành $12dT$. Phần có tham số của một lớp là $6\times12d^2=72d^2$. Hai bên bằng nhau khi $T=6d$, nếu máy tính đủ cả bảng điểm chứ không bỏ nửa tương lai. Với $d=4096$ thì đó là khoảng $24\,600$ token. [MT4](lesson:mt-long-context) đếm tiếp bảng điểm này khi chuỗi dài gấp bốn.
:::

## S1.4 | Làm thử với một mô hình cỡ LLaMA-3-8B

Giờ ta gom mọi thứ vào một mô hình thật hơn. Hai chi tiết làm phép đếm khác đi một chút. Mô hình dùng GQA, tức là vài query head chung nhau một cặp K, V như ở [AT2](lesson:at-heads), nên ma trận $K$ và $V$ nhỏ lại. Embedding và đầu ra là hai bảng riêng. Lấy giấy ra tính trước, rồi so với code.

[[16 code]]
% code (giữ nguyên, rút gọn): L, d, V, n_heads, n_kv, ffn = 32, 4096, 128256, 32, 8, 14336
.title Đếm tham số, FLOP, bộ nhớ và KV cache
.prompt Mô hình có 32 lớp, $d=4096$, 32 query head, 8 KV head, MLP SwiGLU với chiều giữa 14.336, từ điển 128.256, embedding và đầu ra không dùng chung. Hãy tính số tham số, rồi FLOP để huấn luyện trên 15 nghìn tỉ token.

Tiếp theo, nếu mỗi GPU thực tế đạt 1 PFLOP/s thì cần bao nhiêu giờ GPU? Fine-tune toàn phần và suy luận cần bao nhiêu bộ nhớ? KV cache tốn bao nhiêu cho mỗi token? Và có bao nhiêu token huấn luyện cho mỗi tham số?
.explain Khoảng 8,03 tỉ tham số, khớp với chữ "8B" trong tên. Huấn luyện tốn khoảng $7{,}2\times10^{23}$ FLOP, tức khoảng 200.000 giờ GPU ở mức 1 PFLOP/s. Fine-tune toàn phần cần khoảng 128 GB trạng thái mô hình, vừa trong một GPU B300; suy luận bf16 chỉ cần khoảng 16 GB cho trọng số.

KV cache tốn 128 KiB mỗi token, nên 128k token chiếm khoảng 15,6 GiB, gần bằng cả bộ trọng số. Mỗi tham số được học khoảng 1.870 token, gần gấp 100 lần gợi ý của Chinchilla (S5.3).
[[/]]

## S1.5 | Từ FLOP trên giấy tới giờ GPU thật

Tờ quảng cáo GPU ghi một con số FLOP/s rất to. Lấy tổng FLOP chia cho nó, bạn được một thời gian rất đẹp, và gần như chắc chắn là quá lạc quan. GPU còn phải chờ dữ liệu từ bộ nhớ ([P1](lesson:pt-tensor)), chờ GPU khác gửi kết quả, và có lúc ngồi không vì chưa có việc.

**Model FLOPs Utilization (MFU)** đo phần còn lại: lấy số FLOP hữu ích mô hình làm được mỗi giây, tức $6N$ nhân số token mỗi giây, chia cho đỉnh lý thuyết của phần cứng. Ví dụ mô hình $10^9$ tham số chạy được $20\,000$ token mỗi giây thì làm $1{,}2\times10^{14}$ FLOP hữu ích mỗi giây. Nếu đỉnh của GPU là $3\times10^{14}$, MFU là $40\%$.

Con số này không bao giờ đạt 100%. Nó thay đổi theo mô hình, dtype, độ dài chuỗi, phần cứng và cả cách bạn đếm FLOP, nên đừng bê một khoảng MFU của người khác về dùng như lời bảo đảm.

Khi lập kế hoạch, hãy chọn một MFU thận trọng. Khi đã có máy, hãy tự đo bằng các lab ở G0 và P3.

[[19 summary]]
.items
- Huấn luyện tốn khoảng $6N$ FLOP mỗi token, tổng cộng $C\approx6ND$. Công thức bỏ qua bảng điểm attention, phần này đáng kể khi ngữ cảnh rất dài.
- Mô hình cỡ LLaMA-3-8B có khoảng 8 tỉ tham số, tốn khoảng $7{,}2\times10^{23}$ FLOP cho 15 nghìn tỉ token, cần 128 GB khi fine-tune toàn phần và 128 KiB KV cache cho mỗi token.
- MFU đổi FLOP thành thời gian. Khi báo cáo, ghi rõ dtype, dùng đỉnh dense hay sparse và cách đếm FLOP, rồi đo lại trên máy thật.
[[/]]

[[20 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## S1.6 | Lập một bản ngân sách mà người khác kiểm tra lại được

Cái tên "8B" không đủ để lập ngân sách, vì nó đã làm tròn và giấu hết chi tiết. Hãy đi từ kiến trúc. Lớp attention có $d$ chiều, $h$ query head và $k$ KV head, mỗi head rộng $d/h$. Khi đó $Q$ và $O$ có tổng $2d^2$ tham số. $K$ và $V$ chỉ cần đủ chỗ cho $k$ head, nên có tổng $2d\cdot k\cdot d/h$; với $k=h$ nó trở lại $2d^2$ như ở S1.1.

SwiGLU có chiều giữa $f$ dùng ba ma trận, tức $3df$ tham số. Cộng lại, nhân với số lớp, rồi thêm embedding và đầu ra tùy chúng dùng chung hay tách riêng. Khi tính nhẩm có thể bỏ bias và norm; khi so với `model.parameters()` thì phải cộng vào.

Ta thử trên một mô hình giả định cho dễ tính: $10^9$ tham số dense, học $2\times10^{10}$ token. Coi một lần nhân cộng là hai FLOP thì $6ND=1{,}2\times10^{20}$ FLOP. Giả sử bạn đã đo được máy mình làm $10^{14}$ FLOP hữu ích mỗi giây. Thời gian là $1{,}2\times10^6$ giây, khoảng 333 giờ GPU. Có tám GPU thì chia tám? Chỉ khi hiệu năng tổng thật sự tăng tám lần, mà giao tiếp giữa các GPU và batch quá nhỏ thường phá điều đó.

Bộ nhớ thì nên chia thành từng ngăn. Ngăn trạng thái mô hình: 16 byte mỗi tham số, vậy là 16 GB, trong đó hai moment Adam chiếm 8 GB. Các ngăn còn lại cộng sau: activation (kết quả trung gian phải giữ cho lượt về), vùng đệm giao tiếp, phần bộ cấp phát giữ dự phòng, và engine sinh rollout nếu có.

Có hai lỗi rất hay gặp ở bước này. Thứ nhất là trừ hao hai lần: tốc độ $10^{14}$ ở trên là tốc độ *đo được*, đã gồm mọi hao hụt, nên đừng nhân thêm MFU. Chỉ dùng MFU khi bạn xuất phát từ con số đỉnh của phần cứng. Thứ hai là lẫn GB với GiB: 16 GB chỉ bằng khoảng 14,9 GiB, và chênh lệch ấy đủ để một cấu hình "vừa khít" bị tràn.

Trước khi sang mục sau, thử câu này. Giữ $N$ và tổng số token, nhưng tăng độ dài ngữ cảnh gấp bốn. Con số $6ND$ không đổi. Vậy FLOP của attention và đỉnh bộ nhớ activation có đứng yên không? Viết ra lý do, rồi kiểm số tham số bằng code, đo đỉnh bộ nhớ sau vài bước khởi động, và sửa lại ngân sách theo số đo. Muốn đọc sâu hơn, đây là [tài liệu gốc cho phần này](https://arxiv.org/pdf/2104.04473).

## S1.7 | So hai phương pháp thì phải cùng một thước đo

Bản ngân sách ấy còn dùng để so sánh. "Phương pháp A và B đều chạy 1.000 bước, vậy là công bằng." Câu này nghe hợp lý nhưng có thể sai xa: nếu batch, độ dài ngữ cảnh hay cỡ mô hình khác nhau thì một bước của A có thể tốn gấp nhiều lần một bước của B.

Vì vậy khi lập bảng scaling hoặc so PPO với GRPO, hãy ghi thành các cột riêng: tổng tham số và tham số thật sự hoạt động, số token huấn luyện đã xử lý, số token rollout, số lần cập nhật, và công thức dùng để ước lượng FLOP. Ghi rõ $N$ có tính embedding hay không *trước khi* khớp đường cong. Bản thân $6ND$ cũng mang theo giả định về kiến trúc và về phần việc được đếm.

Hãy tập bằng cách ước lượng chi phí của một cấu hình bạn chưa chạy, và viết chữ "ước lượng" ngay bên cạnh. Đừng để nó đứng lẫn với thời gian hay VRAM đã đo. Reward model, critic, các lần hỏi teacher và engine suy luận có thể nằm ngoài công thức của pretraining. Nếu bỏ chúng ra khỏi phép so sánh RL, bạn cần giải thích vì sao phép so vẫn trả lời đúng câu hỏi ban đầu.

## S1.8 | Trong RL, phần tốn kém có thể nằm ngoài bước cập nhật

Với pretraining, gần như mọi chi phí nằm ở forward và backward, nên $6ND$ mô tả khá ổn. Một vòng RL thì có nhiều người cùng làm. Student đọc prompt và sinh câu trả lời. Teacher, mô hình tham chiếu hoặc reward model chấm điểm. Bộ kiểm tra và công cụ chạy. Sau đó actor mới backward, và các máy phải đồng bộ trọng số. Hãy cho mỗi phần một dòng riêng trong sổ.

Có một chỗ dễ tính hớ. Giả sử teacher chỉ trả về log-xác suất của token đã được lấy mẫu, thay vì cả từ điển. Dữ liệu truyền đi giảm mạnh, nhưng teacher vẫn phải chạy forward qua toàn bộ đoạn đầu câu. Số FLOP không giảm theo cùng tỉ lệ.

Chỗ thứ hai là số bước cập nhật. So hai cấu hình, mỗi con số lần lượt là số bước, số prompt mỗi bước, số câu trả lời mỗi prompt và số token mỗi câu:

- $30\times128\times1\times1000=3{,}84$ triệu token sinh ra;
- $100\times32\times1\times200=0{,}64$ triệu token sinh ra.

Cấu hình đầu chỉ có 30 bước, nghe nhẹ hơn hẳn 100 bước, vậy mà phải sinh nhiều gấp sáu lần. [NE1](lesson:ne-efficiency) nối cuốn sổ này với số prompt khác nhau, số lần trainer nhìn thấy dữ liệu, giờ GPU và chi phí để đạt mục tiêu. Nhớ đếm riêng số prompt, số câu trả lời được giữ và số token bị lọc bỏ. Và nếu các giai đoạn chạy chồng lên nhau, bạn vẫn cộng được FLOP, nhưng cộng thời gian từng giai đoạn thì không ra thời gian thực tế.

## S1.9 | Cache nhỏ đi 32 lần, bộ nhớ có giảm 32 lần?

Khi distill, ta thường muốn lưu lại đầu ra của teacher để dùng dần. Có hai cách lưu. Gọi $M$ là số vị trí token, $d$ là số chiều hidden, $V$ là cỡ từ điển, $b$ là số byte mỗi phần tử. Lưu trọn logits tốn $M\cdot V\cdot b$. Logits lại chỉ là hidden state (vector cuối cùng của mô hình) nhân với ma trận đầu ra. Vậy ta có thể lưu hidden state rồi nhân lại khi cần, tốn $M\cdot d\cdot b$, cộng thêm chính ma trận ấy, $d\cdot V\cdot b$.

Thay số $M=8192$, $d=4096$, $V=131072$, $b=2$:

- logits: 2 GiB;
- hidden state: 64 MiB;
- ma trận đầu ra: 1 GiB.

So riêng hai loại cache thì nhỏ đi 32 lần, vì $V/d=32$. Nhưng đỉnh bộ nhớ thì không giảm 32 lần. Ma trận đầu ra vẫn phải nằm đâu đó, chưa kể phần thân teacher, activation của student, backward, vùng đệm truyền và phần dự phòng của bộ cấp phát.

[DS1](lesson:ds-full-vocab) đi tiếp chuyện này: mỗi khối dữ liệu sống bao lâu, và khi nào tính lại rẻ hơn là lưu. Gom các mẫu theo từng teacher có thể giảm số ma trận đầu ra phải giữ cùng lúc, nhưng tổng số byte phải nạp và số bước thì vẫn cần đo. Tương tự, một API chỉ trả về vài token được chọn chưa chắc đã tính ít hơn: bên trong, nó có thể vẫn chạy cả ma trận đầu ra và chuẩn hóa trên toàn từ điển.

[[34 quiz]]
.qs
Q: Con số $6N$ FLOP cho mỗi token huấn luyện được chia ra thế nào?
A) $3N$ cho forward, $3N$ cho backward
*B) $2N$ cho forward, $4N$ cho backward
C) $4N$ cho forward, $2N$ cho backward
D) $2N$ cho forward, $2N$ cho backward, $2N$ cho Adam
>A) Tổng thì đúng, nhưng chia đều là bỏ qua việc backward phải tính hai loại gradient, theo activation và theo trọng số. Mỗi loại tốn cỡ một lượt forward.
>C) Bạn đảo hai vế. Forward chỉ có một phép nhân và một phép cộng cho mỗi tham số, còn backward mới là phần làm việc gấp đôi.
>D) Adam cập nhật một lần cho cả batch, không phải cho từng token. Phần $2N$ ấy thuộc về backward, vốn cần $4N$.
E: Trong forward, mỗi tham số tham gia một phép nhân và một phép cộng, tức $2N$. Backward tính gradient theo cả activation lẫn trọng số nên gấp đôi. Bước của Adam không nằm trong con số này: nó chạy một lần cho mỗi bước cập nhật, không chạy cho từng token.
S: S1.1

Q: Mô hình có $10^9$ tham số, huấn luyện được $50\,000$ token mỗi giây trên GPU có đỉnh $10^{15}$ FLOP/s. MFU là bao nhiêu?
A) $5\%$
*B) $30\%$
C) $10\%$
D) $20\%$
>A) Bạn lấy $N$ nhân số token rồi chia cho đỉnh, thiếu hệ số $6$. Mỗi token huấn luyện tốn $6N$ FLOP.
>C) Con số này dùng $2N$, tức là chỉ có forward. Đang huấn luyện thì mỗi token còn thêm $4N$ của backward.
>D) Bạn dùng $4N$, mới tính backward. Cộng thêm $2N$ của forward thì đủ $6N$.
E: FLOP hữu ích mỗi giây là $6N$ nhân số token: $6\times10^9\times5\times10^4=3\times10^{14}$. Chia cho đỉnh $10^{15}$ được $30\%$. Ra $10\%$ là chỉ đếm forward, ra $20\%$ là chỉ đếm backward, còn $5\%$ là quên hẳn hệ số $6$.
S: S1.5

Q: Bạn ước lượng FLOP huấn luyện bằng $C\approx6ND$. Giữ $N$ và tổng số token $D$, nhưng cho mỗi chuỗi dài gấp bốn. Con số ước lượng và chi phí thật thay đổi ra sao?
A) Cả $6ND$ lẫn chi phí thật đều tăng gấp bốn
*B) $6ND$ giữ nguyên, còn chi phí thật tăng lên
C) Cả $6ND$ lẫn chi phí thật đều giữ nguyên
D) $6ND$ tăng gấp bốn, chi phí thật giữ nguyên
>A) $6ND$ chỉ có hai biến là $N$ và $D$, mà cả hai đều giữ nguyên. Chi phí thật thì có tăng, nhưng chỉ phần attention tăng gấp bốn.
>C) Công thức đứng yên không có nghĩa là máy cũng vậy. Mỗi token giờ phải chấm điểm với nhiều token hơn, và phần đó nằm ngoài $6ND$.
>D) Hai vế bị đổi chỗ. Công thức không thấy độ dài chuỗi nên giữ nguyên, còn máy thì phải tính bảng điểm lớn hơn.
E: $6ND$ chỉ đếm phép tính có tham số tham gia, nên không thấy độ dài chuỗi. Bảng điểm attention không dùng tham số nào, và phần của nó cho mỗi token tỉ lệ với độ dài ngữ cảnh. Chỉ phần ấy tăng gấp bốn, nên tổng chi phí tăng ít hơn bốn lần.
S: S1.3

Q: Con số 16 byte mỗi tham số khi huấn luyện mixed-precision với Adam gồm những gì?
A) Trọng số, gradient fp16; ba moment fp32 của Adam
*B) Trọng số, gradient fp16; bản chủ, hai moment fp32
C) Trọng số, gradient fp32; hai moment fp32, không bản chủ
D) Trọng số, gradient, bản chủ fp32; hai moment fp16
>A) Adam chỉ có hai moment, $m$ và $v$. Khoản 4 byte còn lại là bản sao fp32 của chính trọng số.
>C) Đó là huấn luyện fp32 thuần, cộng lại cũng 16. Đề nói mixed-precision: trọng số và gradient chỉ 2 byte, bù lại phải có bản chủ.
>D) Moment của Adam mới là thứ cần fp32, vì chúng gom những con số rất nhỏ. Trọng số và gradient dùng cho forward, backward thì ở fp16.
E: Đếm lại: $2+2$ cho trọng số và gradient, $4$ cho bản sao chủ, $4+4$ cho hai moment. Cả bốn cách chia đều ra 16, nhưng mixed-precision giữ trọng số và gradient ở fp16, và cần bản chủ fp32 để không đánh rơi các bước cập nhật nhỏ. Activation chưa nằm trong con số này.
S: S1.2

Q: Tăng gấp đôi $d_{\text{model}}$, giữ số lớp, thì số tham số trong các lớp (không kể embedding) tăng mấy lần?
A) $16$ lần
B) $2$ lần
*C) $4$ lần
D) $8$ lần
>A) Bạn đã nhân 4 của attention với 4 của MLP. Hai phần này cộng với nhau, mỗi phần gấp 4 thì tổng cũng gấp 4.
>B) Gấp 2 là cách bảng embedding tăng, vì nó chỉ có một chiều là $d$. Ma trận trong các lớp có cả hai chiều theo $d$.
>D) $8$ là $2^3$, hoặc cộng 4 của attention với 4 của MLP. Số tham số theo $d^2$, và tổng của hai phần cùng gấp 4 vẫn là gấp 4.
E: Số tham số là $12\,n_{\text{layer}}\,d^2$, nên gấp đôi $d$ thì nhân $2^2=4$. Attention và MLP cùng tăng 4 lần thì tổng cũng tăng 4 lần, không cộng thành 8 hay nhân thành 16. Riêng bảng embedding chỉ tăng gấp 2.
S: S1.1
[[/]]
