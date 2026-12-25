@lesson tf-architectures | TF1 | Transformer từ Tokens tới Outputs: Encoder, Decoder, Cross-Attention & Weight Tying
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.p.h3.p.p.quiz
@title
Ba kiểu Transformer: đọc, viết, và đọc rồi viết
@short
Encoder, decoder, encoder–decoder
@lede
BERT, GPT và mô hình dịch máy đầu tiên đều là Transformer, vậy mà chúng làm ba việc khác nhau. Khác ở đâu? Ở chỗ mỗi token được phép nhìn những gì, và bị hỏi câu gì.
@studio
- Lấy một câu tiếng Anh và bản dịch tiếng Việt của nó. Với cả ba kiến trúc, giải thích query đến từ đâu, key đến từ đâu, mỗi token được nhìn gì và phải đoán gì.
- Vẽ shape của self-attention và cross-attention khi câu nguồn dài 4, câu đích dài 3. Sau đó vẽ hai con đường gradient chảy về bảng embedding dùng chung.
- Chọn một checkpoint và viết thẻ mô tả: kiến trúc nào, học mục tiêu gì, mã hóa vị trí kiểu gì, dùng những mask nào, lớp đầu ra là gì, có dùng chung embedding hay không.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why "Transformer" là tên của cả một họ kiến trúc, và mỗi thành viên có đường đi thông tin riêng. Bài này đi theo tensor từ token tới đầu ra, để bạn phân biệt được hai câu hỏi hay bị trộn: mô hình được *nhìn* gì, và mô hình được *dạy đoán* gì.
.learn
- Theo shape từ token ID, qua embedding và các head, tới logit; và phân biệt hai phép softmax chạy theo hai trục khác nhau.
- Nói được mask của encoder, causal decoder và encoder–decoder khác nhau thế nào.
- Giải thích vì sao ma trận điểm của cross-attention là hình chữ nhật, và bản dịch được sinh ra với điều kiện gì.
- Chỉ ra hai đường gradient về bảng embedding dùng chung, và phân biệt mask attention với mask loss.
.pre F6 về attention và causal mask; F7 về khối sẽ được xếp chồng; AT2 về mask hình chữ nhật; EM1 về bảng embedding và lớp đầu ra.
.next TF2 đi ngược qua attention để tính gradient; TF3 bàn về hình học của một khối; F8 huấn luyện mô hình rồi cho nó viết; SF1 bàn về likelihood khi học có giám sát.
[[/]]

## TF1.1 | Đi theo một token từ đầu vào tới đầu ra

Bạn đã có attention ở [F6](lesson:g1-attn) và một khối ở [F7](lesson:g1-block). Xếp các khối ấy chồng lên nhau là ra một GPT, thứ bạn sẽ tự xây ở [N5](lesson:n-llm). Nhưng GPT chỉ là một thành viên trong họ. Trước khi so các thành viên với nhau, ta đi hết con đường mà chúng có chung.

Đầu vào là $B$ chuỗi, mỗi chuỗi $T$ token. Từ vựng có $V$ token, và mô hình có độ rộng $D$. Con đường gồm bốn chặng:

1. Token ID có shape $[B,T]$, toàn số nguyên.
2. Tra bảng embedding $E$ có shape $[V,D]$, ta được $X$ có shape $[B,T,D]$.
3. Đi qua các khối, shape vẫn là $[B,T,D]$. Phải giữ nguyên như vậy thì phép cộng residual mới thực hiện được.
4. Nhân với phép chiếu đầu ra $U$ có shape $[D,V]$, ta được logit $Z$ có shape $[B,T,V]$, tức điểm số thô cho mọi token trong từ vựng. (EM1 xếp mỗi token một hàng, nên $U$ ở đó là chuyển vị của $U$ ở đây.)

Trên đường đi có hai phép softmax, và chúng dễ bị lẫn. Softmax trong attention chạy theo **các vị trí key**: nhìn vào đâu. Softmax ở cuối chạy theo **từ vựng**: đoán token nào.

Cả họ đi chung con đường ấy và chỉ khác nhau ở hai quyết định. Kiến trúc quyết định thông tin đi đường nào, còn mục tiêu huấn luyện quyết định mô hình bị hỏi câu gì. Dùng cùng một công thức attention, hai mô hình vẫn có thể học hai loại xác suất khác nhau.

[[5 anim]]
% scene=block id=anim-tf-architectures-1
.lens Encoder và decoder dùng chung kiểu khối này. Chỗ khác nhau là mask, và decoder của mô hình dịch có thêm cross-attention.
[[/]]

[[6 conceptlab]]
% model=attention id=tf-architectures-lab-1
.lens Chuyển qua lại giữa mask nhìn hai chiều và causal mask. Với mỗi query, đoán xem key nào còn được đọc rồi mới xem trọng số.
[[/]]

## TF1.2 | Decoder: viết từng chữ, không nhìn trước

Kiểu quen thuộc nhất là GPT. Ở vị trí $i$, mô hình đọc các token $j\le i$ và phải đoán token $i+1$. Có người thấy mask cho nhìn cả token $i$ thì lo bị lộ đáp án. Đáp án là token $i+1$, nên nhìn token hiện tại hoàn toàn hợp lệ.

Khi tự viết mã, ta tạo cặp đầu vào và đáp án bằng cách lệch nhau một bước: `ids[:-1]` đi với `ids[1:]`. Nhiều thư viện đã tự lệch bên trong hàm loss. Lệch hai lần thì mô hình học đoán token cách hai bước, nên hãy đọc kỹ tài liệu. [SF1](lesson:sft-objective) viết đầy đủ phần này.

:::slow Lệch một bước trông ra sao trên một câu thật?
Lấy câu "tôi ăn cơm", thêm token mở đầu BOS thành bốn token: BOS, tôi, ăn, cơm. Bỏ token cuối được đầu vào: BOS, tôi, ăn. Bỏ token đầu được đáp án: tôi, ăn, cơm. Đặt hai hàng chồng lên nhau, bạn đọc được từng câu hỏi: thấy BOS thì đoán "tôi", thấy tới "tôi" thì đoán "ăn", thấy tới "ăn" thì đoán "cơm". Lỡ lệch thêm lần nữa, mô hình thấy tới "tôi" mà bị bắt đoán "cơm".
:::

Đoán từng token như vậy cho ta xác suất của cả câu trả lời, theo quy tắc nhân xác suất:

$$p(y\mid x)=\prod_t p(y_t\mid x,\,y_{<t})$$

Trong đó $x$ là phần cho trước, còn $y$ là các token được sinh cho tới khi gặp điều kiện dừng. Phần cho trước có thể gồm nhiều lượt hội thoại; mô hình chỉ biết ai đang nói qua các token đánh dấu mà bạn đưa vào.

Hai điều hay bị hiểu nhầm. Thứ nhất, chỉ tính loss trên câu trả lời là đổi chỗ *chấm điểm*, còn attention thì vẫn y như cũ. Thứ hai, lúc huấn luyện ta biết sẵn mọi token nên xử lý cả chuỗi trong một lượt; lúc sinh thì token sau phải đợi token trước.

## TF1.3 | Encoder: đọc cả câu rồi mới trả lời

Decoder phải che bên phải vì nó đang viết. Khi không cần viết, lý do ấy mất. Giả sử bạn chỉ muốn biết một bình luận là khen hay chê. Cả câu đã nằm sẵn đó, chẳng có lý do gì cấm từ đầu nhìn từ cuối. Encoder cho mỗi token đọc toàn bộ câu, cả bên trái lẫn bên phải.

Nhưng nếu nhìn được hết thì huấn luyện bằng câu hỏi gì? BERT che hoặc thay một số token rồi bắt mô hình đoán lại chúng. Ở đây, nhìn token bên phải là hợp lệ vì đáp án đã được giấu khỏi đầu vào. Còn nếu bạn lấy chính biểu diễn hai chiều này để báo cáo xác suất đoán token *tiếp theo* mà không đổi mask và đáp án, thì mô hình đã thấy đáp án từ trước.

Vậy có thể nhân các xác suất mà BERT đoán để ra xác suất của cả câu, như với GPT không? Không trực tiếp được. Mỗi dự đoán của BERT có điều kiện riêng, tùy những token nào đang bị che. Chúng không ghép lại thành chuỗi nhân ở mục trước.

Đầu ra của encoder cũng không nhất thiết là logit trên từ vựng. Nó có thể là nhãn của câu, nhãn của từng từ, hoặc một con số duy nhất như lớp chấm điểm của reward model mà bạn sẽ gặp ở RM1.

:::far Trò điền chỗ trống cũng viết được văn
BERT gốc luyện với khoảng 15% token bị làm hỏng, và không kèm quy trình sinh văn bản. Masked diffusion ở D2 giữ nguyên câu hỏi "chỗ bị che là chữ gì", nhưng luyện ở mọi mức che, kể cả khi cả trang bị che kín. Lúc sinh, nó bắt đầu từ trang kín ấy rồi mở dần từng nhóm token. Vẫn là attention nhìn hai phía, không có causal mask, mà ra một mô hình biết viết theo thứ tự bất kỳ.
:::

## TF1.4 | Encoder–decoder: đọc một câu, viết một câu khác

Dịch máy cần cả hai khả năng: đọc trọn câu nguồn, và viết câu đích từng chữ. Transformer nguyên bản được thiết kế cho việc này nên nó ghép hai nửa lại. Encoder đọc câu nguồn $x$. Decoder viết câu đích $y$, và ở mỗi khối có thêm một bước **cross-attention** để nhìn sang câu nguồn.

Trong cross-attention, query đến từ decoder, key và value đến từ encoder. Câu nguồn dài $S$, câu đích dài $T$, nên ma trận điểm có shape $[B,H,T,S]$: một hình chữ nhật, vì hai câu chẳng có lý do gì phải dài bằng nhau. Ở AT2 bạn đã gặp một hình chữ nhật khác, do cache tạo ra. Hai trường hợp cùng hình dạng nhưng mask thì khác hẳn.

Phản xạ quen tay là gắn một tam giác dưới, vì decoder đang viết từng chữ. Với cross-attention, làm vậy là sai. Thử với $S=3$, $T=2$. Khi viết chữ đích đầu tiên, mô hình cần đọc *cả ba* chữ nguồn, vì trật tự từ hai ngôn ngữ có thể khác hẳn. Chữ đích thứ hai cũng đọc cả ba, và có thêm chữ đích trước đó. Chỉ có padding của câu nguồn là phải chặn.

Causal mask vẫn cần, nhưng ở chỗ khác: trong self-attention của decoder, để nó không nhìn trước bản dịch. Mỗi phép attention trả lời một câu hỏi riêng, nên có mask riêng.

[[16 anim]]
% scene=attn id=anim-tf-architectures-2
[[/]]

## TF1.5 | Ghép các head: lấy trung bình hay chiếu?

Dù là self-attention hay cross-attention, mỗi head vẫn trả về một kết quả riêng và ta phải gộp chúng lại. Với multi-head attention thường, Q và K có chiều $d_k$ mỗi head, V có chiều $d_v$. Sau attention, mỗi head trả về $[B,T,d_v]$. Ta xếp $H$ head cạnh nhau thành $[B,T,H\,d_v]$, rồi nhân $W_O$ để về lại $D$.

Phép nhân $W_O$ khác với lấy trung bình các head. Nó học cách phối hợp đặc trưng từ nhiều head, rồi kết quả được cộng vào dòng residual. Quy ước $D=H\,d_k$ rất phổ biến nhưng chỉ là một lựa chọn.

Thử một bộ số để kiểm tra mình đã nắm shape chưa. Trục của bảng điểm vẫn theo thứ tự ở AT2: chuỗi, head, query, key. Cho $B=2$, $T=3$, $S=4$, $D=8$, $H=2$, $d_k=d_v=4$:

- điểm self-attention: $[2,2,3,3]$;
- điểm cross-attention: $[2,2,3,4]$;
- đầu ra sau khi ghép head: $[2,3,8]$;
- logit: $[2,3,V]$.

Với GQA, số head K/V ít hơn số head query, nên phải nói rõ head query nào dùng nhóm K/V nào. Và một lời nhắc khi viết mã: `reshape` chỉ kiểm tra số phần tử. Nếu bạn lỡ đổi thứ tự giữa trục head và trục thời gian, shape cuối vẫn khớp nhưng dữ liệu đã bị xáo.

## TF1.6 | Một bảng embedding, hai công việc

Ở đầu vào, bảng $E$ đổi token thành vector. Ở đầu ra, $U$ đổi vector thành điểm cho từng token. Hai việc ngược nhau, nên một ý tự nhiên là dùng chung một bảng: $U=E^\top$. Kỹ thuật này gọi là *weight tying*.

Dùng chung thì gradient cũng dồn về cùng một chỗ, từ hai con đường mà EM1 đã tính riêng bằng số. Đường thứ nhất qua phép tra bảng ở đầu vào, chỉ chạm tới các token có mặt trong câu. Đường thứ hai qua logit ở đầu ra, và vì softmax tính trên toàn từ vựng, nó có thể chạm tới cả những token *không hề xuất hiện*. Gradient của $E$ là tổng của hai phần.

Cách này bớt được một bảng tham số lớn. Đổi lại, nó buộc hai vai trò phải dùng cùng một bộ vector, nên đây là một ràng buộc về kiến trúc chứ không đơn thuần là mẹo tiết kiệm bộ nhớ.

Một câu đố nhỏ: khi chỉ tính loss trên câu trả lời, embedding của một token trong prompt có học được gì không? Nó vẫn học. Token ấy ảnh hưởng tới câu trả lời qua attention, và nó còn góp mặt ở lớp đầu ra. [SF1](lesson:sft-objective) phân biệt việc không chấm điểm một token với việc cắt gradient của nó.

Khi chuyển checkpoint, hãy kiểm tra embedding có dùng chung không, thứ tự từ vựng, các chiều và cách mã hóa vị trí. Hai ma trận cùng shape vẫn có thể mang ý nghĩa khác nhau.

## TF1.7 | Ba câu hỏi, ba loại mask

Chữ "mask" đã xuất hiện nhiều lần với nghĩa khác nhau. Ta xếp chúng lại thành ba câu hỏi:

- Query này được đọc key nào? Đó là mask của attention.
- Ô này là token thật hay chỉ là phần đệm? Đó là mask của padding.
- Logit ở vị trí này có bị chấm điểm không? Đó là mask của loss.

Nếu attention nhìn thấy tương lai, bỏ vài vị trí khỏi loss vẫn để lọt đáp án ở những vị trí còn lại. Khi xếp nhiều hội thoại vào chung một chuỗi, bạn còn cần biết token nào thuộc hội thoại nào để chúng không đọc lẫn nhau; [SF3](lesson:sft-packing) làm chi tiết phần này.

Lab bên dưới in shape và bảng được-nhìn của ba kiến trúc trên vài chỉ số nhỏ. Bạn hãy tự vẽ trước cho một cặp câu dịch và một đoạn hội thoại. Tìm một token tương lai mà encoder được đọc hợp lệ, còn decoder thì bị cấm. Khi đọc mã nguồn thật, hãy ghi đủ kiến trúc, mục tiêu, vị trí, mask, shape các phép chiếu và chuyện dùng chung embedding.

[[26 code]]
.title TF1 · Shape và tầm nhìn của ba kiến trúc
.prompt Viết trước ra giấy: shape điểm số của self-attention và cross-attention khi $B=2$, $H=2$, câu đích dài $3$, câu nguồn dài $4$. Rồi vẽ bảng được-nhìn cho encoder, decoder, và cross-attention từ hai token đích sang ba token nguồn.
.explain Bảng của encoder và cross-attention toàn `True`, chỉ decoder có hình tam giác. Dòng về cache cho thấy hai token ở vị trí $3$ và $4$ có hai hàng khác nhau. Dòng cuối cộng hai phần gradient của một tham số dùng chung: phần từ đầu vào chỉ chạm một ô, phần từ đầu ra chạm cả ba.
[[/]]

[[27 summary]]
.items
- Transformer là một họ kiến trúc. Muốn mô tả một mô hình, phải nói cả mask, lớp đầu ra và mục tiêu huấn luyện.
- Cross-attention lấy query từ decoder, key và value từ encoder, nên ma trận điểm có thể là hình chữ nhật và không dùng causal mask.
- Khi đầu vào và đầu ra dùng chung bảng embedding, gradient của bảng là tổng từ hai con đường.
- Được nhìn gì, ô nào là đệm, và vị trí nào bị chấm điểm là ba câu hỏi riêng, cần ba loại mask.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Muốn xem kỹ bảng embedding, [EM1](lesson:em-lookup) suy gradient của phép tra bảng và lớp đầu ra, kèm cách mở rộng từ vựng. [EM2](lesson:em-objectives) và [EM3](lesson:em-sentence) phân biệt embedding tĩnh, embedding theo ngữ cảnh và embedding của cả câu.

Về phía attention, [AT2](lesson:at-heads) nối các trục tensor với GQA và cách truyền mask vào thư viện. [KV1](lesson:kv-lifecycle) cho thấy decoder của mô hình dịch cần hai loại cache: một cho chính nó, một cho câu nguồn.

## TF1.8 | Đổi một cái mask, đổi cả bài toán

Muốn thấy riêng cái mask nặng ký tới đâu, hãy giữ nguyên mọi thứ khác và chỉ đổi nó. Đầu vào là `[BOS, a, b]`, và tại hàng của `a` mô hình phải đoán `b`. Với causal mask, hàng `a` nhìn được `BOS` và `a`. Bài toán hợp lệ.

Bây giờ bỏ causal mask, cho nhìn hai chiều, giữ nguyên đáp án. Hàng `a` nhìn thấy luôn `b`. Loss có thể tụt xuống rất đẹp, chỉ vì mô hình đang chép đáp án. BERT tránh chuyện này bằng cách giấu token cần đoán khỏi đầu vào. Mô hình dịch thì cho decoder nhìn cả câu nguồn qua cross-attention, nhưng vẫn cấm nó nhìn trước câu đích.

Bạn có thể tự kiểm tra một mô hình theo cách này. Tắt dropout, thay `b` bằng token khác rồi xem logit tại `a` có đổi không. Với causal decoder, nó phải đứng yên. Làm tương tự với mô hình dịch nhưng thay một token *nguồn*: lần này ngay cả từ đích đầu tiên cũng có thể đổi, và như vậy là đúng, vì cả câu nguồn đều được phép nhìn.

[[34 quiz]]
.qs
Q: Cho $B=2$, $H=2$, câu đích dài $T=3$, câu nguồn dài $S=4$. Điểm số của cross-attention có shape nào?
*A) $[2,2,3,4]$
B) $[2,2,3,3]$
C) $[2,3,4,2]$
D) $[2,2,4,3]$
E: Trục query đi theo câu đích, trục key đi theo câu nguồn. Hai câu không cần dài bằng nhau nên ma trận không nhất thiết vuông.

Q: Trong mô hình đoán token tiếp theo, logit ở vị trí $i$ được chấm với đáp án nào?
A) Token $i$
*B) Token $i+1$
C) Tất cả token đứng sau $i$ cùng lúc
D) Token nguồn ở vị trí $i$
E: Hàng $i$ đã nhìn tới token $i$, nên câu hỏi hợp lệ là token kế tiếp. Phép lệch một bước chỉ được làm đúng một lần, ở phần dữ liệu hoặc trong hàm loss.

Q: Nhân các xác suất mà BERT đoán cho những token bị che trong một lượt chạy. Ta có được xác suất của cả câu như với GPT không?
A) Có, vì cả hai đều là Transformer
B) Có, vì mỗi dự đoán đều qua softmax
*C) Không, vì mỗi dự đoán dựa trên một điều kiện khác
D) Có, nếu lấy log rồi cộng lại
E: Quy tắc nhân cần mỗi token có điều kiện là các token đứng trước. BERT đoán từ một đầu vào đã bị che và nhìn cả hai phía.

Q: Bảng embedding và lớp đầu ra dùng chung tham số. Gradient của bảng gồm những gì?
A) Chỉ phần đi qua phép tra bảng ở đầu vào
B) Chỉ phần đi qua logit ở đầu ra
C) Bằng 0 với mọi token nằm trong prompt
*D) Tổng của mọi đường đi qua tham số đó
E: Một tham số dùng ở hai chỗ thì nhận gradient từ cả hai. Token trong prompt dù không bị chấm vẫn ảnh hưởng tới câu trả lời, và vẫn có mặt trong softmax ở đầu ra.
[[/]]
