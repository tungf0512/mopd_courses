@lesson ov-teacher-fit | OV5 | Teacher Giỏi Nhất Không Chắc Là Teacher Hợp Nhất
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.ul.p.h3.p.p.p.p.h3.p.p.p.h3.p.p.p.h3.p.p.p.h3.p.ul.p.p.ul.p.h3.p.ul.p.h3.p.ul.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Teacher giỏi nhất không chắc là teacher hợp nhất
@short
Teacher giỏi và teacher hợp
@lede
Một teacher được luyện thêm RL, tự giải tốt hơn gần 4 điểm, vậy mà khi viết tiếp bài dở của student chỉ khá hơn nửa điểm. Bài này đưa ra thước đo độ hợp và hai cách sửa.
@studio
- Giải thích cho người mới vì sao chỗ chỉ trùng $1/3$ ứng viên lại có thể lệch ít hơn chỗ trùng $2/3$.
- Thầy X tự giải $0{,}85$ và cứu được $0{,}10$ số bài dở. Thầy Y tự giải $0{,}75$ và cứu được $0{,}50$. Tìm mức sai của student làm hai thầy ngang nhau.
- Bạn có ba teacher và chỉ đủ tiền chạy OPD một lần. Viết kế hoạch đo trên 300 tiền tố để chọn, và nói rõ kết quả nào sẽ làm bạn đổi ý.
@body

[[0 meaning]]
.why Bảng điểm cho biết teacher nào giải bài giỏi. Muốn biết teacher nào dạy được student của bạn thì phải đo ngay trên những câu student viết, và bài này cho bạn ba con số để đo.
.learn
- Tính độ trùng top-k, phần xác suất chung và khoảng cách entropy từ hai phân phối.
- Phân biệt teacher không hợp với teacher hợp nhưng không có gì mới để dạy.
- Tách điểm tự giải khỏi điểm nối bài khi chọn hoặc luyện teacher.
.pre KD2 về top-k và phần đuôi, KD5 về teacher trong tầm với, OD2 về trạng thái student tự đi tới, bài 2 về GRPO, OV2 về lần đầu dùng độ trùng.
.next OV6 dùng lại phần xác suất chung để chọn teacher ở từng token; OV7 theo dõi độ trùng khi teacher đứng yên còn student đổi dần.
[[/]]

## OV5.1 | Hai thầy ngang điểm, trò học khác nhau

Student là Qwen3-1.7B-Base, một mô hình gốc chưa được dạy trò chuyện. Bạn được chọn một trong hai teacher cỡ 4B. Thầy thứ nhất là Qwen3-4B bản không suy nghĩ, đã được nhà làm mô hình rèn kỹ. Thầy thứ hai là Qwen3-4B-Base, chỉ được luyện thêm toán bằng GRPO. Điểm thi toán của hai thầy xấp xỉ nhau. Chọn ai cũng được chăng?

Bài báo [Rethinking On-Policy Distillation](https://arxiv.org/abs/2604.13016) chạy OPD với cả hai, cùng dữ liệu, cùng cấu hình. Trò của thầy GRPO hơn hẳn. Về sau hai lần chạy giống teacher ngang nhau, vậy mà khoảng cách điểm vẫn còn.

[KD5](lesson:kd-capacity) đã nhắc rằng giỏi giải bài chưa chắc giỏi dạy, và [bài 6](lesson:mopd) ở mục 6.7 để lại ba giả thuyết mà chưa có cách đo. Đây là núm vặn thứ tư của chương: teacher từ đâu ra, và có hợp với tiền tố của student không. Ta sẽ dựng cây thước trước, rồi xem hai hướng sửa: kéo student lại gần teacher, hoặc luyện chính teacher.

Hoạt cảnh dưới đây cho xem trước ba vị trí mà hai mục sau sẽ tính bằng tay.

[[5 anim]]
% scene=ov5fit id=anim-ov-teacher-fit-1
.lens Ba vị trí, ba kiểu lệch khác nhau. So số ứng viên chung với phần xác suất chung ở vị trí 2 và 3, rồi đổi xác suất của A để hai cách đếm đồng ý với nhau.
[[/]]

## OV5.2 | Đếm ứng viên chung

Tại một tiền tố do student viết, mỗi bên có một phân phối cho token kế tiếp. Lấy $k$ token mỗi bên thích nhất rồi đếm số token nằm ở cả hai danh sách. Chia cho $k$, lấy trung bình trên các vị trí, ta được **độ trùng top-k**. [OV2](lesson:ov-rollouts) đã dùng con số này để đoán khi nào câu viết sẵn thắng câu mới. Giờ ta mở nó ra:

[[8 formula]]
% công thức (giữ nguyên): \text{độ trùng}=\mathbb E_t\left[\frac{\big|\operatorname{TopK}(\pi_\theta)\cap\operatorname{TopK}(\pi_T)\big|}{k}\right]
.cap Trên tử là số token cả student $\pi_\theta$ lẫn teacher $\pi_T$ cùng đưa vào danh sách $k$ token đầu. $\mathbb E_t$ là trung bình trên các vị trí $t$ trong câu student viết.
[[/]]

Thử với $k=3$ và sáu token A đến F. Đây là số đồ chơi. Mỗi dãy ghi xác suất theo thứ tự A, B, C, D, E, F.

- Vị trí 1: student $(0{,}50;\,0{,}30;\,0{,}10;\,0{,}05;\,0{,}03;\,0{,}02)$, teacher $(0{,}80;\,0{,}12;\,0{,}05;\,0{,}01;\,0{,}01;\,0{,}01)$. Cả hai cùng chọn A, B, C: chung $3/3$.
- Vị trí 2: student $(0{,}40;\,0{,}30;\,0{,}15;\,0{,}10;\,0{,}03;\,0{,}02)$, teacher $(0{,}30;\,0{,}05;\,0{,}25;\,0{,}35;\,0{,}03;\,0{,}02)$. Teacher thích D, A, C: chung $2/3$.
- Vị trí 3: student $(0{,}90;\,0{,}05;\,0{,}03;\,0{,}01;\,0{,}006;\,0{,}004)$, teacher là dãy ấy nhưng đảo thứ tự năm token cuối. Chỉ còn A chung: $1/3$.

Trung bình là $(3+2+1)/9\approx0{,}667$.

## OV5.3 | Một con số chưa đủ

Nhìn danh sách, bạn sẽ bảo vị trí 3 lệch nhất. Nghĩ vậy rất tự nhiên, vì phép đếm coi mọi token ngang nhau. Hãy cộng xác suất nằm trên phần chung, gọi là **phần xác suất chung**.

Vị trí 3 chỉ chung mỗi A, nhưng A chiếm $0{,}90$ ở cả hai bên. Vị trí 2 chung hai token mà mỗi bên chỉ có $0{,}55$, vì B của student và D của teacher nằm ngoài. Tính reverse KL thì vị trí 2 là $0{,}451$ nat, vị trí 3 là $0{,}155$ nat. Chỗ trùng ít nhất lại lệch ít nhất.

Con số thứ ba là **khoảng cách entropy**: lấy entropy của teacher trừ entropy của student, bỏ dấu. Entropy đo độ phân vân. Vị trí 1 trùng trọn vẹn, nhưng student có entropy $1{,}271$ còn teacher $0{,}721$. Cách nhau $0{,}550$: cùng ý, khác độ chắc chắn.

Đừng đọc khoảng cách này một mình. Student $(0{,}9;\,0{,}1)$ và teacher $(0{,}1;\,0{,}9)$ phân vân y như nhau nên khoảng cách bằng $0$, trong khi hai bên cãi nhau kịch liệt.

## OV5.4 | Đọc đường cong, đừng chỉ đọc điểm đầu

Có thước rồi, ta xem nó nói gì trong một lần huấn luyện thật. Bài báo lấy $k=16$. Student là R1-Distill-1.5B, teacher là JustRL-1.5B, tức chính bản ấy được luyện thêm bằng RL. Lần chạy này thành công: độ trùng tăng từ khoảng 72% lên trên 91%. Phần chung giữ 97% tới 99% xác suất suốt quá trình, và khoảng cách entropy hẹp dần. Chỉ tính loss trên token chung cũng cho kết quả gần bằng dùng cả top-k của student.

Đổi teacher sang R1-Distill-7B, điểm thi nhỉnh hơn một chút, thì cả ba đường gần như đứng yên và student không khá lên. Có một chi tiết dễ đánh lừa: lần chạy hỏng này khởi đầu với loss **nhỏ hơn**, và gradient cũng yếu hơn. Loss thấp ở đây là dấu hiệu chẳng có gì kéo student đi.

Lệch quá xa cũng hỏng. Trong [bài báo MOPD](https://arxiv.org/abs/2606.30406), người ta thay thầy toán cùng gốc của Qwen3-30B-A3B bằng Qwen3-235B-A22B, giỏi toán hơn hẳn. KL ban đầu mỗi token nhảy từ khoảng $0{,}04$ lên $0{,}19$, và điểm toán của student giảm.

## OV5.5 | Hợp thôi thì chưa đủ

Lần chạy hỏng với R1-Distill-7B gợi ra một câu hỏi: nếu hai bên hợp nhau tuyệt đối thì sao? Hãy lấy một teacher là bản sao của student. Độ trùng 100%, khoảng cách entropy $0$. Lời dạy cũng bằng $0$, vì log-tỉ số ở mọi token bằng $0$. Thước đo độ hợp cho điểm cao nhất đúng người thầy vô dụng nhất.

Vì vậy bài báo nêu hai điều kiện. Một: hai bên có lối nghĩ tương thích. Hai: teacher phải mang tới năng lực mà student chưa gặp khi huấn luyện. R1-Distill-7B vướng ở điều thứ hai. Nó và student ra đời từ cùng một công thức chưng cất, nên điểm cao hơn có thể chỉ là khớp cùng dữ liệu ấy kỹ hơn. Skywork-OR1-Math-7B, tức chính bản 7B ấy được luyện thêm bằng RL, thì dạy được nhiều hơn hẳn.

Thí nghiệm ngược còn lạ hơn. Lấy JustRL-1.5B làm student rồi cho R1-Distill-7B dạy. Thầy có điểm cao hơn trò một chút, vậy mà trò **tụt** về gần mức trước khi được RL, y như khi thầy là bản 1.5B yếu. OPD kéo student về phân phối của teacher. Phân phối ấy giải bài tốt tới đâu, loss không hỏi.

## OV5.6 | Kéo student lại gần

Khi độ trùng ban đầu thấp, có hai cách chuẩn bị phía student.

**Khởi động bằng SFT.** Quay lại cặp Qwen3-1.7B-Base và thầy 4B không suy nghĩ ở đầu bài. Cho teacher viết 200.000 lời giải, SFT student trên đó, rồi mới OPD. Student bắt đầu với độ trùng cao hơn nhiều và kết quả cuối cũng cao hơn OPD thẳng. SFT ở [SF1](lesson:sft-objective) có nhược điểm là chỉ dạy trên đường đi của teacher. Ở đây nó chỉ lo phần làm quen giọng thầy, còn OPD lo những chỗ student tự đi tới, như [OD2](lesson:od-state-coverage) đòi hỏi.

**Chọn prompt gần với lúc teacher được luyện.** Với cặp JustRL, chỉ đổi khuôn câu lệnh cho giống khuôn teacher từng thấy, student lấy lại 78,4% khoảng cách điểm ban đầu thay vì 72,0%, đo ở bước 200. Dùng đúng bộ đề teacher từng luyện cũng giúp (thầy GRPO ở đầu bài có sẵn lợi thế này), nhưng làm entropy của student giảm mạnh, nên tác giả gợi ý trộn thêm đề ngoài. Ở thí nghiệm đổi đề này, độ trùng còn *thấp hơn* trong khi xác suất chung cao hơn, đúng tình huống vị trí 3 ở trên.

## OV5.7 | Luyện teacher biết nối bài

Hướng thứ hai sửa phía teacher. Tự giải từ trang giấy trắng và viết tiếp bài dở của người khác là hai kỹ năng. Lấy một mô hình đồ chơi: thầy X tự giải đúng $0{,}90$, gặp tiền tố sai thì cứu được $0{,}20$. Thầy Y tự giải $0{,}80$, cứu được $0{,}60$. Coi tiền tố đúng như lúc tự giải, và student viết sai 40% số lần. Khi nối bài:

- X đúng $0{,}6\times0{,}90+0{,}4\times0{,}20=0{,}62$.
- Y đúng $0{,}6\times0{,}80+0{,}4\times0{,}60=0{,}72$.

Thầy kém hơn lại nối bài tốt hơn. Hai thầy ngang nhau khi student sai 20%. Student giỏi hơn mức ấy thì X lại thắng, nên thầy nào hợp còn tùy trò.

:::slow Con số 20% ấy ở đâu ra?
Hãy bắt đầu từ một student không bao giờ sai: X được $0{,}90$, Y được $0{,}80$, X dẫn $0{,}10$. Giờ cho student sai thêm 10% số tiền tố. X mất $0{,}1\times(0{,}90-0{,}20)=0{,}07$, còn Y chỉ mất $0{,}1\times(0{,}80-0{,}60)=0{,}02$. Vậy cứ thêm 10% sai, khoảng dẫn của X hẹp đi $0{,}05$. Muốn xóa hết $0{,}10$ thì cần hai lần như thế, tức 20%.
:::

[Prep-OPD](https://arxiv.org/abs/2610.04950) đo đúng chuyện này. Teacher gốc là Qwen3-4B-Instruct-2507, tiền tố do Qwen3-1.7B viết, cắt ở 20%, 40%, 60%, 80% độ dài, điểm trung bình trên tám bộ đề toán:

- Teacher gốc: tự giải 57,80%, nối bài 53,66%.
- Sau RL từ đề bài: tự giải 61,60%, nối bài 54,15%. Tự giải tăng 3,80 điểm, nối bài chỉ tăng 0,50.
- Sau RL từ tiền tố của student: tự giải 60,20%, nối bài 56,70%.

Cách luyện là GRPO quen thuộc. Cả nhóm tám câu viết tiếp **cùng một** tiền tố, thưởng 1 nếu đáp án cuối đúng, và loss chỉ tính trên phần teacher viết. Teacher không được xóa bài của trò, chỉ được lái nó về đích. Ở [KD8](lesson:kd-pedagogical), thầy cũng phải học, nhưng là học viết lời giảng nằm trong tầm với của trò. Ở đây thầy học đứng vào chỗ trò đang đứng.

## OV5.8 | 8,28 điểm ấy đến từ đâu?

Student 1.7B học bằng Prep-OPD đạt trung bình 47,65%, hơn OPD thường (39,37%) 8,28 điểm. Con số ấy gộp hai thay đổi. Prep-OPD còn cho teacher xen vào viết những đoạn ngắn trong rollout, tức là vặn cả núm thứ nhất. Bảng tách riêng cho thấy:

- Chỉ đổi sang teacher đã luyện nối bài, không cho xen vào: 41,26%, hơn 1,90 điểm (bài báo trừ trước khi làm tròn).
- Giữ teacher RL thường, cho xen vào: 45,35%, hơn 5,98 điểm.
- Làm cả hai: hơn 8,28 điểm.

Phần lớn nhất đến từ việc xen vào viết. Khi không xen vào, teacher gốc cho student 39,96%, còn bản RL giỏi hơn khi tự giải cho 39,37%. Chênh lệch nhỏ, lại chỉ một lần chạy, nhưng gần 4 điểm tự giải tăng thêm đã không giúp được trò.

:::far Hai thay đổi có nâng nhau lên không?
Bốn con số 39,37; 41,26; 45,35 và 47,65 lấp đủ bốn ô ở [CS1](lesson:cs-ablation-design). Tính phần tương tác như bài ấy: $47{,}65-45{,}35-41{,}26+39{,}37=0{,}41$. Teacher đã luyện giúp thêm khoảng 1,9 điểm khi chỉ chấm, và 2,3 điểm khi được viết. Vậy hai thay đổi gần như cộng thẳng vào nhau. Nhưng $0{,}41$ là hiệu của bốn điểm số, mỗi ô một lần chạy. Bạn cần chạy lặp bao nhiêu lần mới dám nói nó khác $0$?
:::

## OV5.9 | Trước khi thuê một teacher

Một buổi đo rẻ hơn nhiều so với một lần chạy OPD:

- Cho student viết vài trăm bài, cắt ở vài độ sâu.
- Tại các tiền tố ấy, ghi độ trùng, phần xác suất chung và khoảng cách entropy của từng ứng viên.
- Cho từng teacher viết tiếp rồi chấm đáp án. So với lúc tự giải để biết nó mất bao nhiêu.
- Hỏi teacher có gì mà student chưa có: chạy OPD vài chục bước và xem đường cong có nhúc nhích.

Cả hai bài báo chỉ thử trên toán, phần lớn với các mô hình cùng họ. Bảng chi phí của Prep-OPD chỉ tính phần huấn luyện student, chưa tính công sinh tiền tố và chạy RL cho teacher. Các kết quả còn mới, chưa có nhiều nhóm lặp lại.

Còn một câu hỏi mở. Tiền tố dùng để luyện teacher lấy từ student **lúc đầu**. Student tiến bộ dần, nên lỗi của nó cũng đổi. Có cần luyện lại teacher giữa chừng không, và làm sao biết?

Tới đây ta mới chọn một thầy cho cả lần chạy. [OV6](lesson:ov-teacher-pool) cho phép đổi thầy ở từng token.

[[46 code]]
.title Ba cây thước và hai kiểu thầy
.prompt Phần đầu của lab đo ba vị trí trong bài: độ trùng, phần xác suất chung, khoảng cách entropy và reverse KL. Trước khi chạy, hãy tự tính phần xác suất chung ở vị trí 2, và đoán vị trí nào có KL lớn nhất.

Sau đó hạ xác suất của token đầu ở vị trí 3 từ $0{,}90$ xuống $0{,}50$ ở cả hai bên, chia phần còn lại cho năm token kia theo tỉ lệ cũ. Số nào đổi, số nào đứng yên?
.explain Ở phần 1, vị trí 2 có KL lớn nhất ($0{,}451$) dù trùng nhiều hơn vị trí 3. Phần 2 thay teacher bằng bản sao của student: mọi thước đẹp tuyệt đối và KL bằng $0$. Phần 4 cho hai thầy X và Y nối bài ở năm mức sai của student, đổi ngôi ở 20%. Khi hạ token đầu của vị trí 3, độ trùng vẫn là $1/3$ còn phần xác suất chung tụt theo. Mọi số ở đây là số tự đặt.
[[/]]

[[47 conceptlab]]
% model=kl_gradient id=clab-ov-teacher-fit
.lens Coi hai phân phối là student và teacher tại một tiền tố. Kéo cho chúng gần trùng nhau rồi nhìn gradient: càng hợp thì lực dạy càng nhỏ.
[[/]]

[[48 summary]]
.items
- Độ trùng top-k đếm ứng viên chung tại tiền tố của student. Phải đọc nó cùng phần xác suất chung và khoảng cách entropy, vì mỗi số bỏ sót một kiểu lệch.
- Teacher dạy được khi vừa có lối nghĩ gần student, vừa mang tới điều student chưa có. Bản sao của student hợp tuyệt đối và không dạy được gì.
- Có thể kéo student lại gần bằng SFT trên bài của teacher và bằng prompt giống lúc teacher được luyện.
- Prep-OPD luyện teacher viết tiếp từ tiền tố của student. Trong bài báo, RL từ đề bài tăng điểm tự giải 3,80 nhưng chỉ tăng điểm nối bài 0,50.
[[/]]

[[49 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[50 quiz]]
.qs
Q: Với $k=4$, student thích nhất A, B, C, D và teacher thích nhất B, D, E, F. Độ trùng top-k tại vị trí này là bao nhiêu?
A) $1/4$
*B) $1/2$
C) $2/6$
D) $2/3$
>A) Bạn mới đếm một token chung. Dò lại: B có ở cả hai danh sách, và D cũng vậy.
>C) Bạn chia cho 6, tức số token xuất hiện ở ít nhất một bên. Độ trùng ở bài này chia cho $k$.
>D) $2/3$ là số ở vị trí 2 trong bài, khi $k=3$. Lần này mỗi bên đưa ra bốn token.
E: Chung hai token B và D, chia cho $k=4$ được $1/2$. Chia cho 6 là lấy hợp của hai danh sách làm mẫu số, một thước đo khác.
S: OV5.2

Q: Vị trí P chung $1/3$ ứng viên nhưng token chung chiếm $0{,}92$ xác suất ở cả hai bên. Vị trí Q chung $2/3$ nhưng phần chung chỉ có $0{,}50$. Nên lo chỗ nào hơn?
A) Chỗ P, vì có ít ứng viên chung hơn
B) Như nhau, vì chỗ nào cũng có token chung
C) Chưa so được khi thiếu entropy hai bên
*D) Chỗ Q, vì nửa xác suất nằm ngoài phần chung
>A) Bạn đang đếm token như thể chúng nặng bằng nhau. Ở P, phần không chung chỉ còn $0{,}08$ xác suất.
>B) Có token chung chưa nói phần chung nặng bao nhiêu: ở P là $0{,}92$, ở Q chỉ $0{,}50$.
>C) Entropy cho biết thêm hai bên phân vân ra sao. Để thấy một nửa xác suất ở Q nằm ngoài phần chung thì không cần tới nó.
E: Phép đếm coi mọi token ngang nhau. Ở Q, mỗi bên để một nửa ý định vào những token mà bên kia không đưa vào danh sách. Ở P, phần lệch chỉ là $0{,}08$.
S: OV5.3

Q: OPD với teacher T cho độ trùng đứng yên, loss nhỏ ngay từ đầu, gradient yếu, điểm không tăng. Cách đọc nào hợp nhất?
*A) T có thể không có gì mới để dạy student
B) Student đã học xong T nên có thể dừng
C) Learning rate đang lớn quá nên loss kẹt
D) T khác student quá xa nên loss bị chặn
>B) Học xong thì trước đó phải có tiến bộ. Ở đây điểm và độ trùng đứng yên từ đầu.
>C) Learning rate quá lớn thường làm loss nhảy hoặc phình lên. Ở đây loss nhỏ và êm, chỉ là không có lực kéo.
>D) Khác xa thì KL ban đầu phải lớn, như lần thay teacher toán làm KL tăng từ $0{,}04$ lên $0{,}19$. Ở đây loss nhỏ ngay từ đầu.
E: Lần chạy hỏng trong bài báo có đúng các dấu hiệu này. Loss nhỏ chưa có nghĩa là học tốt: một teacher ra đời từ cùng công thức với student có thể chẳng kéo nó đi đâu.
S: OV5.4

Q: Thầy X tự giải $0{,}90$, cứu bài dở $0{,}20$. Thầy Y tự giải $0{,}80$, cứu bài dở $0{,}60$. Student viết sai 50% số tiền tố. Điểm nối bài của X và Y là?
A) $0{,}90$ và $0{,}80$
B) $0{,}45$ và $0{,}40$
*C) $0{,}55$ và $0{,}70$
D) $0{,}18$ và $0{,}48$
>A) Đó là điểm tự giải. Một nửa số tiền tố đã sai, và ở đó hai thầy chỉ cứu được $0{,}20$ và $0{,}60$.
>B) Bạn mới tính nửa tiền tố đúng: $0{,}5\times0{,}90$ và $0{,}5\times0{,}80$. Còn nửa tiền tố sai nữa.
>D) Bạn đã nhân hai kỹ năng với nhau. Mỗi tiền tố chỉ rơi vào một trường hợp, nên ta cộng hai phần theo tỉ lệ.
E: X được $0{,}5\times0{,}90+0{,}5\times0{,}20=0{,}55$, Y được $0{,}5\times0{,}80+0{,}5\times0{,}60=0{,}70$. Mức sai 50% cao hơn điểm đổi ngôi 20%, nên thầy tự giải kém hơn lại dẫn trước.
S: OV5.7

Q: Student 1.7B: OPD thường 39,37%. Chỉ đổi sang teacher đã luyện nối bài: 41,26%. Thêm việc cho teacher xen vào viết: 47,65%. Câu nào đúng?
A) Riêng luyện nối bài đem lại 8,28 điểm
*B) Riêng luyện nối bài đem lại chừng 1,9 điểm
C) Cho teacher xen vào làm student kém đi
D) Hai thay đổi đóng góp ngang nhau
>A) 8,28 là hiệu giữa 47,65 và 39,37. Ở giữa có tới hai thay đổi, và luyện nối bài chỉ là một.
>C) Điểm đi từ 41,26 lên 47,65 khi teacher được xen vào, tức là tăng chứ không giảm.
>D) Bước thứ nhất thêm khoảng 1,9 điểm, bước thứ hai thêm khoảng 6,4 điểm. Hai số này cách nhau xa.
E: $41{,}26-39{,}37\approx1{,}9$. Con số 8,28 gồm cả việc teacher viết một phần rollout, và phần ấy mới đem lại nhiều nhất.
S: OV5.8

Q: Hai bên có khoảng cách entropy bằng $0$ ở mọi vị trí. Kết luận nào an toàn?
A) Hai phân phối trùng khít nhau ở mọi token
B) Độ trùng top-k ở mọi vị trí bằng 1
*C) Hai bên phân vân như nhau, có thể khác ý
D) KL giữa hai bên bằng 0 ở mọi vị trí
>A) Thử $(0{,}9;\,0{,}1)$ với $(0{,}1;\,0{,}9)$: entropy bằng nhau mà hai bên chọn ngược nhau.
>B) Ở vị trí 3 trong bài, khoảng cách entropy bằng $0$ mà độ trùng chỉ là $1/3$.
>D) Cũng ở vị trí 3, KL là $0{,}155$ nat dù hai entropy bằng nhau. Đổi chỗ các token không làm entropy đổi.
E: Entropy chỉ đo độ phân vân, không biết bên nào thích token nào. Cặp $(0{,}9;\,0{,}1)$ và $(0{,}1;\,0{,}9)$ có cùng entropy mà KL tới khoảng $1{,}76$ nat.
S: OV5.3

[[/]]
