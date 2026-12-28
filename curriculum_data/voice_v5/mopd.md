@lesson mopd | 6 | MOPD: Từ một thầy đến nhiều thầy · Research Edition
@sig frameworkmap.meaning.p.analogy.h3.p.cards2.anim.conceptlab.h3.p.fig.p.ol.viz.mathdeep.code.h3.p.p.h3.ul.h3.p.h3.mathdeep.code.p.anim.h3.p.h3.cards2.p.h3.ul.h3.p.ul.warn.reflist.summary.reflist.note.note.p.reflist.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.quiz
@title
MOPD: một học trò, nhiều người thầy
@short
MOPD: nhiều thầy, một trò
@lede
Một thầy giỏi toán, một thầy giỏi code, một thầy giỏi trò chuyện. Học lần lượt từng thầy thì học thầy sau lại quên thầy trước. Nếu học cả ba cùng lúc, mỗi bài hỏi đúng một thầy, liệu trò có giữ được tất cả?
@studio
- Giải thích cho một bạn mới học: vì sao huấn luyện lần lượt theo từng teacher có thể làm student quên, và MOPD đổi cách học ấy thế nào.
- Viết mục tiêu MOPD trên những câu do student tự viết. Chỉ rõ: ai chọn teacher, dùng KL chiều nào, các lĩnh vực được cộng với trọng số bao nhiêu, và cần điều kiện gì để công thức đúng.
- Bạn thấy điểm code giảm sau khi thêm teacher toán. Hãy lập bảng so Open-MOPD, TrustMOPD, UP-MOPD và $\Delta$-MOPD: mỗi phương pháp nghi ngờ nguyên nhân nào, và thí nghiệm nào giúp bạn phân biệt chúng?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Các phòng lab thường huấn luyện ra nhiều phiên bản giỏi từng việc, rồi phải gộp chúng về một mô hình duy nhất để phục vụ người dùng. MOPD làm việc đó bằng distillation trên những câu do chính student viết. Bài này cho bạn thấy cơ chế, các biến thể hay bị lẫn với nhau, và cách kiểm tra xem năng lực có thật sự được gộp hay không.
.learn
- Viết ra một bản thỏa thuận cho việc gộp: có những lĩnh vực nào, trọng số thật là bao nhiêu, điểm nào không được phép giảm.
- Phân biệt bốn cách dùng nhiều teacher: chọn một thầy cho mỗi prompt, trộn xác suất, cộng loss, và chọn một thầy cho cả câu.
- Giải thích vì sao các teacher bổ sung cho nhau chưa có nghĩa là student sẽ học được hết.
- Phân biệt bốn kiểu "teacher là chính mình": bản đóng băng, bản vòng trước, trung bình trượt, và bản đang học.
- Tách hai câu hỏi: giỏi từng việc, và làm được nhiều việc trong cùng một bài.
.pre Bài 3 về OPD với một teacher; KD3 về các cách trộn teacher; bài 4 về hai chiều KL; TM1 khi dữ liệu do phiên bản khác sinh ra.
.next MI1–MI3 đi sâu vào việc gộp năng lực, bài 7–10 là các hệ thống thật, MR3–MR14 là các hướng nghiên cứu. OV6 về router teacher.
[[/]]

Ở bài 3, student viết câu trả lời rồi một teacher chấm từng token. MOPD, viết tắt của multi-teacher on-policy distillation, giữ nguyên vòng ấy và thay một teacher bằng cả một nhóm. Mỗi prompt thường được gửi tới teacher hợp với lĩnh vực của nó. Nếu các teacher cùng xuất phát từ một mô hình và dùng chung tokenizer, việc đối chiếu token trở nên dễ hơn nhiều. Chi phí thì vẫn còn: phải chạy nhiều teacher, phải truyền logit, và mọi lĩnh vực vẫn cùng kéo trên một bộ tham số.

:::analogy Nhiều gia sư, một học sinh
Mỗi gia sư giỏi một môn, và học sinh được học xen kẽ các môn trong tuần để đỡ quên. Nhưng thời gian học có hạn, trí nhớ có hạn, và hai gia sư đôi khi dạy hai cách trái nhau. Học xen kẽ giúp giảm quên, chứ không hứa là mọi thứ đều vào đầu. MR3–MR9 và KD3–KD5 nói về từng giới hạn này.
:::

## 6.1 | Dùng MOPD để làm gì trong cả quá trình huấn luyện?

Cùng một kỹ thuật có thể phục vụ hai mục đích khác nhau, tùy nó đứng ở đâu. Đặt ở cuối, nó gộp các bản chuyên môn thành một mô hình. Đặt ở giữa, nó giúp mô hình lấy lại những gì đã phai trước khi học chuyên sâu tiếp. Vị trí cho biết ý định; có đạt được hay không thì phải nhìn vào điểm từng lĩnh vực.

[[6 cards2]]
.cards
- Hợp nhất ở giai đoạn cuối :: Các bản chuyên môn được huấn luyện xong, rồi một bước cuối gộp chúng vào một student. Khóa học đọc các báo cáo của MiMo, GLM, DeepSeek và Kimi theo góc nhìn này. Hãy xem điểm từng lĩnh vực để biết gộp thành công tới đâu.
- Ổn định giữa chừng :: Giữa hai giai đoạn, student học lại từ các teacher để khôi phục những kỹ năng đã yếu đi, rồi mới chuyên sâu tiếp. Nemotron là ví dụ trong khóa. Cần ghi rõ lịch học lại và cách đo từng nhiệm vụ.
[[/]]

[[7 anim]]
% scene=opdloop id=anim-mopd-1
.lens Theo dõi ai viết và ai chấm. Khi có nhiều teacher, chỉ thêm một câu hỏi trước bước chấm: prompt này gửi cho thầy nào?
[[/]]

[[8 conceptlab]]
% model=teacher_mix id=mopd-lab-1
.lens Trộn hai teacher bằng trung bình cộng hoặc trung bình nhân. Kéo trọng số và tìm một token mà hai cách cho hai xác suất rất khác nhau.
[[/]]

## 6.2 | Năm hệ thống, năm cách làm

Bài tổng hợp của Yumo Xu đặt năm hệ thống cạnh nhau theo điểm xuất phát, nhóm teacher, nguồn prompt, vị trí trong quá trình huấn luyện và cách ước lượng loss. Trước khi đọc bảng, hãy bỏ ý nghĩ rằng "MOPD" là một công thức duy nhất. Năm hàng của bảng có mục tiêu và lịch học khác nhau. Khi cần một con số của hệ thống nào, bạn hãy mở báo cáo kỹ thuật của chính hệ thống đó.

[[11 fig]]
% id=modeltable
[[/]]

Bảng khá nhiều cột. Bạn chỉ cần mang ba câu hỏi sang các bài sau:

1. **Nhóm teacher được lập ra sao?** MiMo trộn các *loại* teacher, GLM-5 nối các *giai đoạn* huấn luyện, Nemotron trộn các *năng lực*, DeepSeek tăng *số lượng*, còn Kimi xếp thành lưới *lĩnh vực và mức nỗ lực*.
2. **MOPD đứng ở đâu?** Bốn hệ thống đặt ở cuối, riêng Nemotron đặt ở giữa.
3. **Có gì thêm vào tín hiệu của teacher?** MiMo cộng thêm reward theo kết quả. Kimi cắt ngưỡng reward. GLM-5 và Nemotron dùng mặt nạ kiểu IcePop. DeepSeek tính reverse KL trên cả từ điển.

[[14 viz]]
% id=mopd
[[/]]

[[15 mathdeep]]
% công thức (giữ nguyên): \widehat A_{i,t}=\operatorname{sg}\!\left[\log q_{\tau(x_i)}(y_{i,t}|h_{i,t})-\log p_{\bar\theta}(y_{i,t}|h_{i,t})\right],\qquad \tau:x\mapsto\{1,\ldots,K\}.
.name Điểm của một token khi mỗi prompt chỉ hỏi một thầy
.read
- \tau(x) :: Quy tắc chọn thầy theo prompt, thường dựa vào nhãn lĩnh vực. Student không tự động biết mình đang được thầy nào chấm.
- q_{\tau(x)} :: Teacher được chọn chấm đúng token mà student đã viết, tại đúng tiền tố đó. Teacher đứng đầu bảng xếp hạng vẫn có thể chấm sai ở một tiền tố lạ.
- p_{\bar\theta} :: Một bản chụp của student, giữ cố định để tính điểm. Khi nào chụp lại là một phần của công thức huấn luyện.
- K :: Số teacher trong nhóm. Thêm thầy chưa chắc thêm kiến thức mới, và chưa chắc student học được.
.whole Mỗi token nhận điểm bằng log-xác suất của teacher trừ log-xác suất của student. Điểm dương nghĩa là thầy muốn token ấy xuất hiện nhiều hơn. Đây là tín hiệu tại từng vị trí trên những câu đã viết; gradient của KL trên cả câu còn thêm phần do tiền tố thay đổi. Trộn nhiều teacher hoặc cho router học được thì cần một công thức khác.
.intuition Khi các thầy dùng chung tokenizer, ta so được từng token một cách trực tiếp. Nhưng thầy vẫn có thể sai, trọng số giữa các lĩnh vực vẫn có thể lệch, và student vẫn có thể không đủ sức. KD3 so các cách trộn teacher.
.origin Ma và cộng sự trình bày MOPD chọn thầy theo prompt, với một bản dùng policy gradient và một bản chỉ dùng top-k. Báo cáo MiMo kết hợp OPD với reward theo kết quả. Muốn cắm công thức này vào một trainer RL có sẵn, hãy xem KD2 và OD1 về các giả định đi kèm.
[[/]]

[[16 code]]
.title Mỗi lĩnh vực hỏi đúng thầy của mình
.prompt Có log-xác suất của vài token đã chọn, do student và do teacher toán hoặc teacher code chấm. Trước khi chạy, hãy lấy teacher trừ student ở từng token và khoanh những token mà thầy muốn student viết ít đi. Rồi nghĩ xem: nếu đưa đoạn này vào PyTorch, phép tách khỏi gradient phải đặt ở đâu?
.explain Kết quả là $[0{,}5;\,-0{,}4;\,0{,}1]$ cho toán và $[0{,}5;\,-0{,}2]$ cho code. Số âm là chỗ student tự tin hơn thầy, và tín hiệu dạy sẽ kéo xuống. NumPy không có gradient nên chưa cần tách gì cả. Trong trainer thật, điểm này phải được tách khỏi gradient, kèm mặt nạ, mẫu số và phần hiệu chỉnh khi dữ liệu do phiên bản khác sinh ra.
[[/]]

## 6.3 | Vì sao phải học nhiều thầy cùng lúc?

Hình dung một chiếc bập bênh. Bạn huấn luyện thêm cho mô hình giỏi toán, điểm toán lên, rồi phát hiện mô hình làm theo yêu cầu của người dùng kém đi. Sửa lại phần ấy thì toán tụt. Nhiều nhóm gặp chuyện này, nhưng mức độ tùy dữ liệu, reward, mô hình và cách huấn luyện. Đừng biến nó thành định luật kiểu "RL với đáp án kiểm chứng được luôn làm suy luận ngắn lại" hay "RLHF luôn làm hỏng khả năng làm theo yêu cầu".

MOPD tránh bập bênh bằng cách giữ lại từng bản chuyên môn làm teacher, thay vì ghi đè bản này lên bản kia. Student học từ tất cả, trên một hỗn hợp prompt của mọi lĩnh vực. Vì student tự viết câu, lời góp ý rơi đúng vào những tình huống student hay gặp. Dù vậy, chẳng có gì buộc student ở gần điểm xuất phát, hay buộc nó giữ mọi kỹ năng. Các teacher cùng gốc sau khi chuyên sâu cũng có thể đã rời nhau khá xa. Bạn vẫn phải đo: mỗi lĩnh vực có đủ prompt không, kỹ năng cũ còn không, và những bài cần nhiều kỹ năng cùng lúc thì sao.

## 6.4 | "Nhiều thầy" trong thực tế nghĩa là gì?

Nghe "nhiều thầy", ta dễ tưởng tượng cả hội đồng cùng chấm từng token. Ba hệ thống dưới đây không làm vậy:

- **MiMo-V2-Flash:** mỗi prompt có nhãn lĩnh vực, và nhãn đó **chọn đúng một teacher** để chấm mọi token của câu trả lời. Các thầy chỉ gặp nhau một cách gián tiếp, trong cùng một batch có prompt của nhiều lĩnh vực.
- **GLM-5:** prompt lấy từ chính tập RL đã dùng để huấn luyện từng teacher. Việc chọn thầy vì thế diễn ra ngầm: mỗi prompt đi cùng giai đoạn đã từng huấn luyện trên nó.
- **Kimi K3:** chín teacher xếp thành lưới gồm ba lĩnh vực và ba mức nỗ lực suy luận. Mỗi truy vấn được rút ngẫu nhiên một lĩnh vực và một mức nỗ lực.

## 6.5 | Khi thầy là chính mình

Trong danh sách teacher đôi khi có một cái tên lạ: "Self". Student học từ chính nó, thường là để giữ lại những gì đã biết. Nhưng có bốn kiểu "chính mình", và chúng hoạt động khác hẳn nhau: bản đóng băng lúc đầu, bản của vòng trước, bản trung bình trượt (EMA), và chính student đang học.

Kiểu cuối cùng cho tín hiệu bằng $0$: cùng trọng số, cùng đầu vào thì chẳng còn gì để dạy. EMA thì đi theo student một cách chậm rãi, nên lâu dần nó cũng quên điểm xuất phát. Chỉ bản đóng băng mới giữ nguyên lời dạy ban đầu, và cũng chỉ giữ ở những lĩnh vực mà bạn thật sự đưa prompt vào. Khi đọc một báo cáo có teacher Self, hãy tìm xem nó là kiểu nào và cập nhật lúc nào. Mục 6.14 làm một ví dụ bằng số.

## 6.6 | Trò có thể vượt thầy không?

Chỉ bắt chước thì student giỏi lắm cũng bằng thầy, ít nhất theo thước đo mà loss dùng. Muốn đi xa hơn, ta cần một tín hiệu khác, chẳng hạn reward từ một bộ kiểm tra đáp án. Cộng hai tín hiệu lại, ta gặp đúng bài toán reward trừ KL ở KL2.5 và HF3, chỉ khác là mốc tham chiếu bây giờ là teacher.

[[25 mathdeep]]
% công thức (giữ nguyên): \max_{\pi}\left\{\alpha\,\mathbb E_{y\sim\pi}[R(y)]-D_{\mathrm{KL}}(\pi\Vert\pi_T)\right\}\quad\Longrightarrow\quad\pi^*(y)\propto\pi_T(y)e^{\alpha R(y)}
.name Bắt chước thầy, nhưng nghiêng về phía làm đúng
.read
- \alpha\,\mathbb E_{y\sim\pi}[R(y)] :: Reward trung bình của student, nhân với trọng số $\alpha$. $R$ cố định, không đổi theo student.
- D_{\mathrm{KL}}(\pi\Vert\pi_T) :: Giá phải trả khi đi xa khỏi teacher. Nó vô hạn nếu student dùng câu mà teacher cho xác suất $0$.
- \pi_T(y)e^{\alpha R(y)} :: Lấy phân phối của teacher, nhân mỗi câu với một hệ số tăng theo reward, rồi chuẩn hóa lại.
.whole Nếu teacher và reward cố định, tổng chuẩn hóa hữu hạn, và ta được chọn mọi phân phối có thể, thì nghiệm có dạng gọn như trên: giữ gu của thầy, tăng xác suất cho những câu được điểm cao. Một trainer thật với clip và chuẩn hóa riêng chỉ khớp với bài toán này khi cả hai phần dùng đúng gradient của cùng một mục tiêu. Riêng OPD trên cả câu còn cần phần tín hiệu của các bước sau.
.intuition Với $\alpha=0$, nghiệm là chính teacher. Tăng $\alpha$, student nghiêng dần về câu có reward cao, tốt hay xấu còn tùy reward có đúng không. Không có gì bảo đảm student giữ mọi điểm mạnh của thầy đồng thời sửa hết lỗi của thầy.
.origin Hệ số $\alpha$ ở đây đứng trước reward, nên nó là nghịch đảo của $\beta$ trong HF3. MiMo-V2-Flash §4.4 Eq.9 cộng advantage của OPD với advantage của mô hình chấm kết quả (ORM). Khi có clip, chia theo token hoặc chuẩn hóa reward, kết quả không nhất thiết trùng với nghiệm lý tưởng này.
[[/]]

[[26 code]]
.title Bài toán một bước: reward kéo student qua mặt thầy
.prompt Chỉ có bốn lựa chọn. Teacher cho $(0{,}60;\,0{,}30;\,0{,}05;\,0{,}05)$, và lựa chọn đầu là đáp án đúng, được reward $1$; các lựa chọn khác được $0$. Trước khi chạy, hãy dùng $\pi^*\propto\pi_Te^{\alpha R}$ tính xác suất của đáp án đúng khi $\alpha=0$, $1$ và $2$.
.explain Lý thuyết cho $0{,}600$, $0{,}803$ và $0{,}917$. Student huấn luyện bằng score gradient cũng dừng ở đúng ba số ấy sau 3000 bước. Baseline trong mã là reward trung bình tính chính xác từ student hiện tại. Nếu thay bằng trung bình của chính batch đang dùng, phần gradient của reward sẽ nhỏ đi theo hệ số $1-1/n$. Bài toán bốn lựa chọn này giúp bạn thấy cơ chế, còn hiệu quả trên một LLM thật là chuyện phải đo.
[[/]]

[Bảng 7 của báo cáo MiMo-V2-Flash](https://arxiv.org/html/2601.02780v2) so student sau MOPD với teacher tốt nhất ở từng benchmark. Student cao hơn ở 8 trên 12 benchmark và thấp hơn ở 4. Chênh lệch lớn nhất là $+4{,}1$ điểm ở Arena-Hard Hard Prompt và $-6{,}3$ điểm ở BrowseComp. Đây là số liệu các tác giả báo cáo cho thiết lập của họ, khóa học chưa chạy lại. Trò có thể vượt thầy ở nơi này và thua thầy ở nơi khác, nên đừng đọc bảng bằng một con số trung bình.

[[28 anim]]
% scene=route id=anim-mopd-2
.lens Hình vẽ router của MoE, chia từng token cho các expert. MOPD cũng cần một quy tắc chia, nhưng chia cả prompt cho các teacher. Nếu quy tắc dồn hết việc cho một thầy, các thầy còn lại dạy được gì?
[[/]]

## 6.7 | Người giỏi nhất có phải người dạy tốt nhất?

Cũng trong Bảng 7 ấy, teacher đạt điểm cao nhất là bản RL ở 6 hàng, bản Self ở 5 hàng và bản SFT ở 1 hàng. Rất dễ đọc thành "bản RL là người thầy tốt nhất". Nhưng bảng chỉ cho biết ai **làm bài** giỏi nhất. Dạy giỏi là chuyện khác: teacher phải đưa ra lời góp ý có ích tại những tiền tố mà student viết, kể cả những tiền tố vụng về mà chính teacher không bao giờ viết ra.

Muốn biết ai dạy tốt, bạn cần cho mọi teacher chấm trên cùng một tập tiền tố của student, rồi đo student tiến bộ bao nhiêu sau khi học, tính cả chi phí gọi teacher. Có vài giả thuyết để giải thích một thầy giỏi mà dạy kém: thầy quá tự tin, văn phong quá khác student, hoặc gán xác suất gần $0$ cho những cách viết của student. Bảng 7 chưa cho biết giả thuyết nào đúng.

## 6.8 | Nhìn lại vị trí và quy mô

Các hệ thống trong khóa khác nhau ở vị trí của MOPD và ở quy mô nhóm teacher:

[[32 cards2]]
.cards
- Hợp nhất ở cuối :: Mục tiêu là gộp mọi bản chuyên môn vào một mô hình. Đọc từng benchmark để thấy năng lực nào còn, năng lực nào giảm; đứng ở cuối không có nghĩa là mọi đỉnh cao đều được giữ.
- Ổn định giữa chừng :: Student học lại từ các bản cũ trước khi chuyên sâu tiếp. Bản cũ nào làm thầy, trộn lĩnh vực ra sao, đo kỹ năng cũ bằng gì sẽ quyết định nó giữ được những hành vi nào.
- Quy mô lớn :: DeepSeek-V4 dùng hơn 10 teacher và KL trên cả từ điển, nên cần hạ tầng riêng để lập lịch cho teacher và để việc sinh câu không đổ vỡ khi một máy hỏng.
- Lưới lĩnh vực và nỗ lực :: Kimi K3 có 9 teacher RL cho 3 lĩnh vực và 3 mức nỗ lực suy luận. Tín hiệu là log-tỉ số tại token đã lấy mẫu, có cắt ngưỡng.
[[/]]

Điểm chung của chúng là student tự viết câu, teacher góp ý, và mục tiêu là gộp năng lực. Còn lại thì mỗi nơi một kiểu: đích được dựng thế nào, KL chiều nào, cắt ngưỡng ra sao, có đủ xác suất cho mọi token không, lịch gọi teacher và reward thêm vào. Vì vậy khi ai đó nói "chúng tôi dùng MOPD", câu hỏi tiếp theo nên là: MOPD kiểu nào?

## 6.9 | Những điều chưa ai trả lời xong

- **Bao nhiêu thầy là đủ?** Thêm teacher thì thêm lựa chọn, và thêm máy phải chạy. Một thầy mới đáng giá bao nhiêu còn tùy thầy ấy biết gì mà các thầy cũ chưa biết, student học được bao nhiêu phần, và tốn bao nhiêu. Tăng $K$ chưa chắc đã tốt hơn.
- **Teacher chỉ có API thì sao?** Cách dùng log-tỉ số cần xác suất teacher cho token được hỏi. KL đầy đủ còn cần cả phân phối. Nếu teacher chỉ trả về chữ, ta phải nghĩ ra cách học khác.
- **Thầy và trò cùng tiến hóa?** Student sau khi gộp lại có thể được huấn luyện chuyên sâu để thành các teacher mới, mạnh hơn, rồi lặp lại. Qua nhiều thế hệ, lợi ích cộng dồn hay cạn dần? Đây là câu hỏi phải trả lời bằng thí nghiệm.

## 6.10 | Khi gộp mà vẫn mất

Open-MOPD nghiên cứu chính chỗ đau này trong một benchmark mà mỗi prompt đã biết đúng teacher của nó. Dù vậy, các năng lực vẫn tiến bộ không đều. Nhóm tác giả phân tích ba thứ: mỗi lĩnh vực chiếm bao nhiêu token, lĩnh vực nào tiến nhanh hơn, và lời góp ý nào đã cũ. Bạn có thể dùng ba điểm này như danh sách kiểm tra cho hệ thống của mình; nguyên nhân chính ở nơi khác có thể khác. Mỗi bài dưới đây theo một nghi vấn:

- MR3: cách lấy trung bình loss, tỉ lệ token, reward cũ và sự mất cân bằng giữa các năng lực.
- MR4: chọn thầy theo prompt, chỉ học từ câu đã kiểm chứng đáp án, và độ tin cậy ở từng token.
- MR5: gradient hai lĩnh vực xung đột, và vì sao bước đi của AdamW lại kể câu chuyện khác.
- MR6: học theo đích cuối cùng của teacher, hay chỉ học phần teacher đã thay đổi so với gốc.
- MR9: so sánh các phương pháp cho công bằng, kèm thống kê.

:::warn Các kết quả này còn rất mới
Bằng chứng cho những phương pháp công bố năm 2026 còn gắn với vài benchmark cụ thể. Hãy coi chúng là ý tưởng để thử, chưa phải lời giải cho mọi lĩnh vực.
:::

[[40 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[41 summary]]
.items
- MOPD là cách tổ chức cho một student học từ nhiều teacher trên những câu nó tự viết. Tên gọi chưa nói lên loss, cách chọn thầy hay ngân sách.
- Chọn một thầy cho mỗi prompt, trộn trung bình cộng, trộn trung bình nhân, và chọn thầy cho cả câu cho ra những đích khác nhau.
- Teacher "chính mình" có bốn kiểu, và chỉ bản đóng băng giữ nguyên lời dạy ban đầu. Kỹ năng cũ còn hay mất thì phải đo ở đúng lĩnh vực đó.
- Teacher điểm cao, teacher bổ sung cho nhau, và student học được là ba chuyện khác nhau. MI2 có một ví dụ nhỏ tính được bằng tay.
- Giỏi từng việc chưa có nghĩa là làm được bài cần nhiều việc cùng lúc. Báo điểm từng lĩnh vực và những điểm không được phép giảm, đừng chỉ báo loss gộp.
[[/]]

[[42 reflist]]
% khối giữ nguyên, không sửa
[[/]]

:::note Ba hướng để đọc thêm
MR12 dùng soft prompt để tạo teacher cho từng nhiệm vụ. MR13 cho thấy danh sách top-K của teacher có thể thiếu đúng token quyết định, dù phần xác suất giữ lại rất cao. MR14 đổi hẳn loss sang Concrete Score Distillation. Mỗi hướng cần được so với những phương pháp cơ bản bằng thí nghiệm riêng.
:::

:::note RLCR khác MOPD
Trong **RLCR** (MR15), nhiều bản của cùng một policy hợp tác và cùng nhận *một reward chung cho cả nhóm*; không ai cung cấp logit làm thầy. Trong **MOPD**, một student học từ phân phối của nhiều teacher trên những câu nó tự viết. Phân biệt rõ hai thứ trước khi nghĩ tới chuyện kết hợp.
:::

Muốn hiểu kỹ toán của việc trộn teacher, bạn đọc [KD3](lesson:kd-mixtures): trung bình cộng, trung bình nhân, và trộn ở mức cả câu. [KD4](lesson:kd-contracts) nói về teacher "chính mình", ngữ cảnh và cache. [KD5](lesson:kd-capacity) giải thích vì sao có những thứ student không học nổi dù học đúng cách.

[[46 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[KD6 · BinaryOPD và C-MOPD](lesson:paper-kl-free-opd) đọc một bài báo đi theo hướng khác: chỉ dùng dấu của log-tỉ số, thử bỏ những token bất đồng mạnh, và để các teacher phủ quyết khi không đồng thuận. Bài ấy cũng nói rõ thí nghiệm mới phủ tới đâu.

## 6.11 | Thầy kéo một hướng, reward kéo hướng khác

Mục 6.6 cộng lời thầy với reward như thể hai bên luôn hợp tác. Ta thử một trường hợp chúng cãi nhau. Tại một tiền tố có hai lựa chọn, student cho $p(A)=1/4$, teacher cho $q(A)=3/4$. Điểm của thầy là $\log(q/p)$: bằng $\ln3$ ở A, $-\ln3$ ở B. Gradient theo logit của A bằng $p(1-p)$ nhân hiệu hai điểm, tức $\frac3{16}\times2\ln3=\frac38\ln3\approx0{,}411980$, muốn tăng A. Nhưng nhiệm vụ lại thưởng cho B: $R(A)=0$, $R(B)=1$. Gradient của reward theo logit A là $-p(1-p)=-0{,}1875$, muốn giảm A.

Cộng hai hướng với trọng số $\lambda$ cho phần bắt chước, ta được $-0{,}1875+\lambda\times0{,}411980$. Với $\lambda=0{,}5$, tổng là khoảng $+0{,}01849$: A vẫn tăng nhẹ, dù reward muốn điều ngược lại. Nếu reward ở đây là đúng thì thầy đang dạy sai, và lời dạy sai ấy thắng. Ở ví dụ khác, chính thầy lại giữ student khỏi chạy theo một reward lỗi. Điều nên làm là đo hai hướng này trên hệ thống thật trước khi gọi phần bắt chước là "neo giữ kỹ năng". Nếu bạn có clip, chuẩn hóa theo nhóm, hay cách chia khác nhau giữa hai phần loss, hãy tính lại bằng đúng công thức đang chạy.

## 6.12 | Thỏa thuận trước, công thức sau

Nhiều dự án bắt đầu bằng việc chọn loss. Nên bắt đầu sớm hơn một bước: gồm những lĩnh vực nào, prompt của mỗi lĩnh vực lấy từ đâu, teacher là ai, chọn thầy theo prompt hay theo câu, student được thấy những gì? Gọi $L_d$ là loss của lĩnh vực $d$. Loss gộp $\sum_dw_dL_d$ chỉ trả lời đúng câu hỏi mà bộ trọng số đã đặt ra. Và trọng số thật có thể khác trọng số bạn viết trong cấu hình: nếu lĩnh vực $d$ được rút với xác suất $\rho_d$ rồi nhân hệ số $\lambda_d$, hệ số thật là $\rho_d\lambda_d$. Đó là khi loss được lấy trung bình riêng theo từng lĩnh vực; nếu lấy trung bình trên mọi token thì độ dài câu cũng tham gia vào trọng số.

[MI1](lesson:mi-objectives) có một ví dụ rất gọn. Nhiệm vụ A muốn $\theta=1$, nhiệm vụ B muốn $\theta=-1$, hai loss dạng bình phương. Trọng số bằng nhau đưa tới $\theta=0$, loss của mỗi bên là $1$. Đó là một thỏa hiệp công bằng, và cả hai thầy đều không hài lòng. Loss gộp giảm không cho bạn biết lĩnh vực nào đang mất. Vì vậy hãy ghi riêng loss bắt chước, điểm từng lĩnh vực, lĩnh vực tệ nhất và những mức điểm không được phép tụt xuống dưới.

## 6.13 | Trộn thầy ở đâu thì ra kết quả ấy

"Kết hợp các thầy" có ít nhất bốn nghĩa. Chọn một thầy cho mỗi prompt thì mỗi câu chỉ nghe một người. Cộng các forward KL có trọng số tại một tiền tố thì đích chung là trung bình cộng của các teacher. Cộng các reverse KL thì đích chung là trung bình nhân đã chuẩn hóa, với điều kiện các teacher cùng gán xác suất dương cho những token cần xét. Còn nếu rút một thầy cho cả câu, thì khi câu dài dần, tiền tố đã viết hé lộ ta đang nghe thầy nào, và trọng số của các thầy đổi theo từng token. Lab ở đầu bài chỉ so hai cách trộn cộng và nhân tại một tiền tố. Nó không mô phỏng việc chọn thầy theo prompt, và không huấn luyện student.

:::slow Hai thầy, ba câu trả lời
Thầy một chia đều cho X và Y. Thầy hai chia đều cho X và Z. Trung bình cộng cho X $1/2$, Y và Z mỗi bên $1/4$: ai được một thầy ủng hộ cũng có phần. Trung bình nhân cho Y và Z số $0$, vì mỗi câu bị một thầy cho $0$, và X nhận hết. Còn chọn một thầy theo prompt thì student trả lời hệt thầy một ở đề loại này, hệt thầy hai ở đề loại kia, không pha trộn gì.
:::

Một chi tiết dành cho người tự cài đặt. Khi quy tắc chọn thầy, hoặc phân phối các tiền tố, phụ thuộc vào $\theta$, thì có những số hạng từng là hằng số nay không còn là hằng số, và chúng góp vào gradient. Đừng bỏ chúng đi theo thói quen. [KD3](lesson:kd-mixtures) suy từng cách trộn, [OD1](lesson:od-sequence-gradients) so gradient tại một vị trí với gradient trên cả câu, trên một cây nhỏ tính được chính xác.

## 6.14 | Cùng gốc thì có gần nhau không?

Các teacher sinh ra từ một checkpoint chung nên dễ so token và dễ dùng chung hạ tầng. Nhưng sau vài đợt RL khác nhau, chúng có thể đã đi rất xa nhau. Hãy đo khoảng cách ấy trên cùng một tập tiền tố của student.

Giờ quay lại bốn kiểu "chính mình" ở mục 6.5, với một đồng xu có logit $z$. Mốc ban đầu cho $q_0(A)=0{,}8$, tức $z_0=\ln4$. Giả sử student trôi đi và dừng ở $p(A)=0{,}2$, tức $z=-\ln4$. Mốc đóng băng vẫn nói $0{,}8$. Còn mốc EMA thì mỗi bước lấy trung bình với student, tỉ lệ $1/2$. Logit của nó thành $0$, rồi $-\ln2$, tức xác suất $1/2$, rồi $1/3$, và dần dần về $0{,}2$. Sau vài bước, EMA đã đồng ý với student rằng $0{,}2$ là đúng. Nó giữ nhịp thay đổi cho êm, chứ không giữ điểm xuất phát. (Đây là trung bình trên logit của đồng xu; với mạng nơ-ron, EMA lấy trung bình tham số, không phải trung bình xác suất.)

Kiểu thứ tư, student đang học tự làm thầy cho mình, cho log-tỉ số bằng $0$ ở mọi token nên không dạy gì. Muốn giữ một hành vi cũ, bạn cần một mốc khác với hiện tại. Và phải hỏi mốc ấy ở đúng chỗ: nếu mọi prompt đều thuộc lĩnh vực mới, KL thấp ở đó chưa nói gì về kỹ năng cũ. [MR8](lesson:mr8) đo việc giữ kỹ năng, độ phủ của dữ liệu ôn lại, và chất lượng khi triển khai thật.

:::far Mốc biết đi không phải lúc nào cũng xấu
Bản đóng băng và bản vòng trước chính là mốc đứng yên và mốc biết đi ở [KL2](lesson:kl-trust-geometry): một bên giữ bạn gần điểm xuất phát, một bên chỉ hãm tốc độ. EMA nằm ở giữa. Còn trong [DQN](lesson:rl-dqn), target network cũng được trộn dần từ mạng đang học, và ở đó việc mốc đi theo lại là điều ta muốn, vì đích cần tốt dần lên. Chọn kiểu mốc nào tùy bạn cần nó nhớ quá khứ hay chỉ cần nó đỡ giật.
:::

## 6.15 | Chọn thầy bổ sung, đừng chỉ chọn thầy giỏi

Bạn đã có thầy A, và được chọn thêm một thầy. B đúng 6 trên 8 bài, C chỉ đúng 4 trên 8. Chọn B, đương nhiên? [MI2](lesson:mi-teacher-complementarity) cho xem chi tiết: A và B cùng đúng sáu bài đầu, giống hệt nhau. C đúng ít hơn nhưng giải được hai bài mà A lẫn B đều bó tay. Cặp A với B phủ được $6/8$ bài, cặp A với C phủ đủ $8/8$. Nếu để cả ba bỏ phiếu theo đa số thì vẫn chỉ $6/8$, vì ở hai bài khó C luôn bị áp đảo.

Con số "phủ được $8/8$" giả định rằng với mỗi bài ta biết phải hỏi ai. Khi triển khai, thường không ai mách trước. Nó cũng không phải là trần của student, vì student có thể viết ra câu trả lời mà không thầy nào có. Khi chọn thầy, hãy xem thêm lời dạy ở các tiền tố cố định, nhãn có đáng tin không, các thầy sai trùng nhau tới đâu, và student học được bao nhiêu với cùng một ngân sách. Hai thầy bất đồng, hay một thầy rất tự tin, đều chưa cho biết ai đúng.

## 6.16 | Giỏi toán, giỏi code, nhưng bài cần cả hai?

Người dùng hiếm khi hỏi đúng một kỹ năng. Họ muốn mô hình giải bài toán, viết chương trình và trả về đúng định dạng JSON trong cùng một câu trả lời. [MI3](lesson:mi-conditioning-composition) dựng hai student có KL huấn luyện bằng $0$ trên hai loại ngữ cảnh $00$ và $11$, vậy mà trả lời ngược nhau ở hai loại chưa gặp là $10$ và $01$. Cùng một bảng điểm huấn luyện, hai mô hình khác hẳn khi các kỹ năng phải kết hợp.

Student tự viết câu cũng không tự tạo ra các kiểu prompt kết hợp mà bạn chưa đưa vào. Nếu muốn khẳng định mô hình làm được cả ba việc cùng lúc, hãy đánh giá trên những bài cần cả ba. Đừng lấy độ chính xác toán nhân với độ chính xác code, vì hai con số đo trên hai tập bài khác nhau. Còn nhóm teacher, quy tắc chọn thầy và trọng số thì chọn bằng tập validation, chốt lại, rồi mới mở tập test một lần. Báo cả những lĩnh vực đã giảm. Một bản ghi đủ để chạy lại sẽ gồm nhãn lĩnh vực, phiên bản các mô hình, cách truy cập teacher, ngân sách từng lĩnh vực, mặt nạ, cách chia loss và điểm từng phần.

## 6.17 | Một báo cáo, ba loại bằng chứng

Khi đọc một báo cáo kỹ thuật, bạn hãy để ý mình đang nhìn loại bằng chứng nào. [Chương 7](lesson:mimo) tách ba loại: công thức cho biết tín hiệu của thầy là gì, thí nghiệm bỏ từng phần cho biết phần nào có tác dụng trong cùng một thiết lập, và bảng benchmark cho biết mô hình cuối cùng đạt điểm bao nhiêu. MiMo có đường cong cho ba trường hợp: chỉ reward theo kết quả, chỉ OPD, và cả hai. GLM mô tả việc phục hồi năng lực qua nhiều giai đoạn. Đặt hai báo cáo cạnh nhau để kết luận "reward theo kết quả đáng giá bao nhiêu" thì không được, vì điểm xuất phát, dữ liệu và hệ thống của họ đều khác.

[CS1](lesson:cs-ablation-design) dựng một bảng bốn ô để đo hai thành phần có hỗ trợ nhau không. [CS2](lesson:cs-benchmark-evidence) tách hai câu hỏi hay bị gộp: student tiến bộ bao nhiêu so với trước, và còn cách teacher tốt nhất bao xa. Nếu báo cáo không nói teacher Self được cập nhật lúc nào, hay lĩnh vực nào gửi tới thầy nào, hãy ghi là "chưa rõ" và đừng tự điền từ một nhãn trong bảng.

## 6.18 | Chèn MOPD vào giữa: phục hồi có giá của nó

Nghe "phục hồi năng lực", dễ tưởng tượng việc nạp lại checkpoint cũ. MOPD ở giữa chừng không làm vậy. Nó cập nhật student bằng tín hiệu của nhiều teacher, và không trung bình trọng số của ai với ai. Nếu student không đủ sức khớp mọi thầy cùng lúc, hoặc dữ liệu chưa chạm tới những tình huống cần thiết, thì phục hồi việc này có thể làm việc khác kém đi. Giai đoạn học sau đó lại có thể làm nó trôi tiếp. Vì vậy hãy đo điểm từng lĩnh vực cả trước lẫn sau khi chèn.

[Chương 8](lesson:nemotron) kể một trường hợp cụ thể được báo cáo, chưa cho biết lặp lại MOPD định kỳ có phải lịch tốt nhất không. Khi vẽ lịch huấn luyện, tách đường chính của student khỏi kho teacher, để biết ở mỗi thời điểm thật sự có sẵn checkpoint nào. [MR8](lesson:mr8) chỉ cách so có phục hồi với không phục hồi. [NE1](lesson:ne-efficiency) nhắc bạn tách chi phí chạy thêm một đợt MOPD khỏi chi phí đã bỏ ra để có các teacher.

[[72 quiz]]
.qs
Q: Trong MiMo-V2-Flash, student vừa viết xong câu trả lời cho một prompt mang nhãn toán. Ai chấm các token của câu ấy?
A) Mọi teacher cùng chấm, rồi lấy điểm trung bình
*B) Một teacher duy nhất, do nhãn của prompt chọn
C) Mỗi token được rút ngẫu nhiên một teacher
D) Teacher có điểm benchmark trung bình cao nhất
>A) Bạn đang hình dung cả hội đồng cùng chấm. Đó là một kiểu trộn khác; ở MiMo, mỗi câu chỉ nghe một thầy.
>C) Rút lại ở mỗi token thì một câu phải nghe nhiều thầy. MiMo chọn thầy một lần, từ trước khi chấm token đầu tiên.
>D) Điểm trung bình cao chưa cho biết thầy ấy hợp với prompt toán. MiMo nhìn lĩnh vực của prompt, không nhìn bảng xếp hạng.
E: Nhãn lĩnh vực chọn đúng một teacher cho cả câu. Các thầy chỉ gặp nhau gián tiếp, qua một batch có prompt của nhiều lĩnh vực. Lấy trung bình ở từng token là một kiểu trộn khác, và nó dẫn tới một đích khác.
S: 6.4

Q: Teacher $q$ và reward $R$ cố định, mọi phân phối đều chọn được. Phân phối nào làm $\alpha\,\mathbb E_\pi[R]-\mathrm{KL}(\pi\,\|\,q)$ lớn nhất?
A) Tỉ lệ với $q(y)+\alpha R(y)$
*B) Tỉ lệ với $q(y)e^{\alpha R(y)}$
C) Tỉ lệ với $q(y)^{\alpha}e^{R(y)}$
D) Tỉ lệ với $q(y)e^{R(y)/\alpha}$
>A) Thử một câu mà teacher cho 0 nhưng reward cao. Dạng cộng vẫn chọn câu ấy, còn KL thì phạt vô hạn, nên reward phải nhân vào.
>C) Thử $\alpha=0$: mục tiêu chỉ còn KL nên nghiệm phải là chính teacher. Dạng này lại cho ra $e^{R(y)}$, không còn teacher đâu nữa.
>D) Dạng này ứng với bài toán đặt $\alpha$ trước KL. Ở đề này, tăng $\alpha$ phải khiến student nghe reward nhiều hơn, còn $e^{R/\alpha}$ thì làm ngược lại.
E: Lấy phân phối của thầy, nhân mỗi câu với một hệ số tăng theo reward, rồi chuẩn hóa. Dạng $e^{R/\alpha}$ là nghiệm khi $\alpha$ nhân với KL chứ không nhân với reward. Dạng cộng thì cho xác suất dương cả ở những câu mà teacher cho $0$, trong khi KL lúc ấy vô hạn.
S: 6.6

Q: Bạn đã có một hệ thống on-policy distillation với một teacher. Muốn nó thành MOPD, phần nào bắt buộc phải thêm?
A) Reward theo kết quả, cộng vào điểm của teacher
*B) Cách phối hợp nhiều teacher trên câu student viết
C) Bước lấy trung bình trọng số của các teacher
D) Bộ câu mẫu do từng teacher viết sẵn cho student
>A) MiMo có thêm phần này để đi xa hơn thầy, nhưng nhiều hệ thống MOPD khác không cần nó. Nó cũng dùng được khi chỉ có một thầy.
>C) Trộn trọng số là một kỹ thuật gộp mô hình khác. Trong MOPD, các thầy giữ nguyên và chỉ gửi tín hiệu chấm.
>D) Học từ câu mẫu của thầy là quay về distillation off-policy. MOPD vẫn chấm trên câu do student tự viết.
E: Vòng học vẫn là student viết, teacher chấm; phần mới là ai chấm câu nào và các lĩnh vực được cộng ra sao. Reward theo kết quả là thứ riêng của vài hệ thống như MiMo. MOPD cũng không trộn trọng số của ai với ai: các teacher chỉ gửi tín hiệu.
S: 6.8

Q: Bạn cần một teacher Self vẫn nhắc đúng hành vi ban đầu, dù student đã học qua nhiều vòng. Nên dùng bản nào?
A) Bản trung bình trượt EMA của tham số
B) Bản student hiện tại, chụp lại mỗi bước
*C) Bản đóng băng từ lúc bắt đầu
D) Bản lưu ở cuối vòng ngay trước đó
>A) EMA đi chậm nhưng vẫn đi theo student. Qua nhiều vòng, nó sẽ quay sang đồng ý với hành vi mới.
>B) Thầy và trò cùng trọng số thì đồng ý ở mọi token. Tín hiệu bằng 0, chẳng nhắc được gì.
>D) Bản vòng trước đã mang sẵn phần trôi của những vòng trước nữa. Cứ mỗi vòng, mốc lại xa hành vi ban đầu thêm một chút.
E: EMA và bản vòng trước đều đi theo student, chỉ chậm hơn. Trong ví dụ đồng xu, EMA đi từ $0{,}8$ qua $1/2$, $1/3$ rồi về $0{,}2$. Student tự chấm mình thì tín hiệu bằng $0$. Bản đóng băng cũng chỉ giữ được kỹ năng ở những lĩnh vực bạn thật sự đưa prompt vào.
S: 6.5

Q: Loss gộp của MOPD giảm đều suốt tuần. Vì sao bạn vẫn phải đo riêng từng kỹ năng cũ?
*A) Một lĩnh vực có thể kém đi trong lúc tổng vẫn giảm
B) Loss gộp giảm nghĩa là student đang rời xa các teacher
C) Loss gộp chỉ đo lĩnh vực có trọng số lớn nhất
D) Loss gộp chỉ giảm khi các teacher đã đồng ý với nhau
>B) Loss bắt chước giảm nghĩa là student đang gần các thầy hơn, tính gộp lại. Chỗ đáng lo là chữ "gộp" ấy.
>C) Lĩnh vực nào có trọng số dương cũng góp vào tổng. Chính vì cộng chung như thế mà một bên đang mất điểm khó bị phát hiện.
>D) Các thầy cứ bất đồng, loss vẫn giảm được khi student tiến về điểm thỏa hiệp. Ví dụ hai đích $1$ và $-1$ trong bài là như vậy.
E: Tổng có trọng số giảm được nhờ vài lĩnh vực tiến nhanh, dù một lĩnh vực khác đang mất điểm. MOPD được thiết kế để giảm chuyện quên, và không có định lý nào bảo đảm điều đó. Hãy ghi riêng từng lĩnh vực và mức điểm không được phép tụt xuống dưới.
S: 6.12

[[/]]
