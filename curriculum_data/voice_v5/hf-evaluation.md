@lesson hf-evaluation | HF7 | Đánh giá RLHF: Human Preference, RM Metrics, Judge Audit & Giới hạn
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.code.h3.p.h3.p.reflist.p.reflist.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Đánh giá RLHF: "tốt hơn" nghĩa là tốt hơn ai, với ai, ở việc gì?
@short
Đánh giá RLHF và giới hạn
@lede
"Mô hình mới thắng 60%." Thắng ai? Do ai chấm? Còn những câu hòa và những câu không chấm được thì đi đâu? Bài này dạy bạn đọc, và tự viết, một con số đánh giá có thể tin được.
@studio
- Bạn đọc được dòng "tỉ lệ thắng 75%". Hãy viết ra những câu bạn phải hỏi lại về đối thủ, đề bài, người chấm, cách sinh câu trả lời và cách tính câu hòa.
- Tự tính lại ba kết quả: khoảng $[0{,}5833;\,0{,}75]$ khi thiếu nhãn, xác suất $0{,}65$ qua một judge hay nhầm, và cận trên khi không thấy lỗi nào trong 100 lần thử. Với mỗi số, nêu giả định nó cần.
- Viết kế hoạch cho lần đánh giá cuối: tách dao động do đề, do người chấm và do seed huấn luyện; khóa checkpoint và judge từ trước; kiểm tra kỹ năng cũ, độ phủ và chi phí.
@body

[[0 meaning]]
.why Sau một lần RLHF, bạn có trong tay rất nhiều con số: độ chính xác của reward model, reward huấn luyện, tỉ lệ thắng do judge chấm. Con nào cũng có thể tăng trong khi người dùng không được lợi gì. Bài này giúp bạn biết mỗi con số trả lời câu hỏi nào, và nó im lặng về điều gì khi nhãn bị thiếu, judge chấm nhầm, hay tập đánh giá đã bị dùng để chọn mô hình.
.learn
- Viết rõ đại lượng cần đo trước khi tính: đề nào, ai chấm, đối thủ là ai, hệ thống nào được đem ra chấm.
- Tính tỉ lệ thắng theo ba cách xử lý câu hòa, trung bình micro và macro, và khoảng giá trị khi có nhãn bị thiếu.
- Xem một judge hay nhầm làm mờ khác biệt ra sao, và tính cận trên của tỉ lệ lỗi khi chưa thấy lỗi nào.
- Tách các nguồn dao động, tách bước chọn mô hình khỏi bước xác nhận, và báo cả đánh đổi, chi phí lẫn lỗi.
.pre HF1 về ai chấm và chấm cái gì; HF2 về nhãn bị lật; HF5 và HF6 về bộ chọn và judge; PB2 và MC1 về trung bình mẫu; ST2 về bootstrap theo câu hỏi; RM3 và RM4 về hiệu chỉnh bộ chấm và tối ưu quá đà.
.next VR6 về đánh giá khi chấm được bằng chương trình; MR9 về kế hoạch đánh giá cho một đề tài; SY1 và SY2 về giữ kỹ năng cũ và về việc chọn rồi mới đo; MR10 về báo cáo dự án.
[[/]]

## HF7.1 | Ba câu hỏi, ba tầng đánh giá

Một quy trình RLHF đi qua ba khâu, và mỗi khâu có thể hỏng theo cách riêng.

Khâu dữ liệu: các cặp sở thích có được thu đúng cách, có đại diện cho điều ta muốn không? Khâu reward model: nó đoán đúng nhãn của những cặp chưa từng thấy tới đâu? Khâu policy: mô hình sau tối ưu có giúp người dùng tốt hơn trong điều kiện sử dụng thật không?

Câu trả lời đẹp ở khâu trước không bảo lãnh cho khâu sau. Reward model đoán giỏi trên những cặp có sẵn vẫn có thể bị policy mới lách qua bằng những kiểu trả lời chưa ai gán nhãn.

[RewardBench](https://arxiv.org/html/2403.13787v2) là ví dụ cho khâu thứ hai: nó đánh giá reward model theo nhiều nhóm việc. MT-Bench thì xem judge và con người đồng ý với nhau tới đâu dưới một quy trình cụ thể. Cả hai cho bạn cách thiết kế phép đo và danh sách những kiểu hỏng cần dè chừng.

Còn khi gặp chữ "gold" trong bất kỳ báo cáo nào, hãy hỏi nó là gì: nhãn chuyên gia, ý kiến số đông, một chương trình kiểm tra, hay một mô hình lớn hơn? Mỗi loại sai theo một kiểu.

[[4 anim]]
% scene=ci id=anim-hf-evaluation-1
.lens Cùng một mô hình, đo lại 20 lần cho 20 kết quả. Đổi số câu mỗi lần từ 25 lên 400 và xem các khoảng co lại ra sao. Với bộ câu nhỏ, hơn nhau vài điểm có khi chỉ là may rủi.
[[/]]

[[5 conceptlab]]
% model=evidence id=hf-evaluation-lab-1
.lens Kéo chênh lệch đo được, sai số chuẩn và mức kém hơn còn chấp nhận được, rồi xem cận dưới có vượt ngưỡng không. Lab nhận sai số chuẩn như một con số cho sẵn; với nhãn sở thích thật, tính đúng con số ấy khi nhiều câu chung một đề hay một người chấm mới là phần khó.
[[/]]

## HF7.2 | Viết câu hỏi ra trước khi bấm máy tính

Dù đang ở khâu nào, việc đầu tiên vẫn là viết ra mình muốn biết gì. Lấy trung bình thì dễ. Khó hơn là nói được trung bình ấy ước lượng cái gì. Thống kê gọi thứ ta muốn biết là *estimand*. Ví dụ: "xác suất một người trong nhóm $U$ thích policy mới hơn policy cũ, trên phân phối đề $D$, với cách lấy mẫu đã chốt." Đổi người chấm hay đổi đề là đổi luôn câu hỏi.

Khi cho so từng cặp, hãy để người chấm thấy cùng một context, giấu tên mô hình nếu được, và xáo ngẫu nhiên vị trí. Giữ nguyên temperature, ngân sách token và cách xử lý câu bị cắt, để bên thắng không thắng nhờ được chạy nhiều tính toán hơn.

Tập dùng để chọn checkpoint và siêu tham số phải khác tập dùng cho báo cáo cuối. Dù không có gradient nào đi qua, chọn cũng là một cách tối ưu, như best-of-$N$ ở HF5 đã cho thấy: một tập được nhìn đi nhìn lại để quyết định cấu hình đã góp phần tạo ra mô hình.

Khi mỗi đề có nhiều cặp, hãy chia theo đề hoặc họ đề, đừng chia theo cặp. Và lưu ý: giữ lại những đề chưa thấy khác với giữ lại những người chấm chưa thấy. Mỗi cách trả lời một câu hỏi về khả năng khái quát, nên muốn biết cả hai thì chia và báo cáo riêng.

## HF7.3 | Cùng 100 trận, ba tỉ lệ thắng

Câu hỏi đã chốt rồi vẫn còn một chỗ để mỗi người tính một kiểu. Có 100 lượt so: $A$ thắng 60, $B$ thắng 20, hòa 20. $A$ thắng bao nhiêu phần trăm? Người thứ nhất chia cho tất cả: $60/100=0{,}60$. Người thứ hai bỏ câu hòa: $60/80=0{,}75$. Người thứ ba cho câu hòa nửa điểm: $(60+0{,}5\times20)/100=0{,}70$.

Cả ba đều tính đúng. Rắc rối chỉ xuất hiện khi ai đó viết "tỉ lệ thắng 75%" mà không nói đã bỏ câu hòa. Những lần người chấm từ chối cũng cần đếm riêng và công bố cách xử lý; lẳng lặng gộp chúng vào câu hòa rất dễ nghiêng về phía có lợi cho mình.

Độ dài là một nghi phạm quen mặt khác. Câu dài được thích hơn vì nó đầy đủ hơn, hay vì người chấm thích câu dài? So các cặp có độ dài bằng nhau giúp được phần nào, chưa tách hết được hai lý do này. Hãy báo phân phối độ dài, chia theo loại việc, và dựng những cặp kiểm soát nếu bạn nghi có lối tắt.

Các nhóm con cần phân tích thì định trước; nhóm nào nghĩ ra sau khi nhìn số thì ghi là phân tích khám phá. Và nhớ rằng "$A$ hơn $B$" chưa cho biết $A$ có đạt yêu cầu không. Với tiêu chí quan trọng, hãy chấm cả chất lượng tuyệt đối.

## HF7.4 | Con số trung bình che mất nhóm nào?

Chuyện mẫu số còn xuất hiện ở một chỗ kín hơn: khi các đề không cùng loại. Nhóm đề dễ có 90 lượt so, $A$ thắng 81. Nhóm đề khó có 10 lượt, $A$ thắng đúng 1. Không có câu hòa. Gộp tất cả lại, $A$ thắng $82/100=0{,}82$, trông rất thuyết phục; đây là trung bình micro. Nếu coi hai nhóm quan trọng ngang nhau, ta được $(0{,}9+0{,}1)/2=0{,}50$, tức trung bình macro, và $A$ chỉ ngang ngửa $B$.

Micro đặt trọng số theo số lượt, macro đặt trọng số bằng nhau cho mỗi nhóm. [PB1](lesson:pb-events) có một ví dụ mà chỉ vì hai mô hình gặp tỉ lệ dễ khó khác nhau, thứ hạng tổng đảo ngược thứ hạng ở mọi nhóm. Hãy chọn theo mục tiêu của bạn, và luôn báo số lượt từng nhóm, nhất là khi một nhóm hiếm lại quan trọng với người dùng.

Nên xem riêng theo ngôn ngữ, loại yêu cầu, trình độ người chấm và nhóm người dùng khi dữ liệu cho phép. Khi hai người chấm khác nhau, phản xạ thường gặp là coi đó là nhiễu rồi lấy số đông.

Đôi khi họ khác nhau vì có những giá trị khác nhau, và cả hai đều có lý. Lúc ấy, để mô hình trả lời theo hoàn cảnh hoặc đặt một quy tắc sản phẩm rõ ràng sẽ hợp lý hơn là ép mọi người về một thang điểm rồi gọi nó là sở thích chung.

## HF7.5 | Một trăm nhãn chưa chắc là một trăm bằng chứng

Tới giờ ta mới lo con số được tính ra sao. Nó chắc tới đâu lại là chuyện khác. Mười cặp suy ra từ cùng một bảng xếp hạng trông như mười dữ liệu, nhưng chúng nói đi nói lại cùng một chuyện. Nhãn cùng đề hoặc cùng người chấm cũng phụ thuộc nhau như thế.

Khi so hai policy trên cùng bộ đề, hãy giữ cặp theo đề trong phân tích. Bootstrap theo đề hoặc họ đề, cách làm ở [ST2](lesson:st-testing-bootstrap), là một lựa chọn hợp lý; nếu mỗi câu có nhiều người chấm thì phải tính cả tầng ấy. Khoảng dao động thu được chỉ nói về việc lấy mẫu đề và người chấm. Nó chưa hề nói gì về chuyện huấn luyện lại với seed khác thì sao.

Kiểm tra judge thì có một phép thử rẻ tiền: đưa cùng hai câu theo thứ tự $AB$ rồi $BA$, sau đó quy kết quả về đúng câu trả lời. Một judge lúc nào cũng chọn câu đứng đầu sẽ lộ ngay, vì hai lần nó chọn hai câu khác nhau, dù trên màn hình cả hai lần đều hiện "chọn A". Hãy báo tỉ lệ nhất quán này, đừng giấu nó sau một trung bình đẹp.

Nhưng nhất quán chưa phải là đúng. Một judge luôn chọn câu dài hơn sẽ qua phép thử này một cách hoàn hảo mà vẫn chấm sai.

[[18 anim]]
% scene=quantline id=anim-hf-evaluation-2
.lens Hai benchmark xếp hạng hai mô hình ngược nhau. Đổi trọng số giữa chúng và xem người thắng đổi lúc nào.
[[/]]

## HF7.6 | Reward tăng, rồi sao nữa?

Có số đo đáng tin rồi, ta đem nó soi lại quá trình huấn luyện. Hãy vẽ trên cùng một trục checkpoint: reward từ bộ chấm, chất lượng do nguồn độc lập đánh giá, KL và chi phí. Nếu reward đi lên mà chất lượng độc lập đi xuống, bạn đang nhìn thấy tối ưu quá đà. RM4.2 đã cho thấy cơ chế: điểm chấm trung bình cứ lên, còn giá trị thật đi xuống. Chuyện này không phải lần nào cũng xảy ra, nên phải đo mới biết.

KL, dừng sớm hay một nhóm reward model đều giúp phần nào, và cái nào cũng có giá của nó; chưa cái nào bảo đảm hết chuyện lách bộ chấm. Điều chắc chắn hơn là: nếu bằng chứng duy nhất của bạn là chính reward đã dùng để huấn luyện, bạn chưa hề kiểm tra khả năng ấy.

RLHF còn những giới hạn sâu hơn. Người chấm chỉ thấy được một phần, phản hồi có sai sót, nhiều giá trị phải gộp làm một, và mô hình phải ứng xử ở những nơi dữ liệu chưa tới. Hữu ích, trung thực, tránh gây hại và không từ chối quá mức là bốn mục tiêu có liên hệ, có lúc kéo ngược nhau.

Thử lấy việc từ chối làm ví dụ: tỉ lệ từ chối cao không phải là an toàn, vì từ chối một câu hỏi bình thường cũng là lỗi. Phải chấm từng lần từ chối là đúng hay sai theo ngữ cảnh. Bài nghiên cứu về giới hạn của RLHF trong phần nguồn cho bạn một khung để suy nghĩ; muốn kết luận về an toàn thì cần nhiều loại bằng chứng khác ngoài tỉ lệ thắng.

## HF7.7 | Hồ sơ mà người khác kiểm tra lại được

Gom những điều trên lại, bạn tự làm được một hồ sơ đánh giá. Nó gồm bảng chấm và nhóm người mục tiêu, cách chia dữ liệu và nguồn gốc, loss và chỉ số của reward model trên tập giữ riêng, mục tiêu huấn luyện policy và mô hình tham chiếu, cách tối ưu hoặc chọn đầu ra, nhãn đánh giá có ghi rõ câu hòa và lần từ chối, độ bất định, chi phí, và các trường hợp hỏng.

Thêm vài bài kiểm tra ngoài miền chính để xem mô hình có quên kỹ năng cũ. Nếu bạn chỉ làm trên số liệu tự đặt thì ghi rõ như vậy, và để kế hoạch huấn luyện chưa chạy ở một phần riêng.

Kết thúc hồ sơ bằng hai câu: bằng chứng này cho phép kết luận tới đâu, và phép thử nào có thể lật đổ kết luận ấy. Câu thứ hai khó viết hơn nhiều, nên hãy thử viết nó trước khi nhìn kết quả.

[[24 code]]
.title HF7 · Ba tỉ lệ thắng, hai trung bình và phép thử đổi chỗ
.prompt Tính tay ba tỉ lệ thắng của bộ 60/20/20 và hai trung bình của nhóm dễ, nhóm khó. Sau đó đoán: judge luôn chọn câu đứng đầu sẽ chọn câu nào ở mỗi thứ tự?
.explain Chương trình cho $0{,}6$; $0{,}75$; $0{,}7$ từ cùng 100 nhãn, rồi $0{,}82$ và $0{,}5$ từ cùng hai nhóm. Judge chọn câu đứng đầu lần lượt chọn $A$ rồi $B$ nên bị đánh dấu là không nhất quán. Nhãn ở đây do ta đặt, chưa có judge hay mô hình nào được chạy.
[[/]]

## HF7.8 | Không thấy khác biệt chưa có nghĩa là giống nhau

Bạn kiểm tra xem mô hình mới có làm hỏng kỹ năng cũ không, và phép kiểm định báo "không có ý nghĩa thống kê". Khoan thở phào. Kết quả ấy có thể xuất hiện vì hai mô hình thật sự ngang nhau, cũng có thể vì dữ liệu quá ít hoặc judge quá nhiễu nên chẳng nhìn ra gì.

Gọi $\Delta$ là chênh lệch của chỉ số đã chốt. Muốn nói "không kém hơn" hay "tương đương", bạn phải định trước mức chênh còn chấp nhận được, đúng đơn vị của $\Delta$, rồi cho thấy khoảng dao động nằm gọn bên trong mức đó, có tính tới việc các đề được ghép cặp và người chấm lặp lại. Không bác bỏ được $\Delta=0$ thì chưa đủ.

[SY1](lesson:sy-retention-evidence) giải thích từng dạng kết luận, còn [SY2](lesson:sy-selection-validity) chỉ cách giữ việc chọn checkpoint, judge và bảng chấm ở ngoài lần xác nhận cuối. Thống kê đúng cũng không cứu được nhãn sai, nên chất lượng nhãn vẫn phải kiểm tra riêng.

## HF7.9 | Học cùng video của Nathan Lambert

Có hai bài giảng hợp với phần này. Bài thứ nhất kể về tối ưu quá đà và những tiếng xấu của RLHF, đúng chủ đề của HF7.6.

[[29 reflist]]
[[/]]

**Khi xem, hãy để ý** vì sao phải có một phép đo độc lập mới nhận ra được tối ưu quá đà. Rồi tự trả lời: reward huấn luyện tăng cho phép bạn kết luận điều gì, và chưa cho phép kết luận điều gì? Xong rồi, xem tiếp bài thứ hai về cách đánh giá các mô hình lớn đã thay đổi qua thời gian.

[[31 reflist]]
[[/]]

**Khi xem, hãy để ý** người ta chọn bộ đề nào, tốn bao nhiêu chi phí, và báo cáo những bằng chứng gì. Rồi quay lại bộ 60/20/20: ba tỉ lệ thắng khác nhau vì mẫu số hay vì cách cho điểm câu hòa?

Các bài khác trong khóa cũng gặp lại chuyện "đo cái gì". [DP5](lesson:dpo-noise-evaluation) tách độ chính xác trên cặp, xác suất sở thích, số trận thắng khi sinh thật và các bài kiểm tra kỹ năng cũ. Cách tính câu hòa và nguồn của tập giữ riêng là một phần của câu hỏi cần đo.

[SP2](lesson:simpo-contracts) cho thấy độ chính xác trong log khác với việc vượt biên, và [KT2](lesson:kto-reference) tách một chỉ số tính trên batch khỏi KL thật của policy. Cả hai là lời nhắc rằng chỉ số lúc huấn luyện không thay được bài kiểm tra trên câu trả lời sinh ra.

Muốn đi sâu vào bộ chấm, [RM3](lesson:rm-uncertainty) nói về hiệu chỉnh theo nhóm và đánh đổi giữa độ phủ với rủi ro, [RM4](lesson:rm-overoptimization) thử áp lực theo $N$ và theo checkpoint, còn [RM5](lesson:rm-multiobjective) yêu cầu báo từng tiêu chí, từng nhóm bên cạnh điểm tổng.

## HF7.10 | Thắng 90% có hơn thắng 60% không?

Mô hình $A$ thắng 60% trước một đối thủ mạnh. Mô hình $B$ thắng 90% trước một đối thủ yếu. Ai giỏi hơn? Bạn chưa trả lời được, giống như không thể xếp hạng hai đội bóng đá ở hai giải khác nhau chỉ bằng tỉ lệ thắng. Xác suất thắng luôn phụ thuộc đối thủ, đề bài, người chấm và cách sinh câu trả lời.

Muốn có bảng xếp hạng chung, bạn cần đủ các trận nối các mô hình với nhau, một mô hình tính điểm có giả định rõ, và độ bất định đi kèm. Điểm kiểu Bradley–Terry hay Elo gán cho mỗi đấu thủ một con số, như ở HF2, nên nó không biểu diễn được chuyện $A$ thắng $B$, $B$ thắng $C$ mà $C$ lại thắng $A$.

Còn "mô hình" được chấm thật ra là gì? Lấy một mẫu từ policy, decoding greedy, best-of-$N$, hay agent có công cụ là bốn hệ thống khác nhau dù chung trọng số.

Giới hạn token, số lần thử lại, thời gian chờ và cách xử lý câu dở dang đều ảnh hưởng tới cả chất lượng lẫn chi phí. Nếu một mô hình nhỏ được sinh nhiều câu rồi chọn, còn đối thủ chỉ được sinh một câu, thì phần thắng ấy không thể tính hết cho việc huấn luyện.

## HF7.11 | Những lượt chấm biến mất

Ở HF7.3 ta có 100 lượt đã chấm. Giờ thêm một chi tiết: thật ra có 120 lượt được đem đi chấm, 20 lượt không có kết quả. Trên những lượt có nhãn, tổng điểm là $60+0{,}5\times20=70$, nên điểm là $0{,}70$.

Trên cả 120 lượt thì sao? Mỗi lượt thiếu có thể đáng từ 0 tới 1 điểm. Xấu nhất, tổng vẫn là 70 và điểm là $70/120\approx0{,}5833$. Tốt nhất, tổng là 90 và điểm là $90/120=0{,}75$. Điểm thật trên bộ này nằm đâu đó trong $[0{,}5833;\,0{,}75]$.

Khoảng này đo sự thiếu thông tin về nhãn. Nó khác với khoảng tin cậy, vốn nói về việc lấy mẫu từ một tổng thể lớn hơn: chấm thêm đề mới làm khoảng tin cậy hẹp lại, còn khoảng này chỉ hẹp lại khi bạn lấy được nhãn của chính những lượt đang thiếu.

Nhiều người chọn cách tiện nhất là coi mọi lượt thiếu là hòa. Làm vậy là gán cho chúng $0{,}5$ điểm mà chưa đo gì cả. Nguy hiểm hơn, các lượt thiếu thường không rơi ngẫu nhiên: đề khó dễ bị bỏ hơn, hoặc một mô hình hay viết sai định dạng nên chương trình không đọc được. Khi đó điểm trên phần còn lại có thể quá đẹp hoặc quá xấu.

Hãy luôn báo tỉ lệ chấm được đi kèm điểm số. Chỉ bù trọng số hay điền giá trị khi bạn giải thích được giả định đứng sau. Việc chương trình khó đọc kết quả không phải là lý do để âm thầm đổi câu hỏi.

:::far Thiếu nhãn và thiếu độ phủ là cùng một kiểu bệnh
Ở [R14](lesson:rl-evaluation), policy cũ chưa bao giờ kê thuốc X, nên nhật ký im lặng về thuốc X. Ở [DP4](lesson:dpo-coverage), hai policy khớp dữ liệu như nhau mà chất lượng ở phần chưa thấy khác hẳn. Cả ba trường hợp đều có nhiều thế giới cùng khớp với những gì đã đo, và đo thêm đúng loại cũ không chọn được thế giới nào. Chỉ còn hai lối: lấy thêm loại dữ liệu đang thiếu, hoặc nói rõ giả định mình đang tin.
:::

## HF7.12 | Judge nhầm thì khác biệt mờ đi

Lượt nào chấm được rồi cũng chưa chắc đã chấm đúng. Giả sử người dùng thật thích mô hình mới với xác suất $p=0{,}75$. Judge của bạn đôi khi đảo ngược nhãn, với xác suất $\varepsilon=0{,}2$, bất kể câu nào.

Nó báo mô hình mới thắng trong hai trường hợp: thật sự thắng và judge đúng, hoặc thật sự thua mà judge nhầm. Cộng lại, $p(1-\varepsilon)+(1-p)\varepsilon=\varepsilon+(1-2\varepsilon)p$. Đây đúng là công thức nhãn bị lật ở HF2.10. Ở đó nhiễu nằm trong dữ liệu huấn luyện, ở đây nó nằm trong chính cây thước. Thay số được $0{,}2+0{,}6\times0{,}75=0{,}65$. Khoảng cách tới mức hòa $0{,}5$ co từ $0{,}25$ xuống còn $0{,}15$.

Nhiễu kéo mọi thứ về giữa, nên "judge không thấy khác biệt" có khi chỉ vì judge hoa mắt. Còn nếu judge nhầm nhiều hơn với một văn phong nào đó, kết quả có thể lệch hẳn sang một phía thay vì mờ đi.

Giải ngược công thức để tìm lại $p$ thì được, nếu biết chắc $\varepsilon$ trên đúng loại đề này và lỗi thật sự đối xứng. Lấy độ chính xác của judge đo ở một lĩnh vực khác rồi thay vào thì con số "đã hiệu chỉnh" chỉ có vẻ ngoài chắc chắn. Nhãn của người cũng có dao động và phạm vi của nó. Hãy giữ một tập kiểm tra đúng loại việc, do người đủ chuyên môn chấm, và báo độ đúng của judge tách khỏi độ nhất quán khi đổi chỗ. [HF2](lesson:hf-reward) kể thêm những kiểu nhầm không gói được vào một con số $\varepsilon$, [RM3](lesson:rm-uncertainty) nối độ tự tin với quyết định có nên tin hay không.

## HF7.13 | Một trăm lần thử, không lỗi nào

Bạn thử 100 tình huống và không thấy lỗi nào. Tỉ lệ lỗi thật có bằng 0 không? Giả sử nó là 1%. Xác suất qua trọn 100 lần không lỗi là $0{,}99^{100}\approx0{,}366$, chẳng hiếm chút nào. (Bạn đã gặp mặt kia của con số này ở HF5.11: phần còn lại, $0{,}634$, là khả năng có ít nhất một câu lách luật trong 100 câu.)

Vậy tỉ lệ lỗi lớn tới đâu thì kết quả "sạch" mới trở nên khó tin? Với $n$ lần thử độc lập cùng xác suất lỗi $p$, xác suất không thấy lỗi là $(1-p)^n$. Cho nó bằng $0{,}05$ rồi giải ra, ta được cận trên một phía mức 95%: $p_{\text{upper}}=1-0{,}05^{1/n}$. Với $n=100$ là khoảng $0{,}0295$, tức gần 3%.

Con số này không có nghĩa "95% chắc rằng $p$ nhỏ hơn $0{,}0295$". Muốn nói câu đó, bạn phải đặt một phân phối tiên nghiệm cho $p$ theo cách Bayes.

:::slow Cận trên ấy tìm ra thế nào?
Thử từng tỉ lệ lỗi rồi hỏi: nếu nó đúng thì 100 lần sạch hiếm tới đâu? Tỉ lệ 1% cho $0{,}99^{100}\approx0{,}37$, chuyện thường. Tỉ lệ 3% cho $0{,}97^{100}\approx0{,}048$, đã khá hiếm. Tỉ lệ 5% cho $0{,}95^{100}\approx0{,}006$, khó tin. Ta đặt vạch "hiếm" ở $0{,}05$ và lấy tỉ lệ nằm đúng tại vạch, nên ra gần 3%. Tính nhẩm thì lấy $3/n$: 100 lần cho chừng 3%, 300 lần cho chừng 1%.
:::

Phép tính trên đòi 100 lần thử độc lập và nhãn lỗi chính xác. Một trăm đề gần giống nhau, cùng một phiên chạy, hay người chấm bỏ sót lỗi đều làm nó mất hiệu lực. Nó cũng chỉ nói về loại tình huống bạn đã thử, còn ngoài đó thì không biết. Vì vậy 100 ca sạch chưa phải là giấy chứng nhận an toàn, và công thức này cũng không dùng được cho điểm benchmark dạng liên tục.

## HF7.14 | Mười đề, một nghìn điểm chấm

Bạn có 10 đề, mỗi đề sinh 10 câu, mỗi câu 10 người chấm: tổng cộng 1.000 nhãn. Cỡ mẫu là 10, 100 hay 1.000? Phụ thuộc điều bạn muốn khái quát. Muốn biết mô hình này trả lời đúng 10 đề đó tốt ra sao thì nhiều nhãn rất có ích. Muốn nói về đề mới, bạn vẫn chỉ có 10 đề: theo cách tính số mẫu hiệu dụng ở ST2, các nhãn cùng đề càng giống nhau thì một nghìn nhãn ấy càng ít giá trị.

Muốn nói về *phương pháp huấn luyện*, bạn mới có đúng một lần huấn luyện, và dù chấm bao nhiêu câu của một checkpoint cũng không đo được dao động giữa các seed. So hai policy trên cùng đề giúp phép so chặt hơn, nhưng không làm số đề tăng lên.

Trước lần xác nhận cuối, hãy khóa checkpoint, chỉ số chính và judge. Nếu định báo điểm đã hiệu chỉnh theo độ dài, nhớ rằng độ dài cũng là một phần cách mô hình cư xử. Trừ nó đi bằng một phép hồi quy tức là trả lời một câu hỏi khác với "người dùng được lợi bao nhiêu khi ta triển khai".

Vì thế nên báo điểm thô, độ dài và chi phí trước, rồi mới tới điểm hiệu chỉnh cùng giả định của nó. Phân tích khám phá để riêng khỏi những khẳng định đã định trước, và muốn nói "không tụt" hay "tương đương" thì phải có mức chênh lệch chấp nhận được như ở HF7.8.

## HF7.15 | Từ một con số tới một quyết định

Rốt cuộc, đánh giá là để quyết định: triển khai hay chưa, huấn luyện tiếp hay dừng. Người ra quyết định cần thấy bảng chấm và nhóm người chấm, nguồn gốc dữ liệu và nhãn, hệ thống nào được đem ra chấm, các chỉ số độc lập, tỉ lệ chấm được, độ bất định và chi phí.

Họ cũng cần thấy điều mà trung bình hay giấu: nhóm tệ nhất, những việc bị tụt, kỹ năng cũ còn hay mất, và các loại lỗi. Khi sản phẩm đòi một mức chất lượng tối thiểu, "được thích hơn một mô hình kém" chưa đủ để qua cửa.

Một kết luận tốt thường có ba phần: ta đã quan sát được gì, muốn khái quát thì phải tin thêm điều gì, và phép thử tiếp theo nào có thể chứng minh ta sai. Bảng tính dưới đây gom lại ba con số của HF7.11 đến HF7.13. Hãy thử đổi số lượt thiếu và số lần thử để cảm nhận xem mỗi lượng dữ liệu cho phép bạn nói mạnh tới đâu.

[[54 code]]
.title HF7 · Nhãn thiếu, judge nhầm và tỉ lệ lỗi chưa thấy
.prompt Tính tay hai đầu khoảng điểm khi 20 lượt chưa có nhãn, và xác suất thắng quan sát được qua judge nhầm 20%. Rồi đoán xem muốn hạ cận trên của tỉ lệ lỗi xuống khoảng 1% thì cần chừng bao nhiêu lần thử sạch.
.explain Kết quả là khoảng từ $0{,}5833$ tới $0{,}75$, xác suất $0{,}65$, và cận trên $0{,}0295$ sau 100 lần không lỗi. Khoảng đầu tiên đến từ nhãn thiếu, còn cận cuối đến từ việc lấy mẫu. Đừng đọc hai thứ như nhau. Để xuống 1%, bạn cần cỡ 300 lần thử độc lập.
[[/]]

[[55 summary]]
.items
- Tỉ lệ thắng luôn đi kèm đối thủ, đề bài, người chấm, hệ thống được chấm và cách tính câu hòa. Thiếu một thứ là chưa so sánh được.
- Lượt không chấm được làm điểm số trở thành một khoảng giá trị. Hãy báo tỉ lệ chấm được, đừng để các lượt ấy lặng lẽ biến mất.
- Judge nhầm làm khác biệt mờ đi. Dao động do đề, do người chấm và do seed huấn luyện là ba tầng riêng, một sai số chuẩn không gói được cả ba.
- Không thấy lỗi trong 100 lần vẫn còn chỗ cho tỉ lệ lỗi gần 3%. Muốn kết luận mạnh hơn, cần thêm bằng chứng độc lập và một lần xác nhận đã khóa trước.
[[/]]

[[56 reflist]]
[[/]]

[[57 quiz]]
.qs
Q: 60 thắng, 20 thua, 20 hòa. Tính câu hòa nửa điểm thì điểm là bao nhiêu?
A) $0{,}6$
*B) $0{,}7$
C) $0{,}75$
D) $0{,}8$
E: $(60+0{,}5\times20)/100=0{,}7$. Còn $0{,}6$ là khi câu hòa được 0 điểm, và $0{,}75$ là khi bỏ hẳn câu hòa khỏi mẫu số.

Q: Nhóm dễ thắng 81/90, nhóm khó thắng 1/10. Trung bình micro và macro lần lượt là bao nhiêu?
A) $0{,}5$ và $0{,}82$
B) $0{,}9$ và $0{,}1$
C) $0{,}82$ và $0{,}82$
*D) $0{,}82$ và $0{,}5$
E: Micro gộp mọi lượt: $82/100$. Macro cho mỗi nhóm một phiếu: $(0{,}9+0{,}1)/2$. Nhóm khó chỉ hiện ra ở con số thứ hai.

Q: Đổi chỗ hai câu, judge vẫn chọn cùng một câu trả lời. Ta đã biết judge chấm đúng nội dung chưa?
*A) Chưa, nó có thể luôn thích một văn phong và nhất quán trong cái sai
B) Rồi, nhất quán chính là chính xác
C) Rồi, miễn là số cặp thử đủ lớn
D) Rồi, nếu judge cũng là reward khi huấn luyện
E: Một judge luôn chọn câu dài hơn sẽ nhất quán hoàn toàn. Muốn biết nó chấm đúng, cần đối chiếu với một nguồn độc lập về nội dung.

Q: Nhiều cặp được suy ra từ cùng một đề hoặc cùng một bảng xếp hạng. Khi tính độ bất định, nên làm gì?
A) Coi mỗi cặp là một quan sát độc lập
B) Xóa mã đề để dữ liệu gọn hơn
*C) Giữ các cặp theo nhóm đề và người chấm khi lấy mẫu lại
D) Chỉ báo kết quả của seed tốt nhất
E: Các cặp chung đề nói cùng một chuyện. Coi chúng là độc lập sẽ cho khoảng dao động hẹp giả tạo.

Q: 60 thắng, 20 thua, 20 hòa, thêm 20 lượt không có nhãn, tổng 120 lượt. Điểm tính câu hòa nửa điểm trên cả 120 lượt nằm ở đâu?
A) $[0{,}6;\,0{,}75]$, là khoảng tin cậy
B) Đúng $0{,}667$, vì lượt thiếu được nửa điểm
*C) $[0{,}5833;\,0{,}75]$, do chưa biết 20 nhãn
D) Đúng $0{,}7$, vì lượt thiếu bị loại
E: Tổng đã biết là 70, phần chưa biết đóng góp từ 0 tới 20, chia cho 120. Khoảng này do thiếu nhãn, khác với dao động lấy mẫu.

Q: Xác suất thích thật là $0{,}75$, judge đảo nhãn độc lập với xác suất $0{,}2$. Judge sẽ báo thắng với xác suất nào?
A) $0{,}5$
*B) $0{,}65$
C) $0{,}75$
D) $0{,}8$
E: $0{,}75\times0{,}8+0{,}25\times0{,}2=0{,}65$. Lỗi đối xứng kéo kết quả về phía $0{,}5$, nên khác biệt trông nhỏ hơn thật.

Q: 100 lần thử độc lập, nhãn chính xác, không lỗi nào. Cận trên một phía mức 95% của tỉ lệ lỗi khoảng bao nhiêu?
*A) $0{,}0295$
B) $0$, vì chưa thấy lỗi
C) $0{,}95$, bằng mức tin cậy
D) $0{,}01$, vì $1/100$
E: Giải $(1-p)^{100}=0{,}05$. Nếu các lần thử giống nhau hoặc nhãn sai, cận này không còn dùng được, và nó cũng không phải xác suất hậu nghiệm.

Q: $A$ thắng 60% trước một đối thủ mạnh, $B$ thắng 90% trước một đối thủ yếu. Đã xếp $B$ trên $A$ được chưa?
A) Được, 90 lớn hơn 60
B) Được, vì sở thích luôn có tính bắc cầu
C) Không bao giờ so được hai mô hình bằng cách đấu cặp
*D) Chưa, hai con số đến từ hai đối thủ khác nhau
E: Tỉ lệ thắng có điều kiện theo đối thủ, đề và người chấm. Cần các trận nối hai mô hình với nhau, hoặc cho chúng đấu trực tiếp.

Q: Bạn chấm rất nhiều câu trả lời của một checkpoint. Bạn đã đo được dao động giữa các seed huấn luyện chưa?
A) Rồi, mỗi nhãn tương đương một lần huấn luyện
B) Không cần, chỉ dao động giữa đề là đáng kể
*C) Chưa, muốn đo thì phải huấn luyện lại với nhiều seed
D) Rồi, vì số token đã rất lớn
E: Mọi câu trả lời ấy đến từ cùng một bộ trọng số. Chấm thêm chỉ giúp hiểu checkpoint đó rõ hơn.
[[/]]
