@lesson kl-estimation-audit | KL3 | Kiểm toán Phép Đo KL: Rare Events, Support, k1/k3 & Finite-Sample Uncertainty
@sig meaning.h3.p.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.formula.p.summary.reflist.quiz
@title
Con số KL trên màn hình có đáng tin không?
@short
Đo KL từ mẫu: sự kiện hiếm và k1, k3
@lede
KL thật gần bằng 1 nat. Bạn lấy 100 mẫu để đo, và hơn chín lần trong mười lần đo, kết quả là một số âm. Không có lỗi lập trình nào cả.
@studio
- Đồng nghiệp thấy KL ước lượng bằng $-0{,}001$ và kết luận mã bị sai, "vì KL không thể âm". Bạn giải thích thế nào?
- Với $p(R)=0{,}001$ và $\log q(R)=-1000$, tự tính phần góp của sự kiện hiếm, phần góp của sự kiện thường, và xác suất bỏ sót sự kiện hiếm trong $100$ mẫu.
- Viết một phiếu đo KL cho lần huấn luyện tới của bạn: mẫu lấy theo nhóm nào, đuôi và phần bị cắt xử lý ra sao, vùng xác suất nào không được phủ, phiên bản checkpoint nào.
@body

[[0 meaning]]
.why KL thường được dùng để điều khiển huấn luyện: dừng sớm, chỉnh $\beta$, kết luận student đã giống teacher. Mọi quyết định ấy dựa trên một con số ước lượng từ mẫu. Bài này giúp bạn biết khi nào con số đó đáng tin, và khi nào nó im lặng về đúng thứ quan trọng nhất.
.learn
- Tính một ví dụ mà KL thật dương nhưng phần lớn các lần đo ra số âm.
- Biết ước lượng $k_3$ không âm cần thêm điều kiện gì, và nó lệch bao nhiêu khi thiếu điều kiện ấy.
- Phân biệt ba loại số $0$: mô hình thật sự gán $0$, dữ liệu chưa gặp, và máy tính làm tròn.
.pre IT4 về khi nào KL vô hạn; IT9 về cách đo KL trong không gian log; kỳ vọng và phương sai.
.next Bài 5 hỏi tiếp: nếu chính các log-xác suất được đọc ra đã lệch thì sao? Những mảnh ghép cạnh bài này: PG4 về gradient khi lấy KL làm loss, OD1 về KL trên cả câu, KL1 về KL sau khi gộp nhóm.
[[/]]

## KL3.1 | Đúng về trung bình mà sai gần như mọi lần

KL là một trung bình: $D(p\Vert q)=\mathbb E_p[\log p(X)-\log q(X)]$. Vậy cách đo tự nhiên nhất là rút vài mẫu từ $p$, tính log-tỉ số $\log\frac{p(X)}{q(X)}$ của từng mẫu rồi lấy trung bình. Cách này *không chệch*: nếu lặp lại vô số lần đo, trung bình của chúng đúng bằng KL. Nhưng bạn chỉ đo một lần, và một lần đo có thể nằm rất xa.

Mục cuối của IT9 đã cho bạn liếc qua một batch như thế, yên ả mà sai. Giờ ta tính trọn ví dụ ấy. Chỉ có hai kết quả: $R$ hiếm và $C$ thường gặp. Cho $p(R)=0{,}001$, $\log q(R)=-1000$, và $q(C)=1-e^{-1000}$. Con số $e^{-1000}$ nhỏ tới mức máy tính làm tròn thành $0$, nhưng trong toán học nó vẫn dương, nên ta giữ nó ở dạng log.

- Khi gặp $R$, log-tỉ số là $\ln0{,}001+1000\approx993{,}092245$. Nhân với xác suất $0{,}001$, nó góp khoảng $0{,}993092245$ nat.
- Khi gặp $C$, log-tỉ số là khoảng $\ln0{,}999=-0{,}001000500$. Nhân với $0{,}999$, nó góp khoảng $-0{,}000999500$.

Cộng lại, KL thật gần $0{,}992092745$ nat. Gần như toàn bộ đến từ một sự kiện nghìn lần mới gặp một lần.

Bây giờ rút $100$ mẫu. Xác suất không gặp $R$ lần nào là $0{,}999^{100}\approx0{,}904792$. Tức là hơn $90\%$ số lần đo, cả $100$ mẫu đều là $C$ và bạn báo KL bằng $-0{,}001000500$. Ở những lần còn lại, chỉ một lần gặp $R$ đã góp $993$ vào tổng, chia cho $100$ mẫu là kết quả nhảy lên gần $10$. Những lần rất cao và rất hiếm ấy bù cho phần lớn các lần âm, để trung bình cuối cùng vẫn đúng.

Vì thế một ước lượng KL âm chưa nói rằng mã sai. Điều không bao giờ âm là kỳ vọng; từng log-tỉ số thì âm thoải mái. Trước khi đi tìm lỗi, bạn hãy hỏi: mình lấy bao nhiêu mẫu, và có gì hiếm mà nặng ký có thể đã bị bỏ sót?

[[5 anim]]
% scene=importance id=anim-kl-estimation-audit-1
.lens Kéo hai phân phối ra xa nhau và nhìn vài mẫu nặng nhất. Bỏ chúng đi thì ước lượng còn lại gì?
[[/]]

[[6 conceptlab]]
% model=mc id=kl-estimation-audit-lab-1
.lens Tăng số mẫu lên bốn lần thì sai số chuẩn còn mấy phần? Lab giả định mẫu độc lập, phân phối chuẩn và biết trước $\sigma$. Ví dụ sự kiện hiếm ở trên không giống thế chút nào.
[[/]]

## KL3.2 | Một ước lượng không bao giờ âm, với một điều kiện

Số âm trên bảng theo dõi trông rất khó chịu, nên nhiều thư viện dùng một công thức khác mà bạn đã gặp ở PG4. Đặt $r=q(X)/p(X)$ với $X$ rút từ $p$. Ước lượng ban đầu là $k_1=-\log r$. Giờ cộng thêm $r-1$, một lượng có trung bình bằng $0$. Đây vẫn là mẹo control variate ở MC1: sửa từng mẫu mà không động tới kỳ vọng.

[[9 formula]]
% công thức (giữ nguyên): k_1=-\log r,\qquad k_3=r-1-\log r,\qquad\mathbb E_p[k_3]=D(p\Vert q)\quad\text{nếu }\sum_{x:p(x)>0}q(x)=1.
.cap $k_3$ là $k_1$ cộng thêm $r-1$. Phần cộng thêm có trung bình bằng $0$ chỉ khi $q$ nằm trọn trong vùng mà $p$ có thể sinh ra.
[[/]]

Vì $\log r\le r-1$ với mọi $r>0$, từng giá trị $k_3$ đều không âm. Số âm biến mất, nhưng chuyện bỏ sót ở KL3.1 thì không. Khi cả $100$ mẫu đều là $C$, $k_3$ báo một số dương sát $0$, trong khi KL thật vẫn gần $1$.

Khi cài đặt, để ý trường hợp $r$ gần $1$: hai số gần bằng nhau trừ cho nhau dễ mất chữ số, nên người ta đặt $d=\log q-\log p$ rồi tính `expm1(d) - d`. Mẹo này chữa lỗi làm tròn quanh $0$. Khi $d$ rất lớn thì vẫn tràn số, và phương sai do đuôi gây ra thì vẫn còn nguyên.

Điều kiện ở cuối công thức hay bị bỏ qua. Lấy trung bình của $r$ theo $p$, ta được $\sum_x p(x)\frac{q(x)}{p(x)}=\sum_x q(x)$, trong đó $x$ chỉ chạy qua những kết quả mà $p$ sinh ra được. Nếu $q$ còn đặt xác suất ở ngoài vùng ấy, tổng này nhỏ hơn $1$ và $k_3$ bị kéo thấp xuống đúng bằng phần nằm ngoài.

:::slow Khi nào $r$ có trung bình bằng $1$?
Cho $p=(1/2;\,1/2)$ và $q=(1/4;\,3/4)$. Một nửa số lần $r=1/2$, nửa còn lại $r=3/2$, trung bình đúng $1$. Giờ dời $p$ thành $(1;\,0)$. Lần nào cũng ra kết quả đầu, $r$ luôn bằng $1/4$. Phần $3/4$ mà $q$ dành cho kết quả thứ hai không bao giờ được rút tới, nên cũng không bao giờ được đếm.
:::

Ví dụ trong mã của bài là $p=(1;\,0)$, $q=(1/2;\,1/2)$. KL là $\ln2\approx0{,}693$, còn $k_3$ luôn bằng $\ln2-1/2\approx0{,}193$. Mọi mẫu đều cho cùng một số dương, đồ thị phẳng đẹp, và lấy thêm một triệu mẫu vẫn sai đúng $1/2$.

Bài này coi $p$ và $q$ là cố định, chỉ để đo. Nếu bạn đem $k_1$ hay $k_3$ làm loss, chuyện khác hẳn: giá trị đúng chưa kéo theo gradient đúng. [PG4](lesson:pg-kl-gradients) suy gradient của từng ước lượng, [OD1](lesson:od-sequence-gradients) thêm phần gradient đến từ việc policy đổi thì tiền tố cũng đổi.

## KL3.3 | Ba con số 0 trông y hệt nhau

Cả hai ước lượng ở trên đều cần $\log q$, nên sớm muộn bạn cũng vấp phải một dòng ghi $q=0$. Trước khi sửa, hãy tìm xem số $0$ ấy đến từ đâu. Có ba nguồn:

1. **Mô hình thật sự cấm.** Một mặt nạ cứng gán xác suất $0$. Nếu $p$ vẫn dùng token đó thì KL vô hạn, và đó là câu trả lời đúng.
2. **Dữ liệu chưa gặp.** Trong tập của bạn sự kiện này xuất hiện $0$ lần. Tần suất bằng $0$ chưa cho biết xác suất thật có bằng $0$ hay không.
3. **Máy tính làm tròn.** Lấy $\exp$ của một log-xác suất rất âm, chẳng hạn $-1000$, thì ra $0$, dù trong toán học nó vẫn dương.

Phản xạ quen thuộc là cộng một $\epsilon$ vào mẫu số cho hết báo lỗi. Nó che cả ba nguyên nhân cùng lúc và để lại một con số phụ thuộc vào $\epsilon$. Trường hợp thứ ba chỉ cần tính trong miền log. Trường hợp thứ hai cần thêm dữ liệu, tăng độ chính xác số học không giúp được. Trường hợp đầu thì phải xem lại mặt nạ có hợp lý không.

Nếu bạn chủ động làm trơn, hãy viết rõ hai phân phối mới và cách chuẩn hóa chúng. KL giữa hai phân phối đã làm trơn là một đại lượng khác. Cắt ngưỡng log-tỉ số để tránh vài giá trị quá lớn cũng vậy: kết quả đỡ giật hơn nhưng lệch khỏi KL ban đầu. Dùng được, miễn là bạn ghi ngưỡng cắt, tỉ lệ mẫu bị cắt, và giá trị chưa cắt nếu đo được.

## KL3.4 | Cộng cả từ điển, bớt được một lần tung xúc xắc

Có một cách tránh hẳn chuyện bỏ sót token hiếm. Tại một tiền tố cho trước, nếu có đủ logit của cả hai mô hình trên cùng từ điển, ta khỏi cần lấy mẫu token: cộng thẳng qua mọi token là ra KL chính xác tại tiền tố đó. MC1 gọi đây là tính thay vì bốc: phần ngẫu nhiên nào cộng được bằng tay thì khỏi phải ước lượng.

Nhưng vẫn còn nhiều lần tung xúc xắc khác. Prompt nào được chọn, tiền tố nào được sinh ra, vẫn là ngẫu nhiên. Trung bình trên tập dữ liệu vẫn là một ước lượng. Và nếu tiền tố do một policy khác với $p$ sinh ra, cộng cả từ điển cũng không sửa được việc bạn đang đứng ở những tiền tố không đại diện cho $p$. [IT8](lesson:it-sequences) viết rõ trọng số của từng tiền tố, [KD2](lesson:kd-estimators) tách loss tại một vị trí với gradient trên cả câu.

Câu dài ngắn khác nhau thêm một chỗ dễ lẫn. Trung bình mỗi token cho biết hai mô hình lệch nhau cỡ nào ở một bước, tổng cả câu cho biết chúng lệch bao nhiêu sau khi viết xong. Nếu bạn bỏ EOS (token báo hết câu) hoặc cắt câu ở độ dài tối đa thì ghi lại quy ước đó, vì con số không còn là KL của cả câu nữa.

Khoảng tin cậy cũng hay bị tính quá đẹp. Một nghìn token trong cùng một câu trả lời không phải là một nghìn mẫu độc lập, mười câu trả lời cho cùng một prompt cũng vậy. Hãy chọn đơn vị thật sự độc lập, thường là prompt, và khi làm bootstrap thì bốc lại nguyên cả nhóm, như ở MC1.

## KL3.5 | Phiếu đo kèm theo mỗi con số

Sự kiện hiếm, vùng $q$ nằm ngoài $p$, số $0$ do làm tròn, tiền tố không đại diện: không thứ nào hiện ra trên con số KL cuối cùng. Một phiếu ngắn đi kèm sẽ giúp người đọc sau, thường là chính bạn, biết nó nói về cái gì:

- **Hai phân phối:** checkpoint nào đứng trước, checkpoint nào đứng sau, mẫu thật sự được sinh bằng cấu hình nào, temperature, cơ số log, mặt nạ, và cách gộp theo token hay theo câu.
- **Dữ liệu:** số prompt, số câu, số token, phân bố độ dài, bao nhiêu chỗ thiếu xác suất của teacher, đuôi ngoài top-k xử lý ra sao.
- **Kết quả:** trung bình kèm độ phân tán, các phân vị, phần góp lớn nhất, và tỉ lệ bị cắt ngưỡng.

Ví dụ ở KL3.1 cho thấy vì sao cần dòng cuối. Khi cả $100$ mẫu đều là $C$, phương sai mẫu bằng $0$, và khoảng tin cậy tính theo công thức quen thuộc hẹp như một điểm. Nó trông rất chắc chắn, trong khi thứ quyết định KL chưa hề xuất hiện.

"Chưa thấy sự kiện hiếm nào" không đủ để chặn trên một KL tùy ý. Muốn có cận, bạn phải trả giá bằng thêm giả định hoặc thêm dữ liệu: tính chính xác trên tập hữu hạn, giả định tỉ số xác suất bị chặn, chủ động hỏi những sự kiện hiếm, hoặc để riêng một tập kiểm tra. Hãy làm việc đó trước khi dùng con số này để chỉnh $\beta$, dừng huấn luyện, hay tuyên bố student đã khớp teacher.

[[21 code]]
.title KL3 · Sự kiện hiếm và chỗ hổng của $k_3$
.prompt Mã không mô phỏng ngẫu nhiên, nó tính thẳng từ hai phân phối đã biết. Hãy đoán trước: nếu trong $100$ mẫu có đúng một mẫu $R$, trung bình của $k_1$ bằng bao nhiêu? So với KL thật thì cao hay thấp hơn?
.explain KL thật khoảng $0{,}99209$, xác suất bỏ sót $R$ khoảng $0{,}90479$. Gặp đúng một $R$ thì trung bình $k_1$ nhảy lên khoảng $9{,}93$, gấp mười lần giá trị thật. Ví dụ thứ hai in KL $0{,}693$, $k_3$ bằng $0{,}193$, và khoảng cách $0{,}5$ đúng bằng phần $q$ đặt ra ngoài vùng của $p$. Mã làm tròn $\log q(C)$ thành $0$, sai số nhỏ hơn nhiều so với mọi chữ số được in.
[[/]]

## KL3.6 | Không thấy trong 1000 mẫu không có nghĩa là không có

Ví dụ $\log q(R)=-1000$ có vẻ quá đáng, nên ta thử một tình huống đời thường hơn. Student cho một token xác suất $0{,}001$. Teacher gần như cấm nó, chỉ cho $10^{-9}$. Rút mẫu từ student rồi trung bình log-tỉ số thì ta đang đo reverse KL, và phần góp của riêng token này là

$$0{,}001\times\ln\frac{0{,}001}{10^{-9}}=0{,}001\times13{,}8\approx0{,}0138\text{ nat}$$

Nếu mọi token khác cộng lại góp $0{,}01$ nat, một mình token hiếm này chiếm hơn nửa tổng KL.

Giờ bạn lấy $1000$ mẫu. Xác suất không gặp nó lần nào là $0{,}999^{1000}\approx36{,}8\%$. Hơn một phần ba số lần đo, bạn báo KL khoảng $0{,}01$ mà không hay biết gì. Muốn có $95\%$ cơ hội gặp nó ít nhất một lần thì cần bao nhiêu mẫu? Ta cần $0{,}999^n\le0{,}05$, lấy log hai vế:

[[25 formula]]
% công thức (giữ nguyên): n\ge\frac{\ln 0{,}05}{\ln 0{,}999}\approx 2994{,}2
.cap Làm tròn lên, ta cần $2995$ mẫu chỉ để có $95\%$ cơ hội nhìn thấy token ấy một lần.
[[/]]

Mà gặp một lần cũng chưa đủ để ước lượng cho chính xác. Khi có đủ phân phối trên từ điển, hãy cộng thẳng như ở KL3.4, và ở từng tiền tố vấn đề này biến mất. Khi buộc phải lấy mẫu, có hai phép thử rẻ tiền: báo log-tỉ số lớn nhất bạn đã gặp, và xem ước lượng đổi bao nhiêu khi tăng gấp đôi số mẫu.

:::far Quy tắc nhẩm $3/p$
Khi $p$ nhỏ, $\ln(1-p)\approx-p$, còn $\ln0{,}05\approx-3$. Vậy số mẫu cần để có $95\%$ cơ hội gặp một sự kiện hiếm vào khoảng $3/p$. Với $p=0{,}001$ là $3000$, sát con số $2995$ vừa tính. Đọc ngược lại, $n$ mẫu sạch chỉ cho phép nói tỉ lệ lỗi không quá khoảng $3/n$. [AG9](lesson:ag-trajectory-audit) dùng đúng quy tắc này khi đọc quỹ đạo của agent mà không thấy lỗi nào.
:::

[[27 summary]]
.items
- Ước lượng không chệch vẫn có thể sai gần như mọi lần đo, nếu KL đến chủ yếu từ một sự kiện hiếm.
- $k_3$ không bao giờ âm, nhưng chỉ có trung bình đúng khi $q$ không đặt xác suất ra ngoài vùng của $p$. Giá trị đúng cũng chưa bảo đảm gradient đúng.
- Cộng cả từ điển bỏ được sự ngẫu nhiên của một token. Prompt, tiền tố, mặt nạ và cách gộp vẫn phải ghi lại.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: $p(R)=0{,}001$, $\log q(R)=-1000$, còn lại là sự kiện thường $C$. KL thật $D(p\Vert q)$ gần với số nào nhất, tính bằng nat?
A) $-0{,}00100$
B) $0{,}99309$
C) $0{,}99900$
*D) $0{,}99209$
>A) Đó là con số bạn đo được khi mọi mẫu đều là $C$. Nó chỉ là log-tỉ số của sự kiện thường, chưa có phần góp của $R$.
>B) Bạn mới tính phần góp của $R$. Sự kiện $C$ còn góp thêm khoảng $-0{,}0009995$, nhỏ nhưng vẫn phải cộng vào.
>C) Bạn đã lấy log-tỉ số của $R$ bằng $1000$, quên số hạng $\ln0{,}001$ của $\log p(R)$. Log-tỉ số đúng là khoảng $993{,}09$.
E: Sự kiện hiếm góp $0{,}001\times(\ln0{,}001+1000)\approx0{,}993092$, sự kiện thường góp $0{,}999\times\ln0{,}999\approx-0{,}0009995$. Cộng lại được khoảng $0{,}99209$. Gần như toàn bộ KL đến từ một sự kiện nghìn lần mới gặp một lần.
S: KL3.1

Q: Vẫn với $p(R)=0{,}001$, bạn rút $100$ mẫu độc lập từ $p$. Xác suất không gặp $R$ lần nào là bao nhiêu?
A) $0{,}09521$
*B) $0{,}90479$
C) $0{,}90000$
D) $10^{-300}$
>A) Đó là xác suất gặp $R$ ít nhất một lần, tức phần bù của đáp số. Đề hỏi xác suất không gặp lần nào.
>C) Bạn đã trừ thẳng $100\times0{,}001$ khỏi 1. Các lần rút độc lập phải nhân với nhau: $0{,}999^{100}$.
>D) Bạn đã nhân xác suất gặp $R$ trong cả $100$ lần. Không gặp lần nào nghĩa là mỗi lần đều ra $C$, xác suất $0{,}999$.
E: Mỗi mẫu ra $C$ với xác suất $0{,}999$, và các mẫu độc lập, nên $0{,}999^{100}\approx0{,}90479$. Trong hơn chín phần mười số lần đo ấy, ước lượng bỏ sót gần như toàn bộ KL.
S: KL3.1

Q: $p=(1;\,0)$, $q=(0{,}5;\,0{,}5)$. Trung bình của $k_3$ khi lấy mẫu từ $p$ bằng bao nhiêu?
A) $\ln2$
B) $1-\ln2$
*C) $\ln2-0{,}5$
D) $\infty$
>A) Đó là KL thật. Bạn đã coi $k_3$ luôn không chệch, nhưng điều kiện ấy hỏng vì $q$ đặt $0{,}5$ ra ngoài vùng của $p$.
>B) Bạn đã đảo tỉ số thành $p/q=2$. Trong bài, $r=q(X)/p(X)$, ở đây bằng $0{,}5$.
>D) Vô cực là KL theo chiều ngược, $D(q\Vert p)$, vì $p$ gán 0 cho nơi $q$ có xác suất. Đề hỏi $D(p\Vert q)$ và nó hữu hạn.
E: Mọi mẫu từ $p$ đều ra kết quả đầu, nên $r=0{,}5$ và $k_3=0{,}5-1+\ln2=\ln2-0{,}5\approx0{,}193$. KL thật là $\ln2\approx0{,}693$: $k_3$ thấp hơn đúng phần $0{,}5$ mà $q$ đặt ra ngoài, và lấy thêm mẫu không chữa được.
S: KL3.2

Q: Tại mỗi tiền tố đã lấy mẫu, bạn cộng KL qua cả từ điển thay vì rút một token. Bạn đã loại bỏ được nguồn ngẫu nhiên nào?
*A) Việc rút token tại chính các tiền tố ấy
B) Việc chọn prompt và sinh ra các tiền tố
C) Độ lệch khi tiền tố do policy khác $p$ sinh
D) Phần dao động do câu dài ngắn khác nhau
>B) Prompt và tiền tố vẫn là mẫu ngẫu nhiên. Trung bình trên tập dữ liệu vẫn là một ước lượng.
>C) Cộng cả từ điển cho KL đúng tại tiền tố bạn đang đứng, nhưng không sửa được việc những tiền tố ấy không đại diện cho $p$.
>D) Độ dài câu do quá trình sinh quyết định, vẫn ngẫu nhiên như trước. Phép cộng chỉ thay cho một lần rút token.
E: Phép cộng thay cho đúng một lần tung xúc xắc: chọn token tại tiền tố. Prompt, tiền tố và độ dài câu vẫn ngẫu nhiên, nên trung bình trên chúng vẫn dao động. Nếu tiền tố do policy khác sinh, con số vẫn lệch như cũ.
S: KL3.4

Q: Bạn cắt ngưỡng log-tỉ số để bớt vài giá trị quá lớn. Con số in ra còn là ước lượng không chệch của KL ban đầu không?
A) Còn, vì chỉ vài mẫu hiếm bị ảnh hưởng
*B) Không, nên phải ghi ngưỡng và tỉ lệ bị cắt
C) Còn, miễn là trung bình trên đủ nhiều mẫu
D) Còn, nếu cắt đều cả hai phía cho cân đối
>A) Vài mẫu hiếm ấy thường chính là những mẫu góp nhiều nhất. Đổi giá trị của chúng là đổi luôn trung bình.
>C) Thêm mẫu làm con số bớt dao động, nhưng nó hội tụ về KL đã cắt chứ không về KL ban đầu.
>D) Đuôi của log-tỉ số không đối xứng, nên cắt hai phía vẫn đổi trung bình. Cân đối về hình thức không làm mất độ chệch.
E: Cắt ngưỡng đổi giá trị đúng ở những mẫu góp nhiều nhất, nên ước lượng lệch khỏi KL ban đầu, dù đỡ giật hơn. Thêm mẫu chỉ làm nó hội tụ về đại lượng đã cắt. Vẫn dùng được, miễn ghi ngưỡng, tỉ lệ mẫu bị cắt và giá trị chưa cắt nếu đo được.
S: KL3.3

Q: Cả $100$ mẫu đều là sự kiện thường gặp, phương sai mẫu bằng $0$, khoảng tin cậy hẹp như một điểm. Kết luận nào đúng?
A) KL đã đo chính xác, vì không còn dao động
B) KL thật đang âm, vì mọi log-tỉ số đều âm
C) Đổi sang $k_3$ là khỏi lo bỏ sót sự kiện hiếm
*D) Sự kiện hiếm nặng ký có thể chưa xuất hiện
>A) Phương sai mẫu chỉ mô tả những gì đã thấy. Nó bằng 0 chính vì $R$ chưa xuất hiện lần nào.
>B) Kỳ vọng của log-tỉ số, tức KL, không bao giờ âm. Từng mẫu âm chỉ cho thấy bạn mới gặp phần thường.
>C) $k_3$ cũng tính trên chính những mẫu ấy. Không có mẫu $R$ thì nó cũng bỏ sót phần góp của $R$.
E: Phương sai mẫu chỉ mô tả những gì đã thấy, nên khoảng tin cậy hẹp không nói gì về phần chưa thấy. Trong ví dụ của bài, phần chưa thấy chiếm gần như toàn bộ KL. Muốn có cận thì phải thêm giả định hoặc thêm dữ liệu.
S: KL3.5

Q: Một token có xác suất $0{,}001$. Cần ít nhất bao nhiêu mẫu để có $95\%$ cơ hội gặp nó ít nhất một lần?
A) $1000$
B) $950$
C) $2994$
*D) $2995$
>A) Bạn đã lấy nghịch đảo của $0{,}001$. Với $1000$ mẫu, vẫn còn khoảng $36{,}8\%$ khả năng không gặp lần nào.
>B) Bạn đã chia $0{,}95$ cho $0{,}001$ như thể xác suất cộng dồn tuyến tính. Các lần rút phải nhân với nhau.
>C) Bạn đã làm tròn xuống $2994{,}2$. Với $2994$ mẫu, $0{,}999^{2994}$ vẫn nhỉnh hơn $0{,}05$ một chút, nên phải làm tròn lên.
E: Cần $0{,}999^n\le0{,}05$, tức $n\ge\ln0{,}05/\ln0{,}999\approx2994{,}2$, làm tròn lên thành $2995$. Với $1000$ mẫu, bạn vẫn có $36{,}8\%$ khả năng không gặp nó lần nào.
S: KL3.6
[[/]]
