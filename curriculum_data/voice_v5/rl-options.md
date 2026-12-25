@lesson rl-options | R23 | Option & Semi-MDP: Lập Kế Hoạch Bằng Hành Vi Dài
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.p.h3.p.ul.p.anim.h3.p.p.p.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Option: lập kế hoạch bằng những hành vi dài
@short
RL phân cấp và option
@lede
Không ai lên kế hoạch ra sân bay bằng từng thớ cơ. Ta nghĩ "gọi xe, tới nơi, làm thủ tục". Làm sao để agent cũng nghĩ được bằng những bước lớn như vậy?
@studio
- Dùng việc nấu một bữa ăn để giải thích option. Chỉ ra ba phần của một option cụ thể: khi nào được bắt đầu, làm gì ở trong, khi nào thì xong.
- Tính lại hai option trong bài với $\gamma=0{,}95$. Option nào thắng, và khoảng cách giữa chúng thay đổi thế nào so với $\gamma=0{,}9$?
- Vẽ ba tầng token, lượt và mục tiêu con cho một agent mà bạn dùng. Ở mỗi tầng, ai quyết định lúc nào thì dừng?
@body

[[0 meaning]]
.why Khi mỗi hành động là một bước tí hon, phần thưởng ở xa mất rất lâu mới báo tin về tới đầu. Option gom nhiều bước nhỏ thành một hành vi dài. Đổi lại, phương trình Bellman phải biết hành vi ấy kéo dài bao lâu.
.learn
- Viết phương trình Bellman cho một option chạy $k$ bước.
- Tính xem quên tính thời gian thì sai bao nhiêu, và sai về phía nào.
- Nhận ra hai kiểu sụp thường gặp khi để agent tự học option.
- Nhìn một agent LLM như một hệ phân cấp, và đặt đúng câu hỏi cho nó.
.pre R6 về value iteration, tức quét lại bảng giá trị cho tới khi nó đứng yên; R7 về backup $n$ bước; R16 về chuyện chia cho số quyết định hay chia cho thời gian.
.next R24 về nhiều tác tử; U16 và U17 về gom nhiều token hoặc nhiều lượt thành một khối để học.
[[/]]

## R23.1 | Bạn không lên kế hoạch bằng từng thớ cơ

"Đi ra sân bay" gồm hàng nghìn cử động nhỏ. Nhưng khi lập kế hoạch, bạn chỉ nghĩ tới vài mục: gọi xe, tới nơi, làm thủ tục. Mỗi mục là một hành vi kéo dài, có lúc bắt đầu và có lúc kết thúc. RL phân cấp cho agent khả năng tương tự, và khung lý thuyết quen thuộc nhất là **option**, do [Sutton, Precup và Singh](https://people.cs.umass.edu/~barto/courses/cs687/Sutton-Precup-Singh-AIJ99.pdf) đưa ra năm 1999.

Một option có ba phần. Thứ nhất là những trạng thái được phép bắt đầu: bạn chỉ "làm thủ tục" khi đã ở sân bay. Thứ hai là một policy bên trong, cho biết từng bước nhỏ phải làm gì. Thứ ba là xác suất dừng ở mỗi trạng thái. Một hành động bình thường cũng là option, chỉ có điều nó luôn dừng sau đúng một bước. Vì vậy khung này mở rộng MDP mà không bỏ đi thứ gì bạn đã học.

[[4 anim]]
% scene=options id=anim-rl-options-1
.lens Cùng một hành lang 60 ô. Đếm số lượt quét cần thiết khi chỉ có bước một ô, rồi khi có thêm option đi 10 ô.
[[/]]

## R23.2 | Bellman phải biết thời gian đã trôi

Cho agent chọn giữa các option thì phương trình Bellman thay đổi ra sao? Giả sử ở $s$ ta chọn option $o$. Nó chạy $k$ bước, thu được tổng phần thưởng đã chiết khấu là $R$, rồi dừng ở $s'$. Khi đó:

[[7 formula]]
% công thức (giữ nguyên): Q(s,o)=\mathbb E\big[R+\gamma^{k}\max_{o'}Q(s',o')\big]
.cap Phần thưởng thu được trên đường, cộng giá trị ở nơi dừng, chiết khấu đủ $k$ lần.
[[/]]

Chỗ mới duy nhất là $\gamma^k$ thay cho $\gamma$. Backup $n$ bước ở R20 cũng có $\gamma^n$, nhưng ở đó $n$ do ta đặt sẵn, còn ở đây $k$ do option quyết định khi nó dừng. Mỗi option dài ngắn khác nhau nên $k$ cũng khác nhau, và quá trình ở mức này được gọi là *semi-MDP*.

:::slow Đã chiết khấu bên trong $R$, sao còn nhân $\gamma^k$?
Vì hai chỗ ấy lo hai đoạn đường khác nhau. Lấy option đi ba bước, mỗi bước 1 điểm, rồi tới nơi đáng giá 10, với $\gamma=0{,}9$. Phần dọc đường là $R=1+0{,}9+0{,}81=2{,}71$. Nơi dừng nằm sau ba bước nên chỉ còn đáng $0{,}9^3\times10=7{,}29$. Tổng là 10.

Thử lại bằng cách đi từng bước, ngược từ cuối: $1+0{,}9\times10=10$, lặp ba lần vẫn là 10. Gói lại hay đi lẻ phải ra cùng một số.
:::

Để thấy chữ $k$ nhỏ ấy nặng bao nhiêu, ta so hai option với $\gamma=0{,}9$. Option dài đi năm bước rồi tới một nơi đáng giá 10, nên nó đáng $0{,}9^5\times10=5{,}905$. Option ngắn nhận ngay 2 điểm, hai bước sau tới một nơi đáng giá 4, nên nó đáng $2+0{,}81\times4=5{,}24$. Hai bên khá sát nhau.

Giờ quên thời gian, chiết khấu mỗi bên đúng một lần. Option dài thành $0{,}9\times10=9{,}0$, option ngắn thành $2+0{,}9\times4=5{,}6$. Bỗng dưng option dài bỏ xa. Lỗi này luôn nghiêng về cùng một phía: việc càng kéo dài thì càng được miễn nhiều lần chiết khấu. Với những option rất dài, agent sẽ học cách luôn chọn việc lê thê nhất. R16 có người nhân viên thích gom việc vì chỉ đếm điểm trên mỗi quyết định; đây là cùng một lỗi, viết bằng $\gamma$.

## R23.3 | Ba lợi ích, mỗi cái có điều kiện

Tính thời gian cho đúng rồi, ta xem gom hành động lại thì được gì. Lợi ích dễ thấy nhất là **tin tức đi nhanh hơn**. Trên hành lang 60 ô với phần thưởng ở cuối, value iteration dùng bước đơn cần 60 lượt quét để ô đầu biết tin. Thêm một option đi 10 ô thì chỉ cần 6 lượt. Giá trị tìm được vẫn đúng như cũ, vì các hành động đơn vẫn còn đó để chọn.

Lợi ích thứ hai là **khám phá có hướng**. Bấm bừa ở mức từng bước thì agent lắc quanh một chỗ. Bấm bừa ở mức option thì nó đi được xa: hành lang mười ô ở R18 đòi mười lần chọn đúng liên tiếp, còn với một option "đi năm ô" thì chỉ cần hai. Có điều, option phải dẫn tới những nơi có ích. Option dở còn làm khám phá kém đi.

Lợi ích thứ ba là dùng lại. Đã học "mở cửa" ở phòng này thì sang phòng khác vẫn mở được. Muốn vậy, policy bên trong phải nhìn vào những đặc điểm chung như tay nắm và bản lề, chứ không được nhớ tọa độ của căn phòng cũ.

## R23.4 | Để agent tự học option, và hai cách nó sụp

Tới đây các option đều do ta viết sẵn. Agent có tự nghĩ ra chúng được không? [Option-Critic](https://arxiv.org/abs/1609.05140) học cả policy bên trong, điều kiện dừng lẫn cách chọn option bằng gradient, từ chính phần thưởng của nhiệm vụ. Vấn đề là phần thưởng ấy không hề đòi option phải *có nghĩa*. Hai kiểu sụp hay gặp:

- Option dừng ngay sau mỗi bước. Phân cấp biến mất, chỉ còn một policy bình thường. Về lý thuyết, được chọn lại ở mỗi bước không bao giờ tệ hơn, nên gradient cứ đẩy về phía này.
- Một option chạy suốt ván và làm mọi việc. Các option khác không bao giờ được dùng tới.

Để phát hiện sớm, hãy nhìn độ dài. Nếu ở mỗi bước option dừng với xác suất $b$, độ dài trung bình của nó là $1/b$. Với $b=0{,}2$ là năm bước, với $b=0{,}01$ là một trăm bước. Người ta thường trừ một chi phí nhỏ mỗi lần đổi option để giữ độ dài hợp lý. Khi báo cáo, hãy kèm phân bố độ dài và mức sử dụng từng option. Độ dài trung bình gần 1 nghĩa là bạn đang trả tiền cho một phân cấp không tồn tại.

[[18 anim]]
% scene=valuegrid id=anim-rl-options-2
.lens Mỗi lượt cập nhật, giá trị chỉ lan thêm được một ô. Hãy tưởng tượng một option nhảy vài ô một lúc sẽ rút ngắn quãng đường này ra sao.
[[/]]

## R23.5 | Agent LLM vốn đã phân cấp

Hãy nhìn một agent lập trình qua lăng kính này. Một ván làm việc có 12.000 token, chia thành 40 lượt, gói trong khoảng 5 mục tiêu con: đọc lỗi, tìm chỗ sai, sửa, chạy test, viết tóm tắt. Mỗi lượt là một option trên token. Mỗi mục tiêu con lại là một option trên lượt.

Ở mức token, công lao phải lan qua 12.000 bước. Ở mức mục tiêu con, chỉ có năm. Vì vậy [ArCHer](https://arxiv.org/abs/2402.19446) đặt critic ở mức lượt, còn [U16](lesson:u-ac2) và [U17](lesson:u-tempo) gom nhiều bước thành một khối.

Gọi một agent con cũng là chọn một option. Agent chính quyết định *giao việc gì*, agent con lo phần thực thi rồi trả về một bản tóm tắt. Nhìn như vậy, lý thuyết option cho ta ba câu hỏi rất thực dụng để soi một hệ nhiều agent:

- Ai quyết định lúc dừng? Nếu agent con lần nào cũng chạy tới hết ngân sách, điều kiện dừng của nó quá yếu.
- Thời gian có được tính vào không? Một agent con dùng 50 lượt phải bị coi là đắt hơn agent con dùng 2 lượt.
- Đang chạy dở mà tình hình đổi thì có được ngắt không? Về lý thuyết, cho phép ngắt khi có lựa chọn tốt hơn không làm giảm giá trị.

:::far Option có chiều dài cố định
Ở [U17](lesson:u-tempo), một macro-step là một số vòng tương tác cố định, hết ngần ấy vòng thì dừng để critic chấm. Nhìn bằng con mắt của bài này, đó là một option có điều kiện dừng đơn giản nhất: đếm bước. Nó không co về một bước hay kéo dài suốt ván như ở R23.4, vì chiều dài không do gradient quyết định. Đổi lại, chỗ dừng có thể rơi vào giữa một việc đang dở. Bạn thử nghĩ xem dấu hiệu nào nên được phép kết thúc một chặng sớm hơn?
:::

## R23.6 | Khi nào không nên phân cấp

Nếu nhiệm vụ ngắn, hoặc phần thưởng xuất hiện dày, một policy phẳng vừa đơn giản vừa dễ gỡ lỗi hơn. Phân cấp thêm một tầng quyết định và thêm một nguồn mất ổn định: tầng trên đang học trong lúc tầng dưới còn thay đổi, nên cùng một lựa chọn mà hôm nay và ngày mai cho kết quả khác nhau. Hãy thử policy phẳng trước, đo xem tin về phần thưởng có thật sự lan không tới không, rồi mới thêm tầng.

Có một phép thử rất rẻ. Tự tay viết hai hoặc ba option hợp lý cho môi trường của bạn, rồi để agent chọn giữa chúng. Nếu những option viết tay ấy còn không giúp học nhanh hơn, option tự học khó mà làm được, và chỗ nghẽn nằm ở nơi khác.

[[27 code]]
.title R23 · Option dài, option ngắn và hành lang 60 ô
.prompt Tính tay giá trị của hai option, một lần đúng thời gian, một lần chỉ chiết khấu một lần. Sau đó thêm một option đi 20 ô vào danh sách bước nhảy và đoán số lượt quét mới.
.explain Tính đúng thời gian thì hai option là $5{,}905$ và $5{,}24$. Quên thời gian thì thành $9$ và $5{,}6$. Với hành lang, số lượt quét giảm từ 60 xuống 6, trong khi giá trị ở ô đầu vẫn như nhau.
[[/]]

[[28 conceptlab]]
% model=rtg id=clab-rl-options
.lens Một thói quen kế toán giống hệt chuyện quên $\gamma^k$: mỗi khi thời gian trôi hay điểm đã nhận, con số "còn lại" phải được cập nhật đúng đơn vị. Đổi hệ số chia và xem mục tiêu còn lại thay đổi ra sao.
[[/]]

[[29 summary]]
.items
- Một option gồm chỗ được bắt đầu, policy bên trong và điều kiện dừng. Hành động bình thường là option dài một bước.
- Phải chiết khấu $\gamma^k$ theo số bước thật. Chiết khấu một lần khiến việc kéo dài trông hấp dẫn hơn thực tế.
- Option tự học dễ sụp về một bước, hoặc dồn hết việc cho một option. Hãy theo dõi độ dài và mức sử dụng.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Một option chạy 5 bước rồi tới nơi đáng giá 10, với $\gamma=0{,}9$ và không có phần thưởng dọc đường. Nó đáng giá bao nhiêu?
*A) $5{,}905$
B) $10$
C) $4{,}5$
D) $9{,}0$
E: Chiết khấu đủ năm bước: $0{,}9^5\times10$. Đáp số $9{,}0$ là khi quên thời gian và chỉ chiết khấu một lần.

Q: Nếu lỡ chiết khấu mỗi option đúng một lần, bất kể dài ngắn, agent sẽ nghiêng về loại nào?
A) Option ngắn
B) Một option ngẫu nhiên
*C) Option dài
D) Không option nào
E: Option dài đáng lẽ phải chịu nhiều lần chiết khấu. Quên điều đó thì nó trông hấp dẫn hơn thực tế.

Q: Ở mỗi bước, option dừng với xác suất $0{,}2$. Trung bình nó kéo dài bao nhiêu bước?
A) $0{,}2$ bước
B) 20 bước
*C) 5 bước
D) 2 bước
E: Độ dài trung bình là $1/b=1/0{,}2=5$.

Q: Vì sao option tự học hay co lại còn một bước?
A) Vì $\gamma$ bằng 0
*B) Vì về lý thuyết, được chọn lại ở mỗi bước không bao giờ tệ hơn
C) Vì mạng quá lớn
D) Vì phần thưởng âm
E: Phần thưởng của nhiệm vụ không đòi option phải dài. Muốn giữ độ dài, ta phải thêm một chi phí khi đổi option.

Q: Hành lang 60 ô, có thêm option đi 10 ô. Cần bao nhiêu lượt quét để ô đầu biết tin?
A) 10
B) 600
C) 60
*D) 6
E: Mỗi lượt tin đi được 10 ô, nên cần $60/10=6$ lượt.

Q: Trong khung option, việc agent chính giao việc cho một agent con tương ứng với điều gì?
A) Tính lại $\gamma$
*B) Chọn một option
C) Đổi hàm phần thưởng
D) Bỏ bớt trạng thái ẩn
E: Agent con có policy riêng và điều kiện dừng riêng, đúng như một option. Agent chính chỉ quyết định giao việc gì.
[[/]]
