@lesson rm-uncertainty | RM3 | Reward Model Uncertainty: Calibration, Gauges, Ensembles & Active Queries
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.p.h3.p.p.h3.p.formula.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.h3.p.p.quiz
@title
Khi nào nên tin sự tự tin của reward model?
@short
Độ bất định của reward model
@lede
Reward model nói: "Tôi chắc 80% câu A hay hơn." Con số 80% ấy có đáng tin không? Và nếu năm reward model cùng gật đầu thì đã yên tâm được chưa?
@studio
- Ba tình huống: điểm thô lệch nhau rất xa, xác suất dự đoán lệch nhau, và mọi mô hình đều nói $0{,}5$. Giải thích vì sao đó là ba chuyện khác nhau, mỗi chuyện kèm một ví dụ bằng số.
- Tự suy $I=H(\bar p)-\frac1M\sum_m H(p_m)$ và kiểm tra với hai mô hình nói $0{,}9$ và $0{,}1$. Sau đó tìm nhiệt độ đưa xác suất $0{,}9$ về $0{,}8$.
- Bạn có 1000 lượt nhờ người chấm nhãn. Bao nhiêu lượt dành cho các cặp mô hình đang phân vân, bao nhiêu lượt lấy ngẫu nhiên để báo cáo? Viết kế hoạch, kèm cách chia nhóm và cách gộp xác suất của các mô hình.
@body

[[0 meaning]]
.why Một reward model luôn cho ra một con số, kể cả khi nó gặp thứ chưa từng thấy. Trước khi để con số ấy chọn câu trả lời thay người, bạn cần cách kiểm tra xem sự tự tin của nó có khớp với thực tế không.
.learn
- Phân biệt hiệu chuẩn trên toàn bộ dữ liệu với hiệu chuẩn trong từng nhóm, và phân biệt chỉnh nhiệt độ với đổi thang reward.
- So hai cách gộp nhiều mô hình: lấy trung bình xác suất và lấy trung bình hiệu điểm. Hiểu vì sao độ lệch của điểm thô dễ đánh lừa.
- Suy phép tách entropy thành phần "nhãn vốn mơ hồ" và phần "các mô hình bất đồng".
- Tách việc chọn mẫu để học khỏi việc chọn mẫu để báo cáo, và đọc được cặp tỉ lệ quyết định / tỉ lệ lỗi.
.pre HF1 về nhãn và người chấm; HF2 về NLL, Brier và nhiệt độ; RM1 về mốc trôi của điểm; F2 về entropy, ST2 về bootstrap.
.next RM4 về áp lực tối ưu; RM5 về những bất đồng có cấu trúc giữa người với người.
[[/]]

## RM3.1 | "Chắc 80%" nghĩa là gì?

[HF2](lesson:hf-reward) có một ví dụ đáng nhớ: hai mô hình chọn đúng ngang nhau, nhưng mô hình nói 99% bị phạt nặng hơn mô hình nói 80%. Cả NLL (âm log xác suất dành cho kết quả thật) lẫn Brier (bình phương khoảng lệch giữa xác suất và kết quả) đều thấy nó tự tin sai chỗ. Hôm nay ta đào tiếp vào sự tự tin ấy: nó có đáng tin trên nhóm dữ liệu mới không, nhiều mô hình bất đồng thì bất đồng về cái gì, và nên nhờ người chấm thêm ở đâu?

Trước hết cần định nghĩa "đáng tin". Hãy gom tất cả các cặp mà mô hình báo $p=0{,}8$, rồi đếm xem $A$ thật sự thắng bao nhiêu phần. Nếu đúng 80% thì ở mức này mô hình được **hiệu chuẩn**. Viết gọn cho mọi mức: $E[z\mid p]=p$, với $z=1$ khi $A$ thắng và $z=0$ khi thua. Đọc thành lời: trong những lần mô hình nói $p$, tỉ lệ thắng thật cũng là $p$. Đây là tính chất của cả một tập dự đoán. Nó không hứa rằng từng câu trả lời đúng 80%, hay mọi người chấm đều thích như nhau.

[[4 anim]]
% scene=ci id=anim-rm-uncertainty-1
.lens Điểm reward cũng có khoảng bất định. Bớt dữ liệu đi và nhìn khoảng ấy rộng ra.
[[/]]

[[5 conceptlab]]
% model=calibration id=rm-uncertainty-lab-1
.lens Chỉnh mức tự tin và tỉ lệ đúng thật lệch nhau, rồi xem điểm Brier tách thành những phần nào. Phần nào phản ánh việc nói quá sự thật?
[[/]]

## RM3.2 | Đúng trên tổng thể, sai trong từng nhóm

Một mô hình báo $p=0{,}8$ cho mọi cặp, và đếm trên toàn bộ dữ liệu thì $A$ thắng đúng 80%. Trông hoàn hảo. Giờ tách dữ liệu làm hai nửa: ở nhóm $G_1$, $A$ luôn thắng; ở nhóm $G_2$, tỉ lệ thắng của $A$ chỉ là $0{,}6$. Trung bình của $1$ và $0{,}6$ đúng là $0{,}8$, nhưng mô hình nói sai ở **cả hai** nhóm: quá dè dặt ở nhóm đầu, quá tự tin ở nhóm sau.

Con số hay được báo cáo, ECE, cũng mắc điểm mù này. ECE chia các dự đoán vào vài khoảng xác suất, đo độ chênh giữa mức tự tin và tỉ lệ đúng trong mỗi khoảng, rồi lấy trung bình. Hai nhóm trên rơi vào cùng một khoảng nên ECE bằng 0. Nó còn thay đổi theo cách chia khoảng và cỡ mẫu. Vì vậy khi báo cáo hãy tách theo nhóm và ghi số mẫu từng nhóm.

Mô hình quá tự tin thì chữa thế nào? Cách đơn giản nhất là chia hiệu điểm $d$ cho một nhiệt độ $T>0$ trước khi qua sigmoid: $p_T=\sigma(d/T)$. Ví dụ $d=\ln9$ cho $p=0{,}9$, vì tỉ lệ thắng thua là 9 ăn 1. Nếu thực tế chỉ đúng 80%, tức 4 ăn 1, ta cần $d/T=\ln4$, suy ra $T=\ln9/\ln4\approx1{,}585$. Vì $T$ dương, dấu của $d$ không đổi: câu nào đang thắng vẫn thắng, độ chính xác giữ nguyên. Cũng vì thế, một con số $T$ không sửa được thứ hạng sai, không bù được vùng thiếu dữ liệu, và không chữa nổi hai nhóm lệch về hai phía. Hãy tìm $T$ trên một tập riêng rồi báo cáo trên tập khác.

Có một chỗ hay lẫn. Sau khi tìm được $T$, bạn có thể đưa $r/T$ vào RL thay cho $r$. Lúc này bạn không còn chỉ "báo xác suất cho đúng" nữa, bạn đã đổi thang reward và đổi luôn cán cân giữa reward với KL. [HF3](lesson:hf-objective) chỉ ra $\beta$ phải đổi theo ra sao. Vì vậy hãy ghi rõ con số nào dùng để báo cáo, con số nào dùng để tối ưu.

## RM3.3 | Các mô hình đang bất đồng về điều gì?

Nhiệt độ chỉnh được mức tự tin chung của mô hình, nhưng với một cặp cụ thể ta vẫn không biết nó hiểu bài hay đang đoán mò. Ý tưởng tự nhiên là huấn luyện $M$ mô hình, gọi là một ensemble, rồi xem chúng có đồng ý không. Mỗi mô hình cho xác suất $p_m=\sigma(r_m(A)-r_m(B))$ trên cùng một cặp, và ta gộp lại bằng trung bình $\bar p=\frac1M\sum_m p_m$. Có người lại lấy trung bình hiệu điểm trước rồi mới qua sigmoid. Hai cách không giống nhau. Với hai hiệu điểm $[4;0]$, trung bình xác suất cho khoảng $0{,}7410$, còn $\sigma(2)\approx0{,}8808$. Hãy chọn một cách rồi dùng nó cho cả lúc huấn luyện lẫn lúc đánh giá.

Còn đo bất đồng bằng độ lệch chuẩn của điểm thô thì rất dễ mắc bẫy. Mô hình một chấm $[r_A;r_B]=[2;1]$, mô hình hai chấm $[102;101]$. Điểm của $A$ lệch nhau 100 đơn vị, vậy mà cả hai nói cùng một điều: xác suất $A$ thắng là $\sigma(1)$. Nhớ lại RM1: cộng một hằng số vào mọi điểm không đổi gì cả. Vì vậy khi hỏi về một phép so sánh, hãy đo bất đồng trên hiệu điểm hoặc trên xác suất. Nếu thật sự cần gộp điểm tuyệt đối, trước đó phải đưa các mô hình về chung một mốc. Kiểm cả thang điểm nữa, vì hai mô hình xếp hạng giống nhau vẫn có thể tự tin rất khác nhau.

:::far Gộp reward model cũng là trộn teacher
Lấy trung bình hiệu điểm rồi mới qua sigmoid thì được đúng trung bình nhân của các xác suất, sau khi chuẩn hóa. Lấy trung bình xác suất là trung bình cộng. [KD3](lesson:kd-mixtures) gặp lại đúng cặp này khi trộn nhiều teacher: forward KL kéo student về trung bình cộng, reverse KL kéo về trung bình nhân. Với $[4;0]$ ở trên, trung bình nhân nghiêng về mô hình quả quyết hơn. Muốn thế hay không là tùy bạn, nhưng nên biết mình đang chọn.
:::

## RM3.4 | Hai kiểu "không chắc" đằng sau cùng con số $0{,}5$

Ensemble báo $\bar p=0{,}5$. Có thể mọi mô hình đều nghĩ hai câu ngang nhau. Cũng có thể một nửa chắc chắn chọn $A$, nửa kia chắc chắn chọn $B$. Ta muốn một phép đo tách được hai chuyện này.

Entropy $H(p)=-p\log p-(1-p)\log(1-p)$ đo mức mơ hồ của một dự đoán. Nó lớn nhất ở $p=0{,}5$ và bằng 0 khi chắc chắn. Tính entropy của dự đoán gộp $H(\bar p)$, tức tổng mức mơ hồ. Rồi trừ đi mức mơ hồ trung bình **bên trong** từng mô hình. Phần còn lại chỉ có thể đến từ việc các mô hình bất đồng.

[[15 formula]]
% công thức (giữ nguyên): I=H(\bar p)-\frac1M\sum_{m=1}^M H(p_m),\qquad \bar p=\frac1M\sum_{m=1}^M p_m
.cap Mơ hồ tổng cộng trừ mơ hồ trung bình trong từng mô hình, còn lại là phần bất đồng. Vì $H$ lõm nên $I$ không bao giờ âm.
[[/]]

Thử hai trường hợp. Hai mô hình cùng nói $0{,}5$: $H(\bar p)=\ln2$, trung bình entropy cũng $\ln2$, nên $I=0$. Hai mô hình nói $[0{,}9;\,0{,}1]$: $\bar p$ vẫn là $0{,}5$ và $H(\bar p)$ vẫn là $\ln2$, nhưng trung bình entropy chỉ còn khoảng $0{,}3251$, nên $I\approx0{,}3681$. Trường hợp đầu, cặp câu vốn khó phân định. Trường hợp sau, các mô hình cãi nhau. Chỉ nhìn $H(\bar p)$ thì không thấy khác biệt.

:::slow Vì sao phép trừ lại ra đúng phần bất đồng?
Thử hai mô hình cực đoan. Mô hình một chắc chắn $A$ thắng, $p_1=1$. Mô hình hai chắc chắn $A$ thua, $p_2=0$. Không ai trong hai mô hình phân vân, nên entropy riêng của mỗi bên là 0. Vậy mà dự đoán gộp là $0{,}5$, mơ hồ hết cỡ, $\ln2$. Sự mơ hồ ấy không nằm trong mô hình nào, nó chỉ xuất hiện khi ta trộn hai ý kiến trái ngược. Phép trừ cho $I=\ln2-0=\ln2$: tất cả là bất đồng.
:::

[IT2](lesson:it-dependence) đã dùng đúng phép trừ này cho ba teacher bất đồng về một token. Ở đó nó có tên là thông tin tương hỗ, ở đây là giữa "bạn đang hỏi mô hình nào" và nhãn: biết tên mô hình thì đoán được câu trả lời tốt hơn bao nhiêu.

Người ta hay gọi phần bất đồng là bất định do thiếu hiểu biết (epistemic) và phần còn lại là bất định của chính nhãn (aleatoric). Cách gọi ấy tiện, nhưng đừng tin nó quá. Các mạng trong ensemble thường chỉ khác nhau hạt giống ngẫu nhiên và học trên cùng dữ liệu. Chúng có thể cùng bỏ sót một đặc trưng, cùng học một đường tắt như độ dài ở RM1.6, rồi cùng tự tin và cùng sai với $I=0$.

Phần aleatoric cũng cần đọc cẩn thận. Người dùng bất đồng một cách chính đáng khác với ghi nhầm nhãn, và ép mọi xác suất về 1 sẽ xóa mất tiếng nói của họ.

## RM3.5 | Chọn mẫu để học và chọn mẫu để báo cáo

Có $I$ trong tay, bạn sẽ muốn gửi cho người chấm những cặp mà các mô hình cãi nhau nhiều nhất. Cách này có thể giúp học nhanh hơn, nhưng không phải lúc nào cũng vậy. Một cặp gây bất đồng có thể chỉ vì tiêu chí chấm viết mơ hồ, và thêm bao nhiêu nhãn cũng không gỡ được. Christiano và cộng sự đã dùng cách chọn mẫu theo bất đồng khi học từ sở thích, và chính họ báo rằng ở một số nhiệm vụ nó làm kết quả kém đi.

Còn một điều phải giữ: để riêng một dòng mẫu **lấy theo đúng phân phối bạn quan tâm**, dùng cho báo cáo. Dữ liệu chọn vì khó thì khó hơn thực tế, nên lỗi đo trên đó không phải lỗi thật. Nếu mỗi mẫu được chọn với một xác suất dương đã biết, bạn có thể sửa bằng cách chia đóng góp của nó cho xác suất ấy, như phép importance sampling ở F1. Nhưng nếu bạn chỉ lấy những cặp bất đồng nhất và bỏ hẳn phần còn lại, vùng bị bỏ có xác suất bằng 0, và không phép chia nào khôi phục được chỗ chưa từng nhìn tới. Hãy lưu lại quy tắc chọn mẫu, phiên bản mô hình và chi phí. Khi chia tập, hay khi bốc lại mẫu để ước lượng sai số (bootstrap), giữ nguyên cụm các cặp từ cùng một prompt, một thứ hạng hay một người.

## RM3.6 | Biết từ chối trả lời có luôn an toàn hơn không?

Có xác suất rồi, bước tự nhiên tiếp theo là đặt ngưỡng: chỉ để máy tự quyết khi nó đủ tự tin, phần còn lại chuyển cho người. Khi đó cần nhìn hai con số cùng lúc. Độ phủ là tỉ lệ trường hợp máy tự quyết, rủi ro là tỉ lệ sai trong phần đó. Ta mong nâng ngưỡng thì rủi ro giảm. Điều đó chỉ xảy ra khi sự tự tin có nghĩa. Xét bốn câu với độ tự tin $[0{,}99;\,0{,}95;\,0{,}60;\,0{,}55]$ và kết quả đúng sai $[0;1;1;1]$. Chỉ giữ câu tự tin nhất thì độ phủ là $1/4$ và rủi ro bằng $1$, sai sạch. Giữ cả bốn thì rủi ro chỉ còn $1/4$. Thận trọng hơn lại tệ hơn, vì chỗ tự tin nhất chính là chỗ sai.

Nên chọn ngưỡng trên tập validation, đo một lần trên tập giữ riêng, và đừng quay lại chỉnh theo tập test. Một báo cáo tử tế về độ tin cậy ghi rõ: xác suất này nói về sự kiện nào, đo trên nhóm nào, bao nhiêu mẫu, gộp mô hình ra sao, mẫu để học và mẫu để báo cáo có tách nhau không, và khi nào hệ thống được phép từ chối. [RM4](lesson:rm-overoptimization) sẽ cần những con số này, khi reward model bị áp lực tối ưu đẩy ra khỏi vùng dữ liệu quen thuộc.

[[24 code]]
.title RM3 · Bất đồng, nhiệt độ và cái giá của tự tin sai
.prompt Đoán trước ba cặp mô hình $[0{,}5;0{,}5]$, $[0{,}9;0{,}1]$ và $[0{,}99;0{,}99]$: cặp nào có $I$ lớn nhất, cặp nào có $I=0$? Tính tay nhiệt độ đưa $0{,}9$ về $0{,}8$. Rồi sửa mảng đúng sai để nâng ngưỡng lên thì rủi ro thật sự giảm.
.explain Cặp $[0{,}99;0{,}99]$ có cả hai loại entropy gần 0 và $I=0$, dù ta chưa hề biết nó đúng hay sai. Hai mô hình lệch điểm thô 100 đơn vị vẫn in ra cùng xác suất. Các xác suất ở đây được cho sẵn, không đến từ ensemble đã huấn luyện.
[[/]]

[[25 summary]]
.items
- Điểm thô lệch nhau có thể chỉ do mỗi mô hình có một mốc riêng. Hãy đo bất đồng trên hiệu điểm hoặc xác suất.
- Phép tách entropy phân biệt "nhãn vốn mơ hồ" với "các mô hình cãi nhau", nhưng không phát hiện được lúc mọi mô hình cùng sai.
- Mẫu chọn để học và mẫu lấy để báo cáo phục vụ hai mục đích, nên phải để riêng.
[[/]]

[[26 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Muốn đi sâu hơn vào phần entropy, bạn có thể đọc lại [IT5](lesson:it-divergences) để thấy $I$ ở trên cũng là một dạng phân kỳ Jensen–Shannon, và [IT9](lesson:it-measurement) về việc trung bình của entropy khác entropy của trung bình.

## RM3.7 | Teacher giỏi nhất có phải teacher đáng tin nhất?

Câu hỏi về độ tin cậy quay lại khi ta chọn teacher cho distillation. Bảng xếp hạng theo độ chính xác đáp án có thể đổi khi đổi benchmark. Giả sử teacher tự huấn luyện hay teacher học bằng RL đứng đầu, bạn có thể muốn giải thích rằng "vì nó được hiệu chuẩn tốt hơn". Muốn nói vậy, phải trả lời được: hiệu chuẩn của xác suất nào, về sự kiện nào, trên tập nào? Xác suất token tiếp theo, xác suất câu này được thích hơn câu kia, và xác suất đáp án cuối đúng là ba thứ khác nhau. Giỏi ở một thứ chưa cho phép kết luận gì về hai thứ kia.

[CS2](lesson:cs-benchmark-evidence) bàn kỹ cách tách "đứng hạng mấy" khỏi "vì sao đứng hạng đó". Nếu bạn định dùng độ tự tin của teacher để quyết định học từ đâu, hãy đo độ tin cậy ấy trên các đoạn đầu do student viết ra và chưa dùng để chỉnh, rồi xem student có tiến bộ thật không. Chỉ báo rằng "độ tự tin tăng" sau khi đã lọc lấy những dòng tự tin cao thì tất nhiên là tăng rồi.

[[31 quiz]]
.qs
Q: Hai reward model chấm cặp $(A,B)$ là $[2,1]$ và $[102,101]$. Chúng bất đồng tới mức nào về cặp này?
A) Hoàn toàn trái ngược nhau
*B) Không bất đồng: cùng hiệu điểm $1$ nên cùng xác suất
C) Mô hình sau chắc chắn đúng hơn vì điểm cao hơn
D) Không so được vì khác thang
E: Cộng 100 vào cả hai điểm không đổi hiệu điểm. Độ lệch của điểm thô ở đây chỉ phản ánh hai mốc khác nhau.

Q: Ensemble thứ nhất nói $[0{,}5;0{,}5]$, ensemble thứ hai nói $[0{,}9;0{,}1]$. Cả hai có $\bar p=0{,}5$. Điều gì phân biệt chúng?
A) Entropy của dự đoán gộp $H(\bar p)$
B) Không có đại lượng nào phân biệt được
*C) $I$: lần lượt bằng $0$ và khoảng $0{,}3681$
D) Dấu của $I$, vì ensemble thứ hai cho $I<0$
E: $H(\bar p)$ giống nhau. Entropy trung bình trong từng mô hình thì khác, nên phần bất đồng $I$ khác. $I$ không bao giờ âm.

Q: Chia mọi hiệu điểm cho cùng một nhiệt độ $T>0$ làm thay đổi điều gì?
*A) Mức tự tin thay đổi, câu nào thắng vẫn thắng
B) Thứ hạng của các cặp luôn đảo
C) Mọi nhóm dữ liệu đều được hiệu chuẩn
D) Không ảnh hưởng gì, kể cả khi đưa $r/T$ vào RL
E: $T$ dương nên dấu của hiệu điểm giữ nguyên, lỗi xếp hạng vẫn còn đó. Đưa $r/T$ vào RL thì thang reward đổi, cán cân với KL cũng đổi.

Q: Cả ensemble đều rất tự tin và đồng ý với nhau trên một loại câu trả lời lạ. Ta có thể tin kết quả không?
A) Có, vì độ lệch chuẩn bằng 0
B) Có, nếu ensemble có hơn 2 mô hình
C) Có, nếu đã ưu tiên chọn mẫu entropy cao
*D) Chưa, vì chúng có thể cùng chung một điểm mù
E: Các mô hình học trên cùng dữ liệu thường thiếu cùng một thứ. Đồng ý với nhau và đúng là hai chuyện khác nhau.
[[/]]
