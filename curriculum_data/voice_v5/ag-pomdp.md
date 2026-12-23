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
.pre R12 về POMDP, A5 về vòng ReAct.
.next AG2 dựng môi trường, AG5 chia công cho từng lượt.
[[/]]

## AG1.1 | Một agent sửa lỗi không nhìn thấy điều gì?

Hãy nhìn qua vai một agent được giao sửa lỗi trong kho mã nguồn. Nó gõ `ls`, đọc tên file, mở một file, chạy test, rồi sửa. Ở mọi thời điểm, trạng thái thật của thế giới gồm toàn bộ ổ đĩa, các tiến trình đang chạy và nguyên nhân của lỗi. Agent chỉ thấy vài dòng chữ mà terminal in ra. Chính khoảng cách giữa hai thứ ấy làm bài toán này khó hơn hẳn việc trả lời một câu toán.

Khi huấn luyện trên toán, một "episode" thường chỉ có một đề, một câu trả lời, một điểm. Trạng thái là đề cộng với các token đã viết, và mô hình nhìn thấy trọn vẹn trạng thái đó. Bài tổng quan [The Landscape of Agentic RL](https://arxiv.org/abs/2509.02547) gọi đây là một MDP suy biến chỉ còn một bước. Với agent, họ dùng một khung rộng hơn: quyết định qua nhiều bước trong khi chỉ quan sát được một phần, tức là POMDP. Bạn đã gặp khái niệm này trên ví dụ nhỏ ở [R12](lesson:rl-pomdp). Giờ ta mang nó sang agent dùng công cụ.

[[4 anim]]
% scene=agentloop id=anim-ag-pomdp-1
.lens Đổi trí nhớ của agent rồi nhìn lượt 2: niềm tin của nó lật qua lật lại ra sao?
[[/]]

## AG1.2 | Viết ra sáu thứ trước khi nói tới thuật toán

- **Đề bài $x$**: yêu cầu của người dùng, giữ nguyên trong cả episode.
- **Trạng thái ẩn $e_t$**: ổ đĩa, database, trang web nằm sau công cụ. Agent không đọc trực tiếp được.
- **Hành động $a_t$**: một lượt mô hình viết ra, ví dụ một lệnh gọi công cụ hoặc câu trả lời cuối.
- **Quan sát $o_t$**: đoạn chữ môi trường trả về sau hành động đó.
- **Lịch sử $h_t$**: đề bài cộng với mọi hành động và quan sát đã qua. Đây mới là thứ mô hình thật sự nhận vào.
- **Phần thưởng**: thường chỉ có một điểm ở cuối, do môi trường chấm dựa trên trạng thái ẩn.

[[7 formula]]
% công thức (giữ nguyên): h_t=(x,a_{0},o_{0},\ldots,a_{t-1},o_{t-1}),\qquad a_t\sim\pi_\theta(\cdot\mid h_t),\qquad (e_{t+1},o_t)\sim P(\cdot\mid e_t,a_t)
.cap Policy chọn hành động dựa vào lịch sử $h_t$, còn thế giới thay đổi dựa vào trạng thái ẩn $e_t$. Hai chữ cái khác nhau, hai thứ khác nhau.
[[/]]

Vì policy chỉ biết $h_t$, hai agent có cùng lịch sử chữ vẫn có thể đang đứng ở hai trạng thái khác nhau. Chẳng hạn, một lệnh trước đó đã lẳng lặng ghi một file tạm mà không in ra gì. Bây giờ hãy nghĩ tới lần chạy sau. Nếu môi trường không được đặt lại sạch, file tạm ấy vẫn nằm đó. Trạng thái ẩn mang theo dấu vết của lần chạy trước, và phần thưởng bỗng tăng giảm vì những lý do không ai nhìn thấy.

## AG1.3 | Hành động là một token hay một lượt?

Trong danh sách trên, ta gọi cả một lượt viết là một hành động. Nhưng policy sinh ra từng token cơ mà? Cả hai cách nhìn đều đúng, chỉ là chúng phục vụ hai việc khác nhau. Gradient tính trên từng token, vì mô hình sinh từng token. Còn quyết định có ý nghĩa thì nằm ở mức lượt: mở file nào, khi nào thôi tìm. Môi trường cũng chỉ phản ứng khi một lượt kết thúc.

Chọn mức nào thì ảnh hưởng ngay tới hệ số chiết khấu $\gamma$. Giả sử một episode có 20 lượt, mỗi lượt 500 token, và bạn đặt $\gamma=0{,}999$ cho *từng token*. Con số này trông gần như bằng 1. Thế nhưng token đầu tiên cách phần thưởng $10\,000$ bước, nên phần thưởng tới được nó chỉ còn $0{,}999^{10\,000}\approx0{,}000045$. Tín hiệu gần như biến mất. Vì vậy nhiều hệ thống đặt $\gamma=1$ theo token, hoặc chỉ chiết khấu theo lượt. Lần tới đọc một báo cáo, bạn hãy hỏi $\gamma$ được tính trên đơn vị nào.

## AG1.4 | Hỏi thêm một câu thì đáng giá bao nhiêu?

Trong thế giới bị che, agent luôn đứng trước một lựa chọn: tìm hiểu thêm hay quyết định luôn. Ta thu nhỏ chuyện này lại thành một bài tính tay được. Lỗi nằm ở file A hoặc file B, mỗi bên 50%. Có một công cụ tìm kiếm chỉ đúng file 80% số lần. Mỗi lần gọi tốn $0{,}05$ điểm, sửa đúng file được 1 điểm.

Thử lần lượt các kế hoạch cố định. Đoán ngay: lợi ích $0{,}5$. Gọi một lần rồi tin theo: $0{,}8-0{,}05=0{,}75$. Gọi hai lần lại kém đi, hơi bất ngờ. Khi hai tín hiệu trái nhau ta vẫn phải đoán bừa, nên tỉ lệ đúng vẫn là $0{,}8$ mà tiền tốn gấp đôi, lợi ích còn $0{,}70$. Gọi ba lần rồi theo số đông thì tỉ lệ đúng lên $0{,}896$, trừ chi phí $0{,}15$ còn $0{,}746$.

Các kế hoạch trên đều bỏ phí một điều: chúng không nhìn vào kết quả vừa nhận được. Hãy thử **quyết định theo điều đã thấy**. Gọi hai lần. Nếu hai tín hiệu trùng nhau thì dừng, vì niềm tin đã lên tới $0{,}64/(0{,}64+0{,}04)\approx0{,}941$. Nếu trái nhau thì mới gọi lần thứ ba. Tỉ lệ đúng vẫn là $0{,}896$, nhưng trung bình chỉ tốn $2{,}32$ lần gọi, nên lợi ích là $0{,}780$. Không có số lần gọi cố định nào đạt được mức này. Đây là thứ mà RL nhiều lượt có thể dạy cho mô hình, còn một kịch bản viết cứng "luôn gọi ba lần" thì không có.

## AG1.5 | Quên kết quả cũ thì gọi thêm cũng vô ích

Bài tính vừa rồi ngầm cho rằng agent nhớ mọi tín hiệu. Bây giờ cho nó quên hết, chỉ giữ tín hiệu cuối cùng. Dù gọi ba lần, tỉ lệ đúng vẫn chỉ là $0{,}8$, vì hai lần đầu không để lại gì. Tiền thì vẫn mất đủ ba lần, nên lợi ích còn $0{,}65$, tệ hơn cả gọi một lần. Vậy gọi thêm công cụ chỉ có ích khi kết quả cũ còn nằm trong ngữ cảnh, hoặc trong một bản ghi mà agent đọc lại được. Mỗi khi ta cắt bớt ngữ cảnh cho vừa cửa sổ, ta đang đổi luôn bài toán mà policy phải giải. [AG6](lesson:ag-compaction) sẽ xử lý chuyện này.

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
.explain Mã liệt kê mọi chuỗi tín hiệu có thể xảy ra nên kết quả là chính xác, không phải mô phỏng ngẫu nhiên. Bạn sẽ thấy gọi 4 lần còn kém hơn 3 lần, và chính sách "trùng nhau thì dừng" đứng đầu với lợi ích $0{,}780$. Con số 80% và $0{,}05$ do ta tự đặt để dễ tính.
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
Q: Khi agent sửa lỗi trong một kho mã, đâu là trạng thái ẩn?
A) Danh sách công cụ nó được phép gọi
B) Đề bài người dùng viết
*C) Ổ đĩa, tiến trình đang chạy và nguyên nhân thật của lỗi
D) Toàn bộ chữ đang có trong ngữ cảnh
E: Agent chỉ đọc được phần mà công cụ in ra. Ba phương án còn lại đều là thứ nó nhìn thấy trực tiếp.

Q: Công cụ đúng 80%, bạn gọi ba lần rồi theo số đông. Tỉ lệ đúng là bao nhiêu?
*A) $0{,}896$
B) $0{,}800$
C) $0{,}512$
D) $0{,}992$
E: Đúng cả ba lần hoặc đúng hai trong ba: $0{,}8^3+3\times0{,}8^2\times0{,}2=0{,}512+0{,}384=0{,}896$.

Q: Agent quên mọi tín hiệu trừ tín hiệu cuối. Gọi ba lần thì tỉ lệ đúng là bao nhiêu?
A) $0{,}500$, như đoán bừa
B) $0{,}896$, như theo số đông
*C) $0{,}800$, như gọi một lần
D) $0{,}512$, vì cả ba phải cùng đúng
E: Quyết định chỉ dựa vào tín hiệu cuối, nên hai lần đầu không đóng góp gì ngoài chi phí.

Q: Policy của một agent LLM phụ thuộc trực tiếp vào điều gì?
A) Chỉ quan sát mới nhất
*B) Lịch sử hành động và quan sát
C) Trạng thái ẩn đầy đủ
D) Phần thưởng của các episode khác
E: Mô hình nhận vào $h_t$. Trạng thái $e_t$ nằm sau công cụ nên nó không đọc được.

Q: Môi trường không được đặt lại sạch giữa hai episode. Hậu quả nào đáng lo nhất?
A) Prompt dài hơn
B) Số tham số của mô hình thay đổi
C) Mô hình không sinh được token
*D) Phần thưởng phụ thuộc vào dấu vết của lần chạy trước
E: Cùng một hành động cho kết quả khác nhau vì một lý do agent không nhìn thấy, nên nó học từ tín hiệu sai.

Q: Vì sao so agent được gọi công cụ 100 lần với agent được gọi 10 lần là chưa công bằng?
A) Vì hai agent phải dùng chung seed
*B) Vì ngân sách khác nhau thì bài toán cũng khác nhau
C) Vì số lần gọi không ảnh hưởng gì tới điểm
D) Vì agent gọi 100 lần luôn thua
E: Ngân sách là một phần của bài toán. Người được hỏi 100 câu có những chiến lược mà người chỉ được hỏi 10 câu không có.

[[/]]
