@lesson ne-scheduling | NE2 | Lập lịch RL Rollouts: Critical Path, Stragglers, Barriers, Async & Completion Bias
@sig meaning.h3.p.anim.conceptlab.h3.p.ul.h3.p.formula.p.h3.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.h3.p.h3.p.quiz
@title
Lập lịch rollout: ai đang chờ ai?
@short
Lập lịch rollout, chờ và lệch
@lede
Cùng hai công việc, cùng số máy. Một lịch xong sau 10 giây, lịch kia mất 18 giây. Rồi bạn sửa lịch cho máy khỏi rảnh, và phát hiện dữ liệu huấn luyện đã lặng lẽ đổi tỉ lệ. Bài này nói về cả hai chuyện.
@studio
- Vẽ hai lịch cho cùng hai công việc rồi giải thích cho một người bạn: vì sao một lịch mất $\max(g+v)$, lịch kia mất $\max g+\max v$?
- Tự tính lại từ đầu: 10 và 18 giây, xác suất $1-0{,}99^{64}$, và vì sao dữ liệu thành 8 phần nhanh, 2 phần chậm.
- Bạn vận hành một hệ thống RL bất đồng bộ với hai miền. Hãy liệt kê những gì cần ghi vào nhật ký để biết miền nào đang bị thiếu, câu nào bị bỏ, và câu nào do policy cũ sinh ra.
@body

[[0 meaning]]
.why Trong RL cho mô hình ngôn ngữ, máy đắt tiền thường ngồi chờ. Muốn bớt chờ, bạn phải biết ai đang đợi ai. Và khi đã bớt chờ, bạn phải kiểm tra xem mình có vô tình thay đổi dữ liệu mà mô hình học hay không.
.learn
- Tính thời gian của một batch từ sơ đồ phụ thuộc, và thấy vài câu chậm kéo cả batch chậm theo thế nào.
- Hiểu vì sao xếp việc cùng độ dài vào một batch thì nhanh hơn, và cái giá phải trả.
- Phân biệt ba thứ dễ lẫn khi chạy bất đồng bộ: dữ liệu cũ, dữ liệu lệch vì việc nhanh xong trước, và cách tính những câu hết giờ.
.pre Chương 8 về ý trộn các việc cùng thời lượng, NE1 về các đơn vị chi phí, PG5 về mẫu số của loss, TM1 về dữ liệu do policy cũ sinh ra, TM2 về cái giá của việc bỏ bớt mẫu.
.next DS2 về câu bị ngắt giữa chừng, KC3 về rollout dang dở, VR5 về vận hành rollout, AG7 về agent chạy bất đồng bộ, MR9 về đánh giá.
[[/]]

## NE2.1 | Một vòng RL là một bữa cơm nhiều món

Khi nấu cơm, bạn không cộng thời gian của từng món. Cơm chín trong lúc bạn kho cá, còn canh thì phải đợi rửa rau xong. Bữa cơm xong khi chuỗi việc dài nhất, việc này đợi việc kia, đã xong. Một vòng RL cũng có nhiều món như vậy: đọc prompt, sinh token, gọi công cụ, chạy bộ kiểm chứng, cho teacher chấm, tính loss, cập nhật rồi đồng bộ trọng số. Có việc phải đợi nhau, có việc chạy song song trên máy riêng. Chuỗi phụ thuộc dài nhất tính theo thời gian gọi là **đường găng** (critical path), và nó quyết định khi nào cả vòng xong. Chỉ khi mọi việc thật sự nối đuôi nhau thì bạn mới được cộng hết lại.

Ở chương trước, nhóm Nemotron nói họ trộn các loại việc có thời lượng gần nhau để đỡ chờ. Câu đó khiến ta muốn hỏi cụ thể hơn: điểm đợi đặt ở đâu, và ai đang đợi ai? Nhiều người trả lời theo phản xạ: "batch mất bằng câu sinh lâu nhất cộng với câu chấm lâu nhất". Hai cái lâu nhất ấy có thể thuộc về hai câu khác nhau, nên phép cộng chưa chắc đúng. Các lịch trong bài đều nhỏ và tự đặt để bạn tính tay được. Chúng không phải số đo từ một cụm GPU, cũng không phải hệ thống của Nemotron.

[[3 anim]]
% scene=gantt id=anim-ne-scheduling-1
.lens So lúc kết thúc của ba vòng ở hai lịch. Với lịch gối đầu, hãy tìm xem vòng 2 được sinh bằng trọng số nào.
[[/]]

[[4 conceptlab]]
% model=cost id=ne-scheduling-lab-1
.lens Tăng dần chi phí phối hợp $h$ và tìm lại số máy cho thời gian ngắn nhất. Vì sao phối hợp càng đắt thì nên dùng càng ít máy?
[[/]]

## NE2.2 | Cùng việc, cùng máy, 10 giây hay 18 giây?

Ta có hai máy sinh câu và hai máy chấm. Câu nào cũng phải sinh xong mới chấm được. Câu A sinh mất 9 giây, chấm mất 1 giây. Câu B thì ngược lại, sinh 1 giây và chấm 9 giây. Cả hai bắt đầu ở $t=0$.

Lịch thứ nhất: câu nào sinh xong thì chấm luôn câu đó. B sinh xong ở giây thứ 1, chấm từ 1 tới 10. A sinh xong ở giây thứ 9, chấm từ 9 tới 10. Cả hai xong ở giây thứ 10. Lịch thứ hai có thêm một điểm đợi, tiếng Anh gọi là barrier: tất cả phải sinh xong rồi mới bắt đầu chấm. Tới giây thứ 9 hai máy chấm mới được chạy, và B cần thêm 9 giây nữa, nên batch xong ở giây thứ 18. Không ai làm việc chậm đi cả. B chỉ phải ngồi không từ giây 1 tới giây 9, và 8 giây ấy cộng thẳng vào thời gian của batch.

Viết gọn lại, với $g_i$ là thời gian sinh và $v_i$ là thời gian chấm của câu $i$:

- Sinh xong chấm ngay, đủ máy cho mọi câu: thời gian là $\max_i(g_i+v_i)$.
- Đợi tất cả sinh xong rồi mới chấm, các câu chạy song song trong mỗi giai đoạn: thời gian là $\max_i g_i+\max_i v_i$.
- Thiếu máy, phải xếp hàng, hoặc dùng chung tài nguyên: hai công thức trên không còn đúng, bạn phải dựng lịch thật. Chỉ có một máy chấm là đáp số đã khác. Bộ nhớ, mạng và công cụ dùng chung còn có thể làm từng việc chậm đi khi chạy cùng lúc, nên hãy đo, đừng giả định chạy gối lên nhau là miễn phí.

## NE2.3 | Một câu chậm kéo cả batch

Hai câu thì ta vẽ lịch được, còn batch thật có vài chục câu. Khi ấy hay gặp một cảnh lạ: trung bình mỗi câu chỉ mất hơn 1 giây, vậy mà trung bình mỗi batch mất hơn 5 giây. Cả hai con số đều đúng. Khi mọi câu phải đợi nhau, thời gian của batch là thời gian của câu *chậm nhất* (dân hệ thống gọi những câu như vậy là straggler), và batch càng đông thì càng dễ có một câu chậm.

Giả sử thời gian của các câu độc lập và cùng phân phối, và $F(t)$ là xác suất một câu xong trong vòng $t$. Batch $B$ câu xong trong vòng $t$ khi cả $B$ câu đều xong, nên ta nhân các xác suất lại:

[[10 formula]]
% công thức (giữ nguyên): \Pr(T_{\max}\leq t)=F(t)^B\quad\text{(independent, identically distributed durations).}
.cap Xác suất để cả batch xong trong vòng $t$ bằng xác suất của một câu, nhân với chính nó $B$ lần. Điều kiện là các câu độc lập và cùng phân phối.
[[/]]

Thay số vào. Mỗi câu mất 1 giây với xác suất $0{,}99$, và 10 giây với xác suất $0{,}01$. Trung bình một câu là $1{,}09$ giây. Batch có 64 câu, nên xác suất có ít nhất một câu chậm là $1-0{,}99^{64}\approx47{,}44\%$. Gần một nửa số batch bị kéo dài thành 10 giây. Thời gian trung bình của batch là $1+9\times0{,}4744\approx5{,}27$ giây, gấp gần năm lần trung bình của một câu. Nhớ rằng $5{,}27$ là *trung bình của câu chậm nhất*, đừng gọi nó là phân vị 99.

:::slow Vì sao đông câu lại dễ chậm đến thế?
Thử batch chỉ có hai câu, mỗi câu nhanh hay chậm như tung đồng xu. Có bốn tình huống: nhanh nhanh, nhanh chậm, chậm nhanh, chậm chậm. Batch chỉ nhanh ở tình huống đầu, nên nó chậm $3/4$ số lần, dù mỗi câu chỉ chậm $1/2$ số lần. Tính cho gọn thì lấy $1$ trừ xác suất mọi câu đều nhanh: $1-(1/2)^2=3/4$. Với 64 câu ở trên, phép trừ ấy trở thành $1-0{,}99^{64}$.
:::

Giờ đổi một giả định. Giả sử các câu chậm cùng lúc, vì chúng dùng chung một ổ đĩa và khi ổ đĩa nghẽn thì tất cả cùng nghẽn. Từng câu vẫn có xác suất chậm là $0{,}01$ như cũ, nhưng batch chỉ chậm khi ổ đĩa nghẽn, tức cũng $0{,}01$. Thời gian trung bình của batch tụt về $1{,}09$ giây. Nhìn riêng từng câu thì hai thế giới giống hệt nhau, vậy mà nhìn cả batch lại khác nhau gần năm lần. Vì thế hãy ghi thời gian của các câu trong cùng một batch, đừng chỉ ghi phân phối chung. Bài The Tail at Scale nói về đúng hiện tượng này trong các dịch vụ lớn. Ví dụ ở đây do ta tự đặt, không lấy số đo từ bài đó.

:::far Câu chậm nhất và người thắng nhờ may
Ở [CS2](lesson:cs-benchmark-evidence), hai mô hình cùng thực lực 50 mà người được chọn hiện ra 55. Ở đây trung bình một câu là $1{,}09$ giây, còn câu chậm nhất trung bình $5{,}27$. Hai chuyện là một: số lớn nhất trong nhiều số ngẫu nhiên có trung bình cao hơn trung bình của từng số. Cả hai cũng nhẹ đi theo cùng một cách, khi các số dao động cùng nhau. Ổ đĩa chung làm cả batch nhanh chậm một lượt, và nhiễu chung cho mọi mô hình thì không tạo ra người thắng nhờ may.
:::

## NE2.4 | Xếp câu dài với câu dài

Nếu câu chậm giữ chân câu nhanh, sao không cho các câu chậm vào chung một nhóm? Ta thử với hai máy và bốn việc dài 1, 1, 9, 9 giây, chia thành hai batch chạy nối nhau, mỗi batch giao cho mỗi máy một việc. Xếp lẫn lộn thành $(1,9)$ và $(1,9)$ thì mỗi batch mất 9 giây, tổng 18 giây. Xếp $(1,1)$ rồi $(9,9)$ thì mất $1+9=10$ giây.

Tổng công việc thật sự chỉ là 20 giây máy, trong khi hai máy bị giữ suốt thời gian chạy. Cách đầu dùng $20/(2\times18)\approx0{,}556$ thời gian máy, cách sau dùng $20/(2\times10)=1$. Con số này tính trong thế giới lý tưởng, chưa phải mức sử dụng GPU mà bạn đọc trên màn hình.

Nghe quá tốt, nên hãy hỏi cái giá. Khó khăn đầu tiên là bạn không biết trước câu trả lời sẽ dài bao nhiêu. Bạn phải đoán, và nhìn thời gian thật sau khi chạy xong thì đã muộn.

Khó khăn thứ hai kín đáo hơn. Nhiều người đoán độ dài theo miền, thành ra batch này toàn việc dễ, batch kia toàn bài toán khó. Nếu bạn cập nhật sau mỗi batch, thứ tự ấy ảnh hưởng tới kết quả, vì optimizer có nhớ quá khứ. Trong RL còn mạnh hơn nữa: cập nhật xong batch đầu thì policy đã khác, và nó sinh ra dữ liệu khác cho batch sau. Muốn giữ đúng mục tiêu, bạn có thể tích lũy gradient qua cả hai batch với trọng số giữ nguyên và một mẫu số chung, theo các điều kiện ở [OP3](lesson:opt-training-step). Dù chọn cách nào, hãy ghi lại tỉ lệ các miền trong từng batch và lúc nào thì cập nhật.

## NE2.5 | Không chờ nữa: cái giá là dữ liệu cũ

Cách mạnh tay hơn là bỏ luôn điểm đợi. Ở RL đồng bộ, ta đợi đủ một lứa rollout rồi mới cập nhật. Ở RL bất đồng bộ, việc sinh câu, chấm và huấn luyện chạy cùng lúc, chuyền nhau qua hàng đợi. Máy ít rảnh hơn. Đổi lại, một câu có thể được bắt đầu khi policy còn ở phiên bản cũ và tới tay bộ huấn luyện khi policy đã được cập nhật thêm vài lần. Câu rất dài còn có thể do nhiều phiên bản cùng viết, nếu hệ thống đổi trọng số giữa chừng.

Do đó mỗi token cần mang theo xác suất lúc nó được sinh và phiên bản đã sinh ra nó. Có những thứ này, bạn có thể hiệu chỉnh bằng tỉ số xác suất giữa policy mới và policy cũ, tức importance weight ở [F1](lesson:g1-prob), cũng là $r_t$ trong loss của Nemotron. Nhưng tỉ số ở một token chỉ sửa được lựa chọn tại đúng chỗ đó. Nó không sửa được việc đoạn đứng trước do policy cũ viết ra, không cứu được những câu đã bị bỏ, và cũng không tạo ra những token mà policy cũ chẳng bao giờ thử. Lọc bớt token có tỉ số quá lớn thì ổn định hơn, nhưng lại thêm một lớp thiên lệch. [TM1](lesson:tm-policy-laws) và [TM2](lesson:tm-selection-bias) giải thích từng tầng.

Hàng đợi lúc nào cũng đầy là tin tốt cho máy móc, và chưa cho biết gì về việc gradient có còn đúng hay không.

## NE2.6 | Việc nhanh về trước, và chiếm chỗ

Bỏ điểm đợi còn một hệ quả nữa, chính là chuyện dữ liệu tự đổi tỉ lệ ở đầu bài. Có hai máy chạy liên tục, máy thứ nhất làm miền Nhanh, đúng 1 giây một câu, máy thứ hai làm miền Chậm, đúng 4 giây một câu. Sau 8 giây, máy thứ nhất giao 8 câu, máy thứ hai giao 2 câu. Bộ huấn luyện nhận câu nào học câu đó, nên dữ liệu là 80% Nhanh và 20% Chậm. Cả hai máy đều bận từ đầu tới cuối, không ai làm sai, và bạn vẫn có một mô hình học miền Nhanh gấp bốn lần miền Chậm. Đổi cách chia máy hay cho hai miền dùng chung một hàng đợi thì con số khác đi, nên đừng nhớ 80/20 như một quy luật.

Nếu bạn muốn 50/50 thì phải can thiệp có chủ ý: đặt hạn mức cho từng miền, giữ câu về sớm trong bộ đệm, đặt trọng số lấy mẫu, hoặc thừa nhận mục tiêu đã đổi. Cách nghe đơn giản nhất là nhân gradient của miền Chậm lên bốn lần. Hãy cẩn thận với nó, vì lệch theo miền chưa chắc là chỗ lệch duy nhất. Nếu hệ thống bỏ những câu quá giờ, thì *bên trong* miền Chậm, những bài khó cần viết dài lại bị bỏ nhiều nhất. Nhân trọng số cho cả miền không đưa những bài ấy trở lại.

Bạn nên đếm số câu đã gửi, đã xong, đã nhận và đã hết hạn, kèm chi phí, checkpoint và độ khó. [PG5](lesson:pg-weighting) nối các con số này với mẫu số của loss.

## NE2.7 | Hết giờ thì tính là sai, hay bỏ qua?

Chuyện bỏ câu quá giờ còn ảnh hưởng tới cả con số bạn báo cáo. Một câu trả lời chạy quá thời hạn. Bạn ghi điểm 0, hay loại nó ra khỏi phép tính? Cả hai cách đều dùng được, nhưng chúng trả lời hai câu hỏi khác nhau. Ghi 0 thì bạn đang đo "tỉ lệ làm đúng trong thời hạn". Loại ra thì bạn đang đo "tỉ lệ làm đúng, trong những câu kịp xong". Con số sau thường đẹp hơn, nên phải gọi đúng tên của nó. Hệ quả cũng khá bất ngờ: một hệ thống chạy nhanh hơn có thể tăng tỉ lệ đúng trong thời hạn, dù bản thân mô hình không giỏi thêm chút nào. Khi cần, hãy báo cáo cả hai.

Chạy lại cũng có hai nghĩa. Chạy lại prompt với seed mới là tạo một câu khác và tốn thêm chi phí. Chạy tiếp một chuỗi gọi công cụ đang dở thì phải khôi phục đúng trạng thái của nó.

Lúc đánh giá cũng có những câu lề mề như vậy. Lỗi hay gặp là báo cáo trên các câu đã xong sớm, rồi đem so với baseline được chấm đủ cả bộ đề. Hai bên khi đó làm hai bộ đề khác nhau, và bộ của bạn dễ hơn. Hãy dùng chung một quy tắc về thời hạn, ghi rõ số câu thiếu và số câu hết giờ, và đừng đổi quy tắc sau khi đã nhìn kết quả. Chạy bất đồng bộ vẫn là một lựa chọn tốt. Chỉ cần thước đo của nó được định nghĩa rõ.

## NE2.8 | Ghi gì vào nhật ký?

Với mỗi câu, bạn nên ghi: mã prompt và miền; giờ gửi, giờ bắt đầu, giờ xong của từng khâu sinh, kiểm chứng và chấm; độ dài đã sinh và đã giữ; checkpoint nào sinh ra; được nhận hay bị bỏ và vì sao; dùng ở bước cập nhật nào. Nhớ tách thời gian xếp hàng khỏi thời gian làm việc thật, vì hai thứ này cần hai cách chữa. Từ nhật ký đó, bạn vẽ lại dòng thời gian, tìm đường găng, rồi hỏi: cải tiến vừa rồi có cắt đúng chỗ nghẽn không, hay chỉ đẩy cảnh chờ sang khâu sau? Nếu chỗ nghẽn là khâu teacher chấm hoặc khâu truyền dữ liệu, sinh token nhanh gấp đôi cũng chẳng làm vòng lặp ngắn đi.

Khi đem ra thí nghiệm, hãy tách hai câu hỏi. Muốn so hai *hệ thống*, cho cả hai xử lý cùng một danh sách công việc cố định. Muốn so hai *công thức huấn luyện*, cho mỗi bên chạy on-policy đầy đủ, để thấy cả việc dữ liệu thay đổi. Rồi báo cáo chi phí để đạt chất lượng cho từng kỹ năng, bên cạnh mức sử dụng máy. [NE1](lesson:ne-efficiency) có sẵn tấm thẻ hiệu quả cho việc này, còn [CS1](lesson:cs-ablation-design) phân biệt tác dụng của riêng hệ thống với tác dụng của cả công thức. Ở [Chương 9](lesson:deepseek), trước khi đề xuất chạy bất đồng bộ, bạn hãy thử trả lời hai câu: những việc nào đang dùng chung máy, và cái gì giữ cho tỉ lệ dữ liệu không trôi?

[[22 code]]
.title NE2 · Hai lịch, câu chậm nhất và tỉ lệ dữ liệu
.prompt Tính tay cả bốn kết quả trong bài rồi mới chạy. Sau đó tăng batch từ 64 lên 256 câu và đoán xác suất có câu chậm. Cuối cùng, đổi thời gian của miền Chậm từ 4 thành 2 giây: dữ liệu sẽ chia theo tỉ lệ nào?
.explain Mã chỉ làm số học trên những lịch tự đặt, không khởi chạy công việc nào. Bạn sẽ thấy 10 và 18 giây, xác suất $0{,}4744$ và trung bình $5{,}2696$ giây, tỉ lệ dùng máy $0{,}5556$ và $1$, rồi tỉ lệ dữ liệu 80/20. Đổi cách chia máy, hạn mức hay điểm đợi thì các con số này đổi theo.
[[/]]

[[23 summary]]
.items
- Thời gian của một batch do chuỗi việc dài nhất quyết định. Muốn biết chuỗi đó, bạn phải biết việc nào đợi việc nào và máy nào dùng chung.
- Công thức $F(t)^B$ cần các câu độc lập và cùng phân phối. Khi các câu cùng chậm vì một nguyên nhân chung, kết quả khác hẳn.
- Bớt chờ có thể làm đổi dữ liệu: việc nhanh chiếm chỗ, câu dài bị bỏ, câu cũ lẫn vào. Máy bận rộn chưa cho biết mô hình có đang học đúng thứ bạn muốn không.
[[/]]

[[24 reflist]]
[[/]]

## NE2.9 | Bị ngắt giữa chừng

Trên cụm máy dùng chung, công việc của bạn có thể bị ngắt bất cứ lúc nào. Khi đó bạn chạy lại từ đầu với một câu mới, hay chạy tiếp câu đang dở? Nếu luôn chạy lại và chỉ nhận những lần kịp xong, thì câu dài bị thiệt, vì nó có nhiều cơ hội bị ngắt hơn.

Gọi $a(\tau)$ là xác suất câu $\tau$ chạy trọn mà không bị ngắt. Với các lần thử độc lập, phân phối của những câu bạn nhận được là $P(\tau)\,a(\tau)/\mathbb E[a]$: câu nào khó chạy trọn thì hiếm đi. Chạy tiếp cho tới khi xong thì tránh được chuyện này, nhưng nếu có thời hạn cuối thì vẫn còn những câu dở dang.

Vì vậy trong nhật ký, "chạy tiếp cùng một câu" và "chạy lại câu mới" phải là hai mục riêng. Nếu không, bạn dễ khoe rằng hệ thống nhanh hơn, trong khi nó chỉ đang đánh rơi các câu dài. [DS2](lesson:ds-recovery) tính trọn vẹn một ví dụ với câu dài 2 và 6 token. Kiểu lệch này còn có thể cộng thêm vào kiểu lệch 8 và 2 ở mục NE2.6, vốn xảy ra ngay cả khi không có gì hỏng. Tỉ số xác suất ở từng token không cứu được những câu đã mất, và cũng không phát hiện được một câu bị học hai lần.

## NE2.10 | Xong một phần số câu thì đã học được chưa?

Chờ đủ thì phí máy, không chờ thì dữ liệu cũ và lệch. Có một cách ở giữa, Kimi mô tả như sau: khi một phần $\lambda$ trong tổng số $N\times K$ câu đã xong, hệ thống tạm dừng việc sinh, đem phần đã có đi học, rồi vòng sau chạy tiếp những câu còn dở. Một prompt chỉ được giao cho bộ huấn luyện khi đủ cả $K$ câu trả lời của nó.

Chi tiết cuối này dễ làm bạn đếm nhầm. Số câu đã xong, số nhóm đã đủ, và số câu dùng được để học là ba con số khác nhau. Nếu một nhóm bốn câu mới xong ba, cả ba câu ấy đều phải đợi, vì GRPO cần so các câu trong cùng nhóm. [KC3](lesson:kc-partial-rollouts) có một ví dụ nhỏ với hai câu cho mỗi prompt: hai câu của P xong ở vòng 1 và vòng 3, hai câu của Q cùng xong ở vòng 2. Câu đầu của P về sớm nhất, vậy mà Q lại được đem đi học trước. Bài đó cũng bàn cách đặt trọng số cho các đoạn. Khi bạn đổi $\lambda$, tuổi của dữ liệu, thứ tự của chúng và tập câu còn dở lúc hết hạn đều đổi theo. Hãy báo cáo những thứ đó bên cạnh mức sử dụng máy, đừng coi $\lambda$ chỉ là một nút tăng tốc.

[[29 quiz]]
.qs
Q: Hai câu có (sinh, chấm) là $(9,1)$ và $(1,9)$ giây. Đủ máy riêng, câu nào sinh xong thì chấm ngay. Batch xong lúc nào?
A) 18 giây
B) 9 giây
*C) 10 giây
D) 2 giây
E: Mỗi câu cần đúng 10 giây và hai câu chạy song song. Phải đợi cả hai sinh xong rồi mới chấm thì mới thành 18 giây.

Q: Có $B$ câu độc lập, mỗi câu xong trong vòng $t$ với xác suất $F(t)$. Xác suất cả batch xong trong vòng $t$ là bao nhiêu?
A) $B\times F(t)$
*B) $F(t)^B$
C) $F(t)/B$
D) $F(t)$, với mọi $B$
E: Cả batch xong khi mọi câu đều xong. Các câu độc lập và cùng phân phối, nên ta nhân $F(t)$ với chính nó $B$ lần.

Q: 64 câu dùng chung một ổ đĩa, hoặc cùng nhanh hoặc cùng chậm. Xác suất chậm là $0{,}01$. Xác suất batch bị chậm là bao nhiêu?
A) $1-0{,}99^{64}$
B) $0{,}64$
C) 1
*D) $0{,}01$
E: Cả 64 câu cùng chung một số phận, nên chỉ có một lần may rủi thay vì 64 lần. Công thức ở đáp án ‹A› cần các câu độc lập.

Q: Hai máy, bốn việc dài 1, 1, 9, 9 giây, hai batch chạy nối nhau. So cách xếp lẫn lộn với cách xếp theo độ dài.
*A) 18 giây so với 10 giây
B) 10 giây so với 18 giây
C) Cách nào cũng 18 giây
D) Cách xếp không ảnh hưởng gì
E: Xếp lẫn thì mỗi batch đều có một việc 9 giây, tổng $9+9=18$. Xếp theo độ dài thì tổng $1+9=10$.

Q: Một máy làm miền Nhanh 1 giây một câu, một máy làm miền Chậm 4 giây một câu. Sau 8 giây, dữ liệu nhận về chia theo tỉ lệ nào?
A) 50/50
*B) 80/20
C) 20/80
D) 100/0
E: 8 câu Nhanh và 2 câu Chậm. Hai máy đều bận suốt, vậy mà dữ liệu vẫn lệch. Đặt hạn mức cho từng miền sẽ cho kết quả khác.

Q: Bạn loại những câu hết giờ ra khỏi mẫu số khi tính tỉ lệ đúng. Bạn đang đo điều gì?
A) Tỉ lệ đúng trên mọi câu đã gửi
B) Không đo được gì cả
*C) Tỉ lệ đúng trong số những câu kịp xong
D) Tỉ lệ đúng khi không giới hạn thời gian
E: Những câu hết giờ thường là câu khó, nên con số này hay đẹp hơn tỉ lệ đúng trong thời hạn. Hãy ghi rõ tên và thời hạn của phép đo.
[[/]]
