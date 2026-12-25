@lesson sd-search | SD4 | Tìm Kiếm Chuỗi: Greedy, Beam Search, Length Scores & Stopping Bounds
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Tìm chuỗi điểm cao: greedy, beam search và lúc nào được dừng
@short
Greedy, beam search, điểm dừng
@lede
Ở mỗi bước bạn đều chọn token có xác suất cao nhất, vậy mà cả câu lại không phải câu có xác suất cao nhất. Một cái cây bốn nhánh đủ để thấy vì sao.
@studio
- Một bạn thắc mắc: "Beam search tìm được câu điểm cao hơn, sao người đọc lại chê?" Hãy tách cho bạn ấy hai chuyện: tìm chưa tới câu điểm cao nhất, và điểm số không đo đúng điều ta muốn.
- Vẽ lại cây trong bài và tự tính $0{,}396$ và $0{,}306$. Sau đó lập luận vì sao có thể dừng sớm khi điểm là tổng log-xác suất, và vì sao lập luận ấy hỏng khi chia cho độ dài.
- Mô tả đầy đủ một bản beam search để người khác viết lại được: không gian tìm kiếm, cách tính điểm, EOS, danh sách đang mở và đã xong, luật cắt tỉa, đồng hạng, luật dừng, và cách trạng thái đi theo nhánh cha.
@body

[[0 meaning]]
.why Khi muốn một câu trả lời duy nhất và thật chắc, ta thường tìm chuỗi có điểm cao nhất thay vì bốc ngẫu nhiên. Bài này cho bạn thấy greedy và beam search bỏ sót gì, và vì sao "điểm cao nhất" chưa hẳn là thứ bạn cần.
.learn
- Dựng một cây nhỏ mà greedy đi lạc khỏi chuỗi có xác suất cao nhất.
- Theo dõi beam qua từng bước: mở rộng, cắt tỉa, và tách các chuỗi đã xong.
- Lập luận khi nào được phép dừng tìm, và điều kiện nào làm lập luận ấy đúng.
- Nhận ra chia điểm cho độ dài là đổi sang một mục tiêu khác.
.pre SD1 về xác suất cả câu, tính cả bước dừng; SD3 về "temperature 0", tức greedy; KV2 về việc mỗi nhánh beam sở hữu phần cache nào.
.next SD5 tìm kiếm khi có ràng buộc; SD6 về cách chọn giữa nhiều câu trả lời.
[[/]]

Cho tới giờ, ta sinh văn bản bằng cách bốc token theo xác suất. Bài này đổi câu hỏi: nếu chỉ được đưa ra **một** chuỗi, và muốn nó có điểm cao nhất có thể, ta tìm nó bằng cách nào?

## SD4.1 | Tìm một chuỗi tốt không giống bốc một chuỗi ngẫu nhiên

Có ba cách đi qua cây các khả năng. Greedy ở mỗi bước lấy token có xác suất cao nhất rồi đi tiếp. Lấy mẫu thông thường bốc ngẫu nhiên theo $q$, phân phối đã nắn xong ở SD3. Beam search giữ cùng lúc $B$ chuỗi dở dang, hy vọng một trong số đó dẫn tới chuỗi điểm cao.

Người mới hay coi beam rộng $B$ như $B$ lần lấy mẫu. Hai việc này khác hẳn nhau: các chuỗi trong beam được chọn vì điểm cao, không phải được bốc độc lập, và thứ hạng trong beam cũng không phải xác suất câu ấy đúng.

Đích lý tưởng của việc tìm kiếm là chuỗi có xác suất cao nhất, gọi là *sequence MAP* (MAP, như ở ST1, là chỗ phân phối cao nhất). Muốn nói rõ đích này, bạn phải trả lời vài câu: chuỗi có buộc kết thúc bằng EOS (token báo hết câu) không, dài tối đa bao nhiêu, có ràng buộc gì, và điểm được tính ra sao.

Cách tính điểm quen thuộc nhất là cộng log-xác suất của từng token, vì log biến tích thành tổng. Khi ấy token kết thúc cũng phải được cộng vào. [SD1](lesson:sd-sequences) đã giải thích lý do: một đoạn đang viết dở và một câu trả lời đã xong là hai sự kiện khác nhau.

[[4 anim]]
% scene=beam id=anim-sd-search-1
.lens Greedy bỏ nhánh $0{,}4$ ngay từ bước đầu. Đổi sang beam 2 và xem nhánh ấy đi tới đâu.
[[/]]

[[5 conceptlab]]
% model=search id=sd-search-lab-1
.lens Chỉnh xác suất trên cây hai bước. Tìm lúc token đầu tốt nhất lại dẫn bạn lỡ mất đường đi tốt nhất.
[[/]]

## SD4.2 | Cái cây khiến greedy đi lạc

Bước đầu có hai lựa chọn: $P(A)=0{,}6$ và $P(B)=0{,}4$. Đi vào $A$, ta gặp $a$ với xác suất $0{,}51$ và $b$ với $0{,}49$. Đi vào $B$, ta gặp $c$ với $0{,}99$ và $d$ với $0{,}01$. Sau đó câu luôn kết thúc, tức EOS có xác suất 1. Nhân dọc theo từng đường, ta có bốn câu hoàn chỉnh:

- $Aa$: $0{,}6\times0{,}51=0{,}306$
- $Ab$: $0{,}6\times0{,}49=0{,}294$
- $Bc$: $0{,}4\times0{,}99=0{,}396$
- $Bd$: $0{,}4\times0{,}01=0{,}004$

Greedy thấy $0{,}6>0{,}4$ nên chọn $A$, rồi chọn $a$, về đích với $0{,}306$. Câu có xác suất cao nhất lại là $Bc$ với $0{,}396$.

Greedy không tính sai bước nào. Nó chỉ không nhìn xa: khi chọn $A$, nó không biết phía sau $A$ là một ngã ba phân vân, còn phía sau $B$ gần như chỉ có một đường. Xác suất cả câu là tích các bước, và tích của những lựa chọn tốt nhất tại chỗ không nhất thiết là tích lớn nhất.

Beam rộng 2 giữ cả $A$ lẫn $B$ sau bước đầu, nên tìm ra $Bc$ ở bước hai. Nhưng đó là chuyện của cái cây này. Với cây sâu hơn, beam 2 vẫn có thể đánh rơi câu tốt nhất.

## SD4.3 | Beam search đánh rơi gì khi cắt tỉa?

Ta xem kỹ một bước của beam. Đang có $B$ chuỗi dở dang và từ vựng cỡ $V$. Nối mỗi chuỗi với mọi token, ta được $B\times V$ ứng viên. Cộng thêm log-xác suất của token mới vào điểm, xếp hạng, giữ lại $B$ chuỗi đầu bảng, bỏ phần còn lại. Trên cây vừa rồi, $B=2$ và mỗi nhánh có hai token để nối, nên bước hai có bốn ứng viên; $Bc$ và $Aa$ được giữ.

Chữ "bỏ" ở đây là bỏ hẳn. Một chuỗi hiện đang điểm thấp có thể chính là khởi đầu của câu tốt nhất, nhưng đã bị cắt thì không quay lại. Vì vậy beam chỉ là phép tìm gần đúng. Tăng $B$ thường bớt đánh rơi, nhưng không có gì bảo đảm điểm hay chất lượng ở tác vụ thật luôn tăng theo.

:::far Sao không dùng Viterbi cho chắc?
Viterbi ở [CL3](lesson:cl-hmm) cũng tìm đường có xác suất cao nhất, và luôn tìm đúng. Nó làm được vì trong HMM, tương lai chỉ nhìn vào trạng thái hiện tại: hai đường cùng tới một trạng thái thì từ đó tiếp diễn như nhau, nên chỉ cần giữ đường tốt hơn. Mô hình ngôn ngữ nhìn cả tiền tố. Hai tiền tố khác nhau một token đã có thể có tương lai khác nhau, nên không gộp được, và số đường tăng theo hàm mũ. Beam cắt bớt đường vì không có cách nào gộp chúng.
:::

Chỗ dễ viết sai nhất là EOS. Một chuỗi đã kết thúc cần được cất sang danh sách riêng. Nếu để nó sinh tiếp như chuỗi đang mở, "kết thúc" không còn nghĩa gì. Nếu chỉ giữ $B$ chuỗi đang mở mà quên lưu đủ các chuỗi đã xong, bạn có thể vứt đi đúng câu đáng ra thắng. Các thư viện còn khác nhau ở số ứng viên mở rộng và luật đồng hạng, nên hai chương trình cùng tên "beam search" vẫn có thể trả về hai câu khác nhau.

## SD4.4 | Khi nào được phép dừng tìm?

Giả sử bạn đã có một câu hoàn chỉnh khá tốt, trong khi vài chuỗi dở dang vẫn còn đó. Có cần chạy tiếp không?

Với điểm là tổng log-xác suất, có một lập luận gọn. Log của một xác suất không bao giờ dương, nên mỗi token nối thêm chỉ giữ nguyên hoặc kéo điểm xuống. Điểm hiện tại của một chuỗi dở dang vì thế là **cận trên** cho mọi câu hoàn chỉnh mọc ra từ nó. Nếu câu tốt nhất đã xong có điểm không thua bất kỳ cận trên nào trong số các chuỗi còn mở, không chuỗi nào trong đó có thể vượt nó, và ta được phép dừng.

Nói bằng xác suất thì dễ thấy hơn. Câu đã xong có $0{,}396$, còn chuỗi đang mở cao nhất chỉ có $0{,}3$. Viết thêm token nào cũng là nhân với một số không quá 1, nên chuỗi ấy không bao giờ vượt được $0{,}3$. Nếu nó đang ở $0{,}45$ thì ta phải chạy tiếp.

Lập luận này có hai giới hạn. Nó chỉ nói về những chuỗi còn sống, không cứu được những chuỗi đã bị cắt trước đó. Và nó dựa vào việc nối thêm token không bao giờ làm điểm tăng. Chỉ cần bạn chia cho độ dài, thưởng thêm cho câu dài, hay cộng một reward bên ngoài, điểm có thể tăng trở lại và cận trên cũ mất hiệu lực. Khi đó bạn phải tự tìm một cận khác hợp với cách chấm mới.

## SD4.5 | Chia cho độ dài là đổi mục tiêu

Vì sao người ta lại muốn chia cho độ dài, để rồi mất cận trên vừa có? Mỗi token thêm một số không dương vào tổng, nên điểm thô thường có xu hướng thích câu ngắn. Xu hướng này có ngoại lệ: nếu mô hình cho EOS xác suất rất thấp, câu ngắn vẫn thua. Dù vậy, độ lệch đủ rõ để nhiều hệ thống phải chỉnh điểm theo độ dài.

Một ví dụ nhỏ cho thấy việc chỉnh làm đổi kết quả. Câu ngắn có log-xác suất $-2$ và dài 1 token; câu dài có $-3$ và dài 3 token. Theo điểm thô, câu ngắn thắng vì $-2>-3$. Theo trung bình mỗi token, câu ngắn được $-2/1=-2$, câu dài được $-3/3=-1$, và câu dài thắng.

Khi chia cho độ dài, bạn không còn đi tìm câu có xác suất cao nhất nữa. Điều đó hoàn toàn chính đáng, miễn là bạn nói ra. Hãy ghi cả hai chi tiết nhỏ mà ảnh hưởng thật: độ dài có tính EOS không, và công thức cụ thể là gì. Người ta có thể dùng cách chuẩn hóa của GNMT, hoặc chia cho $\text{length}^{\alpha}$, với $\alpha$ là số mũ tự chọn: $\alpha=0$ là điểm thô, $\alpha=1$ là trung bình mỗi token.

## SD4.6 | Điểm cao chưa chắc là câu người dùng cần

Giả sử bạn có một thuật toán tìm kiếm hoàn hảo, luôn trả về câu có xác suất cao nhất. Ngay cả khi ấy bài toán vẫn chưa xong. Nghĩ tới một đề toán có nhiều cách giải cùng ra một đáp số. Xác suất của đáp số ấy bị chia nhỏ cho nhiều lời giải, nên lời giải đơn lẻ có xác suất cao nhất có thể lại dẫn tới một đáp số khác. Một câu dịch cũng thường có nhiều cách nói đều hay.

Các nghiên cứu về văn bản lặp, nhạt và về độ lệch theo độ dài của beam search đều chỉ vào khoảng cách này giữa điểm số và điều ta muốn. Chúng là lý do để kiểm tra kỹ mục tiêu, chưa đủ để nói beam luôn dở hay lấy mẫu luôn hay.

Cũng đừng trông chờ beam rộng cho ra các câu đa dạng. Các chuỗi trong beam thường chung gần hết phần đầu và chỉ khác vài token cuối. Muốn đa dạng, bạn phải đưa điều đó vào điểm số một cách rõ ràng. [SD6](lesson:sd-decisions) sẽ xếp các lựa chọn cạnh nhau: tìm chuỗi có xác suất cao nhất, gộp theo đáp án, best-of-N, hay tối đa hóa lợi ích kỳ vọng.

## SD4.7 | Mỗi nhánh mang theo cả hành trang của nó

Các mục trên coi mỗi nhánh chỉ là một dãy chữ và một con số. Khi viết thành mã, nhánh còn mang nhiều thứ hơn, và đây là chỗ sinh ra một lỗi kinh điển. Mỗi chuỗi trong beam có token, điểm, cờ đã xong, phần cache (key và value đã tính cho các token trước) và đôi khi cả trạng thái ràng buộc. Giả sử sau một bước, ba chuỗi được giữ lần lượt mọc từ các nhánh cha số $[2,0,2]$. Khi đó mọi món trong hành trang phải được sắp lại theo đúng $[2,0,2]$. Nếu bạn chỉ sắp lại logit mà quên cache, chuỗi mang lịch sử của nhánh này nhưng lại nhớ nội dung của nhánh khác. Chương trình vẫn chạy, chỉ có câu văn là hỏng dần.

Ở đây nhánh số 2 có hai con. Hai con được dùng chung phần đầu đã cố định, nhưng phần viết mới thì phải tách riêng, đúng như [KV2](lesson:kv-layout) đã bàn.

Lab bên dưới liệt kê cả bốn đường của cây ở SD4.2 bằng phân số, rồi so greedy, beam 2 và hai cách chấm điểm ở SD4.5. Khi làm xong, hãy tự dựng một ví dụ trong đó điểm chia theo độ dài khiến luật dừng ở SD4.4 dừng quá sớm.

[[24 code]]
.title SD4 · Bốn đường đi, hai cách tìm
.prompt Tính xác suất của cả bốn câu rồi đoán xem beam 1 và beam 2 trả về câu nào. Sau đó thử sửa $P(A)$: từ mức nào trở lên thì greedy lại đúng?
.explain Hàm `beam` giữ các chuỗi có tích xác suất lớn nhất sau mỗi bước, nên `beam(1)` chính là greedy và `beam(4)` là vét cạn. Cây ở đây có độ sâu cố định nên chưa cần tới luật dừng hay danh sách chuỗi đã xong.
[[/]]

[[25 summary]]
.items
- Chọn token tốt nhất ở từng bước không bảo đảm ra chuỗi có xác suất cao nhất, vì greedy không thấy phần phía sau.
- Beam search bỏ hẳn các chuỗi bị cắt. Muốn mô tả nó đầy đủ phải nói cả cách xử lý EOS, luật dừng và cách chấm điểm.
- Chia điểm cho độ dài là đổi mục tiêu. Khi đó cận trên dựa vào log-xác suất thô không còn dùng để dừng sớm được.
[[/]]

[[26 reflist]]
[[/]]

[[27 quiz]]
.qs
Q: Cây có $P(A)=0{,}6$, $P(B)=0{,}4$; sau $A$ là $a$ ($0{,}51$) và $b$ ($0{,}49$); sau $B$ là $c$ ($0{,}99$) và $d$ ($0{,}01$). Câu nào có xác suất cao nhất?
A) $Aa$, với $0{,}306$
B) $Ab$, với $0{,}294$
C) $Bd$, với $0{,}004$
*D) $Bc$, với $0{,}396$
E: $0{,}4\times0{,}99=0{,}396$ là tích lớn nhất. Greedy ra $Aa$ vì nó chọn $A$ trước khi biết phía sau $B$ gần như chắc chắn.

Q: Khi nào điểm hiện tại của một chuỗi dở dang là cận trên cho mọi câu mọc ra từ nó?
*A) Khi phần nối thêm chỉ cộng các log-xác suất, vốn không dương
B) Với mọi cách chuẩn hóa theo độ dài
C) Với mọi mô hình chấm điểm
D) Khi beam đủ rộng
E: Cộng thêm số không dương thì điểm không thể tăng. Chia cho độ dài hoặc thưởng thêm có thể làm điểm tăng, nên cần một cận khác.

Q: Câu ngắn có log-xác suất $-2$, dài 1. Câu dài có $-3$, dài 3. Chấm theo trung bình mỗi token thì câu nào thắng?
A) Câu ngắn
*B) Câu dài, vì $-1>-2$
C) Luôn hòa
D) Không đủ dữ kiện để tính
E: Câu dài được $-3/3=-1$, câu ngắn được $-2$. Nếu chấm bằng tổng thô thì câu ngắn thắng, vì đó là một mục tiêu khác.

Q: Beam rộng $B$ có tương đương với $B$ lần lấy mẫu độc lập từ mô hình không?
A) Có
B) Có, nếu các chuỗi đều kết thúc bằng EOS
*C) Không, vì các chuỗi được giữ lại do điểm cao, không được bốc ngẫu nhiên
D) Có, nếu điểm đã chuẩn hóa
E: Cắt tỉa theo điểm tạo ra một danh sách rất khác với lấy mẫu. Vì vậy không nên dùng tần suất hay thứ hạng trong beam như xác suất.

[[/]]
