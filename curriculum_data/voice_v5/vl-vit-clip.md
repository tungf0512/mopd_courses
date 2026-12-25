@lesson vl-vit-clip | VL1 | Ảnh Thành Token: ViT Cắt Ô, CLIP Dạy Nghĩa Bằng Câu Chữ
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.formula.p.p.h3.p.p.p.h3.p.p.formula.p.ul.p.p.p.p.anim.h3.p.p.h3.p.formula.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Ảnh thành token: ViT cắt ô, CLIP dạy nghĩa bằng câu chữ
@short
Ảnh thành token: ViT và CLIP
@lede
Một tấm ảnh nhỏ có 50.176 pixel, vậy mà Transformer chỉ cần đọc 196 token. Và nó phân biệt được mèo với ghế mà không ai gán nhãn cho bức ảnh nào.
@studio
- Giải thích cho một bạn chỉ biết tokenizer của chữ: vì sao một ô ảnh trở thành token được dù không có trong từ điển nào.
- Che bài lại, tính loss theo cột của câu "ghế trống" với nhiệt độ $0{,}2$, rồi tính lại với nhiệt độ $1$.
- Bạn muốn dùng CLIP để lọc ảnh sản phẩm bị chụp thiếu phụ kiện. Viết các câu mô tả, đoán chỗ nó sẽ sai và cách bạn kiểm tra.
@body

[[0 meaning]]
.why Transformer chỉ đọc được một dãy vector. Muốn nó đọc ảnh, ta phải trả lời hai câu: cắt ảnh thành dãy ấy ra sao cho đủ ngắn, và lấy đâu ra lời giải thích cho từng bức ảnh khi không ai ngồi gán nhãn.
.learn
- Tính số token và cỡ bảng attention của một ảnh khi biết cạnh ảnh và cạnh ô.
- Tính tay loss CLIP hai chiều trên batch ba cặp, và giải thích vì sao cần cả hai chiều.
- Dùng CLIP để phân loại bằng câu chữ, và nói được con số xác suất ấy so với cái gì.
.pre EM1 về bảng embedding, EM3 về loss đối sánh, F6 và PE1 về attention và vị trí, N2 về CNN.
.next VL2 lấy cả dãy token ảnh đưa vào LLM. W5 dùng đặc trưng của SigLIP cho robot.
[[/]]

## VL1.1 | Một bức ảnh dài 50.176 chữ

Tokenizer biến câu "con mèo nằm trên ghế" thành vài token, và Transformer đọc vài token ấy. Giờ bạn đưa cho nó một tấm ảnh vuông, mỗi cạnh $224$ pixel. Cách thẳng nhất là coi mỗi pixel là một token. Chuỗi khi ấy dài $224\times224=50\,176$, và bảng điểm attention ở [F6](lesson:g1-attn) có khoảng 2,5 tỉ ô cho mỗi head ở mỗi tầng. Quá đắt cho một tấm ảnh nhỏ.

Vậy phải gom pixel lại trước khi đưa vào. Bài này làm hai việc: biến ảnh thành một dãy token đủ ngắn, rồi dạy cho dãy ấy mang nghĩa bằng chính những câu chữ người ta viết kèm ảnh.

[[4 anim]]
% scene=vl1grid id=anim-vl-vit-clip-1
.lens Hãy so hai thứ cùng lớn lên khi tăng cạnh ảnh: số token bên trái và hình vuông bên phải. Bên nào chạy nhanh hơn?
[[/]]

## VL1.2 | Cắt ô, duỗi ra, nhân một ma trận

Vision Transformer, gọi tắt là ViT, làm rất ít việc. Nó cắt ảnh thành các ô vuông $16\times16$ pixel. Mỗi cạnh được $224/16=14$ ô, nên cả ảnh có $14\times14=196$ ô. Mỗi pixel có ba số đỏ, lục, lam, vì thế một ô duỗi thẳng ra là $16\times16\times3=768$ số. Lấy dãy số ấy nhân với một ma trận $E$ học được, ta có vector của ô, dài $D$ số. Đó là token ảnh.

[[7 formula]]
% công thức (giữ nguyên): z_i=x_iE+p_i,\qquad i=1,\dots,196
.cap Token thứ $i$ bằng ô ảnh thứ $i$ nhân với một ma trận dùng chung, cộng thêm vector báo chỗ đứng của ô.
[[/]]

Ở đây $x_i$ là ô thứ $i$ đã duỗi thẳng, còn $p_i$ là vector vị trí, lát nữa ta bàn tới. Với $D=768$ như bản ViT-Base, phép chiếu này có 590.592 tham số kể cả bias. Hai số $768$ trùng nhau là tình cờ: một bên đếm số trong ô ảnh, bên kia là chiều ẩn của mô hình.

Bạn đã gặp phép nhân này rồi. Ở [EM1](lesson:em-lookup), tra bảng embedding chính là nhân một vector one-hot với bảng $E$. Token chữ chọn đúng một hàng, còn ô ảnh pha trộn mọi hàng theo độ sáng của từng pixel. Vì thế token ảnh **không có số thứ tự trong từ điển nào cả**. [VL2](lesson:vl-connector) sẽ cần tới điều này. Nó cũng là một phép tích chập ở [N2](lesson:n-dl), với bộ lọc $16$, bước nhảy $16$: công thức kích thước cho $(224-16)/16+1=14$.

## VL1.3 | Ảnh to gấp đôi, bảng điểm to gấp mười sáu

Muốn nhìn rõ hơn, bạn đưa ảnh $448\times448$ và giữ ô $16$. Mỗi cạnh giờ có $28$ ô, cả ảnh có $784$ token, gấp bốn. Bảng điểm attention đi từ $196^2=38\,416$ lên $784^2=614\,656$ ô, gấp mười sáu.

[[12 formula]]
% công thức (giữ nguyên): L=\left(\frac{R}{P}\right)^2,\qquad \text{số ô của bảng điểm}=L^2=\left(\frac{R}{P}\right)^4
.cap Số token tăng theo bình phương của tỉ số cạnh ảnh trên cạnh ô, còn bảng điểm tăng theo lũy thừa bốn.
[[/]]

$R$ là cạnh ảnh, $P$ là cạnh ô, $L$ là số token. Phần MLP trong khối Transformer xử lý từng token một nên chỉ tốn gấp bốn. Sau này [S1](lesson:sys-accounting) sẽ dạy bạn đếm chi phí của từng phần như thế.

Chiều ngược lại cũng có giá. Ô $32$ chỉ cho $49$ token, rất rẻ, nhưng mọi thứ nằm trong $32\times32$ pixel bị ép vào một vector ngay từ bước đầu. Một dòng chữ cao 8 pixel rất dễ mất ở đó.

## VL1.4 | Chỗ đứng của ô, và cái giá của việc không biết gì về ảnh

Xáo trộn $196$ ô rồi đưa vào, không kèm vị trí. Ở [PE1](lesson:pe-families) ta đã thấy attention không có mask chỉ xáo đầu ra theo, nên trung bình các vector không đổi. Lab thử phép cộng ấy trên bốn ô: hai kết quả giống hệt.

ViT chọn cửa thứ nhất của PE1: cộng một vector vị trí học được. Nó còn thêm một token trống ở đầu, gọi là `[class]`, để gom ý cả ảnh, nên bảng vị trí của ViT-Base có $197$ hàng. Trong một phép thử của [bài báo ViT](https://arxiv.org/abs/2010.11929) với năm ảnh mẫu mỗi lớp, bỏ vị trí thì đúng 61,4%, có vị trí thì 64,2%. Cho hẳn tọa độ hàng và cột cũng chỉ được 64,0%, một dấu hiệu cho thấy mô hình tự học được cấu trúc hai chiều từ số thứ tự.

Đó là khác biệt lớn với CNN. Bộ lọc của N2 chỉ nhìn vùng lân cận và dùng chung ở mọi chỗ, hai giả định đúng với ảnh được cài sẵn. ViT phải học chúng từ dữ liệu. Khi chỉ học trên ImageNet, bản lớn ViT-L/16 đạt 76,5%, kém cả bản nhỏ ViT-B/16 với 77,9%. Khi học trước trên 300 triệu ảnh, thứ tự đảo lại: 87,1% so với 84,2%. Ít ví dụ thì giả định sẵn có lợi, nhiều ví dụ thì sự tự do có chỗ dùng.

## VL1.5 | Ba ảnh, ba câu, sáu lượt chọn

Token đã có, giờ cần dạy cho chúng nghĩa. Nhãn "mèo", "chó" do người gán thì đắt và ít thông tin. [CLIP](https://arxiv.org/abs/2103.00020) dùng 400 triệu cặp ảnh và câu chữ lấy từ Internet. Một bộ mã hóa đọc ảnh, một bộ đọc chữ, mỗi bên trả ra một vector dài $1$ trong cùng một không gian. Cặp đúng phải nằm gần nhau hơn mọi cặp ghép chéo trong batch.

Loss chính là trò chọn câu ghép cặp ở [EM3](lesson:em-sentence), mục EM3.3, chơi hai chiều: ảnh chọn chữ, rồi chữ chọn ảnh. Gọi $s_{ij}$ là cosine giữa ảnh $i$ và câu $j$, $\tau$ là nhiệt độ, $N$ là số cặp trong batch.

[[22 formula]]
% công thức (giữ nguyên): \mathcal L=\frac1{2N}\sum_{i=1}^{N}\left[-\log\frac{e^{s_{ii}/\tau}}{\sum_j e^{s_{ij}/\tau}}-\log\frac{e^{s_{ii}/\tau}}{\sum_j e^{s_{ji}/\tau}}\right]
.cap Số hạng đầu cộng dọc theo hàng (ảnh $i$ chọn câu), số hạng sau cộng dọc theo cột (câu $i$ chọn ảnh). Lấy trung bình cả $2N$ lượt chọn.
[[/]]

Thử với batch ba cặp tự đặt: chó, mèo trên ghế, ghế trống. Cosine của ba ảnh với ba câu theo đúng thứ tự ấy là:

- ảnh chó: $[0{,}9;\ 0{,}3;\ 0{,}1]$
- ảnh mèo trên ghế: $[0{,}2;\ 0{,}8;\ 0{,}6]$
- ảnh ghế trống: $[0{,}1;\ 0{,}5;\ 0{,}7]$

Lấy nhiệt độ $\tau=0{,}2$, tức nhân mọi số với $5$. Hàng thứ hai thành $1$, $4$, $3$. Lũy thừa: $2{,}72$, $54{,}60$ và $20{,}09$, tổng $77{,}40$. Xác suất chọn đúng là $54{,}60/77{,}40=0{,}705$, loss $-\ln0{,}705=0{,}349$. Làm cả ba hàng rồi lấy trung bình, chiều ảnh chọn chữ được $0{,}255$.

:::slow Chỉ có hai câu để chọn thì sao?
Một ảnh, hai câu, cosine $0{,}8$ và $0{,}6$. Softmax chỉ nhìn khoảng cách $0{,}2$ giữa chúng, đem chia cho $\tau$. Với $\tau=1$, khoảng cách vẫn là $0{,}2$ và câu đúng được 55%, gần như tung đồng xu. Với $\tau=0{,}2$, khoảng cách thành $1$, câu đúng được $e/(e+1)\approx73\%$. Với $\tau=0{,}05$, khoảng cách thành $4$, được khoảng 98%. Bức ảnh và hai câu không hề thay đổi, chỉ cây thước được phóng to.
:::

Giờ đọc theo cột. Câu "ghế trống" thấy ảnh ghế trống $0{,}7$ và ảnh mèo trên ghế $0{,}6$, vì ảnh kia cũng có ghế. Nó chỉ chọn đúng với xác suất $0{,}604$, loss $0{,}505$. Chiều chữ chọn ảnh trung bình $0{,}273$, và loss CLIP là $(0{,}255+0{,}273)/2=0{,}264$.

Người mới hay nghĩ một chiều là đủ, vì cặp đúng thì từ phía nào cũng đúng. Lấy hai ảnh với cosine $[1{,}0;\ 0{,}8]$ và $[0{,}1;\ 0{,}7]$. Ảnh nào cũng chọn đúng chữ. Nhưng câu thứ hai thấy ảnh thứ nhất $0{,}8$, cao hơn ảnh của nó $0{,}7$, nên chọn nhầm. Chỉ softmax theo cột mới phạt lỗi này.

Vì sao phải có nhiệt độ? Cosine kẹt trong khoảng từ $-1$ tới $1$. Với $\tau=1$, batch trên cho loss $0{,}805$ dù ảnh nào cũng chọn đúng. CLIP để mô hình tự học $\tau$, bắt đầu từ $0{,}07$, và chặn không cho nhân quá $100$ lần.

[[29 anim]]
% scene=vl1clip id=anim-vl-vit-clip-2
.lens Đây là chính batch ba cặp vừa tính. So hàng của ảnh mèo với cột của câu "ghế trống": cùng một bảng cosine, hai lượt chọn chịu phạt khác nhau.
[[/]]

## VL1.6 | Phân loại mà không cần ảnh mẫu

Hàng thứ hai vừa rồi đã là một bộ phân loại. Viết ba câu "một bức ảnh về con chó", "… về con mèo trên ghế", "… về chiếc ghế trống", mã hóa chúng, rồi xem ảnh gần câu nào nhất: 3,5%, 70,5%, 25,9%. Muốn thêm một lớp thì viết thêm một câu. Bài báo cho biết trên ImageNet, cách này ngang độ chính xác của ResNet-50 gốc, mạng đã học từ 1,28 triệu ảnh có nhãn của chính bộ ấy. Chỉ riêng việc viết "A photo of a …" thay cho một từ trơ trọi đã thêm 1,3 điểm, vì chữ trên mạng thường là cả câu.

Con số 70,5% dễ bị đọc thành "máy tin 70,5% là có mèo trên ghế". Thêm câu thứ tư "ghế sofa" có cosine $0{,}7$, xác suất của câu đúng tụt xuống 49,4% trong khi bức ảnh vẫn thế. Mẫu số của softmax có thêm một số hạng, giống lúc thêm token vào từ điển ở EM1.6. Con số ấy chỉ so các câu bạn đưa ra với nhau.

## VL1.7 | Hỏi từng cặp một: SigLIP

Softmax bắt mỗi ảnh phải thấy mọi câu trong batch thì mới tính được mẫu số. [SigLIP](https://arxiv.org/abs/2303.15343) đổi câu hỏi. Với từng cặp, nó chỉ hỏi: đây có phải một cặp không?

[[35 formula]]
% công thức (giữ nguyên): \ell_{ij}=-\log\sigma\big(y_{ij}(t\,s_{ij}+b)\big),\qquad y_{ij}=+1\text{ nếu }i=j,\ -1\text{ nếu không}
.cap Cặp đúng muốn $t\,s_{ij}+b$ thật dương, cặp sai muốn nó thật âm. Mỗi ô của bảng cosine chịu phạt riêng.
[[/]]

Hai số $t$ và $b$ được học cùng mô hình: $t$ phóng to cosine như $1/\tau$, $b$ dời ngưỡng giữa "có" và "không".

Ở [IT3](lesson:it-logloss) bạn đã thấy đổi softmax sang sigmoid là đổi luôn câu hỏi, và negative sampling ở [EM2](lesson:em-objectives) cũng hỏi "thật hay bịa" theo kiểu này. Lấy $t=5$, $b=-3$. Cặp đúng của ảnh mèo có $5\times0{,}8-3=1$, xác suất $0{,}731$, loss $0{,}313$. Ghép ảnh mèo với "ghế trống" được đúng $0$, xác suất $0{,}5$, loss $0{,}693$. Cộng cả chín cặp rồi chia cho $3$ là $0{,}881$.

Batch 32.768 thì mỗi cặp đúng đi kèm 32.767 cặp sai. Nếu lúc đầu cặp nào cũng được 50%, loss gần như chỉ do các cặp sai quyết định. Tác giả khởi tạo $b=-10$ với $t=10$, để mô hình bắt đầu bằng niềm tin rằng hầu hết các cặp đều không khớp.

## VL1.8 | Những câu hỏi CLIP trả lời kém

Chính bài báo CLIP kể ra: đếm vật trong ảnh thì yếu, đoán chiếc xe gần nhất cách bao xa thì có lúc gần như đoán bừa. Trên chữ số viết tay MNIST nó chỉ đúng 88%, thua cả hồi quy logistic chạy thẳng trên pixel.

Một phần lý do nằm ngay trong loss. Muốn thắng trò chọn câu, thường chỉ cần nhận ra "mèo" và "ghế". Batch hiếm khi có cả "mèo trên ghế" lẫn "ghế trên mèo", nên không có gì ép mô hình học ai ở trên ai. [Yuksekgonul và cộng sự](https://arxiv.org/abs/2210.01936) kiểm tra trên hơn 50.000 ca và thấy nhiều mô hình ảnh và chữ gần như không để ý trật tự từ, giống chiếc túi từ "chó cắn người" ở F6.6. Họ thêm vào batch những câu sai được viết khó có chủ đích, và kết quả khá lên.

:::far Cosine của CLIP đang ước lượng cái gì?
Ở EM2.4, điểm tối ưu của negative sampling là log của một tỉ số: tần suất gặp thật chia cho tần suất bị bốc làm mẫu âm. Loss của CLIP cũng vậy. Nếu mô hình đủ linh hoạt, $s_{ij}/\tau$ tiến tới $\log\frac{p(\text{ảnh},\text{chữ})}{p(\text{ảnh})\,p(\text{chữ})}$, lệch một hằng số. Lấy trung bình số hạng log ấy trên các cặp thật, bạn được đúng thông tin tương hỗ ở [IT2](lesson:it-dependence). Hệ quả: một câu quá phổ biến như "ảnh đẹp" bị trừ điểm với mọi ảnh.
:::

Còn một giới hạn khác: cả bức ảnh bị nén thành một vector. Để hỏi "có mấy chiếc cốc", ta muốn giữ lại cả dãy token ảnh và đưa cho một mô hình biết trả lời bằng lời. VL2 làm việc đó. Trong lúc chờ, thử nghĩ xem: nếu bạn phải viết câu sai để dạy CLIP biết đếm, bạn sẽ viết những câu nào, và lấy đâu ra chúng cho 400 triệu ảnh?

[[42 code]]
.title Lab VL1 · Đếm token, rồi chấm CLIP và SigLIP trên ba cặp
.prompt Trước khi chạy, tính tay ba số: ảnh cạnh $336$ với ô $14$ cho bao nhiêu token, loss của ảnh ghế trống khi chọn chữ ở $\tau=0{,}2$, và loss SigLIP của cặp ảnh chó với câu "ghế trống" khi $t=5$, $b=-3$. Chạy xong, đổi cosine $0{,}6$ thành $0{,}75$ và đoán xem chiều nào của CLIP chịu phạt nặng thêm.
.explain Ba số cần đối chiếu là $576$, $0{,}349$ và $0{,}079$. Ở phần 3, nhìn loss tụt từ $0{,}805$ xuống $0{,}057$ khi nhiệt độ đi từ $1$ về $0{,}07$ dù bảng cosine giữ nguyên. Phần 7 cho sáu vector tự học $300$ bước: ba cặp trùng hướng và ba hướng tách đều nhau, cosine cặp sai là $-0{,}5$. Mọi cosine đều tự đặt, nên lab kiểm tra công thức chứ không đo mô hình CLIP thật.
[[/]]

[[43 conceptlab]]
% model=softmax id=clab-vl-vit-clip
.lens Coi ba logit là điểm của một ảnh với ba câu chữ. Giữ nguyên khoảng cách giữa chúng rồi hạ temperature: câu đứng đầu được thêm bao nhiêu phần trăm dù thứ tự không đổi?
[[/]]

[[44 summary]]
.items
- ViT cắt ảnh thành ô, duỗi mỗi ô thành một dãy số rồi nhân với một ma trận. Ảnh cạnh $224$ với ô $16$ cho $196$ token.
- Cạnh ảnh gấp đôi thì số token gấp bốn và bảng điểm attention gấp mười sáu.
- ViT không được cài sẵn tính cục bộ như CNN, nên nó cần nhiều dữ liệu hơn mới vượt lên.
- CLIP bắt ảnh chọn đúng chữ và chữ chọn đúng ảnh trong cùng một batch. SigLIP thay việc chọn bằng câu hỏi có hay không cho từng cặp.
- CLIP nén cả ảnh vào một vector và ít bị ép học quan hệ, nên đếm, vị trí và chữ nhỏ là chỗ yếu.
[[/]]

[[45 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[46 quiz]]
.qs
Q: Ảnh $384\times384$, ô $16\times16$. Không kể token `[class]`, ảnh thành bao nhiêu token?
A) $384$
*B) $576$
C) $2\,304$
D) $24$
>A) Bạn đã lấy số pixel trên một cạnh. Token đếm số ô, và mỗi ô đã gom 16 pixel của cạnh ấy.
>C) Bạn được $576$ rồi nhân thêm $4$. Có thể bạn đã chia cạnh ảnh cho $8$, trong khi ô ở đây rộng $16$.
>D) $24$ mới là số ô trên một cạnh. Ảnh có $24$ hàng, mỗi hàng $24$ ô, nên còn một phép nhân nữa.
E: Mỗi cạnh có $384/16=24$ ô, cả ảnh có $24\times24=576$ ô, mỗi ô là một token.
S: VL1.2

Q: Bạn giữ cạnh ảnh $224$ nhưng đổi ô từ $16$ xuống $8$. Bảng điểm attention có số ô gấp mấy lần?
A) $2$ lần
B) $4$ lần
C) $8$ lần
*D) $16$ lần
>A) Gấp đôi là số ô ảnh trên một cạnh. Ảnh có hai cạnh, rồi bảng điểm lại ghép mọi token với mọi token.
>B) Gấp bốn là số token, từ $196$ lên $784$. Bảng điểm có $L^2$ ô nên còn phải bình phương tỉ lệ ấy.
>C) Có vẻ bạn nhân $2$ với $4$. Tỉ lệ của bảng điểm là $4\times4$: gấp bốn theo hàng và gấp bốn theo cột.
E: Cạnh ô giảm một nửa thì số token gấp bốn, từ $196$ lên $784$. Bảng điểm là bình phương của số token nên gấp mười sáu, y như khi giữ ô và tăng gấp đôi cạnh ảnh.
S: VL1.3

Q: Ma trận cosine của hai ảnh (hàng) và hai câu (cột) là $[0{,}9;\ 0{,}8]$ và $[0{,}2;\ 0{,}6]$. Lượt chọn nào sai?
*A) Câu thứ hai chọn ảnh
B) Ảnh thứ nhất chọn câu
C) Ảnh thứ hai chọn câu
D) Câu thứ nhất chọn ảnh
>B) Hàng một là $0{,}9$ và $0{,}8$. Khá sát nhau nên loss không nhỏ, nhưng số lớn nhất vẫn nằm ở câu đúng.
>C) Hàng hai là $0{,}2$ và $0{,}6$. Con số $0{,}6$ trông thấp, nhưng nó vẫn thắng trong hàng của mình.
>D) Cột một là $0{,}9$ và $0{,}2$, câu thứ nhất chọn trúng ảnh của nó rất dễ. Hãy đọc tiếp cột bên cạnh.
E: Cột hai có $0{,}8$ ở ảnh thứ nhất và $0{,}6$ ở ảnh thứ hai, nên câu thứ hai chọn nhầm ảnh thứ nhất. Hai hàng đều có số lớn nhất ở đường chéo, vì vậy loss chỉ tính theo hàng không thấy lỗi này.
S: VL1.5

Q: CLIP cho ảnh của bạn 70% ở câu "mèo". Bạn thêm vào danh sách câu "mèo con" rồi chạy lại. Điều gì chắc chắn xảy ra?
A) Vẫn là 70%, vì bức ảnh không đổi
*B) Con số của câu "mèo" giảm xuống
C) Mọi con số của các câu cũ tăng lên
D) Cosine giữa ảnh và câu "mèo" giảm
>A) Bức ảnh không đổi, nhưng mẫu số của softmax thì có. Con số này so các câu trong danh sách với nhau.
>C) Bạn đã đảo chiều. Câu mới lấy một phần của 100%, nên phần còn lại cho các câu cũ phải ít đi.
>D) Cosine chỉ phụ thuộc vào hai vector của ảnh và câu ấy. Thêm một câu khác không chạm tới chúng.
E: Softmax có thêm một số hạng dương ở mẫu số nên phần của mọi câu cũ giảm. Cosine giữ nguyên, vì ảnh và câu "mèo" vẫn như trước.
S: VL1.6

Q: Bạn chỉ có 50 nghìn ảnh có nhãn, học từ đầu, không có mô hình học trước. Vì sao CNN thường là điểm xuất phát an toàn hơn ViT?
A) CNN có ít tầng hơn nên khó học thuộc tập ảnh nhỏ
B) ViT cắt ảnh thành ô nên làm mất chỗ đứng của vật
*C) CNN có sẵn tính cục bộ và dùng chung một bộ lọc
D) ViT cần mỗi ảnh có một câu chữ đi kèm mới học được
>A) Số tầng tùy bản thiết kế, và nhiều CNN rất sâu. Khác biệt nằm ở điều được cài sẵn trong kiến trúc.
>B) Chỗ đứng của ô vẫn còn, vì ViT cộng thêm một vector vị trí. Nó chỉ phải tự học cách dùng thông tin ấy.
>D) Đó là cách dạy của CLIP. ViT trong bài báo gốc học bằng nhãn phân loại bình thường, không cần câu chữ.
E: Giả định đúng về ảnh thay cho một phần dữ liệu. ViT phải tự học các quy luật ấy, và trong bài báo ViT, lợi thế của nó hiện ra khi dữ liệu học trước rất lớn.
S: VL1.4

Q: Với SigLIP, $t=5$ và $b=-3$. Một cặp sai có cosine $0{,}2$. Mô hình cho xác suất "là một cặp" gần bằng bao nhiêu?
A) $0{,}88$
B) $0{,}50$
C) $0{,}20$
*D) $0{,}12$
>A) Đó là $\sigma(2)$: bạn đã quên dấu trừ, hoặc tính xác suất "không phải một cặp". Đề hỏi $\sigma(-2)$.
>B) $0{,}5$ ứng với $t\,s+b=0$, tức cosine $0{,}6$. Ở đây cosine chỉ là $0{,}2$, còn dưới ngưỡng khá xa.
>C) $0{,}2$ là cosine, chưa phải xác suất. Còn phải nhân với $t$, cộng $b$ rồi đưa qua sigmoid.
E: $5\times0{,}2-3=-2$, và $\sigma(-2)\approx0{,}12$. Cặp này sai, nên con số nhỏ là điều ta muốn.
S: VL1.7

[[/]]
