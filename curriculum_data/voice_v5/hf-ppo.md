@lesson hf-ppo | HF4 | Vòng RLHF cho LLM: Rollout → KL Reward → GAE → Actor/Critic Loss
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.h3.p.formula.p.p.anim.h3.p.p.h3.p.p.code.h3.p.reflist.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Một vòng PPO cho LLM, tính tay từ đầu tới cuối
@short
PPO cho LLM: trọn một batch
@lede
Bạn đã biết công thức PPO, biết reward model, biết KL. Giờ có một câu trả lời vỏn vẹn hai token nằm trước mặt. Con số nào được tính trước, con số nào được giữ yên, và loss cuối cùng bằng bao nhiêu?
@studio
- Critic và reward model đều nhìn chữ rồi cho ra một số. Giải thích chúng khác nhau ở đâu, rồi nói vì sao lúc hết giờ thu thập dữ liệu ta cần hai cờ riêng thay vì một cờ "xong".
- Che lời giải và tính lại trọn ví dụ hai token: reward, GAE, mức đích của critic, loss actor. Sau đó tính mức đích $4{,}6$ ở ca hết giờ, và giải thích vì sao trung bình theo token là $0{,}9$ còn trung bình theo câu là $0{,}75$.
- Một bạn gửi nhật ký của một bước cập nhật và nói "loss giảm nhưng mô hình tệ đi". Lập danh sách những thứ bạn sẽ đòi xem: phiên bản mô hình, mặt nạ, mức đích, chỗ đặt KL, mẫu số của phép trung bình.
@body

[[0 meaning]]
.why Các mảnh ghép đã học riêng: rollout, KL, GAE, phép cắt. Khi ráp lại, phần lớn lỗi không nằm ở công thức mà ở chỗ nối: lệch một token, dùng nhầm một cờ, tính lại một con số đáng ra phải giữ yên. Ta sẽ ráp tay một batch nhỏ xíu để thấy từng chỗ nối.
.learn
- Theo dấu ba policy, điểm của reward model và giá trị của critic, với chỉ số token rõ ràng.
- Tính reward đã trừ KL, GAE, mức đích và hai loss cho ví dụ trong bài.
- Phân biệt cờ nối giá trị, cờ nối advantage và mặt nạ loss; phân biệt kết thúc thật, hết giờ, padding và EOS do mô hình chọn.
- Thấy được hậu quả của việc lấy chính mẫu hiện tại làm baseline, và của việc chia trung bình sai mẫu số.
.pre HF3 về phí KL trên từng token; R4 về phép cắt; R7 và R10 về GAE và hai cờ. PG1–PG5 mổ từng mảnh của công thức này.
.next FW3 đọc một nhật ký chạy thật; VR4 và VR5 về các biến thể ước lượng và rollout; HF7 về đánh giá độc lập.
[[/]]

## HF4.1 | Bốn vai trò quanh một batch

[R4](lesson:rl-ppo) đã giải thích PPO cùng bốn trường hợp của phép cắt, [R10](lesson:rl-actor-critic) đã giải thích GAE. Còn thiếu sợi chỉ nối chúng lại: prompt vào, token sinh ra, reward được gắn vào token nào, critic dự đoán gì, và thứ nào phải đứng yên trong khi mô hình học. Hôm nay ta đi hết sợi chỉ ấy bằng một câu trả lời chỉ có hai token.

Có bốn nhân vật. **Actor** sinh câu trả lời và được huấn luyện. **Mô hình tham chiếu** làm cái neo để tính KL. **Reward model** chấm điểm câu trả lời đã xong. **Critic** nhìn phần đã viết ở mỗi thời điểm và đoán tổng reward còn nhận được. Đó là bốn vai, không nhất thiết là bốn mô hình đầy đủ nằm cùng lúc trên GPU: chúng có thể dùng chung thân mô hình, hoặc lưu sẵn vài con số. Reward model và mô hình tham chiếu thường được đóng băng trong suốt giai đoạn này. Nếu bạn thay chúng giữa chừng, hãy ghi lại.

[[4 anim]]
% scene=ppoclip id=anim-hf-ppo-1
.lens Hai mảnh sẽ gặp lại ở bước 4: advantage cho biết nên đẩy theo hướng nào, phép cắt cho biết khi nào thôi đẩy.
[[/]]

[[5 conceptlab]]
% model=ppo id=hf-ppo-lab-1
.lens Đổi dấu advantage rồi kéo tỉ lệ. Tìm vùng mà đường cong nằm ngang, nơi gradient bằng 0. Lab chỉ xét một token với advantage cho sẵn; phần tính ra advantage nằm ở ba mục kế tiếp.
[[/]]

## HF4.2 | Bước 1: sinh câu trả lời và chụp lại hiện trường

Lấy một prompt, áp chat template, rồi cho $\pi_{\text{old}}$ sinh câu trả lời. $\pi_{\text{old}}$ là bản chụp của actor ngay lúc này. Cùng lúc, lưu lại ID các token, mặt nạ phần trả lời, log-xác suất của **từng token đã chọn**, và lý do dừng. Vì sao phải lưu ngay? Vì PPO cần so mô hình đang học với mô hình đã sinh dữ liệu. Nếu để tới sau khi actor đã cập nhật mới tính, bạn sẽ nhận được log-xác suất của một mô hình khác, và tỉ lệ sẽ sai mà không báo lỗi. Tương tự, nếu bộ sinh dùng top-p còn log-xác suất tính từ softmax đầy đủ, hai con số không cùng một phân phối, và bạn phải có cách xử lý chỗ lệch này.

Token nào được coi là hành động? Chỉ những token do policy chọn. Prompt, padding và kết quả công cụ trả về phải được che đi. Riêng EOS do mô hình tự sinh **là** một hành động đàng hoàng: mô hình đã quyết định dừng ở đó. Về chỉ số, trạng thái $s_t$ là phần đã viết ngay trước token $a_t$, và $V_t$ là dự đoán của critic từ phần ấy. Lệch đi một ô thì mọi tensor vẫn khớp kích thước, còn mức đích đã sai hết.

## HF4.3 | Bước 2: gắn reward cho từng token

Reward model chỉ cho một điểm $S$ ở cuối câu. Phí KL thì HF3 đã tách được về từng token: $k_t=\log\pi_{\text{old}}(a_t\mid s_t)-\log q(a_t\mid s_t)$, với $q$ là mô hình tham chiếu. Ghép lại, mỗi token bị trừ $\beta k_t$, và token cuối được cộng thêm $S$.

[[11 formula]]
% công thức (giữ nguyên): r_t=-\beta k_t+\mathbf 1\{t=T-1\}\,S
.cap Ký hiệu $\mathbf 1\{\cdot\}$ bằng 1 khi điều kiện đúng, bằng 0 khi sai, nên chỉ token cuối nhận điểm $S$.
[[/]]

Câu trả lời của ta có hai token, token thứ hai là EOS thật. Cho $k=[0{,}2;\,-0{,}1]$, $\beta=0{,}5$, $S=1$. Token đầu nhận $-0{,}5\times0{,}2=-0{,}1$. Token cuối nhận $-0{,}5\times(-0{,}1)+1=1{,}05$. Tổng là $0{,}95$.

Khoan, reward cuối lớn hơn cả điểm $S=1$? Không có gì sai. Ở token ấy, $\pi_{\text{old}}$ cho xác suất *thấp hơn* mô hình tham chiếu nên $k_t$ âm và khoản phí thành khoản thưởng nhỏ. KL chỉ chắc chắn không âm khi lấy trung bình. Để khỏi bối rối về sau, hãy ghi log điểm $S$ và phần KL thành hai cột riêng. Các reward này được đóng băng, theo lý do ở HF3.12. Có cách cài đặt khác đặt KL thẳng trong loss, và đừng vô tình dùng cả hai cùng lúc.

## HF4.4 | Bước 3: từ reward tới advantage

Giờ ta có reward cho mỗi token. Câu hỏi tiếp theo là token đó **tốt hơn dự đoán** bao nhiêu. Critic đoán $V=[0{,}4;\,0{,}6]$, và sau khi câu kết thúc thì không còn gì nên giá trị bằng 0. Lấy $\gamma=1$. Sai số ở mỗi bước là reward nhận được, cộng dự đoán kế tiếp, trừ dự đoán hiện tại. GAE cộng dồn các sai số ấy từ cuối về đầu, mỗi bước lùi giảm đi theo $\lambda$.

[[15 formula]]
% công thức (giữ nguyên): \delta_t=r_t+\gamma b_tV_{t+1}-V_t,\qquad \hat A_t=\delta_t+\gamma\lambda c_t\hat A_{t+1}
.cap $b_t$ là cờ "có được cộng giá trị của bước sau không". $c_t$ là cờ "có được nối advantage của bước sau không". Trong ví dụ này hai cờ luôn bằng nhau, tới HF4.9 chúng sẽ tách ra.
[[/]]

Tính từ cuối. Token cuối là kết thúc thật nên hai cờ bằng 0: $\delta_1=1{,}05-0{,}6=0{,}45$ và $\hat A_1=0{,}45$. Token đầu còn bước sau nên hai cờ bằng 1: $\delta_0=-0{,}1+0{,}6-0{,}4=0{,}1$. Với $\lambda=1$, $\hat A_0=0{,}1+0{,}45=0{,}55$. Mức đích cho critic là $V+\hat A=[0{,}95;\,1{,}05]$.

Kiểm lại bằng cách khác: cộng reward từ token đầu tới hết được $0{,}95$, từ token cuối được $1{,}05$. Khớp, vì với $\gamma=\lambda=1$ và câu kết thúc thật, mức đích chính là tổng reward thực nhận, tức mục tiêu Monte Carlo ở R7. Đổi sang $\lambda=0{,}8$ thì $\hat A_0=0{,}1+0{,}8\times0{,}45=0{,}46$, và mức đích thành $[0{,}86;\,1{,}05]$. Con số $0{,}86$ không phải tổng reward của ai cả, nó pha giữa reward thật và dự đoán của critic. Còn khi câu bị cắt vì hết giới hạn độ dài, hai cờ có thể khác nhau; HF4.9 sẽ nói rõ.

[[18 anim]]
% scene=gae id=anim-hf-ppo-2
[[/]]

## HF4.5 | Bước 4: hai loss

Tới lúc học. Log-xác suất cũ và advantage đứng yên. Chỉ có log-xác suất dưới actor hiện tại được tính lại, trên đúng những token đã sinh. Tỉ lệ của PPO là $\exp(\log\pi_\theta-\log\pi_{\text{old}})$. Đây là trọng số importance sampling ở F1, nên mẫu số phải là mô hình đã sinh dữ liệu, không phải mô hình tham chiếu. Actor tối đa mục tiêu đã cắt trên các token hợp lệ, critic hồi quy về mức đích đã đóng băng. Nhiều bản cài đặt còn cắt giá trị, chuẩn hóa advantage hay thêm thưởng entropy. Dùng thì được, nhưng ghi rõ hệ số.

Giả sử sau vài bước, tỉ lệ ở hai token là $[1{,}1;\,0{,}9]$, với $\varepsilon=0{,}2$. Cả hai còn nằm trong khoảng $[0{,}8;\,1{,}2]$ nên chưa bị cắt. Nhân với advantage $[0{,}55;\,0{,}45]$ được $[0{,}605;\,0{,}405]$, trung bình $0{,}505$, vậy loss của actor là $-0{,}505$. Critic vẫn đoán $[0{,}4;\,0{,}6]$, lệch mức đích lần lượt $0{,}55$ và $0{,}45$. Nửa trung bình bình phương là $(0{,}55^2+0{,}45^2)/4=0{,}12625$. Thế là trọn một batch. Loss của actor âm là bình thường, nó không phải thước đo chất lượng.

## HF4.6 | Dùng lại batch tới bao giờ thì thôi?

Sinh câu trả lời rất tốn, nên ai cũng muốn học đi học lại trên cùng một batch. Mỗi lần học, actor lại rời xa mô hình đã sinh dữ liệu thêm một chút, và phép cắt không chặn cứng được điều đó: sau một bước của optimizer, tỉ lệ hay KL vẫn có thể vượt mức bạn tưởng. Vì vậy hãy theo dõi KL so với $\pi_{\text{old}}$, tỉ lệ token bị cắt, độ lớn gradient và chất lượng trên tập giữ riêng. Đừng lẫn KL này với KL so với mô hình tham chiếu ở bước 2.

Một câu hỏi hay gặp là gradient được chảy tới đâu. Trong PPO như ta vừa dựng, nó không đi qua bước lấy mẫu token, không qua điểm reward, không qua mức đích của critic. Có những phương pháp khác cho gradient chảy qua thêm vài chỗ, theo một mục tiêu khác được suy ra riêng. Trước khi chạy lab, hãy thử một bài tập trên giấy: hai câu dài ngắn khác nhau, có padding, có một EOS thật. Với từng ô, ghi xem nó có reward không, có giá trị không, có loss actor không.

[[25 code]]
.title HF4 · Trọn một batch hai token
.prompt Tính tay đủ bốn hàng: reward, advantage, mức đích, hai loss. Chạy với $\lambda=1$ để đối chiếu, rồi đoán các con số của $\lambda=0{,}8$ trước khi nhìn. Sau cùng, đổi tỉ lệ đầu thành $1{,}5$ và xem phép cắt đổi loss ra sao.
.explain Với $\lambda=1$, loss actor là $-0{,}505$ và loss critic là $0{,}12625$, đúng như tính tay. Với $\lambda=0{,}8$, chúng thành $-0{,}4555$ và $0{,}103525$ vì advantage của token đầu nhỏ lại. Batch này dùng số cho sẵn và chưa có padding hay nhiều câu.
[[/]]

## HF4.7 | Xem thêm: cùng vòng lặp ấy khi cài đặt thật

Buổi giảng dưới đây của Nathan Lambert nói về cách cài đặt và thực hành RL cho LLM, rất hợp để đối chiếu với batch ta vừa tính tay. Trước khi xem, hãy viết ra câu trả lời cho câu hỏi này: log-xác suất cũ, reward và mức đích GAE được lưu ở thời điểm nào, và vì sao không được tính lại sau đó?

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Khi xem, để ý ba thứ: hình dạng của batch token, loss được chia trung bình ra sao, và vòng ngoài nối với vòng trong thế nào. Nửa sau của bài hôm nay sẽ mổ xẻ kỹ chính ba chỗ đó.

Muốn đào sâu từng mảnh thì đọc tiếp: [PG2](lesson:pg-clipping) phân biệt một chu kỳ rollout với các bước optimizer bên trong nó, [PG4](lesson:pg-kl-gradients) so các cách đưa KL vào đồ thị tính toán, [PG5](lesson:pg-weighting) suy mẫu số cho cả batch và cho thấy độ dài câu tương tác với baseline ra sao.

## HF4.8 | Critic không phải là reward model thu nhỏ

Critic và reward model hay có cùng kiến trúc: một transformer với một đầu ra vô hướng. Vì thế có người chép luôn trọng số của reward model sang làm critic. Làm điểm khởi đầu thì được. Nhưng hai mô hình trả lời hai câu hỏi khác nhau. Reward model đọc câu trả lời **đã xong** và cho điểm. Critic đọc phần **đang viết dở**, trước khi token $a_t$ xuất hiện, và đoán tổng reward (gồm cả phí KL) còn nhận được nếu policy hiện tại viết tiếp. Policy đổi thì đáp án đúng cho critic cũng đổi, còn đáp án của reward model thì không. Chép trọng số xong, critic vẫn phải học lại từ mức đích của chính nó.

Những chỗ dừng cũng cần gọi đúng tên. EOS do mô hình chọn, token dừng bị ép vào, padding, và chữ do công cụ trả về là bốn thứ khác nhau dù đều nằm trong chuỗi. Với câu bị cắt giữa chừng, bạn có thể cho reward model chấm, nhưng nên ghi chú, vì nó được dạy trên những câu trọn vẹn. Và hãy lưu riêng điểm nhiệm vụ, phạt độ dài, phần KL. Khi tổng reward tăng, bạn sẽ muốn biết phần nào tăng.

## HF4.9 | Hết giờ: nối giá trị hay cắt đứt?

Đây là chỗ hai cờ $b_t$ và $c_t$ tách nhau, vẫn với bộ số bạn đã gặp ở R7 và R10. Bạn đang thu thập dữ liệu thì hết giờ, trong khi bài vẫn chưa xong. Bước cuối thu được có reward $1$, critic đoán trạng thái tiếp theo đáng giá $4$, $\gamma=0{,}9$. Bài còn dở, nên phần tương lai ấy có thật, và mức đích phải là $1+0{,}9\times4=4{,}6$. Vậy $b_t=1$. Nhưng ngay sau đó trong bộ đệm là một bài **khác**, bắt đầu từ đầu. Nếu nối advantage qua ranh giới, công trạng của bài sau sẽ chảy ngược vào bài trước. Vậy $c_t=0$. Một cờ "xong" không thể vừa bằng 1 vừa bằng 0, nên ta cần hai cờ.

Còn nếu luật chơi nói hết giờ là hết bài thì không có tương lai nào cả, và mức đích chỉ là $1$. Cùng một dòng dữ liệu, hai cách hiểu cho $4{,}6$ và $1$, chênh nhau hơn bốn lần. Vì thế hãy quyết định luật trước, rồi mới đặt cờ. Khi batch có padding, các ô độn không được góp vào loss hay vào phép cộng dồn. Trạng thái dùng để đoán giá trị cuối phải là trạng thái **trước khi** khởi động bài mới, nếu không critic sẽ chấm nhầm mở đầu của bài sau.

## HF4.10 | Tự so với chính mình thì mất bao nhiêu tín hiệu?

Trừ baseline là mẹo quen thuộc để giảm nhiễu, và nó không làm lệch gradient trung bình, miễn là baseline không phụ thuộc vào hành động đang xét. Nhưng cách làm phổ biến là lấy trung bình reward của cả batch, mà trung bình ấy chứa cả mẫu hiện tại. Có $B$ mẫu độc lập của cùng một bài toán thì gradient trung bình chỉ còn $(1-1/B)$ lần gradient đúng. Trường hợp cực đoan cho thấy rõ nhất: $B=1$, mỗi mẫu tự so với chính nó, hiệu luôn bằng 0 và mô hình chẳng học được gì. Với $B=2$, còn đúng một nửa. $B$ lớn thì mất mát nhỏ dần.

Muốn tránh, hãy so mỗi mẫu với trung bình của **những mẫu còn lại**, gọi là leave-one-out. Trong trường hợp các mẫu độc lập, cách này trả lại đủ gradient.

:::slow Một nửa ấy mất ở đâu?
Hai mẫu được $1$ và $0$ điểm. Trung bình cả hai là $0{,}5$, nên mẫu đầu hơn mốc $0{,}5$. So với mẫu còn lại thì nó hơn hẳn $1$. Lúc nào cũng vậy: $r_1-\frac{r_1+r_2}2=\frac{r_1-r_2}2$. Một nửa cái mốc là điểm của chính mẫu đầu, nên nó tự trừ mất một nửa của mình. Với $B$ mẫu, phần tự trừ là $1/B$.
:::

Leave-one-out không hứa phương sai lúc nào cũng nhỏ hơn. Thêm chia độ lệch chuẩn, trộn nhiều prompt, phép cắt, câu dài ngắn khác nhau, thì mỗi thứ lại đổi ước lượng theo một kiểu; [PG3](lesson:pg-group-statistics) và [PG5](lesson:pg-weighting) phân tích từng thứ.

## HF4.11 | Chia cho 10 token hay chia cho 2 câu?

Tính xong loss của từng token rồi vẫn còn một phép chia. Batch có hai câu. Câu một dài 2 token, loss trung bình $0{,}5$. Câu hai dài 8 token, loss trung bình $1$. Loss của batch là bao nhiêu? Tính theo token: $(2\times0{,}5+8\times1)/10=0{,}9$. Tính trung bình từng câu rồi trung bình hai câu: $0{,}75$. Cách đầu cho câu dài nhiều tiếng nói hơn, cách sau cho mỗi câu một phiếu. Cả hai đều chính đáng, miễn là bạn chọn có chủ ý. Chuyện hay xảy ra là bạn muốn cách đầu, nhưng mỗi câu nằm trên một GPU, mỗi máy tự lấy trung bình, rồi hệ thống trung bình hai máy. Bạn nhận về $0{,}75$ mà không hay biết.

Cộng dồn gradient qua nhiều microbatch cũng mắc đúng lỗi này, như SF3 đã tính cho SFT. Muốn khớp với trung bình theo token của cả batch, phải biết trước tổng số token hợp lệ, chia cho nó, và tính cả việc framework có tự lấy trung bình gradient hay không. Cắt gradient ở từng microbatch rồi cộng cũng khác với cộng xong mới cắt. Nếu loss của actor chia theo token còn loss của critic chia theo câu, hệ số cân bằng giữa chúng cũng mất nghĩa ban đầu. Mỗi framework, mỗi phiên bản xử lý một kiểu, nên cách chắc nhất là tự thử với hai câu dài ngắn khác nhau như trên.

## HF4.12 | Đọc nhật ký của một bước cập nhật

Khi có chuyện, bạn sẽ mở nhật ký và gặp một loạt con số nghe na ná nhau. Tỉ lệ và phần trăm token bị cắt so actor hiện tại với mô hình đã sinh dữ liệu. KL ước lượng thường cũng so hai mô hình đó. Phí KL thì so với mô hình tham chiếu. Điểm nhiệm vụ đến từ reward model, còn entropy chỉ nói về độ phân tán của policy. Tỉ lệ đẹp trên những token đã sinh không cho biết gì về những chỗ chưa ai đi tới. Sinh dữ liệu mới thường xuyên giúp dữ liệu đỡ cũ, nhưng không sửa được một reward model chấm sai.

Một nhật ký đủ để tìm lỗi gồm có: phiên bản mô hình đã sinh batch và phiên bản đang tính log-xác suất, ID token kèm mặt nạ, log-xác suất của token đã chọn, từng thành phần reward, giá trị cũ, hai cờ, advantage và mức đích, mẫu số của phép trung bình. Tách riêng con số chỉ để **xem** với con số thật sự **có gradient**, nhờ vậy bạn không tính KL hai lần. Cả danh sách này kiểm được bằng tay trên batch hai token, trước khi thuê một GPU nào.

:::far Bỏ critic đi thì còn lại những gì?
[GRPO](lesson:grpo) cho critic nghỉ việc và lấy trung bình điểm của nhóm câu cùng đề làm mốc. Khi đó GAE, $\lambda$, mức đích của critic và cờ nối giá trị đều biến mất, cả câu dùng chung một advantage. Chuyện tự so với chính mình ở HF4.10 thì quay lại, vì trung bình nhóm có chứa câu đang xét; [VR4](lesson:vr-estimators) tính đúng hệ số ấy cho nhóm $G$ câu. Log-xác suất cũ, mặt nạ và mẫu số thì vẫn phải canh như hôm nay.
:::

[[46 code]]
.title HF4 · Hết giờ, baseline và mẫu số
.prompt Tính trước ba thứ: mức đích khi hết giờ và khi kết thúc thật; gradient trung bình với $B=2$, $p=0{,}5$ khi không trừ baseline, khi trừ trung bình cả batch, khi trừ mẫu còn lại; loss trung bình theo token và theo câu. Sau đó đổi cờ `trace` thành 1 và xem advantage của bài sau tràn vào bao nhiêu.
.explain Kết quả là $4{,}6$ và $1$; $0{,}25$, $0{,}125$ và $0{,}25$; $0{,}9$ và $0{,}75$. Gradient được cộng qua mọi khả năng nên là số chính xác, không phải mô phỏng. Hệ số một nửa ở giữa đúng cho các mẫu độc lập của cùng một bài toán.
[[/]]

[[47 summary]]
.items
- Reward model chấm câu đã xong, critic đoán phần thưởng còn lại từ phần đang viết dở. Lệch một token là sai mức đích mà không có báo lỗi.
- Nối giá trị, nối advantage và tính loss dùng ba cờ riêng. Lúc hết giờ thu thập, cờ thứ nhất có thể bằng 1 trong khi cờ thứ hai bằng 0.
- Log-xác suất cũ, reward và mức đích đứng yên suốt các epoch của một batch. Chỉ log-xác suất của actor hiện tại được tính lại.
- Trung bình cả batch làm baseline sẽ thu nhỏ gradient còn $(1-1/B)$. Chia theo token và chia theo câu là hai mục tiêu khác nhau.
[[/]]

[[48 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[49 quiz]]
.qs
Q: Cho $k=[0{,}2;\,-0{,}1]$, $\beta=0{,}5$, và điểm $S=1$ gắn ở EOS cuối. Reward của hai token là gì?
A) $[0{,}1;\,0{,}95]$
*B) $[-0{,}1;\,1{,}05]$
C) $[-0{,}2;\,1{,}1]$
D) $[0{,}9;\,1{,}05]$
>A) Bạn đã cộng $\beta k_t$ thay vì trừ. Phí KL làm reward giảm khi $\pi_{\text{old}}$ cho xác suất cao hơn mô hình tham chiếu.
>C) Bạn đã trừ $k_t$ mà quên nhân $\beta=0{,}5$.
>D) Bạn đã cộng $S$ cho cả hai token. Điểm của reward model chỉ gắn vào token cuối, nhờ ký hiệu $\mathbf 1\{t=T-1\}$.
E: $-\beta k_t$ cho $[-0{,}1;\,+0{,}05]$, rồi cộng $S=1$ vào token cuối, được $1{,}05$. Reward cuối lớn hơn 1 không có gì sai: ở token ấy $k_t$ âm nên phí thành khoản thưởng nhỏ. Lỗi hay gặp là ngược dấu, ra $[0{,}1;\,0{,}95]$.
S: HF4.3

Q: Vẫn ví dụ ấy, $V=[0{,}4;\,0{,}6]$, $\gamma=\lambda=1$, câu kết thúc thật sau token cuối. GAE cho hai token là:
A) $[0{,}1;\,0{,}45]$
B) $[0{,}95;\,1{,}05]$
C) $[-0{,}05;\,0{,}45]$
*D) $[0{,}55;\,0{,}45]$
>A) Đó là hai sai số $\delta_t$, ứng với $\lambda=0$. Với $\lambda=1$, advantage của token đầu còn cộng thêm $\hat A_1$.
>B) Đó là mức đích của critic, $V+\hat A$. Advantage là phần hơn dự đoán, chưa cộng lại $V$.
>C) Bạn quên cộng $V_1=0{,}6$ khi tính $\delta_0$. Token đầu còn bước sau nên cờ $b_0=1$.
E: Sai số từng bước là $\delta_1=1{,}05-0{,}6=0{,}45$ và $\delta_0=-0{,}1+0{,}6-0{,}4=0{,}1$. Cộng dồn từ cuối về được $0{,}55$ cho token đầu. Đừng lẫn với mức đích $[0{,}95;\,1{,}05]$, vốn đã cộng lại $V$.
S: HF4.4

Q: Actor được cập nhật qua nhiều minibatch trên cùng một batch. Thứ gì phải giữ nguyên suốt quá trình đó?
*A) Log-xác suất cũ của token đã chọn, và advantage
B) Log-xác suất của token đã chọn dưới actor hiện tại
C) Tỉ lệ PPO, vì nó đã được tính ở minibatch đầu
D) Không gì cả, tính lại hết theo actor mới cho chắc
>B) Đây chính là thứ phải tính lại mỗi lần. Nó là tử số của tỉ lệ, và là chỗ duy nhất có gradient.
>C) Tỉ lệ đổi theo actor sau mỗi bước. Giữ nó cố định thì phép cắt không còn nhìn thấy actor đã đi bao xa.
>D) Tính lại log-xác suất cũ bằng actor mới thì tỉ lệ luôn bằng 1, và phép cắt mất tác dụng.
E: Log-xác suất cũ và advantage gắn với mô hình đã sinh dữ liệu, nên phải đứng yên. Chỉ log-xác suất dưới actor hiện tại được tính lại. Nếu tính lại cả phần cũ, tỉ lệ luôn bằng 1 và phép cắt vô dụng.
S: HF4.5

Q: Mô hình tự sinh EOS để kết thúc câu. Token này có bị che khỏi loss của actor như padding không?
A) Có, vì EOS không mang theo nội dung chữ nào
B) Có, nhưng nó vẫn nhận điểm $S$ của reward model
*C) Không, vì dừng lại là một quyết định của policy
D) Tùy vào việc reward model có chấm câu đó không
>A) Hành động không cần mang chữ. Mô hình đã chọn EOS với một xác suất, và lựa chọn ấy có thể tốt hoặc dở.
>B) Nó nhận điểm $S$ thật, nhưng chính vì thế nó phải nằm trong loss. Che nó đi thì quyết định dừng không bao giờ được học.
>D) Che hay không phụ thuộc ai chọn token, không phụ thuộc reward model. Policy đã chọn EOS, nên nó là hành động.
E: EOS được policy chọn với một xác suất, nên nó có tỉ lệ, có advantage, và trong ví dụ này còn nhận điểm $S$. Padding, prompt và kết quả công cụ thì không ai chọn, nên mới bị che.
S: HF4.2

Q: Bạn ngừng thu thập khi bài còn dở. Trạng thái kế tiếp vẫn hợp lệ, còn dòng sau trong bộ đệm là một bài mới. Đặt hai cờ thế nào?
A) Nối giá trị $=0$, nối advantage $=1$
*B) Nối giá trị $=1$, nối advantage $=0$
C) Cả hai bằng $0$, vì việc thu thập đã dừng
D) Cả hai bằng $1$, vì bài vẫn còn chưa xong
>A) Bạn đã đảo hai cờ. Phần tương lai của bài cũ có thật nên phải nối giá trị; bài sau là bài khác nên phải cắt advantage.
>C) Dừng thu thập không có nghĩa bài đã hết. Đặt nối giá trị bằng 0 thì mức đích chỉ là $1$ thay vì $4{,}6$.
>D) Bài chưa xong thì đúng, nhưng dòng sau là bài khác. Nối advantage qua đó là cho công trạng của bài mới chảy ngược về.
E: Bài còn dở nên tương lai của nó vẫn đáng tính: $b_t=1$. Nhưng advantage của dòng sau thuộc về bài khác, nối vào là lẫn công trạng: $c_t=0$. Một cờ "xong" duy nhất không làm được cả hai.
S: HF4.9

Q: Hai mẫu độc lập của một bài toán hai lựa chọn, $p=0{,}5$, reward bằng chính hành động ($0$ hoặc $1$). Gradient trung bình khi không trừ gì, khi trừ trung bình cả batch, và khi trừ mẫu còn lại là:
*A) $0{,}25$; $0{,}125$; $0{,}25$
B) $0{,}25$; $0{,}25$; $0{,}25$
C) $0{,}25$; $0$; $0{,}25$
D) $0{,}25$; $0{,}125$; $0{,}125$
>B) Baseline không làm lệch gradient chỉ khi nó không phụ thuộc hành động đang xét. Trung bình cả batch chứa chính mẫu ấy.
>C) Gradient bằng 0 là trường hợp $B=1$, mẫu tự so với chính nó. Với $B=2$, gradient còn $1-1/2$, tức một nửa.
>D) Mẫu còn lại độc lập với hành động đang xét, nên trừ nó không làm lệch gradient. Chỉ trung bình cả batch mới làm mất một nửa.
E: Trung bình cả batch chứa chính mẫu hiện tại nên gradient bị nhân $1-1/B=1/2$, còn $0{,}125$. So với mẫu còn lại thì baseline độc lập với hành động, gradient giữ đủ $0{,}25$.
S: HF4.10

Q: Hai câu dài 2 và 8 token, loss trung bình mỗi câu là $0{,}5$ và $1$. Trung bình theo token và trung bình của hai trung bình lần lượt là:
A) $0{,}75$ và $0{,}9$
B) $0{,}75$ và $0{,}75$
C) $0{,}9$ và $1{,}5$
*D) $0{,}9$ và $0{,}75$
>A) Bạn đã đảo hai cách. Theo token thì câu dài 8 token nặng hơn, kéo kết quả về gần $1$.
>B) Đó là kết quả khi mỗi máy tự lấy trung bình rồi trung bình hai máy. Theo token phải nhân mỗi loss với số token của câu.
>C) $1{,}5$ là tổng hai trung bình. Còn phải chia cho 2 câu.
E: Theo token: $(2\times0{,}5+8\times1)/10=0{,}9$. Theo câu: $(0{,}5+1)/2=0{,}75$. Cả hai đều chính đáng, nhưng nếu bạn muốn cách đầu mà mỗi máy tự lấy trung bình, bạn sẽ nhận $0{,}75$ mà không hay biết.
S: HF4.11

Q: Chép nguyên reward model sang làm critic. Đầu ra của nó đã là giá trị đúng cho từng phần đang viết dở chưa?
A) Rồi, vì cả hai đều đọc chữ và cho ra một số
B) Rồi, nếu nó dùng chung thân mô hình với actor
*C) Chưa, vì critic đoán reward còn lại theo policy
D) Chưa, vì critic chỉ được đọc câu trả lời đã xong
>A) Cùng kiến trúc không có nghĩa cùng câu hỏi. Reward model chấm câu đã xong, critic đoán phần còn lại từ chỗ đang viết dở.
>B) Dùng chung thân chỉ chia sẻ đặc trưng. Đáp án đúng của critic vẫn phụ thuộc policy, và phải học từ mức đích riêng.
>D) Bạn đã đảo hai vai. Reward model đọc câu đã xong; critic đọc phần đang viết dở, trước khi token $a_t$ xuất hiện.
E: Critic đoán tổng reward còn nhận được, kể cả phí KL, nếu policy hiện tại viết tiếp. Policy đổi thì đáp án ấy đổi, còn điểm của reward model thì không. Chép trọng số chỉ cho một điểm khởi đầu.
S: HF4.8

Q: Reward lưu trong batch đã trừ trọn phí KL. Có người thêm nguyên phí ấy vào loss nữa. Bạn cần nhắc điều gì?
A) Không sao, giá trị KL như nhau thì gradient như nhau
*B) Phí KL có thể bị tính hai lần, cần xem lại hệ số
C) Không sao, vì KL nằm trong reward không có gradient
D) Nên bỏ KL khỏi reward, vì nó đẩy reward cuối quá 1
>A) Cùng giá trị nhưng đi vào gradient theo hai đường khác nhau: qua hàm score ở reward, trực tiếp ở loss. Cộng cả hai là siết mạnh hơn dự định.
>C) Reward không được đạo hàm trực tiếp, nhưng nó vẫn đẩy policy qua advantage. KL trong reward vẫn có tác dụng.
>D) Reward cuối vượt 1 chỉ vì $k_t$ âm ở một token, không có gì sai. Vấn đề ở đây là tính KL hai lần.
E: KL trong reward đi vào gradient qua hàm score, KL trong loss đi vào trực tiếp. Thêm cả hai với đủ hệ số sẽ siết mạnh hơn dự định. Hãy chọn một chỗ đặt KL, và ghi riêng con số chỉ để xem với con số có gradient.
S: HF4.3
[[/]]
