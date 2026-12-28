@lesson kc-clipped-signals | KC2 | Clipped OPD từ Giá trị tới Gradient: Bias, Tail Bounds, Shared Parameters & Stability Evidence
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.h3.p.formula.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Chặn tín hiệu của teacher: được ổn định, mất những gì?
@short
Chặn tín hiệu từ teacher
@lede
Một token bị teacher chê thậm tệ có thể kéo lệch cả bước học, nên ta chặn điểm chê lại. Nhưng chặn xong, mô hình có còn đi về hướng cũ, chỉ chậm hơn, hay đã rẽ sang hướng khác?
@studio
- Trong một bản cài đặt RL có bốn chỗ cùng gọi là "clip": chặn điểm của teacher, bỏ token theo tỉ số giữa hai engine, chặn tỉ số của PPO, và chặn chuẩn của gradient. Hãy nói mỗi chỗ chặn cái gì và vì sao bỏ một chỗ thì chỗ khác không làm thay được.
- Tự tính vector lệch $(0{,}32565;\,-0{,}19539;\,-0{,}13026)$ và chặn trên của nó. Rồi dùng ví dụ hai tiền tố để chỉ ra tổng gradient đổi dấu ở bước nào.
- Thiết kế một thí nghiệm chọn ngưỡng $c$ với ngân sách cố định. Bạn ghi lại gì về những token bị chặn, chia theo lĩnh vực và mức nỗ lực ra sao, và kết quả nào sẽ khiến bạn bỏ ngưỡng đang dùng?
@body

[[0 meaning]]
.why Chặn điểm của teacher trong $[-c,c]$ nghe như một biện pháp an toàn vô hại. Tính hết kỳ vọng trên vài ví dụ nhỏ, bạn sẽ thấy nó thay đổi cả tương quan lực giữa các token, và biết cần đo gì trước khi gọi nó là ổn định.
.learn
- Phân biệt điểm trung bình sau khi chặn, gradient của nó, và quãng đường optimizer thật sự đi.
- Tính tay độ lệch của gradient với ba token, rồi suy ra chặn trên cho độ lệch ấy.
- Giải thích vì sao gradient có thể quay đầu khi nhiều tiền tố dùng chung tham số, và biết nên theo dõi những con số nào.
.pre Bài 10 về Eq. 15, KD2 về gradient của log-tỉ số, PG4 về chuyện giá trị KL khác gradient của KL; thêm OP3 để hiểu optimizer làm gì với gradient.
.next KC3 về lúc nào một token được đem đi học, MR5 về đoạn đường từ gradient tới bước đi thật, MR10 về cách thiết kế thí nghiệm. KL1 đáng đọc lại nếu bạn dùng top-k. OV7 chặn một thứ khác, từng số hạng của loss, và hậu quả cũng khác.
[[/]]

## KC2.1 | Bốn chỗ cùng gọi là "clip"

Mở mã nguồn của một hệ thống RL, bạn có thể gặp chữ "clip" ở bốn nơi. PPO ([R4](lesson:rl-ppo)) chặn tỉ số giữa policy mới và cũ. IcePop ([bài 5](lesson:icepop)) bỏ những token mà engine huấn luyện và engine sinh câu chấm lệch nhau quá xa. Trước khi optimizer bước, người ta thường chặn chuẩn, tức độ dài, của toàn bộ gradient. Còn Eq. 15 của Kimi chặn điểm mà teacher cho từng token. Bốn phép này tác động lên bốn đại lượng khác nhau, có thể cùng có mặt, và không cái nào làm thay cái nào.

Bài này chỉ nói về phép cuối. Tại một tiền tố $s$, student vừa rút token $y$. Đặt $a=\log q(y\mid s)-\log p(y\mid s)$, với $q$ là teacher và $p$ là student. Nếu teacher thích token này hơn student thì $a$ dương, ngược lại thì âm. Con số này được coi là hằng số khi lấy đạo hàm. Chặn lại, ta có $a_c=\operatorname{clip}(a,-c,c)$ với $c>0$.

Phép chặn không bao giờ đổi dấu của $a$, nên rất dễ yên tâm rằng hướng học vẫn thế. Nhưng mục 10.9 đã cho bạn thấy một ca gradient quay đầu. Gradient là tổng của nhiều vector, mỗi vector nhân với một hệ số. Giữ dấu mà đổi độ lớn không đều nhau thì tổng vẫn có thể xoay. Câu hỏi còn lại là nó xoay ở bước nào, và nhiều nhất là bao nhiêu.

[[3 anim]]
% scene=ratioband id=anim-kc-clipped-signals-1
.lens Ở đây token ngoài dải bị bỏ hẳn, kiểu IcePop. Hãy xem trung bình dịch đi bao nhiêu, rồi đoán: nếu kéo chúng về mép dải thay vì bỏ thì trung bình có còn lệch không?
[[/]]

[[4 conceptlab]]
% model=goodhart id=kc-clipped-signals-lab-1
.lens Kéo điểm đo lên mãi và xem lợi ích thật quay đầu ở đâu. Đường loss mượt hơn sau khi chặn cũng là một điểm đo, nên hãy hỏi lợi ích thật nằm ở con số nào.
[[/]]

## KC2.2 | Điểm trung bình là một chuyện, gradient là chuyện khác

Muốn biết chặn làm hỏng cái gì, phải biết trước đó có gì. Khi chưa chặn, có một đẳng thức rất gọn. Nếu $y$ được rút từ chính student và mọi token đều có xác suất dương ở cả hai bên, thì $\mathbb E_p[a]=-\mathrm{KL}(p\,\|\,q)$. Trung bình điểm chính là KL, đổi dấu.

Gradient cũng gọn không kém. Giữ teacher cố định, đi lên theo $-\mathrm{KL}$ nghĩa là đi theo $\mathbb E_p[a\,\nabla\log p]$. Trong mã, ta coi $a$ là hằng số rồi lấy đạo hàm của $\log p$, và nhận được đúng biểu thức ấy tại mỗi tiền tố. Chuyện student ghé những tiền tố khác khi nó thay đổi thì thuộc tầng khác, xem [KD2](lesson:kd-estimators).

Thay $a$ bằng $a_c$, cả hai điều trên đều không còn đúng nói chung. Trung bình của $a_c$ không phải KL đổi dấu, và gradient của nó không phải gradient của KL. Khi xem log, vì thế bạn nên tách bốn con số: trung bình của điểm, phương sai của điểm, chuẩn của gradient, và quãng đường optimizer thật sự đi. Con số đầu trông ổn không nói gì về ba con số sau.

Các ví dụ sau đây cộng hết mọi trường hợp, không rút mẫu, nên mọi sai khác bạn thấy đều do phép chặn gây ra.

## KC2.3 | Ba token, tính tay từng bước

Cho student $p=(0{,}5;\ 0{,}3;\ 0{,}2)$ và teacher $q=(0{,}05;\ 0{,}45;\ 0{,}5)$. Student rất thích token đầu, teacher thì gần như gạt nó đi. Điểm của ba token là $a=(\log 0{,}1;\ \log 1{,}5;\ \log 2{,}5)\approx(-2{,}3026;\ 0{,}4055;\ 0{,}9163)$. Với $c=1$, chỉ token đầu bị chặn, từ $-2{,}3026$ lên $-1$.

Bây giờ tính gradient theo ba logit. Với softmax, đạo hàm của $\log p_v$ là vector có 1 ở vị trí $v$ trừ đi $p$. Lấy kỳ vọng, tọa độ thứ $v$ của gradient là $p_v\,(a_v-\mathbb E_p[a])$: token nào có điểm trên trung bình thì được đẩy lên. Đây lại là phép "điểm trừ trung bình" của GRPO, chỉ khác là trung bình được tính trên cả từ điển chứ không trên một nhóm câu. Tổng các tọa độ luôn bằng 0, vì cộng cùng một số vào mọi logit không làm đổi xác suất.

Vậy phải có trung bình trước. Không chặn, $\mathbb E_p[a]=0{,}5\times(-2{,}3026)+0{,}3\times0{,}4055+0{,}2\times0{,}9163\approx-0{,}846$. Có chặn, thay $-2{,}3026$ bằng $-1$, được khoảng $-0{,}195$. Lấy token thứ hai làm mẫu: trước là $0{,}3\times(0{,}4055+0{,}846)\approx0{,}376$, sau là $0{,}3\times(0{,}4055+0{,}195)\approx0{,}180$. Làm tương tự cho hai token kia, kết quả làm tròn ba chữ số:

- Không chặn: $g\approx(-0{,}728;\ 0{,}376;\ 0{,}353)$.
- Có chặn: $g_c\approx(-0{,}402;\ 0{,}180;\ 0{,}222)$.
- Độ lệch $g_c-g\approx(0{,}32565;\ -0{,}19539;\ -0{,}13026)$.

Hãy nhìn hai token sau. Trước khi chặn, token thứ hai được đẩy mạnh hơn token thứ ba. Sau khi chặn, thứ tự đảo lại. Token hai và ba không hề bị chặn, điểm của chúng vẫn y nguyên, nhưng trung bình $\mathbb E_p[a]$ đã đổi vì token đầu, nên lực đẩy lên chúng cũng đổi theo. Nếu chặn chỉ là học chậm lại thì ba tọa độ phải co theo cùng một tỉ lệ.

:::slow Không ai đụng tới tôi, sao lực đẩy lên tôi lại đổi?
Ba bạn được 1, 7 và 10 điểm, trung bình là 6. So với trung bình, ba bạn là $-5$, $+1$ và $+4$.

Cô giáo nâng điểm thấp nhất từ 1 lên 4. Trung bình thành 7, và ba bạn giờ là $-3$, $0$ và $+3$. Bạn 7 điểm chẳng làm gì cả, vậy mà từ "trên trung bình" thành "đúng trung bình". Bạn 10 điểm vẫn còn $+3$.

Chặn một điểm âm là nâng nó lên, nên trung bình của mọi token cũng nhích theo.
:::

Cũng đừng kết luận vội rằng gradient không chặn mới là đúng. Cả hai đều đang kéo student về phía teacher, mà teacher có thể sai. Muốn biết student làm bài tốt hơn không thì phải đo riêng, như [KD5](lesson:kd-capacity) giải thích.

## KC2.4 | Hai tiền tố kéo co, và phe thắng đổi bên

Trong ví dụ trên, hướng xoay đi một chút. Nó quay hẳn lại khi các tiền tố đòi hỏi trái ngược nhau trên cùng một tham số, như ở mục 10.9. Ta nhìn lại ví dụ ấy để hỏi thêm một câu: ngưỡng $c$ phải nhỏ tới đâu thì hướng mới lật?

Student dùng một logit $z$ cho cả hai tiền tố, đang có $p(A)=0{,}5$. Tiền tố đầu có trọng số $0{,}6$, teacher nói $q(A)=0{,}9$. Tiền tố sau có trọng số $0{,}4$, teacher nói $q(A)=0{,}01$. Không chặn, lực kéo lên $z$ là

$$0{,}6\cdot\frac{\log 9}{4}+0{,}4\cdot\frac{\log(0{,}01/0{,}99)}{4}\approx-0{,}12993$$

Tiền tố sau ít trọng số hơn nhưng phản đối quá gay gắt nên thắng, và $p(A)$ bị kéo xuống. Chặn với $c=1$, lời phản đối gay gắt nhất bị cắt từ khoảng $-3{,}9$ còn $-1$. Tổng lực thành khoảng $+0{,}06986$, và $p(A)$ lại được kéo lên. Không điểm nào đổi dấu, mà hướng học đã ngược lại. Thử các ngưỡng khác bằng đoạn mã ở bài 10, bạn sẽ thấy hai phe hòa nhau ở $c\approx2{,}61$: trên mức ấy tiền tố sau thắng, dưới mức ấy tiền tố đầu thắng.

Ví dụ này không nói rằng chặn là xấu. Có thể teacher ở tiền tố sau đã sai và nhờ chặn mà student tránh được một cú kéo tệ. Điều nó cho thấy là khi chọn $c$, bạn đang quyết định *nghe ai bao nhiêu*, chứ không chỉ chọn tốc độ học. Ví dụ do ta tự đặt, không phải số đo của Kimi.

:::far Ngưỡng càng nhỏ càng giống bỏ phiếu
Khi $c$ nhỏ hơn mọi $|a|$, mỗi điểm chỉ còn là $+c$ hoặc $-c$. Gay gắt tới đâu cũng thành một phiếu, và bên có trọng số $0{,}6$ thắng. Khi $c$ rất lớn, ai nói to thì nặng ký.

Huber loss ở [R9](lesson:rl-dqn) làm đúng phép này với TD error: đạo hàm của nó chính là sai số đã bị chặn hai đầu. Nhờ vậy vài sai số quá lớn không kéo cả mạng đi. Cái giá cũng giống: một sai số lớn mà đúng thì cũng bị vặn nhỏ lại.
:::

## KC2.5 | Lệch nhiều nhất là bao nhiêu?

Hai ví dụ cho thấy có lệch. Có cách nào biết trước mức lệch tối đa không? Phần bị cắt của mỗi điểm là $|a_c-a|=(|a|-c)_+$, tức là phần vượt quá $c$, hoặc 0 nếu chưa vượt. Mỗi phần bị cắt nhân với vector $\nabla\log p(y)$ của token đó. Áp dụng bất đẳng thức tam giác, độ dài của tổng không vượt quá tổng các độ dài:

[[13 formula]]
% công thức (giữ nguyên): \|g_c-g\|\leq\mathbb E_p[(|a|-c)_+\,\|\nabla\log p(y)\|].
.cap Độ lệch không vượt quá trung bình của (phần bị cắt) nhân (độ nhạy của xác suất token theo tham số).
[[/]]

Thừa số thứ hai hay bị quên. Biết điểm bị cắt bao nhiêu là chưa đủ, còn phải biết tham số nhạy tới đâu. Nếu chuẩn của $\nabla\log p$ luôn không quá $S$, ta viết gọn được chặn trên là $S\cdot\mathbb E_p[(|a|-c)_+]$.

Thử với ví dụ ba token. Chỉ token đầu bị cắt, xác suất rút được nó là $0{,}5$, phần bị cắt là $1{,}3026$, và $\nabla\log p$ của nó là $(0{,}5;\,-0{,}3;\,-0{,}2)$, dài khoảng $0{,}616$. Nhân ba số lại được khoảng $0{,}4015$, đúng bằng độ dài của vector lệch ở mục trước. Hai vế trùng nhau vì chỉ có một token bị cắt, không có gì để triệt tiêu.

Trên logit thì $S$ nhỏ. Trên tham số của một Transformer, gradient còn đi qua cả mạng nên $S$ có thể lớn hơn nhiều. Vì thế giữ điểm trong $[-c,c]$ chưa giữ được chuẩn của gradient, càng chưa giữ được bước đi của optimizer, thứ còn phụ thuộc learning rate, momentum và phép chặn chuẩn toàn cục. Nếu loss có thêm trọng số importance hay mặt nạ, chúng cũng phải có mặt trong kỳ vọng. [MR5](lesson:mr5) và [OP3](lesson:opt-training-step) nói tiếp về đoạn đường từ gradient tới bước đi thật.

## KC2.6 | "1% token bị chặn" cho ta biết gì?

Tỉ lệ bị chặn là con số ai cũng ghi, và nó nói ít hơn ta tưởng. Hai lần chạy cùng có 1% token bị chặn: một lần các điểm chỉ nhỉnh hơn $c$ chút xíu, lần kia chúng vượt gấp mười. Hậu quả lên gradient khác nhau rất xa. Vì vậy hãy ghi thêm phần vượt $|a|-c$, và ghi đóng góp sau khi nhân với độ nhạy, và chia theo lĩnh vực cùng mức nỗ lực.

Cũng nên tách phía dương với phía âm, vì hai phía không cân nhau. Xác suất của teacher không vượt quá 1, nên lời khen $\log(q/p)$ không vượt quá $\log(1/p)$: với $p=0{,}5$, trần là khoảng $0{,}69$. Lời chê thì không có sàn. Token do chính student rút ra nên $p$ của nó thường không quá nhỏ, và phần bị cắt hay nằm ở phía chê.

Tiếp theo, hãy mở vài token bị chặn ra xem. Có thể đó là lỗi số học, teacher gán xác suất gần 0 cho một token hợp lệ, log-xác suất lấy nhầm phiên bản, hoặc một trường hợp hiếm mà teacher biết còn student thì chưa. Ba loại đầu cần sửa ở gốc. Loại cuối lại chính là thứ đáng học nhất. Coi mọi điểm cực đoan là nhiễu rồi cắt cho sạch thì mất luôn loại này.

Khi so các ngưỡng, làm hai bước. Bước một, dùng cùng một batch cố định để so gradient. Bước hai, chạy huấn luyện trọn vẹn cho từng ngưỡng, vì chặn làm mô hình đổi, và mô hình đổi thì dữ liệu sinh ra sau đó cũng đổi. Báo cáo chất lượng, mức giữ kỹ năng cũ, số token và chi phí teacher theo cách của [NE1](lesson:ne-efficiency).

## KC2.7 | Khi teacher cho xác suất bằng 0

Các ví dụ trên đều có logit hữu hạn nên không xác suất nào bằng 0. Giả sử teacher gán $q(y)=0$ cho một token mà student vẫn sinh ra được. Lúc này $a=-\infty$ và KL gốc là vô hạn. Chặn biến nó thành $-c$, một con số tử tế, và huấn luyện chạy tiếp như không có gì. Đó là điều nguy hiểm: ta đã đổi bài toán mà không ai được báo. Gradient này không còn là ước lượng của KL ban đầu nữa.

Trước hết hãy tìm xem số 0 từ đâu ra. Có thể do tràn dưới, hoặc do API chỉ trả về vài token đầu bảng. Nếu bạn chọn cộng thêm $\epsilon$ để tránh số 0, đó cũng là đổi đích, và phải ghi lại.

Còn top-k thì sao? Báo cáo của Kimi nói nó không cho lợi thế rõ rệt trong thiết lập của họ. Cộng một phần từ vựng, cộng rồi chuẩn hóa lại, hay gộp phần đuôi vào một nhóm là ba phép tính khác nhau, xem [KL1](lesson:kl-partitions), [KD2](lesson:kd-estimators) và [DS1](lesson:ds-full-vocab). So Kimi với DeepSeek cũng không tách được riêng tác dụng của việc chặn, vì hai bên khác nhau từ teacher, dữ liệu tới kernel.

## KC2.8 | Trừ baseline trước hay sau khi chặn?

Có một thói quen rất tốt trong RL lại gây rắc rối ở đây. Để giảm nhiễu, người ta trừ một baseline $b$ khỏi điểm. Theo lập luận quen thuộc ở [F3](lesson:g1-grad) và [PG3](lesson:pg-group-statistics), việc đó vô hại vì $\mathbb E_p[\nabla\log p]=0$, nên $b$ biến mất khi lấy kỳ vọng. Nhưng nếu trừ $b$ *rồi mới chặn*, $b$ đã chui vào trong một hàm không tuyến tính, và lý lẽ trên không còn dùng được.

Thử với hai lựa chọn: $p(A)=0{,}5$, $q(A)=0{,}8$, nên điểm là $(\log1{,}6;\ \log0{,}4)\approx(0{,}470;\,-0{,}916)$. Lực kéo lên logit vẫn là một phần tư hiệu hai điểm, như ở mục 10.9. Lấy $c=0{,}6$. Chặn thẳng, hai điểm thành $(0{,}470;\,-0{,}6)$ và lực khoảng $0{,}26750$. Trừ $b=0{,}4$ trước, hai điểm thành $(0{,}070;\,-1{,}316)$; chặn xong là $(0{,}070;\,-0{,}6)$ và lực chỉ còn khoảng $0{,}16750$. Trong khi đó nếu không chặn, có trừ hay không trừ $b$ thì lực kéo vẫn là $\frac{\log 4}{4}\approx0{,}347$.

Nhân điểm với một hằng số $k>0$ cũng vậy. Nếu nhân cả ngưỡng, $\operatorname{clip}(ka,-kc,kc)=k\operatorname{clip}(a,-c,c)$, mọi thứ chỉ phóng to lên. Nếu nhân điểm mà quên nhân ngưỡng, số token bị chặn sẽ khác.

Chuyện này gặp thật khi viết mã, vì nhiều thư viện RL tự động trừ trung bình và chia độ lệch chuẩn. Đưa điểm của teacher vào đó, bạn có thể không còn chạy Eq. 15 nữa. Hãy kiểm tra thứ tự các phép biến đổi và tập token mà mỗi phép dùng để tính. Báo cáo của Kimi không nói rõ khâu này, nên ta cũng không đoán thay họ.

## KC2.9 | Tờ phiếu cho một thí nghiệm về chặn

Nếu ngày mai bạn thử một ngưỡng mới, hãy điền tờ phiếu này trước. Phần thiết lập: $p$ và $q$ là gì, điểm được biến đổi theo thứ tự nào, phiên bản của teacher và của mô hình đã sinh ra dữ liệu, ngưỡng $c$, chỗ nào ngắt gradient, token nào được tính, mẫu số của loss, và cấu hình optimizer. Phần quan sát: một bản tham chiếu không chặn, các số đo về phần bị cắt, và chất lượng trên dữ liệu giữ riêng.

Nếu bạn định viết "chặn giúp ổn định hơn", hãy định nghĩa chữ *ổn định* trước khi chạy: số lần loss vọt lên, số lần gặp giá trị không hữu hạn, chuẩn của bước cập nhật, hay tỉ lệ lần chạy hỏng? Còn ngưỡng $c=1$ trong bài là để tính cho tiện. Phần báo cáo ta đọc không cho giá trị $R_{\max}$, nên đừng lấy số 1 này làm mặc định.

[[23 code]]
.title KC2 · Độ lệch do chặn, tính chính xác
.prompt Với ba token trong mục KC2.3, hãy tính $\mathbb E_p[a]$ trước và sau khi chặn, rồi suy ra hai gradient. Đoán xem chặn trên ở mục KC2.5 có sát không. Sau đó hạ $c$ xuống $0{,}5$ để có thêm token bị chặn và xem hai vế còn bằng nhau không.
.explain Chương trình in ra hai gradient, độ lệch khoảng $(0{,}32565;\,-0{,}19539;\,-0{,}13026)$, và cho thấy chuẩn của độ lệch trùng với chặn trên khi chỉ một token bị cắt. Hai dòng cuối là ví dụ baseline: $0{,}26750$ và $0{,}16750$. Mọi thứ tính trên logit. Với tham số của cả mạng, độ nhạy sẽ khác nên không dùng lại con số chặn trên này được.
[[/]]

[[24 summary]]
.items
- Sau khi chặn, trung bình của điểm nói chung không còn bằng $-\mathrm{KL}(p\,\|\,q)$, và gradient không còn là gradient của KL.
- Mỗi điểm giữ nguyên dấu, nhưng tương quan giữa chúng thay đổi, nên tổng gradient có thể xoay hoặc quay đầu.
- Muốn chặn được độ lệch của gradient phải biết cả phần bị cắt lẫn độ nhạy của tham số. Muốn nói "ổn định hơn" thì phải định nghĩa và đo, cùng với chất lượng.
[[/]]

[[25 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[26 quiz]]
.qs
Q: Token $y$ được rút từ student, mọi xác suất đều dương. $\mathbb E_p[\operatorname{clip}(\log(q/p),-c,c)]$ có luôn bằng $-\mathrm{KL}(p\,\|\,q)$ không?
A) Có, vì token được rút từ đúng $p$
*B) Không, chặn nói chung làm kỳ vọng thay đổi
C) Có, vì khoảng chặn đối xứng quanh 0
D) Có, vì điểm được coi là hằng số khi lấy đạo hàm
E: Đẳng thức chỉ đúng cho điểm chưa chặn. Khoảng chặn đối xứng nhưng điểm thì không, thường phía âm vượt xa hơn. Ngắt gradient chỉ ảnh hưởng chiều ngược, không sửa được giá trị này.

Q: Chặn giữ nguyên dấu của từng điểm. Vậy tổng gradient có luôn cùng hướng với trước không?
A) Có, luôn luôn
B) Có, nếu teacher được giữ cố định
*C) Không, vì tương quan độ lớn giữa các điểm đã đổi
D) Có, miễn là $c>0$
E: Trong ví dụ hai tiền tố, lực kéo đổi từ $-0{,}12993$ thành $+0{,}06986$ dù không điểm nào đổi dấu.

Q: Để chặn trên độ lệch $g_c-g$, ngoài phần điểm bị cắt ta còn cần gì?
A) Số lượng teacher
B) Độ dài câu trả lời
C) Chỉ cần ngưỡng $c$
*D) Chuẩn của $\nabla\log p$ theo tham số đang xét
E: Mỗi phần bị cắt nhân với $\nabla\log p(y)$. Cùng một phần bị cắt, tham số nhạy hơn thì gradient lệch nhiều hơn.

Q: Đã chặn mọi điểm trong $[-c,c]$. Bước đi của optimizer có chắc bị giới hạn theo, với mọi mạng và mọi optimizer không?
*A) Không, còn phụ thuộc độ nhạy của mạng, learning rate và momentum
B) Có, vì đầu vào đã bị giới hạn
C) Có, nếu dùng Adam
D) Có, nếu gradient khác 0
E: Từ điểm tới bước đi còn nhiều khâu ở giữa. Mỗi khâu có thể phóng to hoặc thu nhỏ con số ban đầu.

Q: Hai lần chạy cùng có 1% token bị chặn. Ảnh hưởng lên gradient có giống nhau không?
A) Có, vì tỉ lệ bằng nhau
*B) Chưa chắc, còn tùy vượt bao nhiêu, về phía nào và độ nhạy ra sao
C) Có, nếu cùng ngưỡng $c$
D) Có, nếu cùng dùng 9 teacher
E: Tỉ lệ chỉ đếm số token chạm ngưỡng. Vượt một chút và vượt gấp mười lần được đếm như nhau.

Q: Teacher gán $q=0$ cho một token mà student có $p>0$. Ta chặn $-\infty$ thành $-c$ rồi học tiếp. Gradient này có còn là ước lượng đúng cho KL ban đầu không?
A) Có, vì kết quả đã hữu hạn
B) Có, nếu cộng thêm một $\epsilon$ nhỏ
*C) Không, vì KL ban đầu là vô hạn và tín hiệu đã bị thay bằng cái khác
D) Có, nếu chỉ thiếu ít token
E: Cả chặn lẫn cộng $\epsilon$ đều đổi mục tiêu. Hãy tìm xem số 0 đến từ tràn dưới, từ API cắt bớt hay từ chính teacher.
[[/]]
