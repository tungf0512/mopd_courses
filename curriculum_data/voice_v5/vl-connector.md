@lesson vl-connector | VL2 | Nối Mắt Vào LLM: Lớp Nối, Token Ảnh Và Hai Giai Đoạn Huấn Luyện
@sig meaning.h3.p.p.p.anim.h3.p.p.h3.p.p.p.h3.p.p.formula.p.p.p.h3.p.ul.p.p.h3.p.p.p.p.anim.h3.p.p.h3.p.p.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Nối mắt vào LLM: lớp nối, token ảnh và hai giai đoạn huấn luyện
@short
Nối mắt vào LLM
@lede
Một lớp nối bé bằng 0,3% mô hình có thể làm hỏng cả LLM ngay ở bước học đầu tiên. Bài này nối bộ mã hóa ảnh vào LLM sao cho nó thấy được ảnh mà không quên chữ.
@studio
- Giải thích cho người mới: loss không tính trên token ảnh, vậy lớp nối học từ đâu?
- Làm lại ví dụ hai con số với $p=0{,}5$ lúc đầu, giữ $\varphi=2$ và đích $4$. Tính hai gradient và một bước cập nhật.
- Bạn làm trợ lý đọc hóa đơn với ngữ cảnh 8.192 token. Chọn cách cắt ảnh, số ảnh cho mỗi lượt, và cách kiểm tra mô hình có bịa ra khoản tiền nào không.
@body

[[0 meaning]]
.why Bộ mã hóa ảnh và LLM được huấn luyện riêng, mỗi bên có một không gian vector của mình. Phần nối giữa chúng rất nhỏ, nhưng cách nối quyết định ba thứ: LLM thấy được gì, tốn bao nhiêu ngữ cảnh, và có còn giỏi chữ như trước không.
.learn
- Tính số token và số tham số khi nối ảnh vào LLM bằng phép chiếu hoặc bằng bộ rút gọn.
- Chỉ ra bằng một phép tính tay vì sao phải dạy lớp nối trước khi mở khóa LLM.
- Đo ảo giác vật thể bằng câu hỏi có hay không, và nhận ra một mô hình chỉ biết nói có.
.pre VL1 về token ảnh, EM1 về bảng embedding, TF1 về cross-attention, F5 về khởi tạo và đóng băng.
.next SF2 dùng lại mặt nạ loss, KV2 tính bộ nhớ của token, W5 thay câu trả lời bằng hành động của robot.
[[/]]

## VL2.1 | Hai chiếc máy chưa nói chuyện được với nhau

Bạn có một bộ mã hóa ảnh đã học xong như ở [VL1](lesson:vl-vit-clip), và một LLM trò chuyện rất giỏi. Đưa vào ảnh cạnh $336$ pixel, cắt ô $14$, bộ mã hóa trả ra $24\times24=576$ vector, mỗi vector 1.024 số. LLM thì chờ một dãy vector dài 4.096 số.

Nhìn lại [EM1](lesson:em-lookup): việc đầu tiên LLM làm với chữ là tra bảng, đổi mỗi ID thành một hàng của bảng embedding. Từ đó về sau nó chỉ thấy vector. Đặt vào dãy một vector không lấy từ bảng, các tầng phía trên vẫn tính bình thường. Ta chỉ cần một **lớp nối** (projector hay connector) tạo ra những vector đủ số chiều và nằm ở vùng mà LLM đọc hiểu được.

Ta lấy cả dãy $576$ vector, không lấy một vector chung cho cả ảnh như lúc so cosine trong CLIP. VL1 đã cho thấy ép ảnh thành một vector thì mất chỗ đứng và số lượng.

[[5 anim]]
% scene=vl2pipe id=anim-vl-connector-1
.lens Theo dõi phần xanh lá bé xíu ở cuối chuỗi: đó là chỗ duy nhất có loss. Rồi đổi sang bộ rút gọn và xem tỉ lệ ấy thay đổi ra sao.
[[/]]

## VL2.2 | Cách thứ nhất: đổi từng token một

Đơn giản nhất là nhân từng vector với một ma trận $1\,024\times4\,096$. Kể cả bias, nó có 4.198.400 tham số. [LLaVA](https://arxiv.org/abs/2304.08485) bản đầu dùng đúng cách này. Bản [1.5](https://arxiv.org/abs/2310.03744) thay bằng MLP hai lớp và thấy điểm nhích lên. MLP này có khoảng 21 triệu tham số, bằng 0,3% của một LLM 7 tỉ tham số.

Lớp này hay được gọi là "phép chiếu", nhưng nó không hạ vuông góc như hình chiếu ở [LA2](lesson:la-projection). Số token giữ nguyên: $576$ vào, $576$ ra.

## VL2.3 | Cách thứ hai: 32 câu hỏi cho 576 ô

Cross-attention ở [TF1](lesson:tf-architectures) cho phép một dãy hỏi một dãy khác có độ dài khác. Vậy hãy tạo $32$ vector học được, dùng làm query, và lấy $576$ token ảnh làm key và value. Bảng điểm có $32\times576=18\,432$ ô, và đầu ra luôn là $32$ token, ít hơn $18$ lần. Q-Former của [BLIP-2](https://arxiv.org/abs/2301.12597) dùng $32$ query như thế. Perceiver Resampler của [Flamingo](https://arxiv.org/abs/2204.14198) trả về $64$ token dù ảnh hay video dài bao nhiêu.

Nén thì có giá. Ở [AT1](lesson:at-operator) bạn đã thấy đầu ra của một head là trung bình có trọng số của các value. Trong thiết kế này, $32$ query được học chung cho mọi ảnh, chưa biết người dùng sắp hỏi gì. Nếu câu hỏi rơi vào một dòng chữ mà không query nào để ý, LLM không có cách nào quay lại nhìn. Nhóm LLaVA-1.5 cũng nhận xét rằng với lượng dữ liệu tương đương, bộ rút gọn hội tụ chưa hiệu quả bằng cách đổi từng token.

BLIP-2 coi $32$ vector ấy như những prompt mềm: lời dặn viết bằng vector thay cho chữ. Bạn sẽ gặp lại chúng ở [MR12](lesson:mr12).

## VL2.4 | Lớp nối mới toanh có thể kéo hỏng LLM

Lớp nối được khởi tạo ngẫu nhiên. Cách khởi tạo tốt ở [F5](lesson:g1-backprop) giữ cho tín hiệu không nổ, chứ chưa cho nó nghĩa. Những token ảnh đầu tiên là rác, LLM trả lời sai bét, và gradient rất lớn.

Hãy thu cả hệ về một mô hình đồ chơi hai con số. LLM là $\varphi=2$: chữ có giá trị $1$ thì đầu ra đúng là $2$. Lớp nối là $p=-1$. Ảnh là $z=1$, và đáp án cho ảnh là $4$.

[[16 formula]]
% công thức (giữ nguyên): L=\tfrac12 e^2,\quad e=\varphi pz-4,\qquad \frac{\partial L}{\partial p}=e\,\varphi z,\qquad \frac{\partial L}{\partial\varphi}=e\,pz
.cap Cả hai gradient đều nhân với cùng sai số $e$. Sai số lớn thì cả lớp nối lẫn LLM đều bị đẩy mạnh.
[[/]]

Đầu ra đang là $-2$, sai số $e=-6$. Gradient của lớp nối là $-12$, của LLM là $+6$. Với learning rate $0{,}1$, $p$ đi tới $0{,}2$, còn $\varphi$ rơi từ $2$ xuống $1{,}4$. Chỉ một ví dụ về ảnh đã làm hỏng câu chữ mà LLM vốn trả lời đúng.

:::slow Ví dụ chỉ có ảnh, sao chữ lại hỏng?
Vì chữ và ảnh dùng chung con số $\varphi$. Đáp án $4$ bảo đầu ra $\varphi\times(-1)$ phải lớn lên. Lớp nối đang âm, nên muốn tích ấy lớn lên thì $\varphi$ phải *nhỏ đi*: từ $2\times(-1)=-2$ tới $1{,}4\times(-1)=-1{,}4$, đúng là gần $4$ hơn một chút. Với riêng bức ảnh, bước đi ấy hợp lý. Nhưng câu chữ tính $\varphi\times1$, và nó vừa rơi từ $2$ xuống $1{,}4$. LLM đã sửa mình theo một lỗi của lớp nối.
:::

Chạy tiếp thì loss của ảnh về $0$, nhưng $\varphi$ dừng ở $2{,}186$, không trở lại $2$. Nếu chỉ nhìn loss của ảnh, bạn không biết phần chữ đã lệch.

Bây giờ cho LLM đứng yên. Gradient vẫn đi *qua* $\varphi$ để về lớp nối, đúng như F5.11 đã nói: đóng băng tham số không chặn gradient. Sau $10$ bước $p=1{,}982$, chữ vẫn đúng $2$. Lúc này gradient tới $\varphi$ chỉ còn $-0{,}072$, nhỏ hơn lúc đầu $83$ lần. Bây giờ mới mở khóa LLM.

[[30 anim]]
% scene=vl2freeze id=anim-vl-connector-2
.lens Nhìn đường của chữ trong lúc mô hình chỉ học từ ảnh. Rồi cho LLM đứng yên và so tốc độ học của đường ảnh.
[[/]]

## VL2.5 | Hai giai đoạn trong thực tế

LLaVA đi đúng thứ tự ấy:

- **Giai đoạn một.** Bộ mã hóa ảnh và LLM đứng yên, chỉ dạy lớp nối. Dữ liệu là khoảng 595 nghìn cặp ảnh và chú thích, một lượt, learning rate $0{,}002$.
- **Giai đoạn hai.** Dạy lớp nối cùng LLM trên 158 nghìn mẫu hỏi đáp và chỉ dẫn về ảnh, learning rate $0{,}00002$, nhỏ hơn một trăm lần. Bộ mã hóa ảnh vẫn đứng yên.

Trên bộ câu hỏi khoa học ScienceQA, bỏ giai đoạn một làm độ chính xác của họ giảm từ 90,92% xuống 85,81%. Flamingo còn thận trọng hơn: LLM đứng yên suốt, và các tầng cross-attention chen thêm được nhân với một cánh cửa khởi đầu bằng $0$. Nhờ lối đi thẳng ở F5.6, nhánh mới bằng $0$ thì tín hiệu cũ đi qua nguyên vẹn, nên lúc mới lắp mô hình trả lời y hệt LLM cũ.

:::far Cánh cửa bằng 0 thì học bằng cách nào?
Flamingo cộng thêm $\tanh(\alpha)\,h$, với $h$ là đầu ra của tầng mới và $\alpha=0$ lúc đầu. Gradient về $h$ bị nhân với $\tanh(0)=0$, nên tầng mới chưa học gì ở bước đầu. Nhưng gradient về $\alpha$ tỉ lệ với $h$, mà $h$ khác $0$, nên cánh cửa hé ra trước rồi tầng mới học sau. [SF4](lesson:sft-adapters) dùng đúng mẹo này cho LoRA: thừa số $B$ bắt đầu bằng $0$, thừa số $A$ thì không. Cho cả hai bằng $0$ là đứng yên mãi.
:::

Chuyện học cái mới mà hỏng cái cũ sẽ còn quay lại. [MT3](lesson:mt-continuation-retention) bàn kỹ về nó, và [bài 7](lesson:mimo) có một cách chống khác: giữ một bản chụp đóng băng của chính mô hình đang học làm cái neo.

## VL2.6 | Token ảnh là tiền, tiêu vào đâu?

Bạn chụp một hóa đơn $1\,344\times1\,344$ pixel, chữ cao $12$ pixel. Thu cả ảnh về $336$, chữ còn $3$ pixel, và mỗi ô $14$ pixel phủ một vùng $56$ pixel gốc, tức mấy dòng chữ chồng trong một token. Rất khó đọc.

Cách chữa là đưa ảnh về $672\times672$, cắt thành $2\times2$ mảnh $336$, mã hóa riêng từng mảnh. Chữ giờ cao $6$ pixel. Người ta kèm thêm một bản thu nhỏ của cả ảnh, vì một vật nằm vắt qua hai mảnh thì không mảnh nào thấy trọn. [LLaVA-NeXT](https://llava-vl.github.io/blog/2024-01-30-llava-next/) dùng lưới $2\times2$ như vậy, cùng các lưới dài cho ảnh dẹt.

Tính lại chi phí: $5$ mảnh $\times\,576=2\,880$ token. Bảng điểm attention lớn gấp $25$ lần so với một ảnh $576$ token. Khi sinh chữ, LLM phải nhớ key và value của từng token, như F6.5 đã kể. Với mô hình 8 tỉ tham số mà bạn sẽ gặp ở [S1](lesson:sys-accounting), mỗi token tốn 128 KiB, nên một ảnh chiếm 360 MiB. [KV2](lesson:kv-layout) sẽ tính kỹ khoản này. Với ngữ cảnh 8.192 token, hai ảnh như thế đã hết 5.760, còn 2.432 token cho toàn bộ cuộc trò chuyện.

Câu hỏi "đây là con gì" thường không cần tới năm mảnh, còn "tổng tiền là bao nhiêu" thì cần.

## VL2.7 | Chấm chữ, đừng chấm ảnh

Chuỗi huấn luyện có $576$ token ảnh, $12$ token câu hỏi và $5$ token trả lời, tất cả $593$. Loss đoán token tiếp theo chỉ tính trên $5$ token cuối, tức 0,8% chuỗi. Token ảnh không có ID trong từ điển, nên không có đáp án nào để so. Câu hỏi thì do người dùng viết, mô hình không cần học viết ra nó. [SF2](lesson:sft-data) sau này dùng cùng chiếc mặt nạ ấy cho hội thoại.

Không chấm token ảnh, nhưng lớp nối vẫn học. Năm token trả lời đã nhìn vào token ảnh qua attention, nên loss của chúng gửi gradient ngược về đó rồi về lớp nối.

## VL2.8 | Chiếc nĩa không hề có trong ảnh

Bạn đưa ảnh bàn ăn có đĩa và hỏi có gì trên bàn. Mô hình kể cả một chiếc nĩa không hề có. Đây là **ảo giác vật thể**, và Bayes ở [PB1](lesson:pb-events) giải thích được một phần.

Giả sử trong $100$ bàn ăn, $80$ bàn có nĩa. Ảnh thì mờ: bàn có nĩa vẫn có 40% khả năng trông như không, bàn không có nĩa thì 80%. Ta nhìn và không thấy nĩa. Trường hợp ấy gồm $80\times0{,}4=32$ bàn có nĩa và $20\times0{,}8=16$ bàn không có. Không thấy, mà vẫn 67% là có. Với ảnh nét, bàn có nĩa chỉ 10% trông như không, ta được $8$ so với $16$, còn 33%. Các con số này là tự đặt, để thấy cơ chế: phần ngôn ngữ mang thói quen mạnh, và bằng chứng yếu từ ảnh không lật được nó.

[POPE](https://arxiv.org/abs/2305.10355) đo lỗi này bằng câu hỏi "có … trong ảnh không?" trên 500 ảnh. Vật vắng mặt được chọn theo ba kiểu: ngẫu nhiên, hay gặp, và hay đi kèm với thứ có trong ảnh. Mỗi kiểu là một đề 3.000 câu, một nửa đáp án là có. Kiểu cuối khó nhất. InstructBLIP đúng 88,73% ở kiểu ngẫu nhiên và chỉ 74,37% ở kiểu đi kèm.

Trước khi tin một con số F1, hãy thử một máy luôn nói "có". Precision 50%, recall 100%, và theo công thức ở [N1](lesson:n-ml), F1 bằng 66,7%. Trong bảng POPE, LLaVA bản đầu được F1 66,98% ở kiểu đi kèm. Dựng lại số đếm sẽ thấy nó nói "có" 2.973 lần trên 3.000, trong đó 1.475 lần là bịa. Điểm gần như trùng với chiếc máy gật đầu, nên hãy luôn đọc F1 cùng tỉ lệ nói có. Nếu ai đó dùng F1 ấy làm phần thưởng để huấn luyện, chỉ cần gật đầu là có sẵn hai phần ba số điểm. Sau này [B6](lesson:b-reward) sẽ kể chuyện gì xảy ra khi ấy.

## VL2.9 | Cùng bộ khung, việc khác

Bộ khung gồm bộ mã hóa, lớp nối và LLM còn dùng được ở chỗ khác. Sau này, trong [W5](lesson:wm-vla), OpenVLA ghép đặc trưng ảnh từ DINOv2 và SigLIP với Llama 2, rồi cho mô hình viết ra hành động của robot dưới dạng token. Loss khi ấy tính trên token hành động.

Khi mô hình nói sai về ảnh, lỗi có thể do bộ mã hóa không nhìn thấy, do lớp nối làm mất, hoặc do LLM nghiêng về thói quen. Hãy nghĩ ra một phép thử tách được ba khả năng ấy. Gợi ý: bạn có thể huấn luyện một bộ phân loại nhỏ ngay trên các vector trước và sau lớp nối.

[[42 code]]
.title Lab VL2 · Lớp nối, ngân sách token và chiếc máy gật đầu
.prompt Tính tay trước: MLP hai lớp $1\,024\to4\,096\to4\,096$ có bao nhiêu tham số, một ảnh năm mảnh chiếm bao nhiêu MiB cache ở mức 128 KiB mỗi token, và F1 của máy luôn nói "có". Chạy xong, đổi learning rate của phần 4 từ $0{,}1$ xuống $0{,}05$ và xem $\varphi$ rơi tới đâu ở bước đầu.
.explain Ba số cần đối chiếu là 20.979.712, $360$ MiB và 66,67%. Ở phần 4, so hai dòng $60$ bước: loss ảnh đều bằng $0$, còn loss chữ chỉ bằng $0$ khi LLM đứng yên. Phần 4 và phần 6 dùng số tự đặt. Phần 7 dựng lại số câu từ recall và tỉ lệ nói có trong bảng của bài báo POPE, rồi tính ngược ra đúng các cột còn lại.
[[/]]

[[43 conceptlab]]
% model=kv id=clab-vl-connector
.lens Đặt độ dài gần nhất với một ảnh năm mảnh là 4.096 token. Mỗi token ảnh giữ chỗ trong cache y như một token chữ: thử đổi số đầu KV rồi tính phần của 2.880 token.
[[/]]

[[44 summary]]
.items
- LLM chỉ cần vector đúng số chiều và đọc hiểu được. Lớp nối tạo ra chúng từ đầu ra của bộ mã hóa ảnh.
- Chiếu từng token giữ nguyên $576$ token. Bộ rút gọn dùng cross-attention còn $32$ hoặc $64$, nhưng phải chọn giữ gì trước khi biết câu hỏi.
- Lớp nối mới khởi tạo gây sai số lớn, nên giai đoạn đầu để LLM đứng yên và chỉ dạy lớp nối.
- Năm mảnh ảnh là 2.880 token. Cắt mảnh giúp đọc chữ nhỏ và làm ngữ cảnh đầy nhanh.
- Khi bằng chứng từ ảnh yếu, thói quen ngôn ngữ thắng và mô hình kể ra vật không có. Hãy đọc F1 của POPE cùng tỉ lệ nói có.
[[/]]

[[45 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[46 quiz]]
.qs
Q: Bộ mã hóa trả ra $576$ vector. Bạn thay phép chiếu bằng một bộ rút gọn có $64$ query. LLM nhận bao nhiêu token ảnh?
A) $576$
B) $640$
*C) $64$
D) $9$
>A) Giữ nguyên $576$ là việc của phép chiếu từng token. Bộ rút gọn chỉ trả ra một vector cho mỗi query.
>B) Bạn đã cộng query với token ảnh. Token ảnh chỉ làm key và value, chúng không đi tiếp vào LLM.
>D) $9$ là số lần giảm, tức $576/64$. Đề hỏi còn lại bao nhiêu token sau khi giảm.
E: Trong cross-attention, mỗi query cho ra đúng một vector, nên số token ra bằng số query. $576$ token ảnh chỉ làm key và value.
S: VL2.3

Q: $\varphi=2$, $p=1$, $z=1$, đích là $4$. Nếu cho cả hai cùng học, gradient theo $\varphi$ bằng bao nhiêu?
*A) $-2$
B) $-4$
C) $+2$
D) $0$
>B) $-4$ là gradient theo $p$, vì ở đó sai số nhân với $\varphi=2$. Gradient theo $\varphi$ nhân sai số với $pz$.
>C) Bạn đã lấy đích trừ đầu ra. Theo công thức của bài, sai số là đầu ra trừ đích, tức $2-4$.
>D) Bằng $0$ là gradient khi sai số đã hết. Ở đây đầu ra mới là $2$ mà đích là $4$.
E: Đầu ra là $2$ nên $e=2-4=-2$, và gradient theo $\varphi$ là $e\,pz=-2$. Bước cập nhật sẽ đẩy $\varphi$ lên trên $2$, tức làm lệch câu chữ đang đúng.
S: VL2.4

Q: Ở giai đoạn một, bạn đóng băng LLM nhưng lỡ bọc cả lượt chạy qua LLM trong `no_grad`. Chuyện gì xảy ra với lớp nối?
A) Học bình thường, vì LLM vốn đứng yên
B) Học nhanh hơn, vì bớt được phép tính
C) Vẫn học, nhưng LLM bị kéo lệch theo
*D) Đứng yên, vì không có gradient về
>A) LLM đứng yên nhưng vẫn nằm giữa loss và lớp nối. `no_grad` không ghi đoạn đường ấy, nên gradient hết lối về.
>B) Bớt phép tính là thật, nhưng phần bị bớt chính là đồ thị đưa gradient từ loss về lớp nối.
>C) LLM đã đóng băng nên không lệch được. Vấn đề nằm ở đầu kia: lớp nối không nhận tín hiệu nào.
E: Loss nằm sau LLM, nên gradient phải đi qua LLM mới về tới lớp nối. Đóng băng tham số thì đường về vẫn còn, còn `no_grad` thì cắt mất đường ấy.
S: VL2.4

Q: Ảnh được cắt thành lưới $1\times3$ mảnh cộng một bản thu nhỏ, mỗi mảnh $576$ token. Ngữ cảnh 8.192 token. Sau hai ảnh còn bao nhiêu token?
A) $4\,736$
*B) $3\,584$
C) $5\,888$
D) $2\,432$
>A) Bạn tính mỗi ảnh $3$ mảnh. Còn bản thu nhỏ của cả ảnh, nó cũng tốn $576$ token.
>C) Bạn mới trừ một ảnh. Đề có hai ảnh, mỗi ảnh $4\times576$ token.
>D) Đó là kết quả với lưới $2\times2$, tức $5$ mảnh mỗi ảnh. Lưới $1\times3$ chỉ có $4$ mảnh kể cả bản thu nhỏ.
E: Mỗi ảnh có $4$ mảnh, tức $4\times576=2\,304$ token. Hai ảnh hết $4\,608$, còn $8\,192-4\,608=3\,584$.
S: VL2.6

Q: Một mô hình đạt F1 67% trên POPE, với tỉ lệ nói có 98%. Bạn nên kết luận gì trước tiên?
*A) Nó gần như luôn nói có, bất kể ảnh
B) Nó nhận ra đúng hai phần ba số vật
C) Nó hay bỏ sót những vật có trong ảnh
D) Nó hơn hẳn việc tung đồng xu có không
>B) F1 không phải tỉ lệ câu đúng. Máy luôn nói có cũng được F1 66,7% mà chẳng nhận ra vật nào.
>C) Bỏ sót nghĩa là hay nói không. Mô hình này nói có tới 98% số câu, nên lỗi của nó nằm ở phía bịa.
>D) Nói có 98% thì accuracy chỉ quanh 50%, ngang tung đồng xu. F1 trông cao hơn vì recall gần 100%.
E: Máy luôn nói có đã được F1 66,7% vì một nửa đáp án là có. Tỉ lệ nói có 98% cho thấy mô hình này gần như chính là chiếc máy ấy.
S: VL2.8

Q: Mô hình hay kể ra nĩa trong ảnh bàn ăn không có nĩa. Bộ câu hỏi nào làm lộ lỗi này rõ nhất?
A) Hỏi về ngựa và máy bay khi ảnh chỉ có bàn ăn
B) Hỏi về đĩa, bàn và người đang có thật trong ảnh
*C) Hỏi về dao, cốc và nĩa khi ảnh chỉ có đĩa
D) Hỏi về màu của chiếc đĩa đang có trong ảnh
>A) Thói quen cũng nói bàn ăn không có ngựa, nên mô hình trả lời đúng mà chẳng cần nhìn ảnh.
>B) Với vật có thật, thói quen và sự thật cùng nói có. Mô hình bịa vẫn được điểm tối đa ở đây.
>D) Câu này kiểm tra nó nhìn màu có đúng không. Nó không cho mô hình cơ hội kể ra một vật vắng mặt.
E: Lỗi đến từ những vật hay đi cùng nhau, nên phải hỏi đúng những vật hay đi cùng mà lại vắng mặt. Chỉ ở đó thói quen và bức ảnh mới nói ngược nhau.
S: VL2.8

[[/]]
