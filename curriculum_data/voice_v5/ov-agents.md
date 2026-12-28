@lesson ov-agents | OV8 | Agent Nhiều Lượt: Teacher Nên Thấy Gì
@sig meaning.h3.p.p.ul.p.anim.h3.p.p.ul.p.p.h3.p.formula.p.p.p.h3.p.p.p.h3.p.p.p.h3.p.p.p.p.h3.p.p.p.p.h3.p.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Agent nhiều lượt: teacher nên thấy gì
@short
Agent: teacher nên thấy gì
@lede
Một robot mở đúng cái ngăn kéo trống ấy hai lần. Lần sau teacher chê nhẹ hơn lần trước, vì nó đã đọc hết những lời robot tự thuyết phục mình.
@studio
- Giải thích cho người chưa biết agent là gì vì sao đọc nhiều hơn lại khiến teacher chấm kém đi.
- Đổi mức kéo mỗi đoạn suy nghĩ từ 30% xuống 10% rồi tự tính lại điểm của lượt 2 và lượt 4. Tỉ số giữa chúng còn bao nhiêu?
- Bạn huấn luyện một agent đặt vé. Liệt kê mọi thứ có thể đưa cho teacher xem, đánh dấu thứ nào giấu, và viết ô đối chứng cho một thứ bạn định giữ.
@body

[[0 meaning]]
.why Agent làm việc qua nhiều lượt, nên lúc chấm một lượt, teacher có thể được đọc rất nhiều thứ: việc đã làm, lời student từng nghĩ, cả một ván mẫu. Đọc thêm không phải lúc nào cũng chấm hay hơn. Bài này tính xem mỗi thứ kéo lời chấm đi đâu.
.learn
- Kể được một ván của agent gồm suy nghĩ, hành động, quan sát, và chỉ ra phần nào nên giấu teacher.
- Tính điểm log-tỉ số của cùng một lỗi khi teacher đọc đủ lịch sử và khi chỉ đọc trạng thái.
- Đọc một bảng so sánh có nhiều phương pháp mà không bị số lần thắng đánh lừa.
.pre OV7 về ngữ cảnh đặc quyền và ô đối chứng, OD2 về tiền tố nơi student lạc, OD3 về ngân sách hỏi teacher, CS1 về bốn ô.
.next OV9 thêm phần thưởng thật vào điểm của teacher; AG1 gọi tên trạng thái ẩn của căn nhà; AG4 xử lý lúc mọi ván đều thất bại.
[[/]]

## OV8.1 | Một ván bốn lượt

Một robot nhỏ được giao: "Lấy chìa khóa rồi mở tủ hồ sơ". Nó không nhìn thấy cả căn nhà. Mỗi **lượt**, nó viết vài câu suy nghĩ rồi ra một **hành động**, và môi trường trả về một **quan sát** bằng chữ. Mô hình ngôn ngữ làm việc theo vòng ấy gọi là agent. Với agent viết mã, hành động là chạy một lệnh, tức gọi công cụ, còn quan sát là dòng chữ mà lệnh in ra.

Đây là ván của nó:

- Lượt 1. Nghĩ: "Chìa chắc ở ngăn kéo". Làm: mở ngăn kéo. Thấy: trống.
- Lượt 2. Nghĩ: "Chắc mình nhìn sót". Làm: mở lại ngăn kéo. Thấy: trống.
- Lượt 3. Nghĩ: "Thử chỗ khác xem". Làm: đi vào bếp. Thấy: có một tủ bếp đang đóng.
- Lượt 4. Nghĩ: "Nhưng mình vẫn tin là ngăn kéo". Làm: quay lại mở ngăn kéo.

Trong OPD nhiều lượt, student tự chơi cả ván, còn teacher chấm từng token ở từng lượt. Câu hỏi của bài này là khi chấm lượt 4, teacher nên được đọc những gì. Đây vẫn là núm $c_T$ của [OV7](lesson:ov-self-distill), nhưng một ván dài có nhiều thứ để cho xem hơn hẳn.

[[6 anim]]
% scene=ov8pull id=anim-ov-agents-1
.lens So lượt 2 với lượt 4: cùng một lỗi, cùng xác suất của student. Nhìn xem teacher đứng ở đâu khi số đoạn suy nghĩ cũ tăng lên.
[[/]]

## OV8.2 | Lịch sử lộn xộn kéo teacher theo

Cách làm thông thường là cho teacher đọc đủ lịch sử, đúng những gì student đã đọc. Nghe công bằng. Nhưng lịch sử ấy chứa cả những đoạn student tự thuyết phục mình.

Ta dựng một mô hình đồ chơi. Nếu chỉ nhìn việc đã làm và điều đã thấy, teacher biết ngăn kéo trống nên hiếm khi mở lại; gọi đây là teacher gọn. Mỗi đoạn suy nghĩ cũ kéo xác suất của nó thêm 30% về phía student. Điểm của lượt là log-xác suất teacher trừ log-xác suất student, tức advantage dạng B của chương. Để tính tay được, ta coi cả hành động như một token.

- **Lượt 1**, mở ngăn kéo. Student $0{,}50$, teacher $0{,}40$. Chưa có suy nghĩ cũ, cả hai cách chấm đều cho $-0{,}22$.
- **Lượt 2**, mở lại. Student $0{,}60$. Teacher gọn: $0{,}05$, điểm $-2{,}48$. Teacher đọc hết: $0{,}7\times0{,}05+0{,}3\times0{,}60=0{,}215$, điểm $-1{,}03$.
- **Lượt 3**, vào bếp. Student $0{,}20$. Teacher gọn: $0{,}50$, điểm $+0{,}92$. Teacher đọc hết: $0{,}32$, điểm $+0{,}47$.
- **Lượt 4**, lại mở ngăn kéo. Student $0{,}60$. Teacher gọn: vẫn $0{,}05$, vẫn $-2{,}48$. Teacher đọc hết: $0{,}1\times0{,}05+0{,}9\times0{,}60=0{,}545$, điểm chỉ còn $-0{,}10$.

:::slow "Kéo 30%" là làm gì với con số?
Đặt hai cọc trên một con đường: cọc $0{,}05$ là chỗ teacher gọn đứng, cọc $0{,}60$ là student. Một đoạn suy nghĩ kéo teacher đi 30% quãng đường. Quãng đường dài $0{,}55$, nên nó tới $0{,}05+0{,}3\times0{,}55=0{,}215$. Tới lượt 4 đã có ba đoạn, tức 90%: $0{,}05+0{,}9\times0{,}55=0{,}545$.

Điểm là $\ln(\text{teacher}/\text{student})$. Hai người đứng sát nhau thì tỉ số gần $1$, log gần $0$, và lời chê biến mất.
:::

Cùng một lỗi mà lượt 4 bị chê nhẹ hơn lượt 2 khoảng 11 lần. Nếu nhìn biểu đồ KL nhỏ dần theo lượt, bạn dễ mừng rằng student đã giống teacher. Ở đây thì ngược lại: teacher đã bị kéo về giống student.

[State-OPD](https://arxiv.org/abs/2610.13238) đo điều tương tự trên ALFWorld, một môi trường việc nhà bằng chữ. Họ dừng ván của student Qwen3-4B ở những chỗ khác nhau, rồi cho teacher Qwen3-32B chơi tiếp. Từ các chỗ dừng ở lượt 21 tới 30, teacher đọc đủ lịch sử xong việc 10,16% số lần, teacher không đọc suy nghĩ cũ xong 30,47%. Với các chỗ dừng ở mười lượt đầu, hai bên gần như nhau.

## OV8.3 | Giấu suy nghĩ cũ, giữ việc đã xảy ra

State-OPD cho teacher đọc **trạng thái tương tác** $s_t$: đề bài $g$, cùng mọi hành động $a$ đã làm và mọi quan sát $o$ đã nhận. Phần bị bỏ là suy nghĩ của các lượt trước.

[[15 formula]]
% công thức (giữ nguyên): s_t=(g,\,o_0,\,a_0,\,o_1,\ldots,a_{t-1},\,o_t)
.cap Đề bài, quan sát đầu tiên, rồi cứ một hành động lại một quan sát, tới quan sát mới nhất $o_t$. Trong dãy không có chỗ nào cho suy nghĩ cũ.
[[/]]

Có hai chỗ hay bị hiểu nhầm. Trạng thái này không phải bản tóm tắt: mọi hành động và quan sát còn nguyên từng chữ. Và student **không** bị giấu gì: nó vẫn viết với đủ lịch sử, như lúc triển khai. Suy nghĩ của chính lượt đang chấm cũng còn đó, vì nó nằm trong câu cần chấm.

Bỏ đi như thế có mất thông tin về căn nhà không? Không, với hai điều kiện: suy nghĩ chỉ tác động tới môi trường qua hành động, và mọi phản hồi đều được ghi trong quan sát. Teacher vẫn chưa biết chìa nằm đâu. Phần chưa biết ấy là trạng thái ẩn mà [AG1](lesson:ag-pomdp) sẽ gọi tên.

Phần thứ hai của phương pháp đổi chỗ tiêu ngân sách. Tại cùng một chỗ, giữ nguyên suy nghĩ rồi viết lại hành động cho đủ 16 câu, thì 88,5% số chỗ chỉ ra đúng một hành động. Viết lại cả suy nghĩ thì con số ấy còn 44,3%. Vậy thay vì chơi bốn ván, họ chơi một ván, chọn nửa số lượt mà student phân vân nhất (entropy cao), và viết thêm sáu câu trọn vẹn ở mỗi chỗ. Ván bốn lượt: $4+2\times6=16$ câu, bằng bốn ván thường. Chọn chỗ để tiêu lời chấm chính là bài toán ở [OD3](lesson:od-query-design).

## OV8.4 | Con số của State-OPD

Với student Qwen3-4B và teacher Qwen3-32B, tỉ lệ xong việc trung bình trên năm mục của ALFWorld, ScienceWorld và WebShop là 31,74%, so với 26,07% của OPD thường, đối thủ mạnh nhất trong bảng. Trên ALFWorld Seen, student đạt 43,39%, vượt cả teacher ở mức 38,39%.

Nó cũng bớt kẹt. Lấy mỗi lần hành động bị báo "không có gì xảy ra" làm mốc, rồi đếm xem có bao nhiêu mốc bị lặp lại y hệt ít nhất năm lần nữa. Từ bước huấn luyện 40 trở đi, tỉ lệ này luôn dưới 0,9% với State-OPD và luôn trên 4,9% với OPD thường.

Phần lợi tập trung ở ALFWorld. Trên hai mục ScienceWorld, State-OPD thua Guided-OPD, một cách khác. Mỗi cấu hình chỉ chạy một seed. Bảng ablation có đủ bốn ô như [CS1](lesson:cs-ablation-design) đòi hỏi: OPD thường đạt 32,42% trên ALFWorld, chỉ giấu suy nghĩ cũ đã đưa lên 41,73%, chỉ chia lại ngân sách thì được 35,35%, làm cả hai được 44,55%.

## OV8.5 | Xem cả bài mẫu thì dạy tệ hơn không dạy

Bớt đi một thứ thì teacher chấm tốt hơn. Vậy thêm vào một thứ thật quý thì sao? Bây giờ teacher là chính student, như ở OV7, và cách tự nhiên nhất là đưa cho nó một ván mẫu đã thành công. [HINT](https://arxiv.org/abs/2606.11559) thử cách này với Qwen3-4B. Trên $\tau$-bench-Retail (agent chăm sóc khách hàng), tỉ lệ thành công giảm từ 27,2 xuống 22,5. Trên WebShop, từ 21,8 xuống 17,4. Cả hai đều **thấp hơn mô hình chưa huấn luyện**.

Quay lại ván của ta. Bài mẫu lấy chìa trong tủ bếp rồi mở tủ hồ sơ. Khi chấm lượt 4, teacher đọc thấy hành động "mở tủ hồ sơ" và cho nó điểm cao. Nhưng student ở lượt 4 chưa có chìa. Teacher đang chấm xem hành động có giống bài mẫu không, còn câu cần hỏi là nó có hợp với chỗ này không.

Đây là họ hàng của cảnh ở KD8.1: thầy biết đáp án nên giảng thứ trò chưa với tới. Nhớ lại [OD2.7](lesson:od-state-coverage): để student tự đi giúp ta có những tiền tố đúng chỗ nó lạc. Bài mẫu lại kéo lời chấm về con đường mà student không đi.

## OV8.6 | Một lời góp ý cho đúng lượt

HINT đổi cả ván mẫu lấy vài dòng. Chơi xong, chính mô hình đọc lại toàn bộ ván cùng kết quả, rồi viết cho từng lượt một lời góp ý ngắn, ví dụ "ngăn kéo đã trống từ lượt 1, hãy xem tủ bếp". Khi chấm lượt $t$, teacher thấy lịch sử của student, quan sát ngay sau lượt đó, kết quả cuối ván, và lời góp ý. Nó không thấy hành động nào ở các lượt sau.

Góp ý chỉ nằm trong ngữ cảnh của teacher, student không phải chép nó. Nhờ vậy lời góp ý sai chỉ làm lệch lời chấm của một lượt. Điều này đáng kể, vì trong 75 lời góp ý được chấm tay, 32% là sai hoặc rỗng.

Kết quả trên Qwen3-4B: $\tau$-bench-Retail đạt 34,9 so với 33,2 của GRPO, WebShop đạt 68,8 so với 65,0, với **một** rollout mỗi đề thay vì tám. Giờ GPU chỉ giảm khoảng một nửa (4,87 so với 9,60), vì mỗi ván tốn thêm lượt viết góp ý và chấm. Khi đọc "ít rollout hơn 8 lần", hãy hỏi thêm về tổng thời gian, như [NE2](lesson:ne-scheduling) đã dặn.

[Composer 2.5](https://cursor.com/blog/composer-2-5) của Cursor dùng ý gần giống trên ván dài tới hàng trăm nghìn token. Agent gọi một công cụ không tồn tại, họ chèn vào đúng lượt đó một lời nhắc kèm danh sách công cụ có thật, rồi thêm loss KL **chỉ cho lượt ấy**. Bài viết không công bố số đo riêng cho kỹ thuật này, nên ta chỉ coi nó là một ví dụ đã được dùng thật.

## OV8.7 | Mười phương pháp, cùng một sân

Hai mục vừa rồi có một điểm yếu chung: mỗi bài báo tự chọn đối thủ và tự chạy đối thủ. [Zhong và cộng sự](https://arxiv.org/abs/2610.19789) chạy lại mười phương pháp tự chưng cất cho agent cùng với GRPO, trên bốn môi trường và ba cỡ Qwen3.5, tổng cộng 132 lần huấn luyện. State-OPD và HINT không nằm trong danh sách ấy.

Cả mười đều thắng GRPO ở đâu đó. Không phương pháp nào thắng ở khắp nơi. Tính trung bình 12 mục, chỉ hai cái vượt mức 49,68 của GRPO: PCSD với 54,26 và AgentOPSD với 51,34. Ngay PCSD cũng chỉ thắng 6 mục, thua 5, hòa 1.

ICSD là trường hợp đáng tính lại. Nó thắng 7 trên 12 mục mà trung bình chỉ 44,75. Ở WebShop cỡ 4B, nó kết thúc với 0% thành công, trong khi GRPO đạt 66,02. Riêng mục này lấy đi $66{,}02/12=5{,}50$ điểm trung bình. Nếu mục đó hòa, ICSD sẽ được $50{,}25$ và đứng trên GRPO. Đếm số lần thắng thì không thấy cú sập ấy.

Điểm cuối cũng giấu chuyện. Trên ALFWorld 4B, AgentOPSD đạt 60,0% ở bước 35, không vượt quá 4,3% suốt các bước 45 tới 70, rồi lên lại 79,3% ở bước 100.

## OV8.8 | Trước khi cho teacher xem thêm một thứ

Hãy hỏi ba câu:

- Thứ này có giúp chấm **quyết định ở lượt này** không? Quan sát cũ và lời góp ý thì có.
- Nó có mời teacher chép một con đường khác không? Bài mẫu trọn ván thì có.
- Nó có mang theo thói quen của người đang bị chấm không? Suy nghĩ cũ thì có.

Rồi chạy ô đối chứng như ở OV7: bỏ thứ ấy đi, giữ nguyên phần còn lại. Các kết quả trên còn mới và chưa được nhiều nhóm lặp lại.

Còn một chỗ chưa ai trong các bài này trả lời trọn. Giả sử agent ghi một điều quan trọng vào phần suy nghĩ, còn quan sát gốc đã bị cắt khỏi ngữ cảnh vì ván quá dài. Lúc đó suy nghĩ cũ là trí nhớ duy nhất, và giấu nó đi là giấu luôn sự thật. Bạn sẽ tách trí nhớ khỏi lời tự thuyết phục bằng cách nào?

:::far Khi trí nhớ cũng do student viết
[AG6](lesson:ag-compaction) dạy agent làm đúng chuyện vừa rồi: sắp đầy cửa sổ thì tự viết một bản tóm tắt rồi làm tiếp từ đó. Lúc ấy lịch sử không còn chia gọn thành "việc đã xảy ra" và "lời student nghĩ", vì bản tóm tắt là cả hai. Nếu nó ghi "ngăn kéo trống", teacher cần đọc. Nếu nó ghi "chìa chắc chắn ở ngăn kéo", teacher sẽ bị kéo. Một hướng thử: lúc chấm, dựng lại bản tóm tắt từ nhật ký gốc. Bạn sẽ đo thế nào để biết việc ấy đáng công?
:::

[[42 code]]
% code (giữ nguyên, rút gọn):
% """OV8 · Agent nhiều lượt: teacher nên thấy gì. Một ván bốn lượt tự đặt, và phép đếm lại của bảng so sánh."""
% from math import ceil, log
% 
% # (hành động của student, student chọn nó với xác suất nào, teacher chỉ nhìn việc đã xảy ra thì chọn với xác suất nào)
% TURNS = [
%     ("mở ngăn kéo", 0.50, 0.40),
%     ("mở lại ngăn kéo", 0.60, 0.05),
%     ("đi vào bếp", 0.20, 0.50),
%     ("mở lại ngăn kéo", 0.60, 0.05),
% ]
% PULL = 0.3  # mỗi đoạn suy nghĩ cũ kéo teacher thêm 30% về phía student. Giả định của đồ chơi.
% 
% 
% def seen_with_thoughts(p, clean, turn, pull=PULL):
%     lam = min(1.0, pull * turn)
%     return (1 - lam) * clean + lam * p
% 
% 
% print("1. Điểm log-tỉ số cho hành động của từng lượt")
% total_h = total_s = 0.0
% for t, (name, p, clean) in enumerate(TURNS):
%     full = seen_with_thoughts(p, clean, t)
%     a_h, a_s = log(full / p), log(clean / p)
%     total_h += a_h
%     total_s += a_s
%     print(f"   lượt {t + 1} {name:16s} student {p:.2f} | trạng thái: teacher {clean:.3f}, điểm {a_s:+.2f} | đủ lịch sử: teacher {full:.3f}, điểm {a_h:+.2f}")
% print(f"   cộng bốn lượt: trạng thái {total_s:+.2f}, đủ lịch sử {total_h:+.2f}")
% h2, h4 = (log(seen_with_thoughts(0.6, 0.05, t) / 0.6) for t in (1, 3))
% print(f"   cùng một lỗi, lượt 2 so với lượt 4 khi đọc đủ lịch sử: nhẹ đi {h2 / h4:.0f} lần")
% 
% print("\n2. Chia lại ngân sách của State-OPD: M = 4, beta = 2")
% for turns in (4, 10, 30):
%     extra, states = 2 * (4 - 1), ceil(turns / 2)
%     print(f"   ván {turns} lượt: chọn {states} chỗ, mỗi chỗ viết thêm {extra} câu, tổng {turns + extra * states} (bốn ván thường: {4 * turns})")
% 
% print("\n3. Thắng nhiều mục mà trung bình vẫn thua (số của arXiv:2610.19789)")
% grpo = [28.48, 0.83, 32.38, 70.80, 82.05, 32.16, 45.15, 66.02, 62.68, 58.99, 46.59, 70.02]
% mean = sum(grpo) / 12
% print(f"   GRPO, trung bình 12 mục: {mean:.2f}")
% print(f"   ICSD về 0 ở WebShop 4B, nơi GRPO đạt 66,02: riêng mục này lấy đi {66.02 / 12:.2f} điểm trung bình")
% print(f"   ICSD 44,75. Nếu mục ấy hòa GRPO: {44.75 + 66.02 / 12:.2f}")
% print("\n4. Nhận xét ngắn của HINT, 75 lời được chấm tay: sai hoặc rỗng", f"{17.3 + 14.7:.1f}%")
% 
.title OV8 · Chấm một ván bốn lượt bằng hai teacher
.prompt Trước khi chạy, tính tay điểm lượt 2 và lượt 4 cho teacher đọc đủ lịch sử. Chạy xong, đổi `PULL` từ `0.3` xuống `0.1` và đoán trước: lượt 4 còn bị chê nhẹ hơn lượt 2 mấy lần?
.explain Phần 1 in hai cột điểm cho từng lượt; hãy so hai dòng "mở lại ngăn kéo". Phần 2 đếm số câu khi chia lại ngân sách, cho ván 4, 10 và 30 lượt. Các xác suất ở phần 1 và mức kéo 30% là số tự đặt. Phần 3 và 4 chỉ tính lại từ những con số chép trong bài báo.
[[/]]

[[43 conceptlab]]
% model=evidence id=clab-ov-agents
.lens Đặt chênh lệch 4,6, đúng mức PCSD hơn GRPO tính trung bình. Rồi tăng dần sai số chuẩn: khi điểm mỗi mục lên xuống hàng chục điểm, cận dưới còn dương tới lúc nào?
[[/]]

[[44 summary]]
.items
- Suy nghĩ cũ của student kéo teacher về phía student, nên KL nhỏ dần theo lượt có thể là tin xấu.
- State-OPD giấu teacher các suy nghĩ cũ, giữ nguyên mọi hành động và quan sát; student vẫn đọc đủ lịch sử.
- Cho teacher xem trọn một ván mẫu có thể dạy tệ hơn không dạy, vì teacher thưởng cho việc chép.
- HINT đổi ván mẫu lấy lời góp ý ngắn cho từng lượt, thắng nhẹ GRPO với một phần tám số rollout nhưng khoảng một nửa giờ GPU.
- Khi mười phương pháp tự chưng cất chạy cùng điều kiện, không cái nào thắng GRPO ở mọi nơi.
[[/]]

[[45 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[46 quiz]]
.qs
Q: Lượt 5, student lặp một hành động hỏng với xác suất $0{,}50$. Teacher đọc trạng thái cho $0{,}05$; teacher đọc đủ lịch sử cho $0{,}40$. Hai điểm log-tỉ số là?
A) $-0{,}45$ và $-0{,}10$
*B) $-2{,}30$ và $-0{,}22$
C) $+2{,}30$ và $+0{,}22$
D) $-0{,}22$ và $-2{,}30$
>A) Bạn lấy hiệu hai xác suất. Điểm là hiệu của hai **log**, tức log của tỉ số.
>C) Bạn đã chia ngược, student trên teacher. Teacher ít thích hành động hơn student thì điểm phải âm.
>D) Hai con số đúng nhưng đổi chỗ. Teacher đọc trạng thái cho xác suất thấp hơn nên phải chê nặng hơn.
E: $\ln(0{,}05/0{,}50)\approx-2{,}30$ và $\ln(0{,}40/0{,}50)\approx-0{,}22$. Đọc đủ lịch sử, teacher đứng gần student hơn nên lời chê nhẹ đi khoảng mười lần.
S: OV8.2

Q: Trong State-OPD, khi chấm lượt 4, thứ nào bị giấu khỏi teacher?
A) Kết quả của các hành động đã làm
B) Các hành động ở lượt 1 tới 3
C) Suy nghĩ ở chính lượt 4
*D) Suy nghĩ ở lượt 1 tới 3
>A) Đó là các quan sát. Giấu chúng thì teacher không biết ngăn kéo trống, và lời chấm mất chỗ dựa.
>B) Hành động là việc đã xảy ra trong căn nhà. Trạng thái giữ lại toàn bộ.
>C) Suy nghĩ của lượt 4 nằm trong câu đang được chấm. Teacher phải đọc nó để chấm từng token.
E: Chỉ suy nghĩ của các lượt trước bị bỏ. Hành động, quan sát và câu đang chấm còn nguyên.
S: OV8.3

Q: KL đo trên token mẫu giảm dần từ lượt 1 tới lượt 30 khi teacher đọc đủ lịch sử. Phép thử nào giúp biết đó là tin tốt hay xấu?
*A) Chấm lại bằng teacher không đọc suy nghĩ cũ
B) Huấn luyện thêm vài trăm bước rồi vẽ lại đường này
C) Đổi sang forward KL để mọi con số đều lớn hơn
D) Bỏ các lượt cuối vì KL ở đó đã đủ nhỏ rồi
>B) Luyện thêm đổi cả student lẫn các ván nó chơi. Đường mới có khác đi cũng không nói được vì sao đường cũ giảm.
>C) Đổi thước đo không trả lời được teacher có bị kéo hay không. Thứ cần đổi là ngữ cảnh của nó.
>D) Bạn đã coi KL nhỏ là "học xong". Nó cũng nhỏ khi teacher bị lịch sử kéo về phía student.
E: Giữ nguyên câu và student, chỉ đổi ngữ cảnh của teacher. Nếu KL ở các lượt cuối bật lên, teacher trước đó đã bị lịch sử kéo về phía student.
S: OV8.2

Q: Teacher được đọc trọn một ván mẫu thành công. Ở lượt 4 student chưa có chìa. Rủi ro lớn nhất là gì?
A) Teacher không đọc nổi vì ván mẫu quá dài
B) Teacher chê mọi hành động như nhau
*C) Teacher thưởng cho việc chưa làm được
D) Teacher quên mất đề bài ban đầu
>A) Ván mẫu có thể vừa khít cửa sổ mà vẫn gây hại. Vấn đề là nó đọc được những hành động của các lượt sau.
>B) Ngược lại, teacher phân biệt rất rõ: hành động giống ván mẫu được khen, khác ván mẫu bị chê.
>D) Đề bài vẫn nằm trong ngữ cảnh. Thứ làm lệch lời chấm là con đường khác được bày ra trước mắt teacher.
E: Ván mẫu cho teacher những hành động ở các lượt sau để so. Hành động giống ván mẫu, như mở tủ hồ sơ, được điểm cao dù chỗ student đang đứng chưa cho phép.
S: OV8.5

Q: Phương pháp X hòa baseline ở 3 mục, hơn 2 điểm ở 6 mục, và về 0 ở 1 mục nơi baseline đạt 60. Trung bình 10 mục của X so với baseline?
A) Cao hơn $1{,}2$ điểm
*B) Thấp hơn $4{,}8$ điểm
C) Bằng nhau
D) Thấp hơn $6{,}0$ điểm
>A) Bạn mới cộng sáu mục thắng: $6\times2/10$. Mục sập còn trừ đi 60 điểm nữa.
>C) Thắng và thua không tự bù nhau theo số mục. Hãy cộng số điểm chênh của từng mục rồi mới chia.
>D) Bạn mới tính mục sập: $-60/10$. Sáu mục thắng còn góp lại $1{,}2$ điểm.
E: $(6\times2-60)/10=-4{,}8$. Một cú sập nuốt hết sáu lần thắng nhỏ, đúng kiểu ICSD trong bảng so sánh.
S: OV8.7

Q: HINT dùng một rollout mỗi đề, GRPO dùng tám, nhưng giờ GPU chỉ còn khoảng một nửa. Vì sao không giảm tám lần?
*A) Mỗi ván tốn thêm lời góp ý và lượt chấm
B) GRPO bỏ bớt bảy rollout trước khi tính gradient
C) Một rollout của HINT dài gấp tám lần của GRPO
D) HINT phải huấn luyện thêm một teacher lớn từ đầu
>B) GRPO dùng cả tám rollout, vì nó cần cả nhóm để tính mốc so sánh.
>C) HINT còn làm ván ngắn đi. Phần tốn thêm nằm ở việc xảy ra sau khi chơi xong.
>D) Teacher của HINT là một bản sao của chính policy. Không có lần huấn luyện teacher riêng nào.
E: Số rollout chỉ là một khoản. HINT tốn thêm một lần đọc lại ván để viết góp ý và một lần chấm cho mỗi lượt được góp ý.
S: OV8.6

[[/]]
