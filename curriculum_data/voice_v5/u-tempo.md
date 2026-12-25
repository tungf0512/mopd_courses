@lesson u-tempo | U17 | TEMPO (dots.ai): macro-step và critic sinh có test-time scaling cho agent chạy hàng chục giờ
@sig meaning.h3.p.ol.p.anim.conceptlab.h3.p.cards2.mathdeep.h3.p.ul.p.h3.p.h3.p.mathdeep.p.h3.p.h3.p.mathdeep.h3.ul.h3.p.h3.cards2.warn.h3.ul.h3.code.code.summary.reflist.quiz
@title
TEMPO: dạy agent khi một lần chạy kéo dài hàng chục giờ
@short
TEMPO: học theo từng chặng
@lede
Một agent làm việc suốt mười tiếng rồi mới biết mình đúng hay sai. Nếu cứ đợi tới lúc đó mới học thì mỗi ngày học được mấy lần? TEMPO (dots lab của RedNote, 8/2026) chia hành trình thành từng chặng. Cuối mỗi chặng, chính agent dừng lại, đổi vai thành người chấm và tự hỏi: từ đây mình còn đi được tới đâu?
@studio
- Giải thích cho một bạn đã học GRPO: khi quỹ đạo chưa kết thúc, TEMPO lấy đâu ra return để cập nhật actor? Hãy dùng một ví dụ có số, chẳng hạn chặng này được 1 điểm và critic đoán còn được 2 điểm nữa.
- Từ xác suất của cả quỹ đạo, tách ra ba phần: trước, trong và sau một macro-step. Tự suy lại đẳng thức gradient ở U17.7, và chỉ rõ bước nào cần advantage không phụ thuộc phần tương lai.
- Bạn muốn huấn luyện một agent sửa lỗi phần mềm, mỗi lần chạy mất nửa ngày. Hãy chọn độ dài $H$, cách warm-up critic và cách chuẩn hóa sai số. Đoán xem $H$ quá ngắn hay quá dài thì hỏng ở đâu, rồi thiết kế một phép thử có thể chứng minh bạn đoán sai.
@body

[[0 meaning]]
.why Từ SAO tới AC2, critic dần đi từ vai "mốc so sánh" sang vai "thay cho reward cuối". TEMPO đẩy hướng ấy tới cùng, cho những nhiệm vụ dài đến mức không ai chờ nổi kết quả. Có ba điểm mới: critic là một quá trình **suy luận** chứ không phải một đầu hồi quy; nó được huấn luyện bằng chính GRPO, với reward là đoán chuẩn đến đâu; và nó dùng chung tham số với actor. Phụ lục của blog còn có một chứng minh gradient ngắn, và cuối bài bạn sẽ tự kiểm tra nó bằng số.
.learn
- Nói được macro-step là gì, trạng thái giữa chừng được lưu và khôi phục ra sao, và return của một chặng chưa kết thúc được dựng thế nào.
- Giải thích vì sao critic của TEMPO phải suy luận, và vì sao chỉ gọi nó ở cuối mỗi macro-step.
- Mô tả cách dạy critic: mục tiêu TD, thưởng theo sai số, chia cho $\rho$, và giai đoạn khởi động bằng Monte Carlo.
- Tự kiểm tra đẳng thức gradient của macro-step và trọng số sửa lệch cho phần tiền tố cũ.
.pre U8 (lấy lời đoán thay cho phần chưa biết), U12 (critic trả lời bằng token), U16 (chấm ở cuối một đoạn, không chờ kết cục), U13 (dữ liệu do policy cũ sinh ra), N6 (tính toán nhiều hơn lúc suy luận).
.next U18 huấn luyện một agent thật mà không cần critic, và U19 đặt tất cả các critic đã học lên cùng một bản đồ.
[[/]]

## U17.1 | Chờ kết quả thì lâu, có kết quả rồi lại không biết thưởng ai

Agent ngày càng được giao việc khó hơn, và thời gian của **một** lần chạy tăng từ vài phút lên vài giờ, thậm chí vài ngày hay vài tuần. Blog của dots lab chỉ ra hai rắc rối đi kèm:

1. **Tín hiệu học đến quá chậm.** Nếu reward chỉ chấm ở kết cục, phải chạy xong ta mới biết return. Một lần chạy mất năm tiếng thì nhanh nhất cũng năm tiếng mới có một tín hiệu.
2. **Khó biết công lao thuộc về ai.** Quỹ đạo càng dài, một quyết định ở đầu càng cách xa kết cục bởi hàng loạt tương tác. Thành công rồi, ta vẫn khó nói bước nào đã làm nên chuyện.

Lối ra tự nhiên là đánh giá tình thế **giữa chừng**: từ trạng thái này, sau này còn kiếm được bao nhiêu? Có câu trả lời đó thì một quỹ đạo dở dang vẫn dạy được. Critic sinh ra để làm việc này.

Nhưng critic quen thuộc là một đầu giá trị vô hướng (scalar value head): đọc trạng thái, chạy đúng một lượt truyền thẳng, cho ra một con số. Trạng thái dễ hay khó, nó cũng chỉ được nghĩ chừng ấy. Trong khi đó, để chấm một agent đang làm dở, người chấm cần xem lại lịch sử, kiểm tra xem các giả thuyết của agent có đứng vững không, rồi hình dung những bước sắp tới. Đó là những việc mà bản thân actor phải nghĩ rất lâu mới làm được.

Từ đó tới ý chính của TEMPO chỉ còn một bước: **nếu actor giỏi lên khi được nghĩ lâu hơn, thì critic chấm nó cũng nên được nghĩ lâu hơn.** Tăng lượng tính toán lúc suy luận để có kết quả tốt hơn như vậy gọi là test-time scaling.

[[5 anim]]
% scene=credit id=anim-u-tempo-1
.lens Khi chỉ chấm cuối, cả năm bước chịu chung một điểm. Chấm sau mỗi chặng thì khoanh được vùng có lỗi, mà không phải chấm từng bước một.
[[/]]

[[6 conceptlab]]
% model=reduction id=u-tempo-lab-1
.lens Hãy coi A và B là hai chặng, một chặng viết ít token, một chặng viết nhiều. Tính trung bình theo token thì chặng nào chi phối loss?
[[/]]

## U17.2 | Chia hành trình thành từng chặng

TEMPO viết tắt của Test-Time-Scaled Value Estimation with Macro-Step Policy Optimization. Một **macro-step** là $H$ vòng tương tác liên tiếp giữa mô hình và môi trường. TEMPO lấy macro-step làm đơn vị để chạy và để học, thay cho cả một episode.

Mỗi lần cập nhật diễn ra thế này. Actor tiếp tục từ một trạng thái giữa chừng đã lưu, môi trường được khôi phục về đúng trạng thái đó, giống như nạp lại một ván game. Actor đi tiếp $H$ vòng rồi dừng. Tại điểm dừng, critic đọc tình thế và ước lượng phần reward còn kiếm được về sau. Lấy con số này cộng với reward môi trường đã trả trong chặng, ta được return của chặng và dùng nó để cập nhật actor.

Ai đã đọc [R23](lesson:rl-options) sẽ thấy quen: một chặng giống một option, tức một chuỗi hành động được coi như một bước lớn, chỉ khác là ở đây chặng dừng theo số vòng định trước.

Một số trạng thái cuối chặng lại được lưu làm điểm xuất phát cho lần sau. Nhờ vậy, qua nhiều lần cập nhật, việc huấn luyện phủ dần toàn bộ độ dài $T$ của nhiệm vụ mà không lần nào phải chạy từ đầu tới cuối.

[[9 cards2]]
.cards
- GRPO :: Trong sơ đồ so sánh của blog, GRPO chạy đủ $T$ vòng, nhận return ở điểm cuối và không dùng critic.
- PPO :: Cũng trong sơ đồ ấy, PPO vẫn chạy tới $T$, nhưng dọc đường ước lượng $V(s_t)$ bằng một đầu giá trị vô hướng.
- TEMPO :: Mỗi lần chỉ chạy **một** macro-step dài $H$, gọi critic biết suy luận ở cuối chặng, rồi lưu vài trạng thái cuối làm điểm xuất phát mới.
[[/]]

[[10 mathdeep]]
% công thức (giữ nguyên): G_{\text{seg}}=\sum_{h=0}^{H-1}r_{t+h}\;+\;\hat V_{\text{critic}}\big(s_{t+H}\big)
.name Return của một chặng
.read
- \sum_{h=0}^{H-1}r_{t+h} :: Reward môi trường đã trả **trong** chặng. Nếu nhiệm vụ chỉ thưởng ở cuối thì phần này có thể bằng 0.
- \hat V_{\text{critic}}(s_{t+H}) :: Critic đoán từ trạng thái cuối chặng còn kiếm được bao nhiêu nữa.
- G_{\text{seg}} :: Return dùng để cập nhật actor cho chặng này, không cần đợi kết cục.
.whole Phần đã đi qua thì dùng reward thật, phần chưa đi thì nhờ critic đoán. Ví dụ chặng này qua được 1 màn và critic đoán còn qua thêm 2,5 màn nữa, return của chặng là 3,5. Đây là mục tiêu $n$ bước ở R7, đi $n$ bước thật rồi mới tin lời đoán, với $n=H$. Blog mô tả bằng lời và không nói tới hệ số chiết khấu; công thức ở đây là cách viết lại của bài học.
.intuition Vẫn là chuyện dựa vào critic như ở Bài U8.4, chỉ khác hai điểm. Ở U8 mỗi bước là một token, còn đây là cả một chặng nhiều vòng. Và người đoán giờ là một mô hình biết suy luận.
.origin Mục "TEMPO" trong blog kỹ thuật của dots lab (8/2026).
[[/]]

## U17.3 | Hai nhánh cùng 0 điểm, một nhánh hơn hẳn

Critic biết suy luận thì thấy được điều gì mà một đầu hồi quy dễ bỏ lỡ? Blog kể một ví dụ rất sáng, trò "Place the Knights". Trên bàn cờ đã có hai quân, actor phải đặt thêm sáu quân nữa sao cho đủ số quân và không cặp nào ăn được nhau theo nước đi của quân mã. Cái khó là actor **không được cho biết luật**, nó phải tự đoán ra qua tương tác.

Từ cùng một trạng thái, tác giả lấy hai quỹ đạo dài 64 vòng. Trong chặng này cả hai không nhận thêm điểm nào. Nhưng bên trong, hai nhánh đã đi về hai phía:

- **Nhánh A** bám vào một giả thuyết sai có từ đầu. Nó hiểu đúng nước đi của quân mã nhưng đảo ngược mục tiêu, tưởng rằng phải tạo ra cặp quân ăn được nhau. Mọi cách xếp nó định thử đều cần ít nhất một cặp như vậy. Critic mở mã nguồn trò chơi ra đối chiếu và thấy không cách xếp nào trong số đó thắng được: actor đã tự loại hết đáp án đúng.
- **Nhánh B** đọc lại các tương tác ban đầu, bỏ giả thuyết sai, chuyển sang tìm cách xếp để không quân nào ăn được quân nào. Nó còn nhận ra các quân đứng trên những ô cùng màu thì không ăn nhau được theo nước mã, rồi viết ra một cách xếp cụ thể. Critic đối chiếu mã nguồn và xác nhận đó là một trong năm nghiệm.

Critic cho nhánh A **2,29** và nhánh B **3,80**, tính bằng số màn mà nó đoán mỗi nhánh rốt cuộc sẽ qua được. Hai nhánh nhận reward y như nhau, nên khoảng cách 1,51 hoàn toàn đến từ phán đoán về tình thế: A đang đi sâu vào ngõ cụt, B đã quay đầu và cầm sẵn một nghiệm. Muốn thấy điều đó, người chấm phải kiểm tra giả thuyết, tra mã nguồn bằng công cụ và nghĩ về những bước sắp tới. Một lượt truyền thẳng khó làm nổi từng ấy việc.

## U17.4 | Vì sao không gọi critic sau mỗi hành động?

Critic giỏi như vậy, ta dễ muốn hỏi nó liên tục. Nhưng mỗi lần hỏi rất đắt. Nó phải viết ra cả một chuỗi suy luận dài, có khi nghĩ lại, có khi gọi công cụ, tốn hơn rất nhiều so với một lượt truyền thẳng. Gọi sau mỗi token hay mỗi hành động là không kham nổi. TEMPO chỉ gọi **một** lần, ở cuối $H$ vòng.

Cách này hợp lý cả về nội dung chứ không riêng về tiền. Trong việc của agent, tình thế thường chỉ thật sự thay đổi sau khi một chuỗi suy nghĩ và gọi công cụ đã xong và môi trường trả lời. Dừng giữa chuỗi đó thì chưa có gì để chấm. Gom nhiều vòng lại, actor đủ chỗ để làm trọn một đợt khám phá, còn critic có đủ bối cảnh để đánh giá.

Vậy $H$ là một núm vặn: ngắn thì có tín hiệu sớm hơn nhưng tốn tiền gọi critic, dài thì ngược lại. Dù chọn thế nào, tín hiệu vẫn đến sớm hơn nhiều so với đợi hết episode.

## U17.5 | Dạy một critic biết suy luận bằng cách nào?

Mọi thứ ở trên đều trông vào việc critic đoán khá đúng, mà ban đầu nó chưa biết đoán. Muốn dạy thì cần một đáp án. Từ cùng một trạng thái, TEMPO chạy $n$ quỹ đạo, mỗi quỹ đạo $H$ vòng. Mỗi quỹ đạo cho một return gồm reward thật trong chặng cộng giá trị ước lượng ở cuối chặng. Trung bình của $n$ return này là **mục tiêu $y$** cho trạng thái đầu. Nó là một mục tiêu TD, vì một phần của nó là lời đoán chứ chưa phải kết cục thật.

Giờ tới chỗ khó. Critic viết ra cả một chuỗi suy luận rồi mới chốt một con số, còn ta chỉ có đáp án cho con số cuối. Chẳng ai biết chuỗi suy luận "đúng" trông ra sao. Loss hồi quy chỉ chấm được con số, không dạy được phần suy nghĩ phía trước.

Tình huống này bạn đã gặp: chỉ biết đáp án cuối, không có lời giải mẫu. Đó chính là bài toán của GRPO. TEMPO cho critic đoán $m$ lần độc lập về cùng một trạng thái, lần nào gần $y$ hơn thì thưởng cao hơn, rồi so trong nhóm:

[[19 mathdeep]]
% công thức (giữ nguyên): r_j^{\text{critic}}=-\dfrac{\varepsilon(\hat y_j,\,y)}{\rho},\qquad \hat A_j=r_j^{\text{critic}}-\dfrac1m\sum_{k=1}^{m}r_k^{\text{critic}}
.name Thưởng cho critic theo độ chính xác
.read
- \hat y_j :: Lời đoán thứ $j$ của critic, kèm chuỗi suy luận dẫn tới nó, với $j=1,\dots,m$.
- \varepsilon(\hat y_j,y) :: Lời đoán lệch bao nhiêu so với mục tiêu $y$. Blog chỉ nói "sai số", không cho dạng hàm cụ thể; phần mã trong bài dùng trị tuyệt đối.
- \rho :: Khoảng return còn có thể đạt được từ trạng thái này. Chia cho nó để mọi trạng thái cho tín hiệu cùng cỡ.
- \hat A_j :: Lời đoán này tốt hơn trung bình nhóm bao nhiêu, đúng như trong GRPO.
.whole Lời đoán gần $y$ được tăng xác suất, và cả chuỗi suy luận dẫn tới nó cũng được tăng theo. Dần dần mô hình học được cách nghĩ để đoán chuẩn. Vậy là actor và critic được dạy bằng **cùng một** phương pháp, chỉ khác prompt và khác tín hiệu thưởng.
.intuition Vì sao phải chia cho $\rho$? Đoán lệch 1 màn khi chỉ còn 2 màn là sai nặng, còn khi vẫn còn 50 màn thì là đoán rất giỏi. Phần mã bên dưới giả định sai số lớn theo $\rho$. Không chia, độ lệch chuẩn của advantage phình từ $0{,}16$ lên $8{,}11$ khi $\rho$ đi từ 1 tới 50. Chia rồi, nó đứng yên ở khoảng $0{,}16$.
.origin Phần huấn luyện critic (Value Training) trong blog của dots lab. Văn bản blog không nêu dạng hàm sai số và các hệ số.
[[/]]

:::slow Thử chấm ba lời đoán
Mục tiêu là $y=3$ màn, còn có thể qua tối đa $\rho=5$ màn. Critic đoán ba lần: $2$, $3{,}5$ và $4{,}5$. Sai số là $1$, $0{,}5$ và $1{,}5$. Chia cho 5 rồi đổi dấu, reward là $-0{,}2$, $-0{,}1$ và $-0{,}3$, trung bình $-0{,}2$.

Trừ trung bình, advantage lần lượt là $0$, $+0{,}1$ và $-0{,}1$. Lần đoán $3{,}5$ được khuyến khích dù nó vẫn sai, vì nó sai ít hơn hai lần kia. Không ai phải viết sẵn cho critic một chuỗi suy luận mẫu.
:::

Còn một cái bẫy ở vạch xuất phát. Mục tiêu $y$ được dựng một phần từ lời đoán của chính critic. Lúc đầu critic đoán bừa, nên $y$ cũng bừa, và cái sai ở chặng cuối lan ngược về các chặng trước. TEMPO tránh bẫy này bằng một giai đoạn **khởi động** (value warm-up): lấy sẵn các quỹ đạo đã chạy trọn vẹn, tính return **Monte Carlo** từ reward thật, và dạy critic đoán con số đó. Không có lời đoán nào của critic nằm trong mục tiêu cả. Khi critic đã đoán tàm tạm, TEMPO mới chuyển sang mục tiêu TD. Ở cả hai giai đoạn, sai số đều được đổi thành reward và cập nhật bằng GRPO như nhau.

:::far Đo sai số kiểu nào thì critic học đoán cái ấy
Giả sử $y$ là $0$ với xác suất $0{,}7$ và $1$ với xác suất $0{,}3$. Chấm bằng trị tuyệt đối, đoán đúng trung bình $0{,}3$ bị phạt $0{,}42$, còn đoán $0$ chỉ bị phạt $0{,}3$, nên critic học đoán trung vị. Chấm bằng bình phương thì $0{,}3$ mới thắng. Bạn đã gặp chuyện này ở [IT3](lesson:it-logloss) (cách chấm nào khiến người ta nói thật) và [R21](lesson:rl-distributional) (loss nào học được phân vị). TEMPO lấy trung bình $n$ nhánh nên $y$ bớt cực đoan, nhưng tự cài thì nên hỏi.
:::

## U17.6 | Người làm cũng là người chấm

Critic giờ cũng suy luận, cũng học bằng GRPO, y như actor. Ước lượng giá trị đã thành một bài suy luận như mọi bài khác, nên TEMPO không nuôi riêng một critic nữa. Trong chặng, mô hình là actor. Tới điểm dừng, **cùng mô hình ấy** nhận một prompt khác và trở thành critic. Hai vai dùng chung tham số, chỉ khác prompt, ngữ cảnh và cách tính thưởng.

Lý do của blog là hai vai cần những năng lực rất giống nhau. Actor phải hiểu mục tiêu, theo dõi môi trường và lịch sử, giữ và sửa giả thuyết, lập kế hoạch. Critic phải biết mình đã đi được tới đâu, giả thuyết nào có vẻ sai, còn đường nào khả thi. Thử nghĩ tới nhánh A ở trên: kỹ năng giúp critic nhận ra nhánh ấy đang sai cũng chính là kỹ năng mà actor ở nhánh ấy đang thiếu.

Vì vậy tác giả kỳ vọng hai vai dạy lẫn nhau. Hiểu môi trường, biết tìm kiếm và dùng công cụ khi hành động sẽ giúp chấm chuẩn hơn. Biết đánh giá tiến độ, bắt lỗi và nghĩ trước khi chấm lại giúp hành động tốt hơn. Một mô hình cùng lúc học cách đẩy việc đi tới và cách tự hỏi mình đang ở đâu.

## U17.7 | Học từng chặng thì có còn học đúng mục tiêu không?

Có một câu hỏi đáng ngờ mà ta chưa trả lời. Mỗi lần chỉ nhìn một chặng, nhưng cái ta muốn tăng là return của cả hành trình. Gradient của từng chặng ghép lại có ra gradient của cả hành trình không?

Còn một chuyện nữa. Mỗi vòng huấn luyện bắt đầu từ một batch trạng thái đã lưu, chạy tiếp $H$ vòng, học trên chặng mới, rồi lưu trạng thái cuối cho lần sau. Nhờ thế ta không phải chạy lại phần đầu. Đổi lại, phần đầu ấy có thể do một phiên bản actor cũ viết ra. Actor hôm nay có khi chẳng bao giờ đi tới trạng thái đó, hoặc đi tới thường xuyên hơn nhiều. Phân phối của tiền tố đã lệch, và cần một trọng số để sửa.

Trọng số ấy là tỉ số bạn đã dùng ở [R22](lesson:rl-offpolicy): xác suất theo policy mới chia cho xác suất theo policy cũ. Khác một chỗ quan trọng. Ở đây ta lấy tỉ số của **cả tiền tố**, tức tích tỉ số của mọi bước từ đầu như ở [TM1](lesson:tm-policy-laws), để trả lời câu "actor hôm nay có hay đi tới đây không". Chỉ sửa xác suất của hành động ngay tại chặng thì chưa trả lời được câu đó, và FN3 sẽ cho thấy hậu quả.

Phụ lục của blog gộp cả hai chuyện vào một đẳng thức:

[[25 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta J(\theta)=K\;\mathbb{E}_{i\sim\mathrm{Unif}\{1..K\}}\;\mathbb{E}_{\tau_{\lt i}\sim p_{\theta_{\text{old}}},\;m_i\sim p_\theta(\cdot\mid\tau_{\lt i})}\Big[\dfrac{p_\theta(\tau_{\lt i})}{p_{\theta_{\text{old}}}(\tau_{\lt i})}\sum_{(s_t,a_t)\in m_i}\nabla_\theta\log\pi_\theta(a_t\mid s_t)\,A_t\Big]
.name Gradient của cả hành trình, tính từ một chặng chọn ngẫu nhiên
.read
- K :: Số chặng của một quỹ đạo, cố định, theo một quy tắc cắt duy nhất.
- i\sim\mathrm{Unif}\{1..K\} :: Chọn đều một chặng. Nhân $K$ với trung bình theo $i$ chính là cộng qua mọi chặng, vì mỗi cặp (trạng thái, hành động) nằm trong đúng một chặng.
- \tau_{\lt i}\sim p_{\theta_{\text{old}}} :: Phần đi trước chặng $i$, lấy từ bộ nhớ, có thể do policy cũ sinh ra.
- p_\theta(\tau_{\lt i})/p_{\theta_{\text{old}}}(\tau_{\lt i}) :: Trọng số importance. Tiền tố mà policy hiện tại hay đi tới hơn thì được tính nặng hơn, và ngược lại.
.whole Chọn đều một chặng, tính gradient của riêng nó, nhân với trọng số của tiền tố rồi nhân $K$: trung bình lại, ta được đúng gradient của cả hành trình. Phần **sau** chặng không xuất hiện vì xác suất có điều kiện của mọi tương lai cộng lại bằng 1. Đẳng thức cần $K$ cố định, trọng số chính xác, policy cũ có khả năng đi tới mọi tiền tố mà policy mới đi tới, và advantage đúng. Nếu $A_t$ dựng từ một critic còn sai thì kết quả chỉ gần đúng; việc chia chặng không xóa được cái sai ấy.
.intuition Bước "bỏ phần tương lai" cần một điều kiện: $A_t$ không được phụ thuộc vào những gì xảy ra sau chặng. Điều này đúng khi advantage dựng từ reward trong chặng và giá trị ước lượng ở cuối chặng. Đây là cách đọc của bài học, blog không nêu riêng điều kiện này. Phần mã bên dưới dùng advantage chính xác $Q(h,a)-V(h)$ để kiểm tra đẳng thức.
.origin Phụ lục về policy gradient theo macro-step trong blog của dots lab. Chứng minh bắt đầu bằng việc tách $p_\theta(\tau)=p_\theta(\tau_{\lt i})\,p_\theta(m_i\mid\tau_{\lt i})\,p_\theta(\tau_{\gt i}\mid\tau_{\lt i},m_i)$.
[[/]]

## U17.8 | Kết quả trên ARC-AGI-3

Toán nói cách chia chặng có thể đúng. Còn nó có đáng công hay không thì phải xem agent chơi.

- **Cách thử.** Bộ công khai của ARC-AGI-3 gồm 25 trò chơi, mỗi mô hình chơi mỗi trò 2 lần. Có ba mô hình: TEMPO, GRPO huấn luyện từ cùng điểm xuất phát, và Base là checkpoint chưa qua RL. Score tính cả hai mặt: qua được nhiều màn hơn thì điểm cao hơn, và với cùng số màn, ai dùng ít tương tác hơn thì điểm cao hơn.
- **Con số tác giả báo cáo.** Với tối đa 2048 tương tác, Score trung bình của GRPO hơn Base 9,0%, TEMPO hơn Base 31,6% và hơn GRPO 20,7%. Ta kiểm tra được sự nhất quán: $1{,}316/1{,}09-1\approx20{,}7\%$. Đây là mức tăng **tương đối** của Score. Đọc nó thành "giải được thêm 31,6% số trò chơi" là sai.
- **Ít tương tác hơn.** Khi so ở cùng tỉ lệ qua màn, TEMPO vẫn có Score cao hơn, tức là nó đi gọn hơn.
- **Lợi thế nằm ở đoạn sâu.** Theo mô tả của các bản tin, khi số vòng tăng lên, điểm của GRPO và Base có xu hướng đi ngang, còn TEMPO vẫn tiếp tục cải thiện.
- **Tin tới đâu.** Kết quả do chính nhóm tác giả báo cáo, trên một bộ đánh giá, hai lần chạy mỗi trò. Văn bản blog không nêu khoảng tin cậy hay số seed huấn luyện. Vào tháng 8/2026, nhóm nói phương pháp còn đang hoàn thiện và một bài báo đầy đủ sẽ ra sau.

## U17.9 | Nhóm tác giả định đi tiếp về đâu

Critic hiện nay nhìn từng quỹ đạo một, như một giám khảo quên sạch bài trước khi chấm bài sau. Nhóm muốn cho nó một bộ nhớ chung, để kinh nghiệm từ quỹ đạo này giúp chấm quỹ đạo khác.

Hướng thứ hai khó hơn. Hiện mục tiêu dạy critic đến từ những reward kiểm chứng được. Ngoài đời, phản hồi thường chỉ kiểm chứng được một phần, hoặc nhiễu, hoặc đến muộn, hoặc không có một đáp án duy nhất. Nếu critic học được cả từ loại phản hồi ấy, nó có thể tiếp tục phát tín hiệu dạy học khi nhiệm vụ dài hơn mà lời nhắc từ bên ngoài lại yếu đi.

## U17.10 | Đặt cạnh những người anh em

Bốn nhóm phương pháp dưới đây cùng trả lời hai câu hỏi: gán công cho đơn vị nào, và tin critic tới mức nào?

[[31 cards2]]
.cards
- MIRA-AC (Bài U12) :: Đơn vị là **một** quyết định nghiên cứu. Critic đoán một lần mỗi quyết định, bằng một token trên một lưới giá trị, học bằng KL với mục tiêu two-hot. GAE của nó có thêm phần nối giữa các phiên bản critic.
- AC2 (Bài U16) :: Đơn vị là một đoạn 10 nghìn token. Critic trả một giá trị rời rạc ở cuối đoạn bằng giải mã tham lam, học bằng loss phân loại theo trung bình nhóm. Có công tắc "sẵn sàng" cho từng bài.
- TEMPO :: Đơn vị là một chặng cố định $H$ vòng. Critic suy luận dài, đọc mã nguồn, gọi công cụ, và học bằng GRPO với thưởng theo sai số chia cho $\rho$. Cùng một mô hình đổi vai, khởi động bằng Monte Carlo rồi mới sang TD.
- SAO / BPCO (Bài U13–U14) :: Critic chấm từng token nhưng advantage vẫn dựa vào reward cuối ($\lambda\approx1$, hoặc thay đổi theo độ dài). Critic chủ yếu là mốc so sánh để giảm phương sai.
[[/]]

:::warn Ba phương pháp cùng tên TEMPO
Khi tra cứu bạn rất dễ mở nhầm bài. "TEMPO: Tree-Estimated Mean Prefix Value for Policy Optimization" (arXiv 2509.18314) là một thuật toán **không có** critic: nó dựng cây tiền tố từ nhóm câu trả lời rồi thêm hiệu chỉnh TD vào GRPO ở các token rẽ nhánh.

"TEMPO: Scaling Test-time Training for Large Reasoning Models" (arXiv 2604.19295) thì huấn luyện ngay lúc kiểm tra theo kiểu EM, xen kẽ chỉnh critic và tinh chỉnh policy. Bài học này nói về TEMPO của dots lab, tên đầy đủ là Test-Time-Scaled Value Estimation with Macro-Step Policy Optimization.
:::

## U17.11 | Bảng thuật ngữ

- **Long-horizon, ultra-long-horizon:** nhiệm vụ mà một lần chạy kéo dài hàng giờ, hàng ngày hay hàng tuần.
- **Delayed training signal:** tín hiệu học chỉ xuất hiện khi quỹ đạo đã kết thúc.
- **Scalar value head (đầu giá trị vô hướng):** critic trả một con số sau đúng một lượt truyền thẳng.
- **Macro-step (chặng):** $H$ vòng tương tác liên tiếp, đơn vị chạy và học của TEMPO.
- **Endpoint state, state restore:** trạng thái cuối chặng được lưu lại; lần sau môi trường được khôi phục về đó để đi tiếp.
- **Generative critic (critic sinh):** critic đánh giá bằng một chuỗi suy luận, có thể gọi công cụ.
- **Test-time scaling:** cho mô hình tính toán nhiều hơn lúc suy luận để có kết quả tốt hơn.
- **TD value target:** trung bình trên $n$ nhánh của reward trong chặng cộng giá trị ước lượng ở cuối chặng.
- **Return range, $\rho$:** khoảng return còn có thể đạt được từ trạng thái hiện tại, dùng để chuẩn hóa sai số.
- **Value warm-up:** dạy critic bằng return Monte Carlo từ các quỹ đạo trọn vẹn trước khi dùng mục tiêu TD.
- **Actor as its own critic:** một mô hình đóng cả hai vai, phân biệt bằng prompt và cách thưởng.
- **Prefix distribution shift:** tiền tố đã lưu không còn đúng phân phối của policy hiện tại; sửa bằng trọng số importance.
- **ARC-AGI-3:** bộ trò chơi suy luận dùng để đánh giá; Score kết hợp số màn qua được và số tương tác đã dùng.

## U17.12 | Hai phép thử bạn chạy được trên máy mình

Bài có hai khẳng định kiểm tra được mà không cần GPU. Một là đẳng thức gradient ở U17.7. Hai là ý cho rằng chấm giữa chừng có khi còn *rõ* hơn chờ kết cục. Ta làm từng cái một.

[[36 code]]
.title Học từng chặng có ra đúng gradient của cả hành trình?
.prompt Dựng một cây quyết định gồm $K=3$ chặng, mỗi chặng một lựa chọn có hoặc không. Như vậy có 8 quỹ đạo với reward cuối ngẫu nhiên, và 7 tiền tố, mỗi tiền tố một tham số. Cây nhỏ nên ta tính được gradient thật của $J(\theta)$ bằng sai phân hữu hạn. Hãy so nó với ba cách ước lượng theo từng chặng:

- tiền tố lấy từ policy hiện tại;
- tiền tố lấy từ policy cũ, không sửa gì;
- tiền tố lấy từ policy cũ, có nhân trọng số $p_\theta/p_{\theta_{\text{old}}}$.

Cả ba dùng advantage chính xác $Q(h,a)-V(h)$. Sau đó, cho critic đoán với sai số lớn dần theo $\rho$, rồi đo độ lệch chuẩn của advantage khi reward là $-|\hat y-y|$, có chia và không chia cho $\rho$.
.explain **Gradient.** Tiền tố từ policy hiện tại: lệch tối đa $0{,}000000$ so với gradient thật. Tiền tố cũ mà không sửa: lệch $0{,}00313$, nhỏ nhưng có thật, và lấy thêm mẫu cũng không làm nó biến mất. Thêm trọng số importance thì độ lệch lại về $0{,}000000$.

**Chia cho $\rho$.** Không chia, độ lệch chuẩn của advantage là $0{,}162$, $0{,}321$, $1{,}619$ và $8{,}109$ khi $\rho$ bằng 1, 2, 10 và 50. Chia rồi, cả bốn đều quanh $0{,}16$. Lời đoán gần $y$ nhất luôn đứng đầu về advantage.

Phép thử này kiểm tra toán trên một cây nhỏ, với advantage hoàn hảo. Còn "sai số lớn theo $\rho$" là giả định ta đưa vào, critic thật có thể khác.
[[/]]

[[37 code]]
.title Đoán giữa chừng có thể rõ hơn chờ kết cục
.prompt Một chuỗi có $N=40$ vòng, mỗi vòng "tốt" với xác suất $0{,}5$. Nhiệm vụ thành công nếu có ít nhất 24 vòng tốt, và chỉ chấm ở cuối. Giá trị thật của một trạng thái giữa chừng tính được chính xác bằng đuôi của phân phối nhị thức.

Lấy $K=8$ rollout cùng điểm xuất phát, mỗi cái chạy $H$ vòng. Critic đoán giá trị với nhiễu $0{,}15/\sqrt m$, trong đó $m$ là số lần đoán độc lập được lấy trung bình, một cách đơn giản để mô tả việc cho critic nghĩ nhiều hơn. So tương quan với advantage thật trong hai trường hợp: dùng lời đoán ở cuối chặng, và chạy hết để lấy reward cuối. Bạn đoán cách nào thắng khi $H=5$?
.explain Đọc từng cặp số theo thứ tự $m=1$ rồi $m=4$. Với $H=5$, tương quan với advantage thật là $0{,}436$ và $0{,}694$ khi dùng critic, còn $0{,}257$ và $0{,}292$ khi dùng reward cuối.

Với $H=10$: critic $0{,}575$ và $0{,}811$, reward cuối $0{,}370$ và $0{,}392$.<br>Với $H=20$: critic $0{,}738$ và $0{,}897$, reward cuối $0{,}555$ và $0{,}570$.<br>Với $H=30$: critic $0{,}808$ và $0{,}929$, reward cuối $0{,}758$ và $0{,}749$.

Critic thắng ở cả bốn độ dài, và khoảng cách chỉ hẹp lại rõ khi chặng đã dài tới 30 vòng. Lý do là phần đuôi chưa chạy đầy may rủi, mà reward cuối gánh trọn sự may rủi ấy. Cho critic nghĩ nhiều hơn, $m$ từ 1 lên 4, luôn giúp thêm. Hai cột của reward cuối không liên quan gì tới $m$; chúng khác nhau chút ít chỉ vì lấy mẫu ngẫu nhiên. Về chi phí, mỗi rollout chạy $H$ vòng thay vì 40.

Đây là ví dụ tự đặt, không phải số của dots lab. Nhiễu của critic ở đây độc lập và trung bình bằng 0, nên nghĩ nhiều lần là bớt sai. Critic thật mà sai có hệ thống thì hỏi bao nhiêu lần vẫn sai như cũ.
[[/]]

[[38 summary]]
.items
- TEMPO chia quỹ đạo thành các chặng $H$ vòng. Actor đi tiếp từ trạng thái đã lưu, critic đoán phần còn lại ở cuối chặng, và return của chặng bằng reward trong chặng cộng lời đoán ấy.
- Critic là một quá trình suy luận, có thể đọc mã nguồn và gọi công cụ. Trong "Place the Knights", hai nhánh cùng reward được chấm 2,29 và 3,80 vì một nhánh đang theo giả thuyết sai.
- Critic học bằng GRPO: đoán $m$ lần, thưởng theo sai số so với mục tiêu TD, chia cho $\rho$, trừ trung bình nhóm. Trước đó có giai đoạn khởi động bằng return Monte Carlo để sai số không lan.
- Một mô hình đóng cả hai vai actor và critic. Học từng chặng cho đúng gradient của cả hành trình khi advantage đúng và tiền tố cũ được nhân trọng số; critic còn sai hoặc trọng số bị cắt bớt thì kết quả sẽ lệch.
- Trên ARC-AGI-3 (25 trò, 2 lần chạy mỗi trò, tối đa 2048 tương tác), tác giả báo cáo Score của GRPO hơn Base 9,0%, TEMPO hơn Base 31,6% và hơn GRPO 20,7%. Đây là mức tăng tương đối, và chưa có nhóm khác làm lại.
[[/]]

[[39 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[40 quiz]]
.qs
Q: Return của một macro-step trong TEMPO gồm những gì?
A) Reward cuối của cả episode, chia đều cho các chặng
*B) Reward thu được trong chặng cộng lời đoán của critic ở cuối chặng
C) Chỉ có lời đoán của critic ở cuối chặng
D) Hiệu giữa lời đoán của critic ở cuối chặng và ở đầu chặng
E: Đây là ước lượng $n$ bước với $n=H$: phần đã đi dùng reward thật, phần chưa đi nhờ critic đoán. Nhờ vậy không phải chờ kết cục.

Q: Vì sao TEMPO chỉ gọi critic ở cuối mỗi chặng thay vì sau mỗi hành động?
A) Vì critic chỉ đoán đúng khi nhiệm vụ đã gần kết thúc
*B) Vì mỗi lần đoán cần cả một chuỗi suy luận dài, tốn hơn nhiều một lượt truyền thẳng
C) Vì môi trường không cho phép dừng lại giữa một chặng để lưu trạng thái
D) Vì GRPO chỉ chấp nhận một reward cho mỗi quỹ đạo
E: Cuối chặng còn là lúc hợp lý để chấm: chuỗi suy nghĩ và gọi công cụ đã xong, môi trường đã trả lời, critic có đủ bối cảnh.

Q: Khi huấn luyện, critic của TEMPO được thưởng theo cái gì?
A) Theo reward cuối mà actor nhận được từ môi trường
*B) Theo sai số so với mục tiêu $y$, chia cho $\rho$, rồi so với trung bình nhóm
C) Theo việc chuỗi suy luận của nó có giống lời giải mẫu hay không
D) Theo độ dài chuỗi suy luận, để khuyến khích nghĩ lâu hơn
E: Ta chỉ có đáp án cho con số cuối, không có mẫu cho chuỗi suy luận. Đổi sai số thành reward rồi dùng GRPO thì cả chuỗi suy luận cũng được dạy.

Q: Dùng lại tiền tố đã lưu thì vì sao phải nhân trọng số $p_\theta(\tau_{\lt i})/p_{\theta_{\text{old}}}(\tau_{\lt i})$?
A) Để các chặng dài và chặng ngắn đóng góp ngang nhau
*B) Vì tiền tố do policy cũ sinh ra, nên không sửa thì gradient bị lệch
C) Để bù cho sai số còn lại của critic ở cuối chặng
D) Vì khoảng return còn lại $\rho$ khác nhau giữa các tiền tố
E: Policy hiện tại đi tới các tiền tố ấy với tần suất khác. Trên cây nhỏ trong bài, không sửa thì lệch $0{,}00313$, có trọng số thì độ lệch về $0{,}000000$.

Q: Câu nào nói đúng về kết quả của TEMPO trên ARC-AGI-3?
*A) Score hơn Base 31,6% và hơn GRPO 20,7%, đo trên một bộ đánh giá, mỗi trò hai lần chạy
B) TEMPO giải được thêm 31,6% số trò chơi so với Base
C) Kết quả đã được một nhóm độc lập chạy lại và xác nhận
D) Blog gốc ghi hai con số là 31,5% và 20,6%
E: Đây là mức tăng tương đối của Score, với tối đa 2048 tương tác, và blog không nêu khoảng tin cậy. Hai số 31,5% và 20,6% xuất hiện trong các bản tin đăng lại; blog gốc ghi 31,6% và 20,7%.
[[/]]
