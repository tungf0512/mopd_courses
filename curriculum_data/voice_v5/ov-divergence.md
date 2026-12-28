@lesson ov-divergence | OV4 | Chiều KL Theo Từng Chỗ: Khi Reverse KL Không Kéo Nổi
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.ul.p.p.h3.p.ul.p.p.p.p.h3.p.p.formula.p.p.h3.p.ul.p.h3.p.p.p.p.p.h3.p.formula.p.p.p.h3.p.p.h3.p.p.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Chiều KL theo từng chỗ: khi reverse KL không kéo nổi
@short
Chiều KL theo từng chỗ
@lede
Teacher cho một token 40%, student chỉ cho 1%. Loss thấy rõ chỗ sai ấy, vậy mà lại đi đẩy một token khác vốn đã khớp. Bài này tính ra vì sao, rồi xem ba cách sửa.
@studio
- Giải thích cho một bạn mới học: vì sao reverse KL "thấy" token B sai rất nặng mà vẫn kéo nó yếu hơn token C đã khớp?
- Teacher cho $(0{,}6;\,0{,}3;\,0{,}1)$, student cho $(0{,}88;\,0{,}02;\,0{,}10)$. Tự tính $D$, rồi lực của hai chiều KL lên token thứ hai và tỉ số giữa chúng.
- Bạn chưng cất một mô hình y khoa. Student lập luận tốt nhưng không biết tên các thuốc mới. Hãy đề xuất nên thêm forward KL ở chỗ nào, và một phép đo cho biết cách của bạn có hiệu quả không.
@body

[[0 meaning]]
.why Cùng một câu student viết ra có chỗ đã khớp teacher, có chỗ lệch chút ít, có chỗ bỏ sót hẳn. Dùng một chiều KL cho mọi chỗ thì những chỗ bỏ sót nặng nhất lại được sửa chậm nhất. Biết vì sao, bạn sẽ đọc được nhiều biến thể OPD chỉ bằng một câu hỏi: nó thêm lực kéo ở đâu?
.learn
- Tính tay lực của hai chiều KL lên từng token và chỉ ra thừa số làm lực tắt.
- Phân biệt chỗ teacher phân vân với chỗ student bỏ sót, và biết mỗi cách chọn sẽ lấy chỗ nào.
- Chọn giữa reverse KL, forward KL và loss chỉ dạy thứ tự dựa trên thứ student đang thiếu.
.pre Bài 4 về hai chiều KL, KD2 về gradient theo logit, KD5 về student bị bó buộc, IT5 về Jensen–Shannon.
.next OV5 hỏi sang núm khác: teacher có hợp với tiền tố của student không. MR12 dùng reverse KL với teacher có soft prompt, nên câu hỏi kỹ năng hay kiến thức quay lại ở đó.
[[/]]

## OV4.1 | Token thiếu nhất lại không được kéo mạnh nhất

Student đang viết dở một câu. Ta dừng lại xem nó định viết token nào tiếp theo. Cho dễ tính, từ điển chỉ có ba token. Teacher cho A $0{,}5$, B $0{,}4$, C $0{,}1$. Student cho A $0{,}89$, B $0{,}01$, C $0{,}10$. C đã khớp, còn B thì student gần như không bao giờ chọn.

Bạn chờ loss kéo B lên trước tiên. Nhưng reverse KL, loss quen thuộc của OPD từ [bài 3](lesson:opd), lại đẩy C mạnh hơn B.

[Bài 4](lesson:kl) đã cho bạn hai mảnh: student viết tiền tố thì ta vẫn được dùng forward KL, và loss có thể còn lớn trong khi gradient đã nhỏ. Hôm nay ta vặn núm số ba trên bản đồ ở [OV1](lesson:ov-map): trong cùng một câu, chỗ nào nên dùng chiều nào?

[[5 anim]]
% scene=ov4pull id=anim-ov-divergence-1
.lens Để ý riêng token B và token C. Forward KL dồn sức vào B, còn reverse KL thấy B sai rất nặng mà vẫn kéo yếu. Đổi mức student cho B rồi xem khoảng cách giữa hai lực giãn ra tới đâu.
[[/]]

## OV4.2 | Tính tay hai lực

Mô hình học qua logit, nên ta đo lực trên logit của từng token: lấy gradient rồi đổi dấu, số dương nghĩa là token được kéo lên. Gọi $D$ là reverse KL tại tiền tố này, $\pi_\theta(v)$ và $\pi_T(v)$ là xác suất student và teacher dành cho token $v$.

[[8 formula]]
% công thức (giữ nguyên): \text{reverse: }\ \pi_\theta(v)\Big(D-\ln\frac{\pi_\theta(v)}{\pi_T(v)}\Big),\qquad\text{forward: }\ \pi_T(v)-\pi_\theta(v)
.cap Lực reverse là xác suất của student nhân với độ lệch so với trung bình. Lực forward chỉ là teacher trừ student.
[[/]]

Vế trái chính là gradient bạn đã suy ở [KD2](lesson:kd-estimators), cũng là phép sửa $C$ ở [OV3](lesson:ov-vocabulary), chỉ đổi dấu. Giờ thay số. Ba log-tỉ số của A, B, C là $0{,}5766$, $-3{,}6889$ và $0$. Lấy trung bình theo student: $D=0{,}89\times0{,}5766-0{,}01\times3{,}6889=0{,}4763$.

- Reverse KL vào B: $0{,}01\times(0{,}4763+3{,}6889)=0{,}01\times4{,}1652\approx$ **$0{,}042$**.
- Reverse KL vào C: $0{,}10\times(0{,}4763-0)\approx$ **$0{,}048$**.
- Forward KL vào B: $0{,}4-0{,}01=$ **$0{,}39$**. Vào C: $0{,}1-0{,}1=0$.

Phần trong ngoặc của B lớn gấp gần chín lần của C, nên reverse KL có "thấy" B sai nặng. Nhưng thừa số đứng ngoài, xác suất student dành cho token, chỉ là $0{,}01$. Còn C chẳng thiếu gì, nó được đẩy chỉ vì lệch ít hơn mức trung bình $D$.

:::slow C đã khớp rồi, sao còn bị đẩy lên?
Xác suất như một chiếc bánh chung: ai đó nhả ra thì người khác phải nhận. Reverse KL hạ A với lực $0{,}89\times(0{,}5766-0{,}4763)\approx0{,}089$. Phần ấy chia cho B và C, vì ba lực luôn cộng lại bằng $0$: $0{,}042+0{,}048\approx0{,}089$. Chia theo tỉ lệ nào? Theo xác suất đang có nhân với mức lệch. C có mức lệch nhỏ nhưng đang giữ $0{,}10$ chiếc bánh, gấp mười lần B, nên được phần nhỉnh hơn.
:::

Ta dễ tưởng chỗ nào loss lớn nhất thì được sửa trước. Nhưng mô hình đi theo gradient, mà gradient ở đây bị nhân với thói quen của student. Ở dạng "chỉ chấm token vừa viết" còn dễ thấy hơn: một trăm lần viết, student mới rút trúng B một lần để được nhận xét.

## OV4.3 | Bỏ sót càng nặng, lực càng tắt

Giữ nguyên teacher và C, hạ dần xác suất student cho B. Lab đo hai lực, rồi đếm xem từng loss tự kéo (mỗi bước dời logit $0{,}5$ lần lực) mất bao lâu để B lên tới 20%.

- B ở 10%: forward mạnh gấp $1{,}8$ lần. Cần 4 bước, reverse cần 6.
- B ở 1%: gấp $9{,}4$ lần. 12 bước so với 39.
- B ở 0,1%: gấp 61 lần. 20 bước so với 217.
- B ở 0,01%: gấp 453 lần. 28 bước so với 1.456.

Nếu gặp câu "lực của reverse KL chỉ bằng một phần bảy mươi", hãy hỏi thêm điều kiện. Trong ví dụ này, tỉ số ấy chỉ đúng khi student cho B khoảng 0,085%.

Mỗi lần B hiếm đi mười lần, forward chỉ cần thêm 8 bước, còn reverse phải nhân số bước lên sáu, bảy lần. Bạn sẽ gặp lại hai nhịp này ở [C2](lesson:rlvr-escape-dynamics), khi RL chờ mô hình tình cờ giải đúng một bài khó.

Đổi sang Jensen–Shannon ở [IT5](lesson:it-divergences) cũng không thoát. JS không bao giờ vô hạn, nhưng gradient của nó vẫn mang thừa số ấy: với B ở 1%, lực chỉ là $0{,}016$.

Mô hình thật cũng có dấu vết này. [Bài DrOPD](https://arxiv.org/abs/2610.19572) cho Qwen3-1.7B-Base học từ một bản Qwen3-4B đã qua GRPO, rồi đo trên những vị trí cố định mà hai bên vốn bất đồng mạnh. Sau OPD thường, số vị trí teacher cho cao hơn student từ $0{,}2$ trở lên giảm gần ba phần mười. Nhưng tỉ lệ vị trí chênh từ $0{,}8$ trở lên lại **tăng**, từ 3,83% lên 4,48%.

## OV4.4 | Cách sửa thứ nhất: thêm forward KL ở chỗ teacher phân vân

Forward KL kéo đủ mạnh. Theo điều kiện ở [IT4](lesson:it-relative-entropy), nó chỉ hữu hạn khi student phủ hết những gì teacher có dùng, nên nó không tha chỗ bỏ sót nào. Mặt trái là student nhỏ phải gắng phủ cả những token teacher hiếm dùng, nên người ta chỉ thêm nó ở một số chỗ.

[EOPD](https://arxiv.org/abs/2603.07079) chọn theo entropy $H(\pi_T)$ của teacher. Entropy cao nghĩa là teacher đang thấy nhiều cách viết tiếp đều ổn.

[[23 formula]]
% công thức (giữ nguyên): \mathcal L_t=\mathrm{KL}(\pi_\theta\,\|\,\pi_T)+\mathbb 1\big[H(\pi_T)>0{,}8\big]\;\mathrm{KL}(\pi_T\,\|\,\pi_\theta)
.cap Chỗ nào cũng có reverse KL. Khi entropy của teacher vượt ngưỡng, cái khóa $\mathbb 1[\cdot]$ bằng 1 và forward KL được cộng thêm.
[[/]]

Đây là bản rút gọn, bỏ qua phần chặn tỉ số kiểu PPO. Phần forward chỉ tính trên 16 token đứng đầu của teacher, đã chuẩn hóa lại.

Trên đề AIME, teacher Qwen3-8B có 18,5% token với entropy từ $1{,}0$ trở lên, còn student Qwen3-1.7B-Base sau OPD chỉ có 6,8%. Khi thêm forward KL, Pass@8 (tỉ lệ đề có ít nhất một lời giải đúng trong tám lần thử) tăng trung bình trên sáu bộ đề toán 1,37 điểm với student 0.6B, 2,39 với 1.7B và 5,05 với 4B, so với OPD thường. Không phải bộ nào cũng tăng: student 0.6B tụt 2,5 điểm trên AMC23.

## OV4.5 | Phân vân không có nghĩa là bỏ sót

Entropy của teacher không biết student đang thiếu gì. Đặt bốn tiền tố cạnh nhau, mỗi tiền tố ba token:

- Teacher phân vân, student khớp: teacher $(0{,}40;\,0{,}35;\,0{,}25)$, student $(0{,}42;\,0{,}34;\,0{,}24)$. Entropy $1{,}08$, JS gần 0.
- Teacher vẫn thế, student bỏ sót: $(0{,}97;\,0{,}02;\,0{,}01)$. Entropy $1{,}08$, JS $0{,}219$.
- Teacher chắc chắn, student bỏ sót: teacher $(0{,}02;\,0{,}95;\,0{,}03)$, student $(0{,}95;\,0{,}02;\,0{,}03)$. Entropy $0{,}23$, JS **$0{,}575$**.
- Teacher chắc chắn, student khớp: teacher $(0{,}95;\,0{,}03;\,0{,}02)$, student $(0{,}93;\,0{,}05;\,0{,}02)$. Entropy $0{,}23$, JS $0{,}001$.

Ngưỡng $0{,}8$ chọn ô một và ô hai. Ở ô một chẳng có gì để sửa. Ô ba, nơi hai bên cãi nhau gay gắt nhất, thì bị bỏ qua.

## OV4.6 | Cách sửa thứ hai: thêm ở chỗ hai bên bất đồng

DrOPD giữ reverse KL ở mọi chỗ như EOPD, nhưng thêm forward KL vào 20% vị trí có JS cao nhất trong batch. JS so mỗi bên với bản trộn đều của cả hai, nên nó nhìn cả teacher lẫn student.

Cách chọn này hợp với [KL2](lesson:kl-trust-geometry): khi hai phân phối gần nhau, hai chiều KL gần như là một. Chọn chiều nào chỉ thành chuyện khi hai bên đã cách xa, và JS tìm đúng những chỗ đó.

Các tác giả thử không huấn luyện gì, chỉ để teacher viết hộ khoảng 9% số token trên 40 đề AMC23. Viết hộ ở chỗ JS cao, điểm lên 60,31, sát teacher (60,63). Chọn theo entropy của teacher thì chỉ được 37,19.

Khi huấn luyện, điểm trung bình sáu bộ đề toán tăng từ 31,57 lên 33,41 với student 1.7B, và từ 44,64 lên 45,23 với student 4B. Tỉ lệ vị trí chênh từ $0{,}8$ trở lên còn 2,79%, tức giảm 37,9% so với OPD thường. EOPD do nhóm này chạy lại thì hơn OPD ở cặp nhỏ (32,07), kém một chút ở cặp lớn (44,48). Họ đo điểm trung bình, không đo Pass@8.

Ngưỡng $0{,}8$ là tuyệt đối: teacher chắc chắn suốt câu thì không chỗ nào được thêm. "20% cao nhất" là tương đối: student đã khớp gần hết thì vẫn có 20% được chọn.

## OV4.7 | Cách sửa thứ ba: chỉ dạy thứ tự

Student có cần chép đúng con số $0{,}5$ và $0{,}4$ không, hay chỉ cần biết A hơn B, B hơn C? [O3PD](https://arxiv.org/abs/2611.02112) chọn vế sau. Loss của nó xét từng cặp đứng kề nhau trong $K$ token đứng đầu của teacher, theo đúng mô hình Bradley–Terry ở [HF2](lesson:hf-reward), chỉ khác là hai "câu trả lời" giờ là hai token. Gọi $v_i$ là token đứng thứ $i$ trong bảng xếp hạng ấy.

[[38 formula]]
% công thức (giữ nguyên): -\frac1{K-1}\sum_{i=1}^{K-1}\ln\frac{\pi_\theta(v_i)}{\pi_\theta(v_i)+\pi_\theta(v_{i+1})}
.cap Với mỗi cặp kề nhau, hỏi student có chọn token hạng trên không, rồi lấy trung bình. Xác suất của teacher không có mặt trong công thức.
[[/]]

Trong ví dụ của ta, cặp B, C đang ngược. Lực vào B là $0{,}449$, và B càng hiếm nó càng tiến gần $0{,}5$ chứ không tắt. Tăng nhiệt độ của teacher lên 2 thì xác suất thành $(0{,}427;\,0{,}382;\,0{,}191)$, nhưng thứ tự vẫn thế nên lực không đổi.

Bù lại, con số thì sai. Sau 10 bước đồ chơi, thứ tự đã đúng nhưng B mới được $0{,}044$. Chạy tới 1.000 bước, student dồn $0{,}996$ vào A, vì chênh lệch càng lớn thì loss này càng nhỏ, không có điểm dừng. Vậy mà trong 100 bước của bài báo, entropy của student vẫn cao hơn khi học OPD. Huấn luyện thật lâu thì sao, bài báo chưa trả lời.

Lấy trung bình ba bộ đề, O3PD thắng OPD ở cả sáu cặp Qwen3, từ 0,3 tới 2,9 điểm. Tách riêng từng bộ thì thắng 14 trên 18 lần. Và OPD đem ra so ở đây dùng JS trên top-8, không phải reverse KL.

## OV4.8 | Entropy giảm là lỗi của ai?

Student học bằng OPD hay mất đa dạng: entropy của nó thấp đi. Có hai nghi can, vì OPD thường ghép hai lựa chọn làm một: dùng reverse KL, và học trên câu do chính student viết. [Zucchet và Linderman](https://arxiv.org/abs/2610.03529) tách hai thứ ra để đo, với student Qwen3-0.6B-Base trên đề toán. Nguyên nhân chính là chiều KL: reverse làm entropy giảm, forward làm nó tăng, với mọi teacher họ thử. Phần tóm tắt của bài báo viết gọn rằng entropy thấp đến từ reverse KL chứ không từ việc student tự viết câu. Vào phần thí nghiệm, bạn sẽ thấy thêm một chi tiết: việc tự viết câu cũng có ảnh hưởng, nhỏ hơn hai tới ba lần, và theo chiều làm entropy **cao hơn** so với học trên câu của teacher. Vậy trong thiết lập này, bỏ on-policy đi không giúp lấy lại đa dạng.

Bài ấy còn chứng minh: học bằng forward KL tới khi tối ưu xong, entropy trung bình của student bằng entropy của teacher cộng KL còn lại. Thử với student ở [KD5](lesson:kd-capacity), vốn buộc phải cho A và B bằng nhau: teacher $0{,}639$, KL còn lại $0{,}310$, student $0{,}949$, vừa khít. Nghiệm reverse KL ở bài ấy có entropy $1{,}012$, cũng cao hơn teacher: khi student không đủ sức bắt chước, reverse KL vẫn có thể làm entropy tăng.

:::far Vì sao phép cộng ấy vừa khít?
Entropy của teacher cộng KL chính là cross-entropy: trung bình của $-\ln\pi_\theta$ lấy theo teacher. Entropy của student cũng là trung bình của $-\ln\pi_\theta$, nhưng lấy theo student. Hai số bằng nhau khi hai bên đồng ý về trung bình của $\ln\pi_\theta$. Ở mục 4.13 bạn đã thấy forward KL chép đúng những con số mà student có núm để chỉnh. Student softmax có núm nhân mọi logit với cùng một hệ số, và con số núm ấy chỉnh chính là trung bình của logit. Mà $\ln\pi_\theta$ chỉ khác logit một hằng số.
:::

## OV4.9 | Kỹ năng sang được, kiến thức thì không

[Tang và Yang](https://arxiv.org/abs/2610.09639) dựng các bảng tra ngẫu nhiên làm "kiến thức": không thuộc thì không đoán được. "Kỹ năng" là ghép nhiều lần tra theo một cấu trúc mới. Với OPD dùng reverse KL, trung bình bốn mô hình, kỹ năng đạt 79,10% trên cấu trúc chưa gặp, còn tra bảng mới chỉ đạt 13,12%.

Bạn đã biết lý do: chữ số đúng của một bảng chưa học có xác suất rất nhỏ ở student, y như token B. Giữ nguyên câu do student viết, chỉ đổi sang forward KL, điểm tra bảng của Qwen3-4B lên từ 10,95% tới 54,10%. EOPD thì chỉ được 13,7%. Một cách hiểu hợp lý là ô ba lúc nãy: teacher đã thuộc bảng thì rất chắc chắn, nên ngưỡng entropy không mở. JS có thể chọn đúng chỗ ấy, nhưng bài báo này không thử.

Trên 809 câu hỏi thật về năm 2026 cũng vậy: teacher đạt 84,55%, còn student học bằng reverse KL đi từ 11,25% xuống 9,64%.

Vậy trước khi chọn loss, hãy hỏi student đang thiếu gì. Thiếu cách ghép những điều đã biết thì reverse KL có thể đủ. Thiếu hẳn một token thì nên thử forward KL ở đúng chỗ đó.

Sau này, ở [MR12](lesson:mr12), teacher đeo thêm một soft prompt mà student không thấy, và loss vẫn là reverse KL. Hãy mang theo câu hỏi: cặp kính ấy cho teacher thêm kỹ năng, hay thêm kiến thức? Năm bài báo ở đây đều là bản in trước, chủ yếu thử trên toán, và chưa được nhiều nhóm lặp lại.

[[51 code]]
.title Hai lực, bốn ô, và loss chỉ biết thứ tự
.prompt Trước khi chạy, hãy đoán: khi student cho B 0,01% thay vì 1%, reverse KL cần gấp mấy lần số bước để đưa B lên 20%? Rồi đoán xem trong bốn ô ở mục OV4.5, ô nào đứng đầu theo JS mà ngưỡng entropy lại bỏ qua.
.explain Phần 1 và 2 in hai lực và số bước: cột "gấp" đi từ $1{,}8$ lên $453{,}3$, còn số bước của reverse từ 6 lên 1.456. Phần 3 in bốn ô, nhìn dòng "chắc chắn, bỏ sót". Phần 4 cho thấy đổi nhiệt độ của teacher thì lực thứ tự đứng yên còn lực forward KL thay đổi. Phần 5 kiểm phép cộng entropy nhắc tới ở mục OV4.8. Tất cả là đồ chơi ba token, học thẳng trên logit, không phải số đo trên mô hình thật.
[[/]]

[[52 conceptlab]]
% model=kl_gradient id=clab-ov-divergence
.lens Đặt teacher ở $0{,}40$ rồi kéo student từ $0{,}10$ xuống $0{,}01$. Theo dõi hai gradient chứ đừng nhìn hai loss: chiều nào im dần trong khi khoảng cách tới teacher lại rộng ra?
[[/]]

[[53 summary]]
.items
- Lực của reverse KL lên một token bị nhân với xác suất student dành cho nó, nên token bị bỏ sót nặng gần như không được kéo lên. Forward KL thì kéo đủ.
- EOPD thêm forward KL ở chỗ teacher phân vân, DrOPD thêm ở chỗ hai bên bất đồng nhất. Hai tín hiệu ấy khác nhau rõ nhất khi teacher chắc chắn mà student bỏ sót.
- O3PD bỏ con số xác suất, chỉ dạy thứ tự top-K, nên không phụ thuộc nhiệt độ của teacher.
- Trong thí nghiệm của Zucchet và Linderman, reverse KL là nguyên nhân chính làm entropy giảm. Việc student tự viết câu có ảnh hưởng nhỏ hơn, và làm entropy cao hơn một chút.
- Trong thí nghiệm của Tang và Yang, reverse KL dạy được cách ghép các bước nhưng hầu như không dạy được kiến thức mới.
[[/]]

[[54 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[55 quiz]]
.qs
Q: Teacher cho token $v$ xác suất $0{,}6$. Student cho nó $0{,}002$, và reverse KL tại đó là $0{,}9$. Lực reverse KL kéo $v$ lên gần bằng bao nhiêu? (Cho biết $\ln\frac{0{,}002}{0{,}6}\approx-5{,}7$.)
A) $6{,}6$
B) $0{,}598$
*C) $0{,}013$
D) $0{,}9$
>A) Đó mới là phần trong ngoặc, $0{,}9+5{,}7$. Bạn quên nhân với xác suất student đang dành cho $v$.
>B) Bạn đã lấy teacher trừ student. Phép trừ ấy cho lực của forward KL.
>D) Đó là giá trị của loss tại chỗ này. Lực lên một token phải tính riêng từ log-tỉ số và xác suất của chính token đó.
E: Lấy $0{,}002\times(0{,}9+5{,}7)\approx0{,}013$. Phần trong ngoặc rất lớn, nhưng thừa số $0{,}002$ đứng ngoài kéo tất cả xuống. Cùng chỗ ấy, forward KL kéo với lực $0{,}598$.
S: OV4.2

Q: Token C đã khớp hoàn toàn với teacher, mà reverse KL vẫn đẩy C lên. Vì sao?
*A) C lệch ít hơn mức trung bình $D$
B) Teacher cho C cao hơn student
C) Gradient bị tính sai dấu ở C
D) Forward KL cũng luôn đẩy C lên
>B) Đề nói C đã khớp, tức hai bên cho C bằng nhau. Phải tìm lý do ở chỗ khác chứ không ở riêng C.
>C) Dấu đúng đấy. Thử cộng ba lực trong ví dụ của bài: A bị hạ bao nhiêu thì B và C nhận bấy nhiêu.
>D) Forward KL lấy teacher trừ student, mà ở C hiệu ấy bằng 0. Nó để C đứng yên.
E: Lực của reverse KL so log-tỉ số của từng token với trung bình $D$. Token khớp có log-tỉ số bằng $0$, thấp hơn $D$, nên được đẩy lên với lực bằng xác suất của nó nhân $D$.
S: OV4.2

Q: Xác suất student dành cho token cần học giảm từ 1% xuống 0,1%. Trong mô hình đồ chơi của bài, số bước để đưa nó lên 20% đổi thế nào?
A) Cả hai chiều đều tăng gấp mười lần
B) Forward tăng vọt, reverse thêm vài bước
C) Cả hai chiều đều gần như không đổi
*D) Reverse tăng vọt, forward thêm vài bước
>A) Bạn cho rằng token hiếm đi mười lần thì mọi thứ chậm đi mười lần. Lực của forward KL vẫn gần $0{,}4$, nên nó chỉ chậm thêm chút ít.
>B) Bạn đã đảo hai chiều. Chiều mang thừa số xác suất student là reverse, nên chính nó mới bị chậm hẳn.
>C) Đúng một nửa: forward chỉ thêm 8 bước. Còn reverse có lực nhỏ đi hơn sáu lần, nên không thể giữ nguyên.
E: Forward đi từ 12 lên 20 bước, vì lực của nó vẫn gần $0{,}4$. Reverse đi từ 39 lên 217 bước, vì lực giảm theo chính xác suất của token.
S: OV4.3

Q: Ở một vị trí, teacher cho đáp án đúng $0{,}97$ còn student cho $0{,}01$. Hầu hết vị trí khác trong batch đã gần khớp. Cách nào sẽ thêm forward KL vào đây?
A) Ngưỡng entropy $0{,}8$ của EOPD
*B) Top 20% JS cao nhất của DrOPD
C) Cả hai cách, vì lỗi này quá nặng
D) Không cách nào, vì teacher đã chắc
>A) Ngưỡng này mở khi teacher phân vân. Teacher đã dồn $0{,}97$ vào một token thì entropy rất thấp.
>C) Lỗi nặng thật, nhưng EOPD không đo lỗi. Nó chỉ nhìn entropy của teacher, và ở đây entropy thấp.
>D) Teacher chắc chắn chỉ làm EOPD bỏ qua. DrOPD hỏi hai bên cách nhau bao xa, và ở đây rất xa.
E: Teacher chắc chắn nên entropy thấp, dưới ngưỡng, và EOPD bỏ qua. JS nhìn cả hai bên nên thấy bất đồng rất lớn, trong khi các vị trí khác đã gần khớp.
S: OV4.5

Q: Bạn chia mọi logit của teacher cho 2 trước khi chưng cất. Loss nào giữ nguyên mục tiêu?
A) Forward KL trên cả từ điển
B) Reverse KL trên cả từ điển
*C) Loss thứ tự kề nhau của O3PD
D) JS trên top-8 của teacher
>A) Forward KL đòi student chép đúng xác suất của teacher. Chia logit cho 2 làm các xác suất ấy bẹt ra, nên đích cũng dời.
>B) Teacher nằm dưới mẫu số trong log. Xác suất của teacher đổi thì log-tỉ số đổi, và đích đổi theo.
>D) Tám token đứng đầu vẫn là tám token cũ, nhưng JS còn đọc xác suất của chúng, mà các xác suất ấy đã khác.
E: Chia logit cho một số dương đổi mọi xác suất nhưng không đổi thứ tự. Chỉ loss đọc thứ tự là không nhận ra khác biệt.
S: OV4.7

Q: Cùng dùng reverse KL, nhóm A học trên câu student viết, nhóm B học trên câu teacher viết. Theo thí nghiệm của Zucchet và Linderman, entropy của student hai nhóm so với nhau ra sao?
*A) Nhóm A cao hơn một chút
B) Nhóm B cao hơn một chút
C) Hai nhóm bằng hệt nhau
D) Nhóm A thấp hơn rất nhiều
>B) Bạn đã gán cho việc student tự viết câu cái lỗi của reverse KL. Hai nhóm cùng dùng reverse KL, và nhóm tự viết câu lại có entropy cao hơn.
>C) Câu tóm tắt của bài báo dễ làm ta nghĩ vậy. Phần thí nghiệm vẫn đo được khác biệt, chỉ là nhỏ hơn ảnh hưởng của chiều KL.
>D) Mức giảm mạnh đến từ chiều KL, mà ở đây hai nhóm dùng cùng một chiều.
E: Chiều KL là nguyên nhân chính, và ở đây hai nhóm giống nhau ở điểm ấy. Phần còn lại, việc student tự viết câu, làm entropy cao hơn, với mức nhỏ hơn hai tới ba lần.
S: OV4.8
[[/]]
