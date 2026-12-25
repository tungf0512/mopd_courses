@lesson ag-pomdp | AG1 | Agentic RL: Từ một câu trả lời tới nhiều lượt với thế giới ẩn
@sig meaning.h3.p.p.anim.h3.ul.formula.p.h3.p.p.h3.p.p.p.h3.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Agentic RL: từ một câu trả lời tới nhiều lượt trong một thế giới bị che
@short
Agent là một POMDP
@lede
Bạn đi tìm chìa khóa trong một căn nhà tối, chỉ có chiếc đèn pin nhỏ. Agent cũng ở cảnh ấy: thế giới thật nằm sau công cụ, còn nó chỉ thấy vài dòng chữ. Trước khi chọn thuật toán, ta hãy viết bài toán này ra cho đúng.
@studio
- Dùng ví dụ tìm chìa khóa trong nhà tối, giải thích cho người chưa học RL vì sao agent sửa lỗi khó hơn việc giải một bài toán.
- Công cụ đúng 80%, gọi ba lần rồi theo số đông. Tự suy tỉ lệ đúng, rồi tìm mức chi phí mỗi lần gọi mà từ đó trở lên, gọi ba lần không còn lợi hơn gọi một lần.
- Viết đủ sáu thành phần cho một agent đặt lịch họp. Phần nào của trạng thái ẩn dễ bị quên nhất khi đặt lại môi trường?
@body

[[0 meaning]]
.why Agent không nhìn thấy trạng thái thật của thế giới, nó chỉ thấy vài dòng chữ mà công cụ trả về. Bài này giúp bạn viết lại bài toán cho đúng với hoàn cảnh ấy, và tính được khi nào nên hỏi thêm, khi nào nên quyết định.
.learn
- Viết đủ sáu thành phần của một bài toán agentic RL cho dự án của chính bạn.
- Tính xem nên gọi công cụ mấy lần khi mỗi lần gọi đều tốn chi phí.
- Giải thích vì sao trí nhớ là một phần của policy.
.pre R12 về cách giữ niềm tin khi không thấy trạng thái (POMDP), A5 về vòng nghĩ, làm, nhìn kết quả của ReAct.
.next AG2 dựng môi trường giữ trạng thái ẩn ấy, AG5 chia công cho từng lượt.
[[/]]

## AG1.1 | Một agent sửa lỗi không nhìn thấy điều gì?

Hãy nhìn qua vai một agent được giao sửa lỗi trong kho mã nguồn. Nó gõ `ls`, đọc tên file, mở một file, chạy test, rồi sửa. Ở mọi thời điểm, trạng thái thật của thế giới gồm toàn bộ ổ đĩa, các tiến trình đang chạy và nguyên nhân của lỗi. Agent chỉ thấy vài dòng chữ mà terminal in ra. Chính khoảng cách giữa hai thứ ấy làm bài toán này khó hơn hẳn việc trả lời một câu toán.

Khi huấn luyện trên toán, một "episode", tức một lượt chơi trọn vẹn từ lúc nhận đề tới lúc được chấm, thường chỉ có một đề, một câu trả lời, một điểm. Trạng thái là đề cộng với các token đã viết, và mô hình nhìn thấy trọn vẹn trạng thái đó. Bài tổng quan [The Landscape of Agentic RL](https://arxiv.org/abs/2509.02547) gọi đây là một MDP suy biến chỉ còn một bước. Với agent, họ dùng một khung rộng hơn: quyết định qua nhiều bước trong khi chỉ quan sát được một phần, tức là POMDP. Bạn đã gặp khái niệm này trên ví dụ nhỏ ở [R12](lesson:rl-pomdp). Giờ ta mang nó sang agent dùng công cụ.

[[4 anim]]
% scene=agentloop id=anim-ag-pomdp-1
.lens Đổi trí nhớ của agent rồi nhìn lượt 2: niềm tin của nó lật qua lật lại ra sao?
[[/]]

## AG1.2 | Viết ra sáu thứ trước khi nói tới thuật toán

A5 gọi lịch sử hội thoại là "trạng thái" cho gọn. Muốn viết đúng, ta phải tách chữ ấy làm hai: thứ agent đọc được, và thứ thật sự nằm trong thế giới. Cả bài toán gồm sáu thành phần:

- Đề bài $x$: yêu cầu của người dùng, giữ nguyên trong cả episode.
- **Trạng thái ẩn $e_t$**: ổ đĩa, database, trang web nằm sau công cụ. Agent không đọc trực tiếp được.
- Hành động $a_t$: một lượt mô hình viết ra, ví dụ một lệnh gọi công cụ hoặc câu trả lời cuối.
- Quan sát $o_t$: đoạn chữ môi trường trả về sau hành động đó.
- **Lịch sử $h_t$**: đề bài cộng với mọi hành động và quan sát đã qua. Đây mới là thứ mô hình thật sự nhận vào.
- Phần thưởng: thường chỉ có một điểm ở cuối, do môi trường chấm dựa trên trạng thái ẩn.

Ghép chúng lại, một vòng của agent gồm hai phép bốc: policy bốc hành động, rồi thế giới bốc trạng thái mới cùng quan sát.

[[7 formula]]
% công thức (giữ nguyên): h_t=(x,a_{0},o_{0},\ldots,a_{t-1},o_{t-1}),\qquad a_t\sim\pi_\theta(\cdot\mid h_t),\qquad (e_{t+1},o_t)\sim P(\cdot\mid e_t,a_t)
.cap Policy chọn hành động dựa vào lịch sử $h_t$, còn thế giới thay đổi dựa vào trạng thái ẩn $e_t$. Hai chữ cái khác nhau, hai thứ khác nhau.
[[/]]

Vì policy chỉ biết $h_t$, hai agent có cùng lịch sử chữ vẫn có thể đang đứng ở hai trạng thái khác nhau. Chẳng hạn, một lệnh trước đó đã lẳng lặng ghi một file tạm mà không in ra gì.

Bây giờ hãy nghĩ tới lần chạy sau. Nếu môi trường không được đặt lại sạch, file tạm ấy vẫn nằm đó. Trạng thái ẩn mang theo dấu vết của lần chạy trước, và phần thưởng bỗng tăng giảm vì những lý do không ai nhìn thấy.

:::far Vậy A5 gọi agent là MDP thì có sai không?
Không sai, chỉ là nói từ góc khác. Nếu coi cả lịch sử $h_t$ là trạng thái thì mọi thứ agent từng thấy đều nằm trong đó, và điều sắp thấy chỉ phụ thuộc $h_t$ cùng hành động vừa chọn. Đó đúng là một MDP, và policy gradient ở R3 chạy nguyên vẹn trên nó. Cái giá là trạng thái này dài thêm sau mỗi lượt và gần như không bao giờ lặp lại. Niềm tin ở R12 là cách nén nó lại.
:::

## AG1.3 | Hành động là một token hay một lượt?

Trong danh sách trên, ta gọi cả một lượt viết là một hành động. Nhưng policy sinh ra từng token cơ mà? Cả hai cách nhìn đều đúng, chỉ là chúng phục vụ hai việc khác nhau. Gradient tính trên từng token, vì mô hình sinh từng token. Còn quyết định có ý nghĩa thì nằm ở mức lượt: mở file nào, khi nào thôi tìm. Môi trường cũng chỉ phản ứng khi một lượt kết thúc.

Chọn mức nào thì ảnh hưởng ngay tới hệ số chiết khấu $\gamma$, con số nhân vào phần thưởng mỗi khi nó ở xa thêm một bước. Giả sử một episode có 20 lượt, mỗi lượt 500 token, và bạn đặt $\gamma=0{,}999$ cho *từng token*. Con số này trông gần như bằng 1. Thế nhưng token đầu tiên cách phần thưởng $20\times500=10\,000$ bước, nên phần thưởng tới được nó chỉ còn $0{,}999^{10\,000}\approx0{,}000045$. Tín hiệu gần như biến mất. Vì vậy nhiều hệ thống đặt $\gamma=1$ theo token, hoặc chỉ chiết khấu theo lượt. Lần tới đọc một báo cáo, bạn hãy hỏi $\gamma$ được tính trên đơn vị nào.

## AG1.4 | Hỏi thêm một câu thì đáng giá bao nhiêu?

Trong thế giới bị che, agent luôn đứng trước một lựa chọn: tìm hiểu thêm hay quyết định luôn. Ta thu nhỏ chuyện này lại thành một bài tính tay được. Lỗi nằm ở file A hoặc file B, mỗi bên 50%. Có một công cụ tìm kiếm chỉ đúng file 80% số lần. Mỗi lần gọi tốn $0{,}05$ điểm, sửa đúng file được 1 điểm.

Thử lần lượt các kế hoạch cố định. Đoán ngay: lợi ích $0{,}5$. Gọi một lần rồi tin theo: $0{,}8-0{,}05=0{,}75$.

Gọi hai lần lại kém đi, hơi bất ngờ. Hai tín hiệu cùng đúng thì ta đúng, xác suất $0{,}64$. Hai tín hiệu trái nhau, xác suất $0{,}32$, thì ta phải đoán bừa và trúng một nửa. Cộng lại $0{,}64+0{,}16=0{,}8$, vẫn như gọi một lần, mà tiền tốn gấp đôi, lợi ích còn $0{,}70$.

Gọi ba lần rồi theo số đông thì đúng khi cả ba cùng đúng hoặc hai trong ba đúng: $0{,}512+0{,}384=0{,}896$. Trừ chi phí $0{,}15$ còn $0{,}746$.

Các kế hoạch trên đều bỏ phí một điều: chúng không nhìn vào kết quả vừa nhận được. Hãy thử **quyết định theo điều đã thấy**. Gọi hai lần. Nếu hai tín hiệu trùng nhau thì dừng, vì niềm tin đã lên tới $0{,}64/(0{,}64+0{,}04)\approx0{,}941$. Nếu trái nhau thì mới gọi lần thứ ba. Tỉ lệ đúng vẫn là $0{,}896$, nhưng trung bình chỉ tốn $2{,}32$ lần gọi, nên lợi ích là $0{,}780$.

:::slow $0{,}941$ và $2{,}32$ từ đâu ra?
Tưởng tượng 100 lỗi như thế. Sau hai lần gọi, 64 lỗi có cả hai tín hiệu đúng, 4 lỗi có cả hai cùng sai, 32 lỗi có hai tín hiệu trái nhau.

Agent dừng ở $64+4=68$ lỗi, và đúng 64 trong số đó, tức khoảng 94,1%. Nó chỉ gọi thêm cho 32 lỗi còn lại. Tổng cộng $200+32=232$ lần gọi, chia cho 100 lỗi là $2{,}32$. Gọi lần ba ở 68 lỗi kia chỉ tốn tiền, vì một phiếu trái không lật được hai phiếu.
:::

Không có số lần gọi cố định nào đạt được mức này. Đây là thứ mà RL nhiều lượt có thể dạy cho mô hình, còn một kịch bản viết cứng "luôn gọi ba lần" thì không có.

## AG1.5 | Quên kết quả cũ thì gọi thêm cũng vô ích

Bài tính vừa rồi ngầm cho rằng agent nhớ mọi tín hiệu. Bây giờ cho nó quên hết, chỉ giữ tín hiệu cuối cùng. Dù gọi ba lần, tỉ lệ đúng vẫn chỉ là $0{,}8$, vì hai lần đầu không để lại gì. Tiền thì vẫn mất đủ ba lần, nên lợi ích còn $0{,}65$, tệ hơn cả gọi một lần.

Vậy gọi thêm công cụ chỉ có ích khi kết quả cũ còn nằm trong ngữ cảnh, hoặc trong một bản ghi mà agent đọc lại được. Mỗi khi ta cắt bớt ngữ cảnh cho vừa cửa sổ, ta đang đổi luôn bài toán mà policy phải giải. [AG6](lesson:ag-compaction) sẽ xử lý chuyện này.

Trong một POMDP nhỏ, niềm tin (belief) là một con số tính được bằng công thức Bayes. Trong LLM, nó nằm lẩn trong các activation và trong phần suy luận viết ra, và không có gì bảo đảm mô hình cập nhật nó đúng. Ta chỉ đo gián tiếp được: đưa cho agent hai tín hiệu trái nhau, rồi xem nó đi tìm thêm bằng chứng hay vẫn trả lời chắc nịch.

## AG1.6 | Những nhầm lẫn thường gặp

- Coi chữ trong ngữ cảnh là toàn bộ trạng thái. Lệnh `git stash` in ra rất ít, nhưng nó đổi cả thư mục.
- Coi episode dài là episode khó. Cái khó đến từ việc phải tìm thông tin và từ hậu quả đến muộn. Lặp lại 50 thao tác giống nhau thì dài, nhưng không khó.
- So hai agent có ngân sách khác nhau. Agent được gọi công cụ 100 lần và agent được gọi 10 lần đang giải hai bài toán khác nhau.
- Tin rằng phần thưởng cuối cho biết lượt nào đã tạo ra kết quả. [AG5](lesson:ag-turn-credit) dành riêng cho câu hỏi này.

Vậy trước khi phân vân giữa PPO và GRPO, bạn hãy viết sáu dòng ở mục AG1.2 cho đúng dự án của mình. Nếu chưa trả lời được $e_t$ gồm những gì và được đặt lại ra sao, thì chọn thuật toán lúc này vẫn còn quá sớm.

[[22 code]]
.title Nên hỏi công cụ mấy lần rồi mới sửa?
.prompt Tính tay lợi ích khi gọi 0, 1, 2 và 3 lần, cả khi agent nhớ hết lẫn khi chỉ nhớ lần cuối. Sau đó thử nâng chi phí mỗi lần gọi, hoặc cho công cụ chính xác hơn: kế hoạch tốt nhất đổi sang mấy lần gọi?
.explain Mã liệt kê mọi chuỗi tín hiệu có thể xảy ra nên kết quả là chính xác, không phải mô phỏng ngẫu nhiên. Bạn sẽ thấy gọi 4 lần còn kém hơn 3 lần, và trong các kế hoạch gọi tối đa 4 lần, chính sách "trùng nhau thì dừng" đứng đầu với lợi ích $0{,}780$. Con số 80% và $0{,}05$ do ta tự đặt để dễ tính.
[[/]]

[[23 conceptlab]]
% model=bayes id=clab-ag-pomdp
.lens Mỗi tín hiệu từ công cụ kéo niềm tin của agent đi một đoạn. Đổi độ tin cậy của tín hiệu và xem đoạn ấy dài ngắn ra sao.
[[/]]

[[24 summary]]
.items
- Agent hành động theo lịch sử chữ, còn môi trường thay đổi theo trạng thái ẩn. Hai thứ đó không trùng nhau.
- Gọi thêm công cụ có ích khi tín hiệu mới đủ sức đổi quyết định và kết quả cũ còn được nhớ.
- Muốn so hai agent cho công bằng, chúng phải có cùng công cụ, cùng ngân sách và cùng cách đặt lại môi trường.
[[/]]

[[25 reflist]]
[[/]]

[[26 quiz]]
.qs
Q: Agent chạy `git stash`, và terminal chỉ in ra một dòng ngắn. Thứ nào sau đây thuộc trạng thái ẩn $e_t$?
A) Dòng chữ mà terminal vừa in ra
B) Lệnh mà agent vừa viết ở lượt này
*C) Các file trong thư mục sau khi lệnh chạy
D) Mọi lệnh và kết quả từ đầu episode
>A) Dòng chữ ấy agent đọc được, nên nó là quan sát $o_t$. Trạng thái ẩn là phần nằm sau dòng chữ.
>B) Lệnh do chính agent viết ra, đó là hành động $a_t$. Nó làm trạng thái thay đổi chứ không phải bản thân trạng thái.
>D) Đó là lịch sử $h_t$, thứ được đưa thẳng vào mô hình. Agent thấy trọn vẹn nó, nên không có gì bị che.
E: Lệnh vừa chạy đã đổi cả thư mục, nhưng agent chỉ thấy một dòng chữ. Dòng chữ ấy là quan sát $o_t$, lệnh là hành động $a_t$, còn toàn bộ lệnh và kết quả đã qua là lịch sử $h_t$.
S: AG1.2

Q: Công cụ đúng 80%, bạn gọi ba lần rồi theo số đông. Tỉ lệ đúng là bao nhiêu?
*A) $0{,}896$
B) $0{,}800$
C) $0{,}512$
D) $0{,}992$
>B) $0{,}8$ là tỉ lệ đúng của một lần gọi. Theo số đông thì một tín hiệu sai còn được hai tín hiệu đúng sửa lại.
>C) Bạn mới tính trường hợp cả ba lần cùng đúng. Hai lần đúng, một lần sai thì số đông vẫn chỉ đúng file.
>D) $1-0{,}2^3$ là khả năng có ít nhất một tín hiệu đúng. Một tín hiệu đúng giữa hai tín hiệu sai vẫn thua phiếu.
E: Cộng hai trường hợp, đúng cả ba lần và đúng hai trong ba: $0{,}8^3+3\times0{,}8^2\times0{,}2=0{,}512+0{,}384=0{,}896$. Con số $0{,}512$ quên trường hợp đúng hai lần, còn $0{,}992$ là xác suất có ít nhất một lần đúng.
S: AG1.4

Q: Vẫn công cụ đúng 80%, mỗi lần gọi tốn $0{,}05$, sửa đúng được 1 điểm. Agent gọi ba lần nhưng chỉ nhớ tín hiệu cuối. Lợi ích là bao nhiêu?
A) $0{,}746$
B) $0{,}750$
*C) $0{,}650$
D) $0{,}780$
>A) Con số này cần tỉ lệ đúng $0{,}896$, tức là phải nhớ cả ba tín hiệu để đếm số đông. Agent ở đây chỉ còn lần cuối.
>B) Tỉ lệ đúng $0{,}8$ thì khớp, nhưng bạn mới trừ tiền một lần gọi. Hai lần đầu bị quên mà vẫn phải trả.
>D) $0{,}780$ là của chính sách dừng khi hai tín hiệu trùng nhau. Muốn so hai tín hiệu thì phải nhớ được cả hai.
E: Quyết định chỉ dựa vào tín hiệu cuối nên tỉ lệ đúng vẫn là $0{,}8$, mà tiền mất đủ ba lần: $0{,}8-0{,}15=0{,}65$. Con số $0{,}746$ là khi agent nhớ cả ba tín hiệu và theo số đông. Còn $0{,}750$ là do chỉ tính tiền một lần gọi.
S: AG1.5

Q: Hai lần chạy có lịch sử chữ $h_t$ giống hệt nhau, nhưng ở một lần trên ổ đĩa có thêm một file tạm mà không lệnh nào in ra. Phân phối hành động của policy ở hai lần ra sao?
A) Khác nhau, vì trạng thái $e_t$ của hai lần khác nhau
*B) Giống nhau, vì policy chỉ nhận vào lịch sử $h_t$
C) Khác nhau, vì phần thưởng cuối của hai lần sẽ khác
D) Giống nhau, vì file tạm không làm $e_t$ thay đổi
>A) $e_t$ khác nhau thật, nhưng policy không đọc được nó. Đầu vào của policy chỉ có $h_t$, mà $h_t$ ở hai lần y hệt.
>C) Phần thưởng tới sau khi agent đã hành động. Lúc chọn hành động, nó chưa biết gì về điểm cuối để mà chọn khác.
>D) Kết luận thì đúng, lý do thì chưa. File tạm nằm trên ổ đĩa nên $e_t$ đã đổi, chỉ là agent không thấy.
E: Policy chọn hành động theo $\pi_\theta(\cdot\mid h_t)$, nên cùng $h_t$ thì cùng phân phối. File tạm có nằm trong $e_t$, và môi trường có thể phản ứng khác đi, nhưng agent chưa thấy gì để hành xử khác.
S: AG1.2

Q: Database không được đặt lại giữa hai episode. Agent viết đúng một chuỗi lệnh như lần trước, vậy mà lần trước được 1 điểm còn lần này được 0. Nguyên nhân nào hợp lý nhất?
A) Policy đã đổi cách chọn hành động giữa hai episode
B) Lịch sử $h_t$ của lần trước còn nằm trong ngữ cảnh
C) Hệ số chiết khấu làm phần thưởng nhỏ dần về 0
*D) Trạng thái ẩn còn mang dấu vết của lần chạy trước
>A) Đề nói agent viết đúng chuỗi lệnh như lần trước. Hành động giống nhau thì khác biệt phải đến từ phía môi trường.
>B) Thứ không được đặt lại là database, không phải ngữ cảnh. Vả lại chuỗi lệnh vẫn như cũ, nên điểm đổi không phải do agent viết khác đi.
>C) Chiết khấu nhân vào phần thưởng một hệ số tùy số bước, mà số bước ở hai lần như nhau. Nó không biến 1 điểm thành 0.
E: Chuỗi lệnh giống nhau nên policy không gây ra khác biệt. Thứ đã đổi là database, nằm trong $e_t$ mà agent không nhìn thấy. Điểm số vì thế dạy cho nó một tín hiệu sai.
S: AG1.2

Q: Agent P được gọi công cụ 100 lần và đạt 70%. Agent Q chỉ được gọi 10 lần và đạt 60%. Nên đọc kết quả này thế nào?
A) P giỏi hơn, vì cùng một bộ đề mà điểm cao hơn
*B) Chưa so được, vì hai bên giải hai bài toán khác nhau
C) Q giỏi hơn, vì được nhiều điểm hơn trên mỗi lần gọi
D) Ngang nhau, vì 10 điểm hơn là do ngân sách thêm
>A) Cùng bộ đề nhưng khác luật chơi: một bên được hỏi nhiều gấp mười. Chưa biết P còn được bao nhiêu nếu chỉ có 10 lần gọi.
>C) Chia điểm cho số lần gọi coi như lần nào cũng có ích bằng nhau. Mười lần đầu thường đáng giá hơn mười lần cuối rất nhiều.
>D) Có thể ngân sách tạo ra cả 10 điểm ấy, cũng có thể không. Phải cho hai bên cùng số lần gọi rồi mới nói được là ngang nhau.
E: Ngân sách là một phần của bài toán: được hỏi 100 lần thì có những chiến lược mà 10 lần không cho phép. Cũng không thể chia điểm cho số lần gọi, vì lợi ích của lần gọi thứ 100 khác hẳn lần đầu. Muốn so, hãy cho hai bên cùng ngân sách.
S: AG1.6

[[/]]
