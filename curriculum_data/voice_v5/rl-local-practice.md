@lesson rl-local-practice | R29 | Thực Hành RL Trên Laptop: Bộ Nhớ, Thời Gian & Lộ Trình Đọc Sách
@sig meaning.h3.p.p.anim.h3.p.p.p.formula.p.p.p.p.h3.p.p.h3.ul.anim.h3.p.h3.p.ul.p.code.conceptlab.summary.reflist.quiz
@title
Thực hành RL trên laptop: tính bộ nhớ, thời gian và chọn sách
@short
RL trên máy cá nhân
@lede
Bạn có một chiếc laptop 64 GB và muốn tự tay chạy một vòng RL với mô hình 3 tỉ tham số. Có vừa máy không, và mất bao lâu? Ta sẽ trả lời cả hai câu bằng giấy bút trước khi bấm chạy.
@studio
- Giải thích bốn khoản chi bộ nhớ cho một người bạn, như thể đang chia ngân sách của một gia đình. Khoản nào cố định, khoản nào dễ phình ra?
- Tự tính lại KV cache cho 16 rollout dài 2.048 token với cấu hình trong bài, bắt đầu từ số byte của một token.
- Lập kế hoạch cho bảy đêm chạy. Mỗi đêm ghi một câu hỏi, một thay đổi duy nhất và một tiêu chí để dừng sớm.
@body

[[0 meaning]]
.why Chạy RL trên máy cá nhân thường hỏng vì những lý do rất tầm thường: tràn bộ nhớ lúc nửa đêm, hoặc một thí nghiệm mất ba ngày thay vì một tối. Cả hai đều tính trước được bằng vài phép nhân. Bài này chỉ bạn cách tính.
.learn
- Tính KV cache từ file cấu hình của mô hình.
- Ước lượng thời gian của một bước, rồi của cả một đêm chạy.
- Làm năm phép thử ngắn để bắt lỗi trước khi huấn luyện dài.
.pre KV1 về chuyện KV cache lớn dần theo từng token; SF4 về LoRA và những khoản bộ nhớ mà LoRA không bớt được.
.next O1 mở đầu Offline RL, học khi không được chạy thêm ván nào. Muốn đi thẳng tới agent thì sang AG1, rồi AG2 để tự dựng môi trường.
[[/]]

## R29.1 | Một chiếc laptop thì học RL được tới đâu?

Khá xa, miễn là bạn chọn đúng bài toán. Bạn sẽ không huấn luyện được một mô hình tiên phong. Nhưng bạn có thể tự viết môi trường, chạy một vòng RL thật với mô hình từ 1,5 tới 7 tỉ tham số, và gặp tận mắt những thứ mà các bài trước mới chỉ kể: cold start (mô hình gốc sai hết nên không có gì để học), reward hacking, hay những nhóm câu trả lời không mang tín hiệu nào.

Khóa mở [RL on Apple Silicon](https://bsbarkur.github.io/explainers/rl-on-apple-silicon/) nhắm đúng phạm vi đó, trên máy Mac 64 GB. Bài này lo phần tính toán, để bạn biết cấu hình nào vừa máy trước khi chạy.

Máy Mac có một điểm khác với máy gắn card đồ họa rời: nó dùng **bộ nhớ chung**, tức là CPU và GPU chia nhau cùng một khối RAM. Nhờ vậy những mô hình khá lớn vẫn nạp được. Đổi lại, hệ điều hành, trình duyệt và cả tiến trình chạy test cũng ăn vào chính khối ấy. Vì thế khi lập ngân sách, bạn đừng lấy con số 64 GB. Hãy coi như mình có khoảng 48.

[[4 anim]]
% scene=macmem id=anim-rl-local-practice-1
.lens Bốn khoản chi được xếp dần vào 48 GB. Đổi cấu hình rồi xem khoản nào vươn lên thành khoản lớn nhất.
[[/]]

## R29.2 | 48 GB ấy tiêu vào bốn khoản

Ta lấy một mô hình cụ thể để tính, cỡ 3 tỉ tham số với cấu hình như [Qwen2.5-3B](https://huggingface.co/Qwen/Qwen2.5-3B/blob/main/config.json): 36 lớp, 2 đầu KV, mỗi đầu 128 chiều. Mọi con số dưới đây đều suy ra từ mấy số này, nên bạn có thể làm lại với bất cứ mô hình nào khác.

**Trọng số** là khoản dễ nhất. Có 3,09 tỉ tham số, mỗi tham số ở 16 bit chiếm 2 byte, vậy cần khoảng 6,2 GB. Nén xuống 4 bit thì còn khoảng 1,5 GB.

**KV cache** là chỗ mô hình cất key và value của các token đã đọc, để khỏi tính lại khi sinh token tiếp theo. Mỗi token để lại một key và một value (nhân 2), ở mỗi lớp (nhân 36), cho mỗi đầu KV (nhân 2), mỗi đầu 128 số, mỗi số 2 byte:

[[9 formula]]
% công thức (giữ nguyên): 2\times 36\times 2\times 128\times 2\ \text{byte}=36.864\ \text{byte}
.cap Số byte KV cache mà một token chiếm. Số 2 đầu tiên là "key và value", số 2 cuối cùng là hai byte của một số 16 bit.
[[/]]

Chừng 37 nghìn byte cho một token nghe chẳng đáng gì. Nhưng khi sinh dữ liệu cho RL, bạn chạy nhiều rollout cùng lúc, mỗi rollout là một câu trả lời đang được viết dở. Tám rollout dài 4.096 token đã cần 1,2 GB. Ba mươi hai rollout dài 8.192 token cần 9,7 GB, nhiều hơn cả trọng số. Khoản này tăng theo **tích** của số rollout và độ dài, nên những agent phải đi qua nhiều lượt sẽ ngốn bộ nhớ rất nhanh.

**LoRA và optimizer** thì nhẹ. LoRA giữ nguyên trọng số gốc và chỉ học một phần sửa nhỏ, là tích của hai ma trận gầy. Với rank 16 đặt trên bốn ma trận mỗi lớp, tất cả chỉ khoảng 0,15 GB, đã tính cả gradient và hai trạng thái của Adam. Nếu huấn luyện toàn bộ trọng số, riêng khoản này đã lên tới vài chục GB. Vì vậy hầu như ai làm trên máy cá nhân cũng chọn LoRA.

Nhưng LoRA không bớt được mọi thứ. Như [SF4](lesson:sft-adapters) đã nói, trọng số gốc vẫn phải nằm trong máy, và nhiều kết quả trung gian vẫn phải giữ lại để lan ngược. Các kết quả ấy là khoản thứ tư, **activation lúc huấn luyện**. Tính thô, mỗi token ở mỗi lớp để lại chừng tám tensor cỡ 2.048 số, nên một câu 4.096 token cần $4096\times36\times8\times2048\times2$ byte, gần 5 GB. Đây là khoản khó đoán nhất, và cũng là thủ phạm hay gặp nhất khi máy tràn bộ nhớ. Có hai cách giảm: tích lũy gradient với batch bằng 1, hoặc bỏ bớt activation rồi tính lại khi lan ngược.

Giờ cộng cả bốn lại. Cấu hình 16 bit với 8 rollout vào khoảng 12 GB. Cấu hình 32 rollout dài gấp đôi vào khoảng 26 GB. Cả hai đều nằm gọn trong 48 GB, với một điều kiện: bộ sinh và bộ huấn luyện phải **dùng chung** một bản trọng số. Nếu bạn nạp hai bản, nhớ cộng thêm một lần trọng số nữa.

## R29.3 | Vừa bộ nhớ rồi, nhưng chạy mất bao lâu?

Trên máy cá nhân, thứ khiến bạn phải dè sẻn thường là thời gian. Ta thử tính một bước. Giả sử máy sinh được 150 token mỗi giây cho cả lô, và học được 400 token mỗi giây. Đây là hai con số giả định để tập tính; khi làm thật, hãy đo trên máy của bạn rồi thay vào.

Mỗi bước ta lấy bốn đề, mỗi đề sinh tám câu, mỗi câu 600 token. Tổng cộng là $4\times8\times600=19\,200$ token. Sinh hết chỗ đó mất $19\,200/150=128$ giây, tức 2,1 phút. Học mất 0,8 phút, chấm điểm thêm 0,1 phút. Vậy một bước khoảng ba phút, và hai trăm bước mất khoảng 10 giờ.

Nghĩa là mỗi thí nghiệm ăn trọn một đêm, và một tuần bạn có chừng bảy lần thử. Với ngân sách như thế, chọn kỹ câu hỏi đáng giá hơn chạy cho nhiều.

Muốn nhanh hơn thì bớt ở đâu? Phần lớn thời gian nằm ở việc sinh token. Giả sử bạn tìm được cách học nhanh gấp đôi, mỗi bước cũng chỉ giảm từ 3,0 xuống 2,6 phút. Còn rút câu trả lời ngắn đi một nửa thì cả sinh lẫn học cùng giảm, và một bước còn chừng 1,6 phút. Một bài toán mà đáp án là đoạn JSON 80 token rẻ hơn bài toán cần lời giải 600 token tới hơn bảy lần.

## R29.4 | Năm phép thử ngắn trước đêm đầu tiên

Mất một đêm vì một lỗi mà mười phút thử đã lộ ra thì rất tiếc. Trước khi chạy dài, bạn hãy lần lượt kiểm tra năm thứ sau.

- **Bộ chấm có chấm đúng không?** Đưa cho nó lời giải chuẩn thì phải qua 100%, đưa lời giải rỗng thì phải qua 0%.
- **Mô hình gốc đang ở đâu?** Đo tỉ lệ đúng trên 100 đề. GRPO so mỗi câu với trung bình nhóm, nên một nhóm tám câu chỉ có tín hiệu khi có cả câu đúng lẫn câu sai. Xác suất ấy là $1-(1-p)^8-p^8$, tức pass@8 ở R28 trừ đi trường hợp cả tám cùng đúng. Nếu tỉ lệ đúng $p$ là 2%, chỉ 15% số nhóm có tín hiệu. Nếu là 20%, con số ấy lên 83%. Còn nếu sai cả 100 đề, hãy làm một vòng SFT ngắn trước đã.
- **Tỉ số xác suất có bằng 1 không?** Đây là tỉ số mới trên cũ của PPO ở [R4](lesson:rl-ppo). Khi mô hình chưa cập nhật gì, tính lại log-prob của các câu vừa sinh phải ra đúng như lúc sinh. Lệch nghĩa là hai đường tính đang khác nhau ở đâu đó, chuyện mà [U3](lesson:u-mismatch) dành cả bài để nói.
- **Mô hình có học thuộc nổi một đề không?** Cho nó lặp mãi đúng một đề. Phần thưởng phải tăng rõ sau vài chục bước. Nếu không, vòng lặp có lỗi.
- **Bộ nhớ có rò không?** Chạy 20 bước rồi xem mức dùng có nhích dần lên không. Khi hết RAM, máy sẽ lặng lẽ lấy ổ đĩa làm bộ nhớ, và tốc độ rơi hàng chục lần mà không báo lỗi gì.

[[19 anim]]
% scene=kvcache id=anim-rl-local-practice-2
[[/]]

## R29.5 | Trong lúc máy chạy, nhìn vào đâu?

Qua được năm phép thử, bạn bấm chạy và các biểu đồ bắt đầu nhúc nhích theo đủ kiểu. Mỗi kiểu thường gợi ý một nguyên nhân.

- Phần thưởng trung bình đứng yên, tỉ lệ nhóm có tín hiệu lại thấp: đề đang quá khó hoặc quá dễ.
- Phần thưởng tăng mà điểm trên test ẩn không tăng: mở ngay các câu điểm cao ra đọc, vì rất có thể mô hình đang gian lận ([AG8](lesson:ag-reward-hacking)).
- Độ dài câu trả lời tăng đều đều: kiểm tra xem loss đang chia cho mẫu số nào, núm thứ tư ở [R27](lesson:rl-llm-algorithms). Chia trung bình trong từng câu thì câu sai càng dài, mỗi token càng bị phạt nhẹ.
- Entropy rơi nhanh ngay trong vài chục bước đầu: learning rate quá lớn.

Và mỗi ngày, bạn hãy đọc 20 câu bất kỳ do mô hình viết ra. Biểu đồ chỉ cho bạn biết những gì bạn đã nghĩ tới việc đo; đọc trực tiếp mới thấy những thứ còn lại.

## R29.6 | Đọc sách nào, vào lúc nào?

Sách cho bạn cái khung, còn thực hành sinh ra câu hỏi để bạn đọc sách có mục đích. Vì vậy ta nên đi song song hai việc. Một thứ tự hợp lý như sau:

- **Tuần 1–4**: [Sutton và Barto](https://incompleteideas.net/book/RLbook2020.pdf), chương 3 tới 6 và chương 13, đọc cùng lúc với bài R1 tới R8. Xem kèm [bài giảng của David Silver](https://davidstarsilver.wordpress.com/teaching/).
- **Tuần 5–8**: [Spinning Up](https://spinningup.openai.com/en/latest/) và [CS285](https://rail.eecs.berkeley.edu/deeprlcourse/) cho phần học sâu. Tự viết REINFORCE, PPO, DQN rồi đối chiếu với [CleanRL](https://github.com/vwxyzjn/cleanrl) và [NeatRL](https://www.neatrl.com/).
- **Tuần 9–12**: [RLHF Book](https://rlhfbook.com/) của Nathan Lambert cho LLM, sau đó dựng một môi trường của riêng bạn theo [AG2](lesson:ag-environment).
- **Khi cần tra cứu**: [cuốn tổng quan của Murphy](https://arxiv.org/abs/2412.05265) để tìm nhanh, [Szepesvári](https://sites.ualberta.ca/~szepesva/RLBook.html) cho bản ngắn gọn có toán, [RL Theory](https://rltheorybook.github.io/) cho các chứng minh.

Mục tiêu đầu tiên nên thật nhỏ: một môi trường sửa JSON hoặc viết SQL, mô hình nhỏ nhất dùng được, và một đường điểm trên test ẩn đi lên. Khi đã tự làm được điều đó một lần, bạn sẽ đọc các bài báo lớn khác hẳn, vì bạn biết mỗi con số trong bảng của họ đã phải trả giá ở chỗ nào.

[[26 code]]
.title R29 · Lập ngân sách bộ nhớ và thời gian
.prompt Trước khi mở mã, hãy tự tính ba số: byte KV của một token, tổng bộ nhớ cho 8 rollout dài 4.096 token ở 16 bit, và số giờ của 200 bước. Sau đó đổi độ dài câu từ 600 xuống 80 token và đoán xem thời gian còn bao nhiêu.
.explain Chương trình cho ba cấu hình lần lượt cần 12,4 GB, 7,7 GB và 25,7 GB, còn 200 bước mất 10,1 giờ. Phần trọng số và KV cache tính được chính xác từ cấu hình. Phần activation là ước lượng thô, và các tốc độ sinh, tốc độ học là số giả định; hãy thay bằng số đo trên máy của bạn.
[[/]]

[[27 conceptlab]]
% model=kv id=clab-rl-local-practice
.lens Đổi số lớp, số đầu KV và độ dài. Thử đoán trước: gấp đôi độ dài thì bộ nhớ của rollout tăng mấy lần?
[[/]]

[[28 summary]]
.items
- KV cache tăng theo số rollout nhân với độ dài, nên có lúc lớn hơn cả trọng số.
- Trên máy cá nhân, thời gian thường cạn trước bộ nhớ. Rút ngắn câu trả lời là cách tăng tốc hiệu quả nhất.
- Đo tỉ lệ đúng của mô hình gốc trước, vì nó quyết định bao nhiêu nhóm có tín hiệu để học.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Mô hình có 36 lớp, 2 đầu KV, mỗi đầu 128 chiều, lưu ở 16 bit. Mỗi token chiếm bao nhiêu byte KV cache?
*A) 36.864
B) 73.728
C) 9.216
D) 18.432
E: $2\times36\times2\times128\times2=36\,864$. Quên nhân 2 cho cặp key và value, hoặc quên 2 byte của mỗi số 16 bit, bạn sẽ ra 18.432.

Q: Bạn tăng số rollout lên bốn lần và độ dài lên gấp đôi. KV cache tăng mấy lần?
A) 6 lần
*B) 8 lần
C) 4 lần
D) 2 lần
E: KV cache tỉ lệ với tích của hai thứ, nên phải nhân $4\times2=8$ chứ không cộng. Trong bài, đó là bước nhảy từ 1,2 GB lên 9,7 GB.

Q: Mô hình gốc giải đúng 20% số đề và mỗi nhóm có $G=8$ câu. Bao nhiêu phần nhóm có tín hiệu?
A) Khoảng 20%
*B) Khoảng 83%
C) Khoảng 50%
D) Khoảng 15%
E: Nhóm mất tín hiệu khi cả tám câu cùng sai hoặc cùng đúng. Bỏ hai trường hợp đó đi còn $1-0{,}8^8-0{,}2^8\approx0{,}83$.

Q: Vì sao nên cho mô hình học thuộc đúng một đề trước khi chạy thật?
A) Để đo điểm cuối cùng
B) Để tiết kiệm đề cho sau này
*C) Để lộ lỗi trong vòng lặp nếu phần thưởng không tăng
D) Để mô hình khái quát tốt hơn
E: Học thuộc một đề là việc dễ nhất có thể. Việc dễ nhất mà không làm được thì vấn đề nằm ở mã, chưa phải ở năng lực của mô hình.

Q: Máy có 64 GB bộ nhớ chung. Bạn nên lập ngân sách trên khoảng bao nhiêu?
A) 128 GB
B) 6 GB
*C) 48 GB
D) 64 GB
E: Hệ điều hành, trình duyệt và tiến trình chạy test cũng lấy phần của mình từ cùng khối RAM ấy.

Q: Phần thưởng tăng đều nhưng điểm trên test ẩn đứng yên. Việc nên làm ngay là gì?
A) Chuyển sang 4 bit
B) Tăng số bước huấn luyện
C) Tăng batch
*D) Mở các câu điểm cao ra đọc
E: Hai đường tách nhau như vậy thường có nghĩa mô hình đã tìm ra lối tắt để lấy điểm. Đọc thẳng câu trả lời là cách nhanh nhất để thấy lối tắt ấy.
[[/]]
