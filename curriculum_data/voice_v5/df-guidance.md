@lesson df-guidance | DF7 | Classifier-Free Guidance: Đẩy Quá Tay Thì Lấy Mẫu Từ Đâu?
@sig meaning.h3.p.p.anim.h3.formula.p.p.h3.p.ul.p.h3.p.p.p.h3.ul.anim.h3.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Classifier-free guidance: đẩy quá tay thì lấy mẫu từ đâu?
@short
Guidance
@lede
Vặn guidance lên 8, ảnh nào cũng đúng chủ đề và ảnh nào cũng na ná nhau. Trong một chiều, ta có thể đo chính xác xem các mẫu đã chạy đi đâu.
@studio
- Viết vài câu giải thích núm guidance cho người dùng một ứng dụng tạo ảnh, trong đó nói rõ cái giá của việc vặn cao.
- Tại $x=0{,}5$, $\sigma=1$, tự tính score có điều kiện, score không điều kiện, rồi score với $w=3$ cho hai lớp trong bài.
- Bạn phải chọn $w$ cho một sản phẩm. Viết quy trình chọn, có thước đo đa dạng và có nhóm người chấm.
@body

[[0 meaning]]
.why Gần như mọi công cụ tạo ảnh đều có một núm guidance. Ai cũng biết vặn cao thì ảnh rõ hơn, nhưng ít người nói được mình đang lấy mẫu từ phân phối nào. Bài này tính ra câu trả lời trên một ví dụ đủ nhỏ để kiểm tra từng con số.
.learn
- Viết score có guidance và đổi qua lại giữa hai cách ký hiệu.
- Đoán được mẫu trôi về hướng nào khi $w$ tăng.
- Giải thích vì sao guidance không lấy mẫu từ phân phối nghiêng mà công thức gợi ra.
.pre DF3 về việc cộng các score, DF4 về ODE.
.next DF8 chưng cất teacher (kèm cả mức guidance của nó) vào một bước, DF9 huấn luyện mô hình bằng phần thưởng.
[[/]]

## DF7.1 | Vặn núm tới 8, ảnh rõ hơn và giống nhau hơn

Bài trước lo đi cho nhanh. Bài này lo đi tới đúng thứ người dùng xin. Bạn gõ prompt "một con mèo". Ở mức guidance thấp, ảnh rất đa dạng nhưng đôi khi chẳng thấy mèo đâu. Vặn lên 8, ảnh nào cũng là mèo, rất rõ, và con nào cũng na ná con nào. Người dùng thích. Người làm thống kê thì cau mày: rốt cuộc ta đang lấy mẫu từ phân phối nào?

Không gian ảnh quá lớn để trả lời thẳng, nên ta thu nhỏ bài toán về một chiều. Dữ liệu gồm hai lớp, $\mathcal{N}(-1;\,0{,}5^2)$ và $\mathcal{N}(+1;\,0{,}5^2)$, mỗi lớp một nửa. "Prompt" của ta là: hãy cho tôi lớp dương.

[[4 anim]]
% scene=guide id=anim-df-guidance-1
.lens Khi $w$ tăng, đường cam rời khỏi tâm lớp, còn vùng xám gần như đứng yên.
[[/]]

## DF7.2 | Guidance chỉ là một phép kéo dài

Ta có hai mũi tên. $s(x\mid c)$ chỉ về nơi dữ liệu của lớp $c$ dày hơn, còn $s(x)$ chỉ về nơi dữ liệu nói chung dày hơn. Hiệu của chúng cho biết riêng điều kiện $c$ đóng góp hướng nào. Guidance lấy hiệu đó và nhân lên $w$ lần:

[[6 formula]]
% công thức (giữ nguyên): \tilde s_w(x)=s(x)+w\,\big(s(x\mid c)-s(x)\big)=\nabla\log p(x)+w\,\nabla\log p(c\mid x)
.cap Xuất phát từ score không điều kiện, rồi đi thêm $w$ lần phần mà điều kiện $c$ mang lại.
[[/]]

Với $w=0$, ta bỏ qua điều kiện. Với $w=1$, ta được đúng score có điều kiện. Với $w>1$, ta cố tình đi quá tay theo hướng "giống lớp $c$ hơn mức trung bình".

Vế cuối của công thức là định lý Bayes. Viết $\log p(x\mid c)=\log p(x)+\log p(c\mid x)-\log p(c)$ rồi lấy đạo hàm theo $x$. Số hạng cuối không chứa $x$ nên biến mất, và hiệu $s(x\mid c)-s(x)$ chính là độ dốc của $\log p(c\mid x)$. Tức là phần được kéo dài luôn chỉ về nơi dễ nhận ra lớp $c$ nhất.

Trong [Classifier-Free Guidance](https://arxiv.org/abs/2207.12598), Ho và Salimans học cả hai score bằng một mạng duy nhất, chỉ cần thỉnh thoảng bỏ trống điều kiện lúc huấn luyện. Cẩn thận khi đọc bài gốc: họ viết $(1+w)\,s(x\mid c)-w\,s(x)$, nên $w$ của họ nhỏ hơn $w$ ở đây đúng 1.

Thử tính tại $x=0$ với mức nhiễu 1. Sau khi cộng nhiễu, phương sai mỗi lớp là $0{,}5^2+1^2=1{,}25$. Score của một Gaussian là khoảng cách tới tâm chia cho phương sai, nên score có điều kiện là $(1-0)/1{,}25=0{,}80$. Score không điều kiện bằng $0$, vì $x=0$ nằm chính giữa hai lớp. Với $w=4$, lực đẩy thành $4\times0{,}80=3{,}20$, gấp bốn lần mức đúng. Cộng dồn những lực đẩy quá tay ấy qua cả hành trình, mẫu sẽ dừng ở đâu?

## DF7.3 | Đo xem mẫu thật chạy đi đâu

Lab thả 400 điểm xuất phát, chạy ODE cho từng mức $w$ rồi đo trung bình và độ lệch chuẩn của kết quả:

- $w=0$: trung bình $0{,}000$, độ lệch chuẩn $1{,}124$. Một nửa rơi sai lớp, đúng như dữ liệu gốc.
- $w=1$: trung bình $0{,}957$, độ lệch chuẩn $0{,}510$. Rất gần lớp dương thật, vốn có trung bình 1 và độ lệch chuẩn $0{,}5$.
- $w=2$: $1{,}270$ và $0{,}357$. Từ đây không còn mẫu nào sai lớp.
- $w=4$: $1{,}599$ và $0{,}278$.
- $w=8$: $1{,}996$ và $0{,}224$.

Ở $w=8$, trung bình đã bị đẩy từ 1 ra tận 2, tức là hai độ lệch chuẩn kể từ tâm lớp, về phía **xa lớp kia**. Độ rộng co lại hơn một nửa. Đây chính là bản một chiều của những bức ảnh quá bão hòa và na ná nhau. Ta hay tưởng guidance đưa mẫu về ảnh điển hình của lớp. Thật ra nó đưa mẫu về những ảnh dễ phân biệt nhất với phần còn lại: con mèo "mèo nhất", chứ chưa chắc là con mèo thường gặp.

## DF7.4 | Phân phối ta tưởng, và phân phối ta nhận được

Nhìn công thức của score, ai cũng muốn kết luận ngay: guidance lấy mẫu từ $p(x\mid c)^w\,p(x)^{1-w}$, một phân phối nghiêng về lớp $c$. Suy luận nghe rất trơn tru, và ví dụ của ta đủ nhỏ để kiểm tra nó. Lab tính chính xác phân phối nghiêng ấy bằng cộng lưới. Với $w=8$, nó có trung bình $1{,}087$ và độ lệch chuẩn $0{,}434$. Mẫu thật thì ở $1{,}996$ và $0{,}224$, khác xa.

Suy luận sai ở thứ tự của hai phép toán. Tại mỗi mức nhiễu, guidance nghiêng các phân phối **đã cộng nhiễu**. Còn muốn đi về được phân phối nghiêng, ta cần một dãy khác: nghiêng dữ liệu gốc trước, **rồi mới** cộng nhiễu. Hai thứ tự ấy cho hai kết quả khác nhau, trừ khi $w$ bằng $0$ hoặc $1$. Bài [Classifier-Free Guidance is a Predictor-Corrector](https://arxiv.org/abs/2408.09000) phân tích kỹ điều này, và còn cho thấy DDPM và DDIM khi có guidance sẽ cho ra hai phân phối khác nhau. Lời hứa "ODE và SDE cùng phân phối" ở DF4 không còn dùng được ở đây, vì các phân phối nghiêng ở từng mức nhiễu không nối được thành một dãy "cùng dữ liệu, cộng nhiễu dần".

:::slow Đổi thứ tự thì khác bao nhiêu?
Lấy phần dễ nhất của phép nghiêng: nâng mật độ lên lũy thừa $2$. Với Gaussian, số mũ gấp đôi nghĩa là phương sai còn một nửa. Cho dữ liệu có phương sai $1$, nhiễu cũng có phương sai $1$. Nghiêng trước: $1$ còn $0{,}5$, cộng nhiễu được $1{,}5$. Cộng nhiễu trước: được $2$, nghiêng xong còn $1$. Cùng hai phép tính, đổi thứ tự thì $1{,}5$ thành $1$. Guidance làm theo cách thứ hai, nên đám mẫu hẹp hơn mức nó đáng có.
:::

Vì vậy hãy xem guidance như một thủ thuật hữu ích, chưa phải một phép suy luận Bayes. Nó vẫn làm ảnh đẹp hơn, chỉ là những câu kiểu "$w=3$ nghĩa là lớp quan trọng gấp ba" không có nội dung chính xác nào phía sau.

## DF7.5 | Vậy nên dùng núm này ra sao?

- **Quét $w$ và vẽ hai trục**, một trục là độ khớp prompt, một trục là độ đa dạng. Nếu chỉ nhìn độ khớp prompt, bạn sẽ luôn bị kéo về phía $w$ cao.
- **Tắt guidance ở hai đầu.** Khi nhiễu còn rất cao, đẩy mạnh làm mất đa dạng của bố cục. Khi nhiễu đã rất thấp, đẩy gần như không đổi gì mà vẫn tốn thêm một lần gọi mạng. Nhiều hệ thống chỉ bật ở khoảng giữa.
- **Kẹp biên độ.** Với $w$ lớn, $x_0$ dự đoán có thể vượt ra ngoài khoảng giá trị của ảnh. Kẹp cứng gây cháy sáng, nên người ta co giá trị lại theo phân vị.
- **Ghi rõ $w$ khi so sánh.** Hai mô hình ở hai mức $w$ khác nhau thì chưa so được, và mức tốt nhất của mỗi mô hình cũng khác nhau.

[[19 anim]]
% scene=goodhart id=anim-df-guidance-2
[[/]]

## DF7.6 | Người anh em trong LLM

Mô hình ngôn ngữ cũng có lúc lấy hiệu của hai lời đoán rồi khuếch đại lên. Contrastive decoding trừ đi log-xác suất của một mô hình yếu hơn. Có người áp thẳng công thức guidance lên logit, dùng một lần chạy với prompt đầy đủ và một lần với prompt trống. Ở đó câu chuyện dễ chịu hơn một chút: tại **một** token, nghiêng rồi chuẩn hóa là phép tính chính xác. Nhưng với cả câu thì vấn đề cũ quay lại, vì tích của các phân phối đã chuẩn hóa từng bước khác với phân phối nghiêng của cả câu. [KD3](lesson:kd-mixtures) gặp đúng hiện tượng này khi trộn nhiều teacher.

RL cũng có họ hàng với công thức này. Phân phối tỉ lệ với $p(x)\,p(c\mid x)^w$ chính là nghiệm của bài toán "tối đa phần thưởng $w\log p(c\mid x)$, trừ đi KL tới mô hình gốc". Ở [IT6](lesson:it-variational) nó tên là exponential tilt, $q\,e^{r/\beta}$, với $r=\log p(c\mid x)$ và $\beta=1/w$. Vặn guidance lên cao vì thế giống như hạ hệ số phạt KL của RLHF: điểm tăng, và mô hình rời xa gốc. Muốn thật sự lấy mẫu từ nó, ta phải huấn luyện, hoặc lấy lại mẫu có trọng số; cộng score thôi thì không đủ. [DF9](lesson:df-rl) đi theo hướng huấn luyện.

## DF7.7 | Một phép thử nên tự làm

Đến đây bạn có thể tự kiểm tra xem mình đã hiểu cơ chế chưa. Cho hai lớp hai độ rộng khác nhau, $0{,}2$ và $1{,}0$, rồi đẩy về lớp rộng. Trước khi chạy, hãy viết ra dự đoán: khi $w$ lớn, mẫu chạy về đâu? Gợi ý là hãy hỏi ở đâu $\log p(c\mid x)$ tăng nhanh nhất. Đáp án không nằm ở tâm của lớp rộng.

[[25 code]]
.title DF7 · Đo phân phối sau guidance
.prompt Với $x=0$, $\sigma=1$, $w=4$, tính tay ba score rồi so với dòng cuối chương trình in ra. Sau đó làm bài ở DF7.7: đổi độ rộng của hai lớp và đoán hướng trôi trước khi chạy.
.explain Bảng in ra đặt mẫu có guidance cạnh phân phối nghiêng tính bằng cộng lưới, để bạn thấy hai cột rời nhau khi $w$ tăng. Score ở đây được tính bằng công thức chính xác, nên khoảng cách ấy không thể đổ cho mạng học chưa tốt.
[[/]]

[[26 conceptlab]]
% model=goodhart id=clab-df-guidance
.lens Đẩy mạnh một thước đo thay thế thì điểm của nó cứ tăng, còn mục tiêu thật đi lên rồi đi xuống. $w$ cũng là một lực đẩy kiểu ấy.
[[/]]

[[27 summary]]
.items
- Guidance đẩy mẫu ra xa lớp khác, vượt qua cả tâm của lớp mình.
- Nghiêng rồi cộng nhiễu khác với cộng nhiễu rồi nghiêng. Vì vậy mẫu không tới được phân phối nghiêng mà công thức gợi ra.
- Khi báo cáo, ghi $w$ cùng với độ đa dạng. Chỉ nhìn độ khớp prompt thì lúc nào $w$ cao cũng thắng.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Tại một điểm, score không điều kiện là $0{,}2$ và score có điều kiện là $0{,}8$. Theo ký hiệu trong bài, $w=1$ cho score nào?
A) $0{,}2$
B) $1{,}4$
C) $1{,}0$
*D) $0{,}8$
>A) Bạn dừng ở score không điều kiện, đó là trường hợp $w=0$. Với $w=1$, phần chênh $0{,}6$ được cộng vào trọn vẹn.
>B) Bạn đang dùng quy ước của bài gốc, $2\times0{,}8-0{,}2$. Theo ký hiệu ở đây, con số ấy ứng với $w=2$.
>C) Bạn cộng hai score lại với nhau. Thứ được nhân $w$ rồi cộng vào là hiệu của chúng, $0{,}8-0{,}2$.
E: $0{,}2+1\times(0{,}8-0{,}2)=0{,}8$, đúng bằng score có điều kiện. Ra $1{,}4$ là do dùng quy ước của bài gốc, nơi $w=1$ đã là đẩy quá tay. Ra $0{,}2$ là tưởng $w=1$ nghĩa là bỏ qua điều kiện, việc đó thuộc về $w=0$.
S: DF7.2

Q: Bài gốc viết $(1+w)\,s(x\mid c)-w\,s(x)$. Mức $w=3$ của họ ứng với $w$ nào ở đây?
*A) $4$
B) $3$
C) $2$
D) $-3$
>B) Nếu hai bên cùng là 3 thì hệ số trước $s(x\mid c)$ phải bằng nhau. Nhưng của họ là $1+3$, còn ở đây chỉ là 3.
>C) Bạn trừ 1 thay vì cộng 1. Thử với score có điều kiện thuần: bài gốc ghi $w=0$, còn ở đây ghi $w=1$, lớn hơn.
>D) $-3$ là hệ số đứng trước $s(x)$, số hạng không điều kiện. $w$ ở đây là hệ số đứng trước $s(x\mid c)$.
E: Ở đây hệ số trước $s(x\mid c)$ chính là $w$, còn của họ là $1+3=4$. Hai quy ước lệch nhau đúng 1. Kiểm lại bằng hệ số trước $s(x)$: ở đây là $1-4=-3$, khớp với $-w$ của họ.
S: DF7.2

Q: Đẩy về lớp dương với $w=8$, mẫu trong lab dồn về đâu so với tâm lớp?
A) Về sát tâm lớp, nơi có mẫu điển hình nhất
*B) Vượt qua tâm, về phía xa lớp còn lại
C) Lùi lại phía lớp kia, vì hai lực kéo nhau
D) Quanh tâm lớp, nhưng trải rộng hơn trước
>A) Rất nhiều người nghĩ như vậy, nhưng lab đo được khác: tâm lớp ở 1 mà mẫu dồn quanh 2. Mẫu dễ nhận ra nhất không phải là mẫu thường gặp nhất.
>C) Hiệu $s(x\mid c)-s(x)$ trong ví dụ này luôn chỉ ra xa lớp kia. Nhân nó lên thì mẫu càng rời xa, chứ không lùi lại.
>D) Mẫu vừa rời tâm vừa co lại, độ lệch chuẩn từ $0{,}510$ còn $0{,}224$. Đó là lý do các ảnh trông na ná nhau.
E: Trung bình đi từ $0{,}957$ lên $1{,}996$ trong khi tâm lớp ở 1, còn độ lệch chuẩn co từ $0{,}510$ xuống $0{,}224$. Guidance tìm nơi dễ phân biệt với lớp kia nhất, và nơi ấy không phải là chỗ của mẫu điển hình.
S: DF7.3

Q: Với $w=8$, mẫu trong lab lệch xa phân phối $p(x\mid c)^w\,p(x)^{1-w}$, dù score được tính chính xác. Vì sao?
A) Vì phân phối ấy không chuẩn hóa được khi $w$ lớn
B) Vì ODE không thêm nhiễu, dùng DDPM thì sẽ khớp
*C) Vì nghiêng rồi cộng nhiễu khác cộng nhiễu rồi nghiêng
D) Vì mạng chỉ được huấn luyện với $w$ bằng 0 hoặc 1
>A) Lab đã tính được phân phối ấy bằng cộng lưới: trung bình $1{,}087$, độ lệch chuẩn $0{,}434$. Vậy nó chuẩn hóa được, chỉ là mẫu không rơi vào đó.
>B) Thêm nhiễu lúc lấy mẫu không sửa được thứ tự của hai phép toán. DDPM có guidance cũng không tới được phân phối nghiêng.
>D) Lab này không có mạng nào, score được tính thẳng từ công thức. Không huấn luyện thì cũng không đổ cho huấn luyện được.
E: Guidance nghiêng các phân phối đã cộng nhiễu, còn muốn về được phân phối nghiêng thì phải nghiêng dữ liệu gốc trước rồi mới cộng nhiễu. Đổi sang DDPM cũng không cứu được, nó chỉ cho ra một phân phối khác nữa. Trong lab không có mạng nào, nên cũng không thể đổ cho huấn luyện.
S: DF7.4

Q: Bộ lấy mẫu đi 20 bước, bước nào cũng bật guidance với $w=8$. Mỗi ảnh cần bao nhiêu lượt tính mạng?
A) 20 lượt
B) 160 lượt
*C) 40 lượt
D) 180 lượt
>A) Đó là số lượt khi tắt guidance. Công thức cần cả $s(x\mid c)$ lẫn $s(x)$, nên mỗi bước phải chạy mạng hai lần.
>B) Bạn nhân 20 bước với $w=8$. $w$ chỉ là một con số trong phép nhân cuối, vặn lên bao nhiêu cũng không tốn thêm lượt nào.
>D) Bạn lấy $20\times(1+8)$, như thể mỗi đơn vị của $w$ tốn một lượt. Thật ra chỉ cần thêm đúng một lượt không điều kiện ở mỗi bước.
E: Mỗi bước cần hai dự đoán, có và không có điều kiện, nên là $20\times2=40$. Con số $w$ chỉ đem nhân với hiệu của hai dự đoán, không sinh thêm lượt tính nào. Ra 160 là do nhân số bước với $w$.
S: DF7.5

Q: Bạn cần so hai mô hình ảnh. Một bên đang chạy ở $w=2$, bên kia ở $w=7$. Nên làm gì?
A) So ngay, vì mỗi bên đang ở mức hợp với mình
*B) Quét $w$ ở cả hai, rồi so hai đường đánh đổi
C) Đưa cả hai về cùng $w=4{,}5$ rồi so một lần
D) So riêng độ khớp prompt, vì đa dạng tùy vào $w$
>A) Bên $w=7$ có thể khớp prompt hơn chỉ vì đẩy mạnh hơn. So ngay thì bạn không biết mình đang so hai mô hình hay so hai mức $w$.
>C) Cùng một con số không có nghĩa là cùng một mức đẩy. $4{,}5$ có thể vừa đẹp cho bên này mà quá tay với bên kia.
>D) Độ khớp prompt cũng tùy vào $w$, và thường tăng theo nó. Chỉ nhìn số này thì bên chạy ở $w=7$ gần như chắc thắng.
E: Mỗi mô hình có mức tốt nhất riêng, nên phải nhìn cả đường khớp prompt và đa dạng khi $w$ thay đổi. Ép về một mức chung nghe công bằng nhưng có thể thiệt cho một bên. Độ khớp prompt cũng tùy vào $w$, và chỉ nhìn nó thì bên $w$ cao được lợi.
S: DF7.5
[[/]]
