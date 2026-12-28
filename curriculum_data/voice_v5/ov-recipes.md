@lesson ov-recipes | OV11 | Từ Triệu Chứng Tới Công Thức: Năm Hệ Thống Thật Và Cách Chọn Núm
@sig meaning.h3.p.p.anim.h3.p.ul.p.h3.p.p.p.p.ul.p.p.p.h3.p.ul.p.h3.p.p.p.p.p.p.p.h3.p.p.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Từ triệu chứng tới công thức: năm hệ thống thật và cách chọn núm
@short
Từ triệu chứng tới công thức
@lede
Điểm student đứng yên và ba người trong nhóm đề nghị ba cách chữa, cách nào cũng có bài báo chống lưng. Với 20 USD và vài phép đo rẻ, bạn chọn thế nào?
@studio
- Giải thích cho một bạn mới: MOPD2 lấy tiền tố từ bài mẫu SFT, vậy sao student vẫn không phải đang chép bài mẫu?
- Tính lại ví dụ 20 USD khi giá teacher tăng gấp đôi và chỉ 20% số đề có cả câu đúng lẫn câu sai. Kế hoạch nào còn vừa ngân sách?
- Chọn một dự án của bạn. Viết bốn dòng: triệu chứng, phép đo, núm định vặn, và kết quả nào sẽ khiến bạn đổi ý.
@body

[[0 meaning]]
.why Biết mười biến thể mà không biết khi nào dùng cái nào thì vẫn phải đoán. Bài này nối các núm của chương với những ràng buộc có thật và với vài phép đo rẻ, để bạn chọn bằng số liệu của chính mình.
.learn
- Chỉ ra mỗi hệ thống GLM-5, MiMo, DeepSeek-V4, Kimi K3 và Composer 2.5 vặn núm nào, dưới ràng buộc gì.
- Giải thích ba nguồn tiền tố của MOPD2 và điều student không học được khi mượn lịch sử.
- Đi từ triệu chứng, qua phép đo, tới một kế hoạch có giá tiền.
.pre OV1 về sáu núm, bài 7, 9, 10 về các hệ thống, OD2 về lỗi dồn qua các bước, CS1 về ablation bốn ô.
.next VR2 dạy cách đo một bộ chấm, AG5 chia công theo lượt cho agent, MR9 và MR10 về đánh giá và thiết kế nghiên cứu.
[[/]]

## OV11.1 | Ba người, ba đề nghị

Sau 100 bước chưng cất, điểm của student đứng yên. Trong nhóm bạn có ba ý kiến. Người thứ nhất muốn đổi sang câu trả lời cố định. Người thứ hai muốn thuê teacher to hơn. Người thứ ba muốn cộng thêm phần thưởng đúng sai. Cả ba đều vừa đọc một bài báo cho thấy cách của mình có tác dụng.

Có thể cả ba bài báo đều đúng, mỗi bài ở tình huống của nó. Bài này xem các hệ thống lớn đã vặn núm nào và vì sao, rồi dựng một quy trình đo trước, vặn sau để biết mình đang ở tình huống nào.

[[4 anim]]
% scene=ov11prefix id=anim-ov-recipes-1
.lens Nhìn cột lượt 6. Đổi nguồn lịch sử rồi hỏi hai câu: teacher có còn quen chỗ ấy không, và student có được tập trên lỗi của chính mình không?
[[/]]

## OV11.2 | Năm hệ thống, năm ràng buộc

Sáu núm vẫn là sáu núm ở [OV1](lesson:ov-map): ① tiền tố, ② tập token, ③ chiều KL, ④ teacher, ⑤ teacher thấy gì, ⑥ điểm và phần thưởng.

- **GLM-5** ([bài 7](lesson:mimo)) đi qua ba giai đoạn RL nối tiếp và sợ mòn kỹ năng cũ. Nó vặn ④: teacher là checkpoint cuối của các giai đoạn trước. Mỗi đề chỉ sinh một câu, batch 1024, vì điểm từ teacher không cần so trong nhóm.
- **MiMo** có hai đời. V2-Flash (cũng ở bài 7) gộp nhiều loại teacher và không muốn student chép cả lỗi, nên vặn ④ và ⑥: cộng thêm tín hiệu kết quả với hệ số $\alpha$. V2.6 vặn thêm ①, mục sau nói kỹ.
- **DeepSeek-V4** ([bài 9](lesson:deepseek)) có hơn 10 teacher và muốn bớt nhiễu. Nó vặn ④ và ②: tính reverse KL trên cả từ vựng. Ràng buộc là bộ nhớ, nên hệ thống lưu hidden state của teacher rồi dựng lại logit khi cần.
- **Kimi K3** ([bài 10](lesson:kimi)) cần một mô hình làm được nhiều mức nỗ lực. Nó vặn ④ thành bảng $3\times3$ teacher, và vặn ⑥ bằng cách chặn điểm hai đầu. Ở ②, nó ở phía ngược với DeepSeek: mỗi chỗ chỉ dùng một token lấy mẫu.
- **[Composer 2.5](https://cursor.com/blog/composer-2-5)** có những phiên làm việc dài hàng trăm nghìn token, điểm cuối không chỉ được lượt nào sai. Nó vặn ⑤: chèn một lời nhắc ngắn vào ngữ cảnh ngay tại lượt có lỗi, lấy chính mô hình có lời nhắc làm teacher, và chỉ chưng cất ở lượt đó. RL trên cả phiên vẫn chạy song song. Ví dụ cụ thể ở [OV8.6](lesson:ov-agents).

Hãy để ý DeepSeek và Kimi chọn ngược nhau ở núm ②. Về bằng chứng thì các báo cáo khá kiệm lời: MiMo-V2-Flash có ba đường bật tắt cho núm ⑥, Kimi có nhắc rằng top-k không hơn rõ trong thiết lập của họ. Phần còn lại là mô tả cách làm, chưa cho biết riêng từng núm đáng bao nhiêu điểm.

## OV11.3 | MiMo-V2.6: mượn lịch sử, tự viết một lượt

[MiMo-V2.6](https://arxiv.org/abs/2610.11959) huấn luyện RL trộn nhiều loại nhiệm vụ trước. Sau đó mới tới bước gộp, tên là MOPD2, tức Multi-Prefix Multi-Teacher OPD.

Vấn đề của họ là những việc khó chấm tự động, như làm một trò chơi dài hơi hay nghiên cứu khoa học. Không có bộ chấm thì không có teacher RL, nên họ huấn luyện teacher bằng SFT trên bài mẫu tổng hợp. Teacher kiểu này có thể chỉ quen những lịch sử giống bài mẫu. Để student tự đi 6 lượt, lịch sử ở lượt cuối có thể đã trôi xa.

Thử tính với số đồ chơi: mỗi lượt student lạc khỏi đường quen với xác suất $0{,}2$. Lịch sử trước lượt 6 còn nguyên với xác suất $0{,}8^5\approx0{,}33$. Bạn đã gặp cảnh lỗi dồn qua từng bước này ở [OD2](lesson:od-state-coverage).

MOPD2 dùng ba nguồn tiền tố:

- Ở miền có teacher RL phù hợp, student tự đi cả phiên như MOPD thường.
- Lấy một phiên do teacher viết, cắt nó thành các đoạn lịch sử.
- Lấy một phiên trong dữ liệu SFT rồi cũng cắt như vậy.

Với hai nguồn sau, một phiên có $k$ lượt cho $k$ đoạn lịch sử, mỗi đoạn dừng ngay trước một lượt. Student chỉ viết đúng lượt kế tiếp, và teacher được phân công chấm từng token của lượt ấy.

Nghe "lấy tiền tố từ dữ liệu SFT", ta dễ tưởng student chép bài mẫu. Thật ra bài mẫu chỉ làm bối cảnh, còn lượt mới do student tự viết và teacher chấm. Vì vậy cách này vẫn on-policy ở lượt đang học, và off-policy ở phần lịch sử. Cái giá là student không được tập gỡ những mớ rối do chính nó gây ra ở các lượt trước. Nếu là bạn, bạn trộn ba nguồn theo tỉ lệ nào, và đo gì để biết student đã biết tự gỡ?

Báo cáo mô tả cách làm và cho điểm của mô hình cuối. Nó không có bảng bật tắt từng nguồn, nên ta chưa biết nguồn nào góp bao nhiêu.

## OV11.4 | Đo trước, vặn sau

Trước mọi nhánh, hãy nhìn độ dài câu và tỉ lệ câu tự kết thúc. Nếu câu ngắn dần hoặc dài mãi không dừng, đọc [OV10](lesson:ov-failures) đã. Còn lại, đi theo triệu chứng.

- **Teacher mạnh mà student không theo.** Đo hai số: độ trùng top-k (hai bên chung bao nhiêu phần trong $k$ token đứng đầu) trên câu của student ban đầu, và số đề student sai mà teacher giải được. Độ trùng thấp thì thử câu cố định ở [OV2](lesson:ov-rollouts), hoặc luyện teacher ở [OV5](lesson:ov-teacher-fit). Độ trùng cao mà teacher cũng chẳng giải thêm được gì thì đổi teacher.
- **Có nhiều chuyên gia RL cần gộp.** Đo từng kỹ năng riêng, và đo cả những đề cần hai kỹ năng cùng lúc. Sang [OV6](lesson:ov-teacher-pool).
- **Có bộ chấm tin được.** Soát tay khoảng 100 câu xem nó cho qua nhầm bao nhiêu câu sai. Đo thêm: điểm của teacher có cao hơn ở câu đúng không? Sang [OV9](lesson:ov-rewards).
- **Mất đa dạng.** Đo tỉ lệ giải được khi thử một lần cạnh tỉ lệ khi thử $k$ lần (pass@1 và pass@k), với $k$ là số lần bạn thật sự dùng. Sang [OV4](lesson:ov-divergence). Nếu hai bên khác tokenizer, đếm tỉ lệ vị trí cắt chữ trùng nhau rồi sang [OV3](lesson:ov-vocabulary).
- **Agent nhiều lượt.** Chạy một bản GRPO cùng ngân sách làm mốc, rồi mới thử [OV8](lesson:ov-agents).
- **Ít tiền, hoặc không có teacher mở trọng số.** Đếm tỉ lệ đề mà student có cả câu đúng lẫn câu sai, rồi xem SR-OPD ở OV2. Không có teacher thì thử xem mô hình có hiểu lời giải mẫu không, rồi sang [OV7](lesson:ov-self-distill).

Mỗi lần chỉ vặn một núm. Hai nhánh cùng đúng thì chạy hai bản riêng, theo kiểu bốn ô của [CS1](lesson:cs-ablation-design).

## OV11.5 | Đi qua cây với 20 USD

Một bài toán tự đặt. Bạn có 2.000 đề toán, mỗi đề student viết 8 câu, mỗi câu 1.500 token kể cả đề. Vậy một lượt là 24 triệu token. Student viết giá 0,10 USD một triệu token, teacher đọc và chấm giá 0,50 USD. Bạn có 20 USD cho hai khoản này, chưa tính GPU để cập nhật trọng số.

OPD thường viết lại và chấm lại ở mỗi lượt. Năm lượt tốn $5\times24\times(0{,}10+0{,}50)=72$ USD. Quá ngân sách hơn ba lần.

Bạn đo trước. Độ trùng top-64 là 62%. Student đúng 35% số câu. Trong 2.000 đề, 30% sai cả tám câu, 15% đúng cả tám, còn 55% có cả hai loại. Bộ chấm cho qua nhầm 2% số câu sai.

Đi qua cây. Teacher mở trọng số, không phải agent, chỉ có một teacher: bỏ ba nhánh. Độ trùng 62% là thấp nếu so với cặp 89,3% trong bài Semi-OPD, nơi câu cố định và OPD thường cho điểm ngang nhau. Hai cặp Qwen3 trong bài ấy có độ trùng 62,5%, và ở đó câu cố định thắng. Student đúng 35%, nên câu ban đầu của nó không đến nỗi vô dụng.

**Kế hoạch A** vì thế là viết một lần, chấm một lần: $24\times0{,}60=14{,}40$ USD.

**Kế hoạch B** lấy ý của SR-OPD: chỉ chấm một câu sai ở mỗi đề có cả hai loại. Đó là 1.100 câu, 1,65 triệu token, bằng 6,9% kế hoạch A. Tiền chấm 0,83 USD, cộng 2,40 USD viết câu, thành 3,23 USD.

Chọn A hay B? Để ý rằng 1.100 câu ấy nằm sẵn trong 16.000 câu đã chấm ở A. Chấm xong A thì bản B không tốn thêm đồng teacher nào. Vậy 14,40 USD mua được cả hai bản để so, còn dư 5,60 USD. Khi đọc kết quả, nhớ rằng B có ít câu hơn khoảng 14,5 lần, nên thua điểm chưa chắc vì chọn câu dở. Và 30% số đề mà student sai cả tám câu sẽ không bao giờ có mặt trong B, như [OV2.8](lesson:ov-rollouts) đã cảnh báo.

Ghép câu cố định với cách chọn của SR-OPD là ý của riêng ví dụ này. Hai bài báo ấy chưa thử, nên phải chạy mới biết.

Bộ chấm có đủ tin để vặn ⑥ không? Trong các câu nó cho qua, phần sai là

$$\frac{0{,}65\times0{,}02}{0{,}65\times0{,}02+0{,}35}\approx3{,}6\%$$

Khá sạch. Nhưng nếu student chỉ đúng 2%, cùng bộ chấm ấy sẽ cho một rổ có 49,5% câu sai. Vì thế phải đo trên chính student của bạn.

:::slow Đếm bằng câu cho dễ thấy
Lấy 1.000 câu của một student chỉ đúng 2%. Có 20 câu đúng và 980 câu sai. Bộ chấm cho qua cả 20 câu đúng, và cho qua nhầm 2% của 980, tức khoảng 20 câu sai nữa. Trong rổ có chừng 40 câu, một nửa là sai.

Với student đúng 35%, rổ có 350 câu đúng và $650\times0{,}02=13$ câu sai. Bộ chấm nhầm với cùng tỉ lệ, chỉ có số câu sai đi qua tay nó là khác.
:::

:::far Dùng chung kho câu còn bớt được nhiễu
A và B học trên cùng một kho câu, cùng lời chấm. Đó là cách so theo cặp ở [MC1](lesson:mc-design): phần may rủi chung nằm ở cả hai bên và triệt tiêu khi lấy hiệu. Nếu B tự sinh kho riêng, bạn vừa tốn thêm tiền, vừa không biết chênh lệch là do cách chọn hay do bốc phải mẻ câu tốt.

Nó không chữa được mọi thứ. Hai lần huấn luyện vẫn rẽ theo hai hướng, nên vẫn cần vài seed như [CS1.5](lesson:cs-ablation-design) đã nói.
:::

## OV11.6 | Cây này tin được tới đâu?

Các quy tắc trên là gợi ý ghép từ những thí nghiệm riêng lẻ. Chưa ai so tất cả các núm với nhau trên cùng một student, cùng dữ liệu và cùng ngân sách.

**Các bài báo có chỗ khuyên ngược nhau.** [Li và cộng sự](https://arxiv.org/abs/2604.13016) cho Qwen3-1.7B-Base học trước 200.000 câu của teacher, và OPD sau đó tốt hơn hẳn ([OV5.6](lesson:ov-teacher-fit)). [Bài Semi-OPD](https://arxiv.org/abs/2610.11291) thử thêm một bước tương tự trên hai cặp mô hình, và có bước ấy thì Semi-OPD lại kém hơn. Một khác biệt đáng chú ý: bên đầu xuất phát từ mô hình base, còn Semi-OPD nhắm tới student đã học theo chỉ dẫn. Có thể đó là lý do, nhưng chưa ai kiểm riêng.

**Mốc so sánh có thể yếu.** [Zhong và cộng sự](https://arxiv.org/abs/2610.19789) chạy lại mười phương pháp tự chưng cất cho agent, 132 lần huấn luyện trên bốn môi trường và ba cỡ mô hình. Không phương pháp nào hơn GRPO ở mọi thiết lập; [OV8.7](lesson:ov-agents) kể rõ ai thắng ở đâu.

**Teacher to chưa chắc đáng tiền.** [Một bài khác](https://arxiv.org/abs/2611.08453) đếm FLOPs, tức số phép tính, thì thấy học từ teacher bên ngoài thường thua GRPO, trừ vài điều kiện kể ở [OV10.7](lesson:ov-failures). Nhưng với student Qwen3-4B-Base, khi teacher là các checkpoint GRPO của chính nó, việc gộp chỉ tốn thêm 5,2% phép tính ở hai miền và 8,0% ở bốn miền, so với lúc luyện các chuyên gia ấy. Điều này hợp với việc các hệ thống ở trên chủ yếu dùng teacher tự luyện, dù chưa cho biết đó có phải lý do họ chọn hay không.

**Ngưỡng thì chưa ai vạch.** Độ trùng 62,5% và 89,3% là số của vài cặp mô hình. Ở khoảng giữa, kết quả đã lẫn lộn: trong bài Semi-OPD, câu cố định thua ở một cặp 72,0% nhưng lại thắng ở cặp 73,9% ([OV2.3](lesson:ov-rollouts)). Rơi vào đó, bạn phải tự chạy thử.

Quay lại ba người ở đầu bài. Trước khi chọn ý của ai, hãy cùng viết ra bốn dòng: triệu chứng, phép đo, núm định vặn, và kết quả nào sẽ khiến cả nhóm đổi ý.

[[36 code]]
.title OV11 · Hóa đơn cho hai kế hoạch
.prompt Lab này tính ba thứ: khả năng lịch sử còn nguyên qua sáu lượt, tiền của OPD thường và hai kế hoạch, rồi tỉ lệ câu sai lọt qua bộ chấm. Trước khi chạy, hãy đoán: nếu giá teacher tăng gấp đôi, kế hoạch nào tăng giá nhiều hơn tính theo phần trăm?
.explain Kế hoạch A: 14,40 USD, trong đó 12 USD là tiền teacher, nên giá teacher tăng gấp đôi thì A lên 26,40 USD, vượt ngân sách. Kế hoạch B chỉ có 0,83 USD tiền teacher nên lên khoảng 4,05 USD. Hãy sửa `GIA_CHAM` thành 100 để kiểm. Giá và số đo đều tự đặt.
[[/]]

[[37 conceptlab]]
% model=evidence id=clab-ov-recipes
.lens Coi chênh lệch là điểm bản B trừ bản A. Chọn trước mức thua bạn chấp nhận được để đổi lấy tiền teacher, rồi xem sai số lớn cỡ nào thì hết kết luận được.
[[/]]

[[38 summary]]
.items
- Mỗi hệ thống vặn núm mà ràng buộc của nó đòi hỏi: quên kỹ năng, thiếu bộ nhớ, nhiều mức nỗ lực, phiên làm việc quá dài.
- MOPD2 của MiMo-V2.6 cho student tự đi cả phiên ở miền có teacher RL phù hợp. Nó thêm cách mượn lịch sử của teacher hoặc của bài mẫu, rồi để student viết đúng một lượt.
- Cùng một triệu chứng có thể có nhiều nguyên nhân. Đo độ trùng, đo phần teacher biết thêm, soát bộ chấm rồi mới chọn núm.
- Trong ví dụ 20 USD, chấm một lần câu cố định tốn 14,40 USD và cho luôn dữ liệu để thử cách chỉ học một câu sai mỗi đề.
- Các quy tắc này ghép từ những thí nghiệm riêng lẻ. Chưa ai so mọi núm với nhau trong cùng điều kiện.
[[/]]

[[39 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[40 quiz]]
.qs
Q: Một phiên mẫu trong dữ liệu SFT có 6 lượt của agent. Theo cách của MOPD2, nó cho student mấy lượt mới để tập, và ai viết các lượt ấy?
A) 1 lượt, do student viết
B) 6 lượt, do bài mẫu viết
*C) 6 lượt, do student viết
D) 5 lượt, do teacher viết
>A) Một đoạn lịch sử cho một lượt mới, nhưng một phiên cắt ra được nhiều đoạn. Hãy đếm số chỗ có thể dừng.
>B) Đó là SFT: học chép lượt có sẵn. Ở đây bài mẫu chỉ làm phần lịch sử đứng trước.
>D) Teacher chỉ chấm. Và lượt đầu tiên cũng được tính, với lịch sử còn trống, nên không phải 5.
E: Phiên được cắt thành 6 đoạn lịch sử, mỗi đoạn dừng ngay trước một lượt. Ở mỗi đoạn, student tự viết lượt kế tiếp và teacher chấm lượt đó.
S: OV11.3

Q: Student đứng yên. Độ trùng top-k đã 94%, và ở những đề student sai thì teacher cũng sai gần hết. Nên thử gì trước?
*A) Đổi sang teacher biết thêm điều mới
B) Dùng câu cố định của student ban đầu
C) Tính KL trên cả từ vựng cho bớt nhiễu
D) Chạy thêm bước với cùng thiết lập
>B) Câu cố định giúp khi teacher lạ với câu của student. Độ trùng 94% cho thấy hai bên không lạ nhau.
>C) Bớt nhiễu chỉ giúp nghe rõ lời dạy hơn. Ở đây lời dạy gần như trống, vì teacher không giải thêm được gì.
>D) Hai bên đã gần giống nhau nên lực kéo còn rất nhỏ. Chạy lâu hơn không tạo ra thứ teacher không có.
E: Hai bên đã gần giống nhau và teacher không giải thêm được gì, nên không còn nhiều để truyền. Muốn student tiến thì phải có nguồn mới.
S: OV11.4

Q: Ở mỗi lượt, agent lạc khỏi đường quen với xác suất $0{,}2$. Trước lượt 4, lịch sử còn nguyên với xác suất bao nhiêu?
A) $0{,}80$
B) $0{,}41$
C) $0{,}20$
*D) $0{,}51$
>A) Đó là khả năng không lạc trong một lượt. Trước lượt 4, agent đã đi qua ba lượt.
>B) Bạn đã nhân bốn lần. $0{,}8^4\approx0{,}41$ là trước lượt 5, khi lượt 4 cũng đã xong.
>C) Đây là xác suất lạc ở một lượt. Đề hỏi khả năng cả ba lượt đều không lạc.
E: Trước lượt 4 đã có 3 lượt, nên xác suất là $0{,}8\times0{,}8\times0{,}8\approx0{,}51$.
S: OV11.3

Q: 2.000 đề, 8 câu mỗi đề, 1.500 token mỗi câu, teacher giá 0,50 USD một triệu token. Chỉ chấm một câu sai ở 55% số đề thì tiền chấm là bao nhiêu?
A) 12,00 USD
*B) 0,83 USD
C) 6,60 USD
D) 3,23 USD
>A) Bạn đã chấm cả 16.000 câu. Đó là tiền teacher của kế hoạch A.
>C) Bạn đã chấm cả tám câu ở 55% số đề. Đề nói mỗi đề chỉ gửi một câu.
>D) Con số này đã cộng cả 2,40 USD tiền student viết câu. Đề chỉ hỏi tiền chấm.
E: 1.100 câu nhân 1.500 token là 1,65 triệu token, nhân 0,50 USD được khoảng 0,83 USD.
S: OV11.5

Q: Bộ chấm cho qua nhầm 2% câu sai. Khi student chỉ đúng 2% số câu, gần một nửa rổ "được cho qua" là câu sai. Vì sao?
A) Vì bộ chấm kém đi khi đề khó
B) Vì bộ chấm loại mất nhiều câu đúng
*C) Vì câu sai đông hơn câu đúng nhiều
D) Vì student đã đánh lừa bộ chấm
>A) Tỉ lệ cho qua nhầm vẫn là 2% như đề cho. Thứ đã đổi là hỗn hợp câu đi vào.
>B) Ví dụ coi mọi câu đúng đều được cho qua. Rổ bẩn vì có thêm câu sai, không phải vì thiếu câu đúng.
>D) Không cần ai lừa ai. Chỉ riêng số đông của câu sai đã đủ làm rổ bẩn.
E: 98% số câu là sai. Lấy 2% của đám đông ấy được 1,96%, xấp xỉ 2% câu đúng. Bộ chấm vẫn y như cũ, chỉ có tỉ lệ đầu vào đổi.
S: OV11.5

Q: Bản A học 16.000 câu, bản B chỉ học 1.100 câu chọn kỹ, và B thua A 2 điểm. Kết luận nào vừa mức?
A) Chọn câu theo cách của B là vô ích
*B) Chưa rõ B thua do chọn câu hay do ít câu
C) B thắng, vì mỗi USD đổi được nhiều điểm
D) A thắng, nên từ nay hãy chấm mọi câu
>A) B còn khác A ở số câu, ít hơn khoảng 14,5 lần. Bạn chưa tách được hai nguyên nhân.
>C) Đây là cách nhìn theo chi phí, nhưng đề không cho điểm xuất phát nên chưa chia được điểm cho tiền.
>D) A hơn trong lần này, với ngân sách này. Từ một lần chạy mà đặt luật chung thì quá xa.
E: Hai bản khác nhau cả cách chọn lẫn số câu. Muốn tách, thêm một bản học 1.100 câu lấy ngẫu nhiên từ cùng kho đã chấm.
S: OV11.5

[[/]]
