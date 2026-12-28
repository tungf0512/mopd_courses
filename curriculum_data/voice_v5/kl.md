@lesson kl | 4 | Reverse KL và Forward KL
@sig frameworkmap.meaning.p.h3.p.kldemo.anim.conceptlab.h3.cards2.analogy.h3.p.p.mathdeep.code.h3.p.h3.mathdeep.code.h3.ul.h3.p.h3.cards2.h3.p.mathdeep.warn.reflist.summary.reflist.note.h3.p.reflist.p.p.p.p.h3.p.p.conceptlab.h3.p.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.ul.p.h3.p.p.p.h3.p.p.ul.p.quiz
@title
Forward KL và reverse KL: cùng hai phân phối, hai con số
@short
Forward KL và reverse KL
@lede
Cùng một teacher, hai student. Đo theo một chiều KL thì student này gần teacher hơn, đảo chiều lại thì student kia thắng. Bài này cho bạn thấy vì sao, và cách chọn chiều cho việc của mình.
@studio
- Dùng hai con xúc xắc lệch để giải thích hai chiều KL cho một bạn chưa học xác suất nhiều. Khi nào câu "reverse KL chọn một đỉnh" không còn đúng?
- Từ định nghĩa tổng, tự kiểm tra ba điều: khi nào KL vô hạn, kỳ vọng lấy theo ai, và KL bằng bao nhiêu khi hai phân phối giống nhau.
- Kẻ bảng $2\times2$: tiền tố do student hay teacher viết, loss tại mỗi tiền tố là forward hay reverse. Điền một ví dụ vào từng ô, rồi dùng bảng đó để bác bỏ câu "forward KL luôn là off-policy".
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Khi student không thể giống hệt teacher, nó phải chọn sai ở đâu. Chiều KL là thứ quyết định sai ở đâu thì bị phạt nặng. Hiểu điều này, bạn đọc được loss của các bài báo distillation và RL, và không bị cái tên "forward" hay "reverse" dẫn đi nhầm.
.learn
- Phân biệt KL trên cả câu với KL tại từng token, và biết vì sao cả hai chiều đều dùng được trên tiền tố do student viết.
- Giải thích từ công thức vì sao forward KL sợ bỏ sót, còn reverse KL sợ đi lạc, rồi tự kiểm tra bằng số.
- Phân biệt KL tính trên cả từ điển với ước lượng từ một token được rút ra.
- Biết các divergence khác trong GKD và bốn vai khác nhau của KL sau pretraining.
.pre F2 về KL và bất đẳng thức Gibbs, bài 3 về vòng học OPD, KD5 về student bị bó buộc. B6 và HF3 đã dùng KL làm dây neo.
.next KL1–KL3 về gộp nhóm, hình học và cách đo KL. Bài 5–6 về hai bên lệch nhau và nhiều teacher. U7 dùng KL để dự đoán mức quên. OV4 chọn chiều KL.
[[/]]

Từ bài 3 tới giờ bạn dùng reverse KL mà chưa hỏi vì sao lại chọn chiều đó. Tại cùng một tiền tố, gọi $T$ là phân phối của teacher và $S$ là phân phối của student.

- **Forward KL**, $D(T\,\|\,S)$, lấy trung bình $\ln(T/S)$ theo $T$.
- **Reverse KL**, $D(S\,\|\,T)$, lấy trung bình $\ln(S/T)$ theo $S$.

Có một mẹo để khỏi nhầm: phân phối đứng **bên trái** dấu $\|$ là bên cho trọng số. Nhiều tài liệu viết $p$ và $q$ thay cho $T$ và $S$, có nơi $p$ là teacher, có nơi $p$ là student. Vì vậy việc đầu tiên khi đọc một công thức là tìm xem ai là teacher. Tới cuối bài, bạn sẽ dùng hai chiều này để chọn giữa hai checkpoint.

## 4.1 | Một quả đồi bắt chước hai quả đồi

Thử tưởng tượng teacher có hai cách trả lời đều hay, nên phân phối của nó có hai đỉnh. Student thì đơn giản hơn, chỉ vẽ được một đỉnh. Nó nên trải rộng để chạm cả hai, hay đứng gọn vào một bên?

Hình dưới đây cho bạn cảm giác về hai lựa chọn ấy. Các đường cong được **vẽ sẵn và chưa chuẩn hóa**: hình không tính KL và không chạy tối ưu, nên đừng đọc vị trí hay chiều cao của chúng như một kết quả. Ở mục 4.13 ta sẽ giải một bài toán thật với Gaussian.

[[5 kldemo]]
[[/]]

[[6 anim]]
% scene=klfit id=anim-kl-1
.lens Đổi qua lại hai chiều KL. Mỗi lần, hãy tìm xem quả đồi của student đang bỏ rơi chỗ nào.
[[/]]

[[7 conceptlab]]
% model=information id=kl-lab-1
.lens Giữ phân phối mục tiêu cố định và chỉ đổi mô hình. Phần nào của log-loss giảm được, phần nào vẫn còn đó dù mô hình đã khớp hoàn toàn?
[[/]]

## 4.2 | Sợ bỏ sót, hay sợ đi lạc?

Hai chiều KL thường được đặt tên theo hành vi mà chúng tạo ra. Tên gọi giúp nhớ, nhưng hãy xem lý do trước.

[[9 cards2]]
.cards
- Forward KL, hay được gọi là mean-seeking :: $D(T\,\|\,S)$ hỏi: "những gì teacher hay làm, student có nghĩ tới không?" Bỏ qua một kết quả mà teacher cho xác suất dương thì loss có thể vô hạn. Vì thế một Gaussian duy nhất có xu hướng trải ra để chạm nhiều đỉnh của teacher. Điều này chưa đủ để nói rằng mọi mô hình ngôn ngữ học bằng forward KL đều viết nhạt hay viết sai.
- Reverse KL, hay được gọi là mode-seeking :: $D(S\,\|\,T)$ hỏi: "những gì student hay làm, teacher có đồng ý không?" Đặt xác suất vào chỗ teacher cho bằng 0 thì loss vô hạn. Khi student bị giới hạn, nghiệm có thể đứng gần một đỉnh. Còn nếu student vẽ được đúng teacher, cả hai chiều cùng về 0 tại đó.
[[/]]

:::analogy Hai kiểu học trò
Một bạn học thi theo kiểu "không được bỏ chương nào", nên chương nào cũng biết một chút. Một bạn khác theo kiểu "chỉ nói điều mình chắc thầy gật đầu", nên giỏi vài chương và lờ đi phần còn lại. Khi đủ sức học hết, hai bạn viết ra bài giống nhau. Sự khác biệt chỉ lộ ra khi **sức có hạn**. Và nhớ rằng thầy gật đầu chưa chắc điều đó đúng: xác suất cao dưới teacher không phải là bằng chứng về sự thật.
:::

## 4.3 | Từ hình vẽ tới một câu trả lời thật

Phân phối trên văn bản phức tạp hơn hai quả đồi rất nhiều. Cùng một đề có vô số câu trả lời hay, và giữa chúng là những câu lai chẳng ra gì. Từ ví dụ Gaussian, người ta dễ suy ra: "forward KL đổ xác suất vào vùng giữa, nên sinh ra câu vô nghĩa; reverse KL tránh vùng đó, nên bớt bịa". Ví dụ Gaussian chỉ nói rằng một họ xấp xỉ hẹp có thể đổ xác suất vào vùng thấp giữa hai đỉnh. Nó không phải định lý về mô hình ngôn ngữ.

Vậy điều gì chắc chắn? Là ai cho trọng số. Reverse KL trên cả câu lấy trung bình theo câu của student, nên cách tự nhiên để ước lượng là cho student viết. Forward KL trên cả câu lấy trung bình theo câu của teacher, nên ta cần câu teacher viết. Còn tại một tiền tố cho trước, do ai viết cũng được, ta vẫn tính được cả hai chiều cho token tiếp theo.

[[14 mathdeep]]
.name Reverse KL trên cả câu: để student cho trọng số
.read
- \pi_{\text{student}}\,\|\,\pi_{\text{teacher}} :: Student đứng trước dấu $\|$, nên student là bên cho trọng số. Đảo hai vế là đổi sang đại lượng khác.
- \mathbb{E}_{y\sim\pi_{\text{student}}} :: Trung bình trên những câu student tự viết. Câu student hay viết thì được tính nhiều.
- \log(\pi_{\text{student}}/\pi_{\text{teacher}}) :: Tại câu đó, student tự tin hơn teacher bao nhiêu. Giá trị ở một câu lẻ có thể âm.
.whole Cho student viết nhiều câu, mỗi lần hỏi teacher thấy câu ấy đáng ngờ hơn student nghĩ bao nhiêu, rồi lấy trung bình. Đó là giá trị KL. Muốn có gradient thì phải tính thêm một điều: student đổi thì những câu nó viết ra cũng đổi.
.intuition Student chỉ bị phạt ở chỗ nó đi tới. Những câu teacher viết mà student không bao giờ viết hầu như không để lại dấu vết trong loss này. Vì vậy khi năng lực có hạn, student có thể bỏ bớt một vài cách trả lời. IT4 và IT5 nói rõ điều kiện, KD2 và PG4 nói về gradient.
.origin Đây là KL trên phân phối của cả câu trả lời. Khi huấn luyện, ta còn phải chọn cách ước lượng và cần teacher chấm được câu của student. Trong OPD vẫn có thể dùng forward KL tại từng tiền tố do student viết. MR2 và OD1 tách riêng ba chuyện: tiền tố do ai viết, so hai phân phối theo chiều nào, và gradient trên cả câu.
[[/]]

[[15 code]]
.title Một hàm KL, hai chiều
.prompt Cho hai phân phối rời rạc `p` và `q`, hãy viết một hàm KL **dùng được cho cả hai chiều**, rồi in ra để thấy $\mathrm{KL}[p\,\|\,q]\neq\mathrm{KL}[q\,\|\,p]$. Trước khi chạy, hãy đoán chiều nào vô hạn khi student cho một kết quả xác suất bằng 0.

- Nhớ: trọng số lấy theo phân phối ĐỨNG TRƯỚC trong ngoặc.
.explain Đổi thứ tự hai tham số là đổi luôn bên cho trọng số, nên ra số khác. Hàm trả về vô hạn khi mẫu số bằng 0 ở nơi trọng số dương, đúng theo định nghĩa, thay vì cộng một $\varepsilon$ nhỏ cho êm. Ở đây ta so hai phân phối cho sẵn, không có bước tối ưu nào.
[[/]]

## 4.4 | Khi teacher cố định, forward KL chính là cross-entropy

Nếu bạn từng fine-tune một mô hình trên dữ liệu có sẵn, bạn đã tối ưu forward KL mà không gọi tên nó. MLE ở F2, loss SFT ở SF1 và loss nhãn mềm ở KD1 là cùng một thứ, chỉ khác ai đứng ở vị trí $T$. Tách định nghĩa ra: $D(T\,\|\,S)$ bằng cross-entropy trừ đi entropy của $T$. Teacher cố định thì entropy ấy là hằng số, nên làm nhỏ KL cũng là làm nhỏ cross-entropy trên các câu lấy từ teacher.

Reverse KL không có đường tắt đó, vì student nằm ở cả hai nơi: trong log, và trong chính phân phối đang lấy trung bình. Đạo hàm phải đi qua cả hai.

Điều vừa nói áp dụng cho cả câu. Nếu bạn tự chọn một tập tiền tố rồi tính KL tại từng tiền tố, đó là một đại lượng khác. IT8 suy quy tắc nối hai loại này, còn KD2 và PG4 phân tích đồ thị tính toán của từng cách.

## 4.5 | Nhìn vào mẫu số để thấy ai bị phạt

Các tên "zero-avoiding" và "zero-forcing" nghe khó, nhưng chỉ cần nhìn mẫu số của phân số trong log là hiểu. Lưu ý trong công thức dưới, $p$ là teacher và $q$ là student.

[[19 mathdeep]]
.name Mẫu số tiến về 0 thì chuyện gì xảy ra?
.read
- p :: Phân phối mục tiêu, ở đây là teacher.
- q :: Phân phối đang học, ở đây là student, thường đơn giản hơn teacher.
- q\to0\text{ ở nơi }p\gt0 :: Teacher vẫn hay chọn kết quả này mà student gần như bỏ hẳn. Forward KL tăng không giới hạn, nên student tránh cho xác suất bằng 0 (zero-avoiding).
- q\gt0\text{ ở nơi }p\to0 :: Student vẫn chọn kết quả này mà teacher gần như không bao giờ. Reverse KL tăng không giới hạn, nên student bị ép về 0 ở đó (zero-forcing).
.whole Mỗi số hạng là một trọng số nhân với log của một tỉ số. Loss nổ khi trọng số còn dương mà mẫu số tiến về 0. Đổi chiều KL là đổi xem ai đứng ở mẫu số, tức là đổi xem lỗi của ai bị phạt không giới hạn.
.intuition Forward KL hỏi student có bỏ sót không, reverse KL hỏi student có đi lạc khỏi teacher không.
.origin Cách phân tích này có trong sách học máy xác suất kinh điển, ví dụ Bishop, PRML, mục 10.1. MiniLLM (Gu và cộng sự) dùng chính hình ảnh này để lập luận cho reverse KL khi chưng cất LLM.
[[/]]

[[20 code]]
.title Phủ rộng hay bám một đỉnh?
.prompt Teacher có hai kết quả xác suất gần $0{,}5$ và một kết quả thứ ba rất nhỏ nhưng vẫn dương. Có ba student cho sẵn: một phủ cả hai đỉnh nhưng rò ít xác suất sang kết quả thứ ba, một bám vào một đỉnh, một gần đúng. Hãy đoán thứ hạng của chúng theo forward KL rồi theo reverse KL trước khi chạy.
.explain Student gần đúng đứng đầu ở cả hai chiều. Hai student còn lại thì đổi chỗ: forward KL ưu tiên người phủ cả hai đỉnh, reverse KL phạt phần rò rỉ nên ưu tiên người bám một đỉnh. Ta chỉ xếp hạng ba lựa chọn cho sẵn, chưa tối ưu trên cả một họ student.
[[/]]

## 4.6 | Tính cả từ điển, một token, hay một phần?

Trên giấy, KL là một tổng trên mọi token trong từ điển. Trong bản cài đặt thật, bạn sẽ gặp ba cách, và cả ba đều có thể được ghi tên là "KL":

- **Một token được rút ra.** Log-tỉ số tại token ấy là một ước lượng của KL, nếu token được rút đúng từ phân phối bên trái và hai bên đều cho xác suất dương. Bạn vẫn phải ghi trọng số các tiền tố và gradient đi qua đâu.
- **Cả từ điển.** Cộng hết mọi token thì được KL chính xác tại tiền tố đang xét. Phần ngẫu nhiên còn lại nằm ở việc chọn đề và chọn tiền tố. Chi phí tùy lượt forward của teacher, lớp head và việc truyền dữ liệu.
- **Một phần từ điển, hoặc có chặn.** Chỉ giữ top-k, chuẩn hóa lại, hay chặn log-tỉ số đều có thể đổi cả mục tiêu lẫn gradient. KL1 tách riêng phần giữ lại và phần đuôi, KD2 và MR13 giải thích loss thưa.

## 4.7 | Giữa hai chiều còn những lựa chọn khác

Có cần chọn hẳn một bên không? GKD cho phép dùng những divergence nằm ở giữa. Một ví dụ là Jensen–Shannon có trọng số: trộn hai phân phối thành $m=\lambda p+(1-\lambda)q$, rồi tính

$$\lambda\,\mathrm{KL}(p\,\|\,m)+(1-\lambda)\,\mathrm{KL}(q\,\|\,m)$$

Vì $m$ có mặt cả hai bên, mẫu số không bằng 0 ở nơi trọng số dương, nên loss này không nổ. Nhiều người nói đẩy $\lambda$ về hai đầu thì được hai chiều KL. Làm đúng như thế với công thức trên, bạn sẽ được 0 ở cả hai đầu. Phải chia cho một hệ số thích hợp trước khi lấy giới hạn mới ra KL.

Khi hai phân phối đã rất gần nhau và không chạm biên, nhiều divergence trơn, sau khi chỉnh thang đo, nhìn gần như một: chúng cùng xấp xỉ bằng một hình học gọi là Fisher. Khoảng cách TV thì không theo quy luật ấy. IT5 định nghĩa từng loại, KL2 đi sâu vào hình học cục bộ.

## 4.8 | Một chữ KL, bốn công việc

Mở một bài báo về huấn luyện LLM, bạn có thể gặp KL ở nhiều chỗ và mỗi chỗ nó làm một việc. Hỏi "KL để làm gì, giữa ai với ai" sẽ nhanh hơn là đoán từ tên biến.

[[26 cards2]]
.cards
- Dây neo vào mô hình tham chiếu :: Cộng thêm $\beta\,\mathrm{KL}(\text{policy}\,\|\,\text{tham chiếu})$ vào mục tiêu để đổi bớt phần thưởng lấy việc ở lại gần điểm xuất phát. Nó làm giảm động lực đi xa, chứ không chặn hẳn reward hacking hay giữ được mọi kỹ năng trên những đề khác.
- Vùng tin cậy :: TRPO giới hạn mỗi bước cập nhật bằng KL giữa policy cũ và mới. Clipping của PPO phục vụ ý tương tự nhưng không đặt mức trần cứng cho KL. Hãy ghi rõ đang so ai với ai và trên trạng thái nào, xem PG1–PG4.
- Tín hiệu dạy :: Trong distillation, KL đo student lệch teacher bao nhiêu. Tiền tố do ai viết và dùng chiều nào là hai lựa chọn riêng. Teacher sai thì student học theo.
- Thước đo mức quên :: So mô hình trước và sau huấn luyện bằng KL trên những việc đã chọn. Một số nghiên cứu thấy con số này đi cùng mức quên, nhưng nó không thay được việc kiểm tra từng kỹ năng.
[[/]]

## 4.9 | Student viết tiền tố, mà vẫn dùng forward KL

Nhiều bài viết ghép "on-policy" với "reverse KL" như thể chúng là một. Hãy thử tách ra. Cho student viết câu, dừng ở từng tiền tố, và tại đó tính forward KL cho token tiếp theo. Dữ liệu là của student, còn trọng số trên các token là của teacher. Cách này hoàn toàn dùng được:

[[29 mathdeep]]
.name Ai viết tiền tố và chiều KL là hai lựa chọn riêng
.read
- d_{\pi_S} :: Các tiền tố do student viết ra, chỗ nào student hay tới thì được tính nhiều.
- D_{\rm KL}(\pi_T\Vert\pi_S) :: Forward KL cho token tiếp theo tại tiền tố đó, teacher cho trọng số.
.whole Đi tới những chỗ student hay tới, rồi tại mỗi chỗ hỏi: những token teacher muốn viết, student có nghĩ tới không?
.intuition Vòng kỳ vọng ngoài trả lời "học ở đâu", phần KL bên trong trả lời "học cái gì ở đó". Tổng này cũng không bằng forward KL trên cả câu, vì ở đó cả tiền tố cũng phải lấy theo teacher.
.origin Bài MR2 chứng minh kỹ hơn, và chỉ ra khi nào phải tính thêm gradient do student làm thay đổi các tiền tố.
[[/]]

:::warn Đừng mang hình hai quả đồi đi quá xa
"Trải rộng" hay "bám một đỉnh" xuất hiện khi student không đủ sức vẽ lại teacher. Khi student vẽ được đúng, cả hai chiều có cùng nghiệm với KL bằng 0. Vì vậy nếu ai đó nói reverse KL tự nó giảm bịa đặt hay cho văn hay hơn, hãy hỏi thí nghiệm nào cho thấy điều đó.
:::

[[31 reflist]]
[[/]]

[[32 summary]]
.items
- Forward $D(T\,\|\,S)$ coi trọng những gì teacher hay sinh. Reverse $D(S\,\|\,T)$ coi trọng những gì student hay sinh.
- KL vô hạn khi mẫu số bằng 0 ở nơi phân phối bên trái còn dương. Nếu student vẽ được đúng teacher, cả hai chiều đều về 0.
- Với teacher cố định, tại một tiền tố cho trước, forward KL và cross-entropy có cùng gradient theo student.
- Khi đọc mã, hãy tìm ba thứ: ai viết tiền tố, ai cho trọng số các token, và gradient đi qua những phép tính nào.
- KL đo hai phân phối khác nhau bao nhiêu. Câu trả lời có đúng hay không phải được đo riêng trên nhiệm vụ.
[[/]]

[[33 reflist]]
[[/]]

:::note Có thể so logit thay vì xác suất
CSD (Kim et al., ICLR 2026) tối ưu hiệu logit giữa từng cặp token thay vì chỉ dựa vào KL của xác suất. Xem MR14. Đây là chuyện thiết kế loss, khác với việc chọn chiều KL, và nó cũng không quyết định thay bạn rằng câu huấn luyện do ai viết.
:::

## 4.10 | Xem thêm cùng Nathan Lambert

Phần còn lại của chương là các bài tính tay. Trước khi vào đó, đây là một bài giảng cho thấy KL dùng làm dây neo trong RL ra sao. Hãy đọc câu tự hỏi bên dưới trước khi xem.

[[37 reflist]]
[[/]]

**Xem để:** hiểu KL giữ mô hình lại như thế nào, và chuyện đó liên quan gì tới khái quát hóa. **Tự hỏi trước:** một thí nghiệm cho thấy RL quên ít hơn SFT với một công thức huấn luyện cụ thể. Ta đã được phép nói "RL luôn quên ít hơn" chưa?

Nếu bạn muốn thấy KL trong mục tiêu của RLHF, [HF3](lesson:hf-objective) suy từng bước, có cả điều kiện xác suất dương và ví dụ về thang đo của phần thưởng so với $\beta$. Khi gặp một con số KL ở đâu đó, hãy hỏi nó so ai với ai, tính theo token hay theo câu, và mô hình kia là mô hình tham chiếu hay mô hình đã sinh dữ liệu.

Về phần toán: [IT4](lesson:it-relative-entropy) suy điều kiện xác suất dương, bất đẳng thức Jensen và liên hệ với TV. [IT5](lesson:it-divergences) xử lý các giới hạn của Jensen–Shannon có trọng số và hình học cục bộ. [IT6](lesson:it-variational) nối sang log-partition và ELBO. [IT8](lesson:it-sequences) suy quy tắc cộng KL dọc theo câu với đúng trọng số tiền tố.

Sau đó có thể đọc [KD6 · BinaryOPD và C-MOPD](lesson:paper-kl-free-opd), nơi loss chỉ giữ lại dấu của log-tỉ số. Bài ấy cũng xem chuyện gì xảy ra khi bỏ các token hai bên bất đồng mạnh, và khi các teacher có quyền phủ quyết nhau.

## 4.11 | Một token cho số âm, KL vẫn dương

Khi theo dõi log huấn luyện, bạn có thể thấy "KL" ở một token bằng $-1{,}1$ và nghĩ mã có lỗi, vì KL đâu có âm. Ta xem lại bằng cặp số đã dùng ở bài tính tay 3.11. Student cho $S=(1/4;\,3/4)$, teacher cho $T=(3/4;\,1/4)$ trên hai token A, B.

Nếu student rút trúng A, $\ln(S/T)=-\ln3$. Rút trúng B, được $+\ln3$. Student rút A một phần tư số lần, nên trung bình là $\frac14(-\ln3)+\frac34\ln3=\frac{\ln3}2$, một số dương. Từng lần rút có thể âm, chỉ có trung bình theo đúng $S$ mới chắc chắn không âm.

Trong ví dụ này, đảo $S$ và $T$ lại ra cùng một con số. Đó là do hai phân phối tình cờ đối xứng gương. Bình thường hai chiều khác nhau, như bạn sắp thấy.

Nếu teacher chỉ cho biết token đứng đầu, ví dụ $T(\text{A})=0{,}8$, thì phần $0{,}2$ còn lại có thể chia nhiều cách. [OD3](lesson:od-query-design) dựng hai teacher giống nhau ở token đầu mà KL khác nhau. Vì vậy khi báo cáo, hãy gọi đúng tên thứ mình đo: trung bình log-tỉ số tại token được rút, KL chính xác trên cả từ điển, hay loss thưa. Kèm theo đó là tiền tố lấy từ đâu.

[[45 conceptlab]]
% model=kl_gradient id=kl-lab-2
.lens Giữ teacher ở $0{,}80$. Đặt student ở $0{,}60$ rồi ghim kết quả, sau đó đổi sang $0{,}95$. Theo từng chiều, checkpoint nào có loss nhỏ hơn? Cuối cùng thử $0{,}01$ và tìm xem gradient nào gần 0 dù student còn rất xa teacher.
[[/]]

## 4.12 | Cùng một núm vặn, hai lực kéo

Giờ ta tính gradient. Chỉ có hai token A và B, teacher cố định ở $T(\text{A})=3/4$. Student cho $S(\text{A})=u=\sigma(z)$, và $z$ là núm vặn duy nhất. Hai chiều KL kéo $z$ mạnh yếu ra sao?

$$\frac{d}{dz}D(T\,\|\,S)=u-\tfrac34,\qquad \frac{d}{dz}D(S\,\|\,T)=u(1-u)\ln\frac{u(1-\frac34)}{(1-u)\frac34}$$

Cả hai đều là đạo hàm theo $u$ nhân với $du/dz=u(1-u)$. Ở chiều forward, thừa số ấy khử đúng mẫu số nên biến mất, còn lại hiệu "student trừ teacher" quen thuộc của cross-entropy. Ở chiều reverse nó vẫn nằm đó. Mục 4.17 viết ra từng bước và cho thấy thừa số này gây chuyện gì. Thay $u=1/2$ để so:

- **Forward:** giá trị $\frac34\ln\frac32+\frac14\ln\frac12\approx0{,}130812$ nat, đạo hàm $-\frac14$.
- **Reverse:** giá trị $\frac12\ln\frac43\approx0{,}143841$ nat, đạo hàm $-\frac{\ln3}4$.

Cả hai đạo hàm đều âm, nên gradient descent đều tăng $u$ về phía teacher. Chúng chỉ khác độ mạnh. Cùng hướng ở một điểm cũng chưa có nghĩa là cùng đường đi về sau.

Có hai lỗi hay gặp khi tự tính. Lỗi thứ nhất là quên hệ số $u(1-u)$: đạo hàm theo xác suất $u$ và theo logit $z$ là hai con số khác nhau, mà mô hình thì học qua logit. Lỗi thứ hai là rút được token A rồi lấy đạo hàm của $\ln S(\text{A})-\ln T(\text{A})$, tưởng đó là gradient của reverse KL. Phép tính ấy quên rằng khi $z$ đổi, tỉ lệ rút trúng A cũng đổi.

Nếu token này nằm giữa một câu dài, còn phải tính thêm việc nó dẫn tới những tiền tố nào. [KD2](lesson:kd-estimators), [PG4](lesson:pg-kl-gradients) và [OD1](lesson:od-sequence-gradients) đi tiếp phần đó.

## 4.13 | Vì sao một Gaussian lại trải rộng ra?

Ở mục 4.1 ta nợ một bài toán thật. Teacher là hai quả đồi giống nhau, đặt ở $-m$ và $m$:

$$T(x)=\tfrac12\mathcal N(-m,s^2)+\tfrac12\mathcal N(m,s^2),\qquad S=\mathcal N(\mu,v)$$

với $s,v>0$. Student chỉ được chỉnh tâm $\mu$ và phương sai $v$. Ta tìm student tốt nhất theo forward KL.

Entropy của teacher là hằng số nên bỏ qua. Bỏ thêm hằng số của Gaussian, còn lại phải làm nhỏ

$$\tfrac12\ln v+\frac{\mathbb E_T[(X-\mu)^2]}{2v}$$

Tử số bằng $\mathrm{Var}_T(X)+(\mathbb E_T X-\mu)^2$, nên tâm tốt nhất là $\mu^*=\mathbb E_T X=0$, ngay giữa hai đỉnh. Với tâm ấy, đạo hàm theo $v$ là $\frac1{2v}-\frac{\mathrm{Var}_T(X)}{2v^2}$. Cho bằng 0, ta được $v^*=\mathrm{Var}_T(X)=s^2+m^2$.

Đọc kết quả bằng lời: student chép lại trung bình và phương sai của teacher. Phương sai ấy gồm bề rộng của mỗi quả đồi, $s^2$, cộng với khoảng cách giữa hai quả, $m^2$. Với $m=3$, $s=1$, nghiệm là $\mathcal N(0,10)$. Tâm nằm đúng chỗ teacher hiếm khi tới. Đó là nguồn gốc của chữ "mean-seeking". Bạn đã thấy cùng kiểu hành xử ở [KD5](lesson:kd-capacity): student chỉ biết chia đều vẫn giữ đúng tổng $0{,}9$ của hai hành động A và B. Trong cả hai ví dụ, forward KL chép lại chính xác những con số mà student có núm vặn để chỉnh, rồi chịu sai ở phần còn lại.

Hai trường hợp cho thấy giới hạn của câu chuyện. Nếu $m=0$ (vẫn giữ $s=1$), teacher chỉ là $\mathcal N(0,1)$, cả hai chiều cùng đạt 0, chẳng có đỉnh nào để chọn. Và nếu student được phép là hỗn hợp hai Gaussian, cả hai chiều cũng đạt 0 tại $T$, dù hai đỉnh xa nhau tới đâu.

Còn reverse KL? Log của một tổng nằm bên trong trung bình theo $S$, nên không tách gọn như trên được. Khi hai đỉnh cách xa, một Gaussian hẹp nằm gần một đỉnh có thể cho loss tốt hơn Gaussian trải rộng, nhưng phải tính với đúng $m$, $s$ và trọng số của từng đỉnh mới biết. Hình vẽ sẵn ở đầu bài không chứng minh được điều này, và nó càng không nói gì về chuyện câu trả lời đúng hay sai.

## 4.14 | Khi student chỉ được chọn một trong hai

Câu "reverse KL chọn một đỉnh" đến từ đâu? Ví dụ nhỏ ở cuối KD5 trả lời được. Teacher cho $T=(0{,}6;\,0{,}4)$. Student cực kỳ cứng nhắc: hoặc luôn trả lời A, hoặc luôn trả lời B.

Theo reverse KL, luôn trả lời A tốn $-\ln0{,}6$, luôn trả lời B tốn $-\ln0{,}4$. A rẻ hơn, nên nó chọn A, đỉnh cao hơn. Theo forward KL, cả hai lựa chọn đều vô hạn, vì cái nào cũng bỏ mất một kết quả mà teacher có dùng. Forward KL không chọn nổi.

Giờ cho student được chia xác suất tùy ý cho A và B. Cả hai chiều lập tức chọn đúng $T$. Vậy "chọn một đỉnh" sinh ra từ việc student bị bó buộc, còn chiều KL chỉ quyết định nó xoay xở thế nào trong khuôn khổ ấy.

Mô hình thật thì ở giữa. Softmax với logit hữu hạn cho mọi token xác suất dương, nên "luôn trả lời A" chỉ là điểm tới hạn khi logit tiến ra vô cùng. Nhưng token bị che, số quá nhỏ bị làm tròn, hay việc chỉ xét vài ứng viên lại tạo ra số 0 thật.

## 4.15 | Trước khi chọn chiều KL, viết bốn dòng này

Gộp lại những gì đã thấy, bạn có thể tự kiểm tra bằng bốn câu trả lời ngắn:

1. Đang so phân phối nào với phân phối nào?
2. Student được phép có hình dạng gì, và có chỗ nào xác suất bằng 0 không?
3. Tiền tố và token được lấy từ đâu?
4. Con số nào đang được tối ưu, và gradient đi qua những đâu?

Rồi chọn thêm một cách đánh giá chất lượng nhiệm vụ độc lập với KL. Nếu bốn dòng này còn mơ hồ, chữ "forward" hay "reverse" không cứu được.

Có ba hướng đọc tiếp, tùy bạn đang vướng ở đâu. [KL1](lesson:kl-partitions) cho biết khi chỉ giữ top-k thì mất gì, và KL nhỏ bảo đảm được gì về xác suất của một sự kiện. [KL2](lesson:kl-trust-geometry) suy hình học Fisher, bước đi tự nhiên, và chuyện neo vào policy cũ đang đổi khác neo vào mô hình tham chiếu cố định thế nào. [KL3](lesson:kl-estimation-audit) dựng một trường hợp có sự kiện hiếm: hơn 90% số batch cho ước lượng k1 âm, trong khi KL thật gần một nat.

## 4.16 | Hai checkpoint, bạn chọn cái nào?

Đây là câu hỏi ta hẹn từ đầu bài. Bạn phải nén một mô hình và chỉ được giữ một trong hai checkpoint. Tại cùng một tiền tố, teacher $T$ chia xác suất cho hai cách viết A và B theo tỉ lệ 80% và 20%. Student $X$ cho A 60%, student $Y$ cho A 95%. $X$ lệch 20 điểm phần trăm, $Y$ chỉ lệch 15. Vậy $Y$ gần teacher hơn theo cả hai chiều KL, đúng không? Hãy đoán trước khi tính.

Để tính, nhớ cách đọc $D(P\,\|\,Q)$: rút mẫu theo $P$, rồi đo xem dự đoán bằng $Q$ thay cho $P$ tốn thêm bao nhiêu. Với log tự nhiên, dự đoán một kết quả tốn $-\ln$ xác suất của nó, tính bằng nat. Hiệu hai chi phí là $\ln(P/Q)$. Ở một kết quả riêng lẻ hiệu này có thể âm, lấy trung bình theo $P$ thì không bao giờ âm.

- **Forward $D(T\,\|\,X)$**, trọng số 80/20: $0{,}8\ln\frac{0{,}8}{0{,}6}+0{,}2\ln\frac{0{,}2}{0{,}4}\approx0{,}2301-0{,}1386=0{,}0915$ nat. Hãy hình dung 100 lượt điển hình của teacher, 80 lần A và 20 lần B.
- **Forward $D(T\,\|\,Y)$**, vẫn trọng số 80/20: riêng B đã góp $0{,}2\ln4\approx0{,}2773$, vì $Y$ chỉ dành 5% cho B. Cộng phần A, còn $0{,}1398$ nat. **$X$ thắng theo forward.**
- **Reverse $D(X\,\|\,T)$**, trọng số 60/40 của $X$: $0{,}6\ln\frac{0{,}6}{0{,}8}+0{,}4\ln\frac{0{,}4}{0{,}2}\approx0{,}1046$ nat.
- **Reverse $D(Y\,\|\,T)$**, trọng số 95/5 của $Y$: $0{,}95\ln\frac{0{,}95}{0{,}8}+0{,}05\ln\frac{0{,}05}{0{,}2}\approx0{,}0939$ nat. **$Y$ thắng theo reverse.**

Đảo chiều KL là đổi hai thứ cùng lúc: đảo tỉ số trong log và đổi bên cho trọng số. $Y$ gần như bỏ quên B. Teacher rút B 20% số lần nên forward KL thấy lỗi này rất rõ. $Y$ tự rút B chỉ 5% số lần nên reverse KL gần như không để ý.

Cả hai student đều cho mọi kết quả xác suất dương, vậy thứ hạng có thể đảo mà không cần số 0 nào. Nếu có student $Z$ khớp đúng 80/20, cả hai chiều đều chọn $Z$ với loss bằng 0. Vậy bạn giữ $X$ hay $Y$? Nếu cần giữ được cả cách viết B, forward KL đang nói điều bạn cần nghe.

## 4.17 | Loss còn lớn mà gradient đã nhỏ

Mở lại lab **Đổi KL direction, đổi gradient** và kiểm tra hai kết luận vừa rồi: teacher ở $0{,}80$, student lần lượt ở $0{,}60$ và $0{,}95$. Sau đó đặt student đúng $0{,}80$, hai loss và hai đạo hàm cùng bằng 0. Cuối cùng kéo student về $0{,}01$. Student giờ sai rất nặng. Đoán xem chiều nào kéo nó về mạnh hơn?

Tại $0{,}01$, forward loss khoảng $3{,}186$ nat và reverse loss khoảng $1{,}540$ nat, đều lớn. Nhưng đạo hàm theo logit $z$ của A lần lượt là $-0{,}79$ và $-0{,}0592$. Cả hai đều bảo tăng $z$, nhưng lực kéo của reverse chưa bằng một phần mười của forward. Nhìn gradient reverse nhỏ như thế, bạn dễ tưởng student sắp khớp, trong khi nó mới cho 1% ở nơi teacher cho 80%.

Vì sao vậy? Đặt $S(\text{A})=u$, $T(\text{A})=t$. Đạo hàm của reverse KL theo $u$ là $\ln\frac ut-\ln\frac{1-u}{1-t}$. Hai hằng số sinh ra khi lấy đạo hàm triệt tiêu nhau, vì tăng $u$ cũng là giảm xác suất của B. Đổi sang $z$ phải nhân thêm $u(1-u)$. Khi $u$ tiến về 0, log tiến ra vô cùng nhưng $u\ln u$ vẫn tiến về 0, nên đạo hàm theo $z$ tắt dần. Loss thì tiến về $-\ln(1-t)$, chẳng nhỏ chút nào.

Với forward, đạo hàm theo $u$ là $\frac{u-t}{u(1-u)}$. Nhân với $u(1-u)$ thì mẫu số biến mất, còn $u-t$, tiến về $-t$. Lực kéo vẫn còn nguyên.

:::slow Log lớn vô cùng mà vẫn thua $u(1-u)$?
Thử hai số, vẫn với $t=0{,}8$. Ở $u=0{,}01$, hiệu hai log khoảng $-5{,}98$, nhân $0{,}0099$ ra $-0{,}059$. Lùi xuống $u=0{,}0001$: hiệu hai log chỉ dài thêm thành khoảng $-10{,}6$, còn thừa số nhỏ đi gần một trăm lần, nên tích chỉ còn khoảng $-0{,}001$.
:::

Nói bằng hình ảnh quen thuộc: reverse KL học từ những gì student làm, mà student hầu như không bao giờ làm A, nên chẳng có dịp nào để học về A. Kết luận này tính theo logit của hai token; mạng thật có trọng số dùng chung và optimizer, nên tốc độ có thể khác.

:::far RL cũng kẹt vì đúng thừa số này
[C2](lesson:rlvr-escape-dynamics) sẽ xét một mô hình làm đúng với xác suất $p$ rất nhỏ. Tối đa $p$ thì lực kéo là $p(1-p)$, gần như tắt. Tối đa $\log p$ thì lực là $1-p$, vẫn mạnh, nhưng phải có sẵn lời giải đúng. Reverse KL giống vế đầu: học từ điều mình tự làm ra. Forward KL giống vế sau: cần teacher bày sẵn.
:::

## 4.18 | Ba con số khác nhau cho cùng một câu hai token

Bài tính cuối ghép mọi thứ lại, lần này trên cả câu. Token đầu là A hoặc B. Teacher đi vào A với xác suất $0{,}9$, student chỉ $0{,}5$. Sau A, xác suất chọn C hoặc D là $(0{,}9;\,0{,}1)$ ở teacher và $(0{,}1;\,0{,}9)$ ở student, ngược hẳn nhau. Sau B, hai mô hình giống hệt. Mọi câu dừng sau đúng hai token.

Thử một câu trước: $T(\text{AC})=0{,}9\times0{,}9=0{,}81$, còn $S(\text{AC})=0{,}5\times0{,}1=0{,}05$. Xác suất là tích nên log của tỉ số tách thành tổng hai phần, mỗi token một phần. Phần của token thứ hai chỉ khác 0 ở những câu đi qua A. Vì vậy KL của cả câu bằng KL ở token đầu, cộng với KL tại nhánh A **nhân với xác suất đi vào A**.

Tại A, hai phân phối con chỉ đổi chỗ $0{,}9$ và $0{,}1$, nên cả hai chiều KL đều bằng $0{,}8\ln9\approx1{,}7578$ nat. Sự trùng hợp này có ích: mọi khác biệt sau đây chỉ do trọng số nhánh và token đầu.

- **Forward trên cả câu:** $0{,}3681+0{,}9\times1{,}7578\approx1{,}9501$ nat. Số đầu là $D(T_1\,\|\,S_1)$ của token thứ nhất, trọng số $0{,}9$ là của teacher.
- **Reverse trên cả câu:** $0{,}5108+0{,}5\times1{,}7578\approx1{,}3897$ nat. Số đầu đổi thành $D(S_1\,\|\,T_1)$, trọng số $0{,}5$ là của student.
- **Tiền tố của student, forward tại từng token:** $0{,}3681+0{,}5\times1{,}7578\approx1{,}2470$ nat. Đây là cách ghép ở mục 4.9, và nó không bằng con số nào ở trên.

Ba mục tiêu, ba con số, trên cùng một cặp mô hình. Vì thế khi đọc mã OPD, hãy tìm hai dòng. Dòng sinh tiền tố cho biết nhánh A được ghé bao nhiêu lần. Dòng lấy trung bình trên token cho biết tại A đang dùng chiều KL nào. [KD2](lesson:kd-estimators) giải thích thêm cách ước lượng gradient khi bạn chỉ thấy token đã được rút.

[[74 quiz]]
.qs
Q: Teacher $T$ cố định. Làm nhỏ $D(T\,\|\,S)$ trên cả câu tương đương với việc gì?
A) Làm lớn trung bình $\ln S(y)$ với $y$ lấy từ $S$
*B) Làm lớn trung bình $\ln S(y)$ với $y$ lấy từ $T$
C) Làm lớn trung bình $\ln T(y)$ với $y$ lấy từ $S$
D) Làm nhỏ trung bình $\ln S(y)$ với $y$ lấy từ $T$
>A) Lấy câu từ $S$ là trọng số của reverse KL. Ở đây $T$ đứng trước dấu $\|$, nên câu phải lấy từ $T$.
>C) Teacher chấm câu của student là một mảnh của reverse KL. Trong forward KL, phần chứa $\ln T$ không phụ thuộc student nên chẳng có gì để tối ưu.
>D) Đúng nguồn câu, ngược chiều. Làm nhỏ $\ln S(y)$ là dạy student né những câu teacher viết.
E: $D(T\,\|\,S)=-H(T)-\mathbb E_T[\ln S(y)]$. Chỉ số hạng thứ hai thay đổi theo student, và nó chính là cross-entropy trên câu của teacher. Vì có dấu trừ phía trước, làm nhỏ KL là làm lớn trung bình $\ln S(y)$.
S: 4.4

Q: Student đặt 10% xác suất vào một token mà teacher coi là gần như không thể. Chiều nào phạt nặng lỗi này?
A) Forward KL, vì teacher là bên cho trọng số
*B) Reverse KL, vì teacher nằm ở mẫu số
C) Forward KL, vì student nằm ở mẫu số
D) Cả hai ngang nhau, vì độ lệch là như nhau
>A) Teacher đúng là bên cho trọng số, nhưng trọng số ấy ở token này gần bằng 0. Nhân vào thì lỗi gần như biến mất.
>C) Student ở mẫu số chỉ đáng lo khi chính student cho gần 0. Ở đây nó cho hẳn 10%, nên phân số không nổ.
>D) Độ lệch thì chung, trọng số thì không. Một chiều nhân với 10% của student, chiều kia nhân với mức gần 0 của teacher.
E: Trong reverse KL, trọng số là 10% của student còn mẫu số là xác suất rất nhỏ của teacher, nên số hạng này tăng không giới hạn khi mẫu số tiến về 0. Trong forward KL, trọng số của teacher ở đây gần bằng 0 nên lỗi gần như vô hình. Dù vậy, teacher cho xác suất thấp chưa có nghĩa là token đó sai sự thật.
S: 4.5

Q: Student chỉ được luôn trả lời A hoặc luôn trả lời B. Teacher là $(0{,}6;\,0{,}4)$. Reverse KL chọn gì?
A) Luôn trả lời B, với loss $-\ln0{,}4$
*B) Luôn trả lời A, với loss $-\ln0{,}6$
C) Không chọn được, cả hai đều vô hạn
D) Bên nào cũng được, loss bằng nhau
>A) Bạn đã chọn bên có loss lớn hơn: $-\ln0{,}4\approx0{,}92$, còn $-\ln0{,}6\approx0{,}51$.
>C) Bạn đang tính forward KL. Reverse KL chỉ nhìn kết quả mà student chọn, và teacher cho kết quả nào cũng dương.
>D) Hai loss chỉ bằng nhau khi teacher chia đôi 50/50. Ở đây teacher nghiêng về A.
E: Reverse KL của "luôn A" là $\ln(1/0{,}6)$, nhỏ hơn $\ln(1/0{,}4)$ của "luôn B". Không chọn được là tình cảnh của forward KL, vì bên nào cũng bỏ mất một kết quả teacher có dùng. Nếu được chia xác suất tùy ý, student sẽ khớp đúng teacher theo cả hai chiều.
S: 4.14

Q: Student nhỏ hơn teacher, và bạn cần nó giữ được cả những cách viết teacher chỉ dùng 20% số lần. Tiền tố do student viết. Tại mỗi tiền tố nên chọn loss nào?
A) Reverse KL, vì tiền tố là của student
*B) Forward KL, vì nó phạt nặng việc bỏ sót
C) Reverse KL, vì nó phạt nặng việc bỏ sót
D) Chiều nào cũng được, vì chung một nghiệm
>A) Người viết tiền tố chỉ quyết định student học ở đâu. Đứng tại mỗi tiền tố, bạn vẫn tự chọn được chiều KL.
>C) Bạn nêu đúng nhu cầu nhưng gán nhầm chiều. Reverse KL lấy trọng số theo student, nên thứ student đã bỏ gần như không bị tính.
>D) Hai chiều chung nghiệm khi student vẽ được đúng teacher. Đề nói student nhỏ hơn, nên chúng có thể dừng ở hai chỗ khác nhau.
E: Forward KL lấy trọng số theo teacher nên bỏ sót điều teacher hay chọn bị phạt nặng. Ai viết tiền tố là một lựa chọn riêng, không buộc bạn dùng reverse KL. Hai chiều chỉ chung nghiệm khi student đủ sức khớp đúng teacher.
S: 4.2

Q: Vì sao muốn ước lượng $D(S\,\|\,T)$ ta có thể cho student tự viết câu?
*A) Vì $S$ là bên cho trọng số trong tổng KL
B) Vì $T$ cố định nên entropy của nó là hằng số
C) Vì câu lấy từ $S$ hay từ $T$ cho cùng trung bình
D) Vì trên câu của $S$ mọi log-tỉ số đều dương
>B) Entropy của $T$ là hằng số giúp biến forward KL thành cross-entropy. Nó không cho biết phải rút câu từ ai.
>C) Đổi nguồn câu là đổi trọng số. Lấy trung bình $\ln(S/T)$ trên câu của $T$, bạn được số đối của forward KL.
>D) Gặp câu mà teacher thích hơn student thì log-tỉ số vẫn âm. Chỉ trung bình mới chắc chắn không âm.
E: Trung bình của $\ln S(y)-\ln T(y)$ trên các câu rút từ $S$ ước lượng đúng reverse KL, dù từng câu có thể cho số âm. Entropy của $T$ là hằng số thì giúp cho forward KL, không giúp gì ở đây. Muốn lấy đạo hàm thì còn phải tính việc $S$ thay đổi theo tham số.
S: 4.3

Q: $T(\text{A})=0{,}8$. Student $X$ cho A $0{,}6$, student $Y$ cho A $0{,}95$, chỉ có hai kết quả A và B. Mỗi chiều chọn ai?
A) Cả forward và reverse chọn $Y$
B) Cả forward và reverse chọn $X$
*C) Forward chọn $X$, reverse chọn $Y$
D) Forward chọn $Y$, reverse chọn $X$
>A) Bạn nhìn vào độ lệch 15 so với 20 điểm phần trăm. Forward KL còn nhìn tỉ số ở B: teacher cho 20% mà $Y$ chỉ cho 5%.
>B) Bạn đúng với forward. Với reverse, $Y$ tự chọn B chỉ 5% số lần, nên lỗi của nó ở B được tính rất nhẹ.
>D) Bạn đã đảo hai chiều. Forward đặt teacher ở bên cho trọng số, nên việc $Y$ bỏ quên B bị phạt nặng ở chiều này.
E: Forward so $0{,}0915$ với $0{,}1398$. Reverse so $0{,}1046$ với $0{,}0939$. $Y$ gần như bỏ quên B, và chỉ forward mới coi đó là lỗi nặng. Nhìn độ lệch 20 và 15 điểm phần trăm thì dễ tưởng $Y$ thắng cả hai.
S: 4.16

Q: $T=(0{,}8;\,0{,}2)$ và $S=(1;\,0)$. Hai chiều KL bằng bao nhiêu?
A) Forward vô hạn, reverse vô hạn
B) Forward $\ln1{,}25$, reverse vô hạn
C) Forward $0{,}8\ln0{,}8$, reverse $\ln1{,}25$
*D) Forward vô hạn, reverse $\ln1{,}25$
>A) Reverse lấy trọng số theo $S$, mà $S$ chỉ dùng A. Ở A teacher cho $0{,}8$, khác 0, nên không có gì nổ.
>B) Bạn đã đổi chỗ hai chiều. Số 0 nằm ở $S$, nên chiều nào đặt $S$ dưới mẫu số thì chiều đó vô hạn.
>C) Bạn đã bỏ quên kết quả B, nơi teacher cho $0{,}2$ còn student cho 0. Dấu hiệu lộ ra ngay: $0{,}8\ln0{,}8$ là số âm.
E: Forward có số hạng $0{,}2\ln(0{,}2/0)$ nên vô hạn. Bỏ quên số hạng ấy sẽ ra $0{,}8\ln0{,}8$, một số âm, mà KL thì không thể âm. Reverse chỉ có A đóng góp, với $\ln(1/0{,}8)=\ln1{,}25$.
S: 4.14

Q: Giữ $t=0{,}8$ và cho $u=\sigma(z)$ tiến về 0. Đạo hàm của reverse KL theo $z$ ra sao?
A) Tiến về $-0{,}8$, dù loss vẫn hữu hạn
*B) Tiến về 0, dù loss vẫn còn dương
C) Tiến về 0, vì loss cũng tiến về 0
D) Tiến ra âm vô cùng, vì log ra vô cùng
>A) Đó là đạo hàm của forward KL, bằng $u-t$. Ở reverse KL còn một hệ số $u(1-u)$ kéo lực về 0.
>C) Đạo hàm về 0 thật, nhưng loss dừng ở $\ln5\approx1{,}61$. Gradient nhỏ ở đây không có nghĩa là student sắp khớp.
>D) Bạn đang tính đạo hàm theo xác suất $u$. Mô hình học qua logit $z$, nên còn phải nhân $u(1-u)$, và hệ số này nhỏ đi nhanh hơn log lớn lên.
E: Hệ số $u(1-u)$ tiến về 0 nhanh hơn log tiến ra vô cùng, nên lực kéo tắt dần trong khi loss tiến về $\ln5$. Mức $-0{,}8$ là đạo hàm của forward KL. Còn âm vô cùng là đạo hàm theo $u$, khi quên nhân $u(1-u)$ để đổi sang $z$.
S: 4.17

Q: Forward KL ở token đầu là $0{,}3681$ nat, ở nhánh A là $1{,}7578$, ở nhánh B là 0. Teacher vào A với xác suất $0{,}9$, student với $0{,}5$. Nếu tiền tố do student viết, tổng kỳ vọng hai bước là bao nhiêu nat?
A) $1{,}9501$
B) $2{,}1259$
*C) $1{,}2470$
D) $0{,}8789$
>A) Bạn cho nhánh A trọng số $0{,}9$ của teacher. Đề nói student viết tiền tố, nên nhánh A chỉ được ghé một nửa số lần.
>B) Bạn cộng thẳng hai số. Không phải câu nào cũng đi vào nhánh A, nên KL ở đó phải nhân với xác suất đi vào.
>D) $0{,}5\times1{,}7578$ mới là phần của nhánh A. Bạn còn thiếu KL ở token đầu.
E: $0{,}3681+0{,}5\times1{,}7578$. Trọng số nhánh theo người viết tiền tố là student, còn trong mỗi tiền tố thì teacher cho trọng số. Dùng $0{,}9$ của teacher sẽ ra $1{,}9501$, tức forward KL trên cả câu; cộng thẳng hai số mà quên trọng số nhánh thì ra $2{,}1259$.
S: 4.18
[[/]]
