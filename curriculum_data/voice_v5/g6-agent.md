@lesson g6-agent | A5 | Kiến trúc Agent: ReAct, Toolformer, Reflexion
@sig meaning.h3.p.p.anim.conceptlab.h3.p.h3.p.viz.code.cards2.h3.ul.p.h3.p.h3.ul.h3.cards2.summary.reflist.h3.p.reflist.p.h3.p.h3.p.quiz
@title
Agent hoạt động thế nào: ReAct, Toolformer và Reflexion
@short
ReAct · Toolformer · Reflexion
@lede
Một mô hình ngôn ngữ chỉ biết viết chữ. Làm sao để nó tra cứu, chạy lệnh, rồi rút kinh nghiệm khi làm hỏng? Ba bài báo cho ba mảnh ghép: hành động xen với suy nghĩ, học cách dùng công cụ, và học từ thất bại bằng lời.
@studio
- Kể lại vòng lặp ReAct cho một bạn chưa biết gì, qua một câu hỏi buộc phải tra cứu và kiểm tra nguồn.
- Viết ra trạng thái, hành động và quan sát của một agent. Từ đó tự liệt kê: điều gì phải luôn đúng ở mỗi vòng, và vòng lặp có thể hỏng ở những chỗ nào?
- Phác thảo một agent biết dùng công cụ, học từ teacher và nhận reward chung cho cả nhóm. Bạn sẽ đánh giá nó ra sao khi ngân sách token bị khóa cứng?
@body

[[0 meaning]]
.why Agent là một LLM được đặt vào **vòng lặp** với công cụ và môi trường: nghĩ, làm, nhìn kết quả, rồi lại nghĩ. Các khái niệm RL bạn đã học trở nên rất cụ thể ở đây, và cũng khó hơn hẳn. Môi trường không còn đoán trước được như khi nối token, phần thưởng thưa, một quỹ đạo (toàn bộ các lượt từ lúc nhận việc tới lúc xong) có thể dài hàng trăm lượt. Hiểu kiến trúc này, bạn sẽ thấy vì sao Kimi K3 và DeepSeek-V4 phải xây hạ tầng riêng cho agentic RL.
.learn
- Mô tả agent như một MDP và chỉ ra nó khác việc sinh văn bản thuần ở đâu.
- Hiểu mô hình gọi công cụ bằng lệnh có cấu trúc ra sao, và vì sao cần một giao thức chung.
- Biết các cách giữ ngữ cảnh khỏi phình khi quỹ đạo dài.
- Kể được những khó khăn riêng của RL cho agent, kèm cách xử lý đã gặp trong khóa học.
.pre R1.5 (MDP của LLM), A4 (chia công qua nhiều lượt), F7.6 (KV cache).
.next A6 (đánh giá agent), Chương 9.7 (phát lại môi trường), Chương 10.6 (partial rollout), N6 (reasoning).
[[/]]

## A5.1 | ReAct: nghĩ một chút, làm một chút, rồi nhìn kết quả

Bạn hỏi mô hình một câu cần số liệu thật. Nếu chỉ suy luận trong đầu (chain-of-thought thuần), nó dễ nhớ nhầm ở bước đầu, rồi xây các bước sau lên trên chỗ nhầm ấy. **ReAct** (Yao và cộng sự, ICLR 2023) cho mô hình một lối ra: đan xen suy luận với hành động. Mỗi vòng, nó viết một *Thought* để đánh giá tình hình và lên kế hoạch, một *Action* để gọi công cụ hay API, rồi nhận về một *Observation* là kết quả thật. Sau đó vòng lặp chạy tiếp.

:::slow Một vòng trông ra sao?
Khách hỏi: "Cửa hàng còn đủ 5 áo size M không?" Đây là những gì nằm trong ngữ cảnh.

- Thought: mình không biết tồn kho, phải tra.
- Action: `tra_kho("áo M")`
- Observation: `3`
- Thought: chỉ còn 3, thiếu 2, phải báo khách.
- Trả lời: còn 3 áo, thiếu 2.

Mô hình chỉ viết bốn dòng. Dòng Observation do chương trình đứng ngoài chạy hàm rồi dán vào. Với mô hình, tất cả đều là chữ để đọc tiếp.
:::

Hai phần này đỡ cho nhau. Suy luận giúp mô hình sửa kế hoạch khi có tin mới. Hành động đem thông tin thật về, chẳng hạn từ Wikipedia, nên bớt ảo giác và bớt lỗi dây chuyền. Trong bài báo, ReAct vượt các baseline imitation và RL tới 34 điểm phần trăm trên ALFWorld và 10 điểm phần trăm trên WebShop.

Còn để vòng lặp chạy được trong thực tế, bạn cần thêm vài thứ kém hào nhoáng hơn: một bản đặc tả tên và tham số của từng công cụ (tool schema), cách xử lý khi mô hình viết lệnh sai cú pháp hoặc khi lệnh chạy lỗi, và một cách ghi trạng thái đủ gọn để đưa lại vào ngữ cảnh.

[[4 anim]]
% scene=rlloop id=anim-g6-agent-1
.lens ReAct chính là vòng này, với hành động viết bằng chữ và công cụ là công cụ thật.
[[/]]

[[5 conceptlab]]
% model=gae id=g6-agent-lab-1
.lens Giữ nguyên phần thưởng và value, chỉ đổi $\lambda$ và bootstrap mask. Đi ngược từ cuối lên để giải thích vì sao bước đầu quỹ đạo nhận advantage như vậy.
[[/]]

## A5.2 | Toolformer: để mô hình tự tìm ra lúc nào cần công cụ

ReAct dạy mô hình dùng công cụ ngay trong prompt, lúc suy luận. Vậy có thể để mô hình *học* kỹ năng này vào trọng số không, mà không phải thuê người gán nhãn từng chỗ nên gọi công cụ?

**Toolformer** (Schick và cộng sự, Meta, NeurIPS 2023) có một mẹo tự giám sát khá đẹp. Đầu tiên, dùng vài ví dụ mẫu trong prompt để mô hình tự chèn thử các lời gọi API vào văn bản có sẵn. Tiếp theo, chạy thật các lời gọi đó. Rồi đặt một câu hỏi đơn giản cho từng lời gọi: có kết quả này, mô hình đoán các token kế tiếp có dễ hơn không? Lời gọi nào **làm giảm loss** thì giữ, còn lại bỏ. Chẳng hạn trước câu "Dân số thành phố là 1,2 triệu người", kết quả tra dân số làm con số phía sau dễ đoán hẳn, còn kết quả tra lịch thì không.

Cuối cùng, fine-tune mô hình trên phần văn bản đã được chèn thêm như vậy. Nhờ thế mô hình tự học được nên gọi công cụ nào, vào lúc nào, với tham số gì, mà vẫn giữ khả năng ngôn ngữ chung.

:::far Một lời gọi đáng giá bao nhiêu bit?
Gọi $z$ là kết quả công cụ và $y$ là đoạn chữ phía sau. Loss giảm đi khi có $z$ chính là $\log p(y\mid z)-\log p(y)$. Ở IT2, đây là phần mà mỗi cặp $(z,y)$ góp vào thông tin tương hỗ. Toolformer đang giữ những lời gọi mang thông tin về đoạn chữ sắp viết. IT2 cũng nhắc rằng từng số hạng có thể âm: một kết quả lạc đề làm phần sau khó đoán hơn, và lời gọi ấy bị loại.
:::

## A5.3 | Trí nhớ, kế hoạch, và Reflexion

Có công cụ rồi, agent vẫn lặp lại cái sai của lần trước nếu nó không nhớ gì. Vì vậy các agent mạnh thường có nhiều loại trí nhớ: giấy nháp ngắn hạn (scratchpad), ký ức về những lần thử trước (episodic memory), và khả năng tra cứu kho tri thức (retrieval). Nhiều hệ thống còn lập kế hoạch trước rồi mới thực thi, gọi là plan-and-execute.

**Reflexion** (Shinn và cộng sự, NeurIPS 2023) dùng trí nhớ ấy để học từ thất bại. Sau mỗi lần làm hỏng, agent tự viết một đoạn phê bình: mình sai ở đâu, lần sau nên làm gì khác. Đoạn này được cất vào episodic memory và đọc lại ở lần thử kế tiếp. Trọng số của mô hình không hề đổi, nên các tác giả gọi đây là "verbal reinforcement learning", học tăng cường bằng lời.

SD9 đã cho thấy hỏi "bạn có chắc không?" suông thì mô hình có thể sửa đúng thành sai. Reflexion đứng vững hơn khi giữa hai lần thử có tin mới từ môi trường: test nào hỏng, trang nào không mở được. Lời phê bình khi ấy bám vào một sự kiện có thật.

Ví dụ nhỏ dưới đây so cách ấy với việc cứ thử lại độc lập nhiều lần.

[[10 viz]]
% id=agentloop
[[/]]

[[11 code]]
.title Rút kinh nghiệm hay cứ thử lại?
.prompt Best-of-k thử lại độc lập, lần nào cũng thành công với cùng xác suất $p$. Reflexion được mô hình hóa bằng một $p$ tăng dần sau mỗi lần thất bại. Bắt đầu từ $p=0{,}3$, hãy đoán xác suất có ít nhất một lần thành công sau 1, 3 và 5 lần thử của mỗi cách, rồi mới chạy.
.explain Sau 3 lần, best-of-k đạt $0{,}657$ còn Reflexion đạt $0{,}813$. Nhớ rằng việc $p$ tăng sau mỗi thất bại do ta gán sẵn vào mã, nên kết quả này chỉ minh họa cơ chế, chưa đo Reflexion thật. Mỗi vòng Reflexion cũng tốn nhiều tính toán hơn. Bài A6 sẽ so lại hai cách ở **cùng ngân sách**.
[[/]]

[[12 cards2]]
.cards
- ReAct :: Dùng lúc suy luận, qua prompt. Đan xen Thought, Action, Observation. Không đổi trọng số.
- Toolformer :: Fine-tune tự giám sát để biết dùng công cụ. Có đổi trọng số, lấy "loss giảm" làm tín hiệu chọn dữ liệu.
- Reflexion :: Tự phê bình bằng lời sau khi thất bại rồi cất vào trí nhớ. Không đổi trọng số.
[[/]]

## A5.4 | Nhìn agent như một MDP, và chỗ nó khó hơn

Cả ba cách trên dùng được mà không cần RL. Muốn đi tiếp và huấn luyện agent bằng RL, ta phải gọi tên được bốn thành phần quen thuộc của một MDP, khung trạng thái, hành động, phần thưởng ở R1:

- Trạng thái: toàn bộ lịch sử hội thoại, gồm cả suy nghĩ, lệnh gọi công cụ và kết quả trả về.
- Hành động: một lượt sinh của mô hình. Đó có thể là một đoạn suy nghĩ, một lệnh gọi công cụ, hoặc câu trả lời cuối.
- Chuyển trạng thái: *không còn tất định* như ở Bài R1.5. Công cụ, trang web, trình biên dịch có thể trả kết quả khác nhau, có độ trễ, và để lại tác dụng phụ như ghi file hay gửi request.
- Phần thưởng: thường chỉ có ở cuối, khi biết nhiệm vụ xong hay chưa. Đôi khi có thêm vài mốc giữa đường kiểm chứng được.

Dòng đầu tiên là một cách nói gọn. Lịch sử hội thoại chỉ là những gì agent đọc được, còn ổ đĩa hay máy chủ phía sau có nhiều thứ nó không thấy. AG1 sẽ sửa lại chỗ này.

Dòng thứ ba gây ra nhiều rắc rối nhất. Khi sinh văn bản thuần, nối thêm một token thì ta biết chắc trạng thái mới là gì. Với agent, chạy lại cùng một quỹ đạo có thể ra kết quả khác. Nếu một thao tác không idempotent, tức là làm hai lần thì khác làm một lần, chạy lại còn có thể làm hỏng môi trường. Đây là lý do DeepSeek-V4 phải ghi log rồi phát lại kết quả của sandbox (Chương 9.7).

## A5.5 | Gọi công cụ bằng lệnh có cấu trúc

Nếu để mô hình viết lệnh tự do kiểu "tìm giúp tôi thời tiết Hà Nội", chương trình phía sau sẽ phải đoán ý. Các hệ thống hiện nay tránh việc này bằng cách mô tả mỗi công cụ trong một **schema**: tên, mô tả, các tham số và kiểu dữ liệu, thường ở dạng JSON. Mô hình được huấn luyện để sinh lệnh gọi khớp schema, còn hệ thống thực thi rồi đưa kết quả trở lại ngữ cảnh.

Còn một phiền phức nữa: mười ứng dụng với mười công cụ thì ai viết hết các đoạn mã kết nối? Một số giao thức chuẩn ra đời để giải quyết chỗ này. Ví dụ, **Model Context Protocol (MCP)** do Anthropic giới thiệu năm 2024 thống nhất cách mô hình tìm ra và gọi công cụ hay dữ liệu từ các hệ thống bên ngoài.

## A5.6 | Khi ngữ cảnh cứ dài ra mãi

Mỗi kết quả công cụ dán vào là ngữ cảnh dài thêm. Một trang web, một file log hay một file mã có thể dài hàng nghìn token. Sau vài chục lượt, ngữ cảnh chạm giới hạn và KV cache, phần nhớ lại các token đã đọc, chiếm rất nhiều bộ nhớ (Bài F7.6). Có hai cách hay dùng:

- Tóm tắt và cắt bớt: thay đoạn lịch sử cũ bằng bản tóm tắt, và chỉ giữ phần cần thiết của kết quả công cụ dài.
- Bộ nhớ ngoài: ghi kế hoạch, ghi chú và kết quả trung gian ra file hoặc cơ sở dữ liệu, khi nào cần mới đọc lại. Đây chính là trí nhớ ở A5.3 trong hình dạng thực tế.

Khi huấn luyện thì có một điều dễ quên. Nếu ngữ cảnh đã bị nén lúc chạy, policy đã quyết định dựa trên bản nén, nên dữ liệu huấn luyện phải khớp đúng những gì mô hình đã thấy lúc ấy. AG6 dành cả bài cho chuyện này.

## A5.7 | Bốn khó khăn riêng của RL cho agent

Gom lại những gì vừa thấy, ta được bốn chỗ mà vòng RL quen thuộc sẽ vướng khi đem sang agent. Mỗi chỗ đều có một bài hay một chương lo riêng.

[[21 cards2]]
.cards
- Rollout rất dài :: Một quỹ đạo có thể mất từ vài phút tới hàng giờ. Người ta dùng partial rollout (Kimi K3, Chương 10.6) và RL bất đồng bộ để khỏi ngồi chờ.
- Môi trường đắt và khó đoán :: Cần sandbox cách ly, phát lại được (Chương 9.7), và chạy song song hàng nghìn môi trường.
- Chia công qua nhiều lượt :: Một phần thưởng cuối phải giải thích cho hàng trăm lượt (Bài A4.5). Vì thế tín hiệu dày như OPD rất có giá trị.
- Gian lận kiểu agent :: Sửa bài test thay vì sửa mã, hoặc gọi công cụ để "lấy" đáp án. Cần bộ chấm chặt và phải đọc quỹ đạo (Bài B6).
[[/]]

[[22 summary]]
.items
- Agent là một MDP: trạng thái là lịch sử hội thoại, hành động là một lượt sinh, và chuyển trạng thái không còn tất định.
- Mỗi công cụ được mô tả bằng một schema. Giao thức như MCP thống nhất cách kết nối công cụ và dữ liệu.
- Quỹ đạo dài làm ngữ cảnh phình nhanh. Ta tóm tắt, cắt bớt, dùng bộ nhớ ngoài, và giữ dữ liệu huấn luyện khớp với những gì mô hình đã thấy.
- RL cho agent vướng ở bốn chỗ: rollout dài, môi trường đắt và khó đoán, chia công qua nhiều lượt, và gian lận phần thưởng.
[[/]]

[[23 reflist]]
[[/]]

## A5.8 | Học cùng video của Nathan Lambert

Chọn video theo phần bạn đang học. Thử trả lời câu hỏi bên dưới trước khi xem, rồi đối chiếu lại với bài.

[[26 reflist]]
[[/]]

**Xem để** nối ba thứ với nhau: lời gọi công cụ, phần mã điều khiển agent (harness) và vòng hành động. **Tự kiểm tra:** Observation do công cụ trả về có được coi là token hành động của policy không?

## A5.9 | Gọi lại một lệnh: an toàn hay làm hai lần?

A5.4 có nhắc tới thao tác làm hai lần thì khác làm một lần. Đây là lúc nó gây chuyện. Agent gửi lệnh "cộng thêm 1" tới máy chủ. Lệnh đã chạy xong, nhưng câu trả lời bị mất trên đường về. Nếu gửi lại, bộ đếm có thể tăng hai lần. Log phía agent cũng không giúp gì, vì dòng "đã gửi" không cho biết máy chủ đã thực hiện hay chưa.

Cách thường dùng là gắn cho mỗi thao tác một mã riêng, gọi là operation ID. Gửi lại với cùng mã thì an toàn, với điều kiện máy chủ nhận ra mã trùng, và việc ghi nhận mã xảy ra cùng một lúc với chính thao tác đó. Chỉ so tham số thì chưa đủ: hai lệnh giống hệt nhau nhưng mang hai mã khác nhau có thể là hai ý định hoàn toàn hợp lệ.

Chuyện tương tự xảy ra khi khôi phục một agent bị ngắt. Nếu sandbox còn nguyên, ta chỉ cần phát lại các kết quả đã lưu để agent bắt kịp chỗ cũ. Nếu sandbox đã mất, dòng chữ "đã tạo file" trong bản ghi không làm file ấy sống lại, và lệnh sau cần tới nó sẽ hỏng. [DS2](lesson:ds-recovery) tách riêng ba việc này: phát lại bản ghi, dựng lại trạng thái, và xử lý tác dụng phụ ra bên ngoài. Ví dụ DSec trong báo cáo thuộc trường hợp đầu, khi sandbox được giữ lại.

## A5.10 | Ngân sách suy nghĩ đếm những token nào?

"Cho agent 10 nghìn token" nghe rõ ràng, cho tới khi bạn hỏi: đếm token nào? Giới hạn riêng phần suy nghĩ của một lượt khác với giới hạn tổng số token mô hình viết ra qua nhiều vòng gọi công cụ. Tham số của lệnh gọi do policy sinh, nên tính là đầu ra. Kết quả công cụ trả về thì chỉ là phần mô hình đọc vào. Thời gian chờ và phí công cụ lại là loại chi phí khác.

Vì vậy, một nhãn "effort" đặt ở đầu yêu cầu không tự giới hạn tổng số lần gọi công cụ, cũng không bảo đảm agent xong trước hạn. [KC1](lesson:kc-effort-budgets) nói kỹ về cách đếm token và cách đặt ràng buộc. [KC3](lesson:kc-partial-rollouts) phân biệt một yêu cầu đang tạm dừng, một nhóm đã xong, và một lần cập nhật thật. Còn muốn dừng rồi chạy tiếp cho đúng trạng thái và môi trường, bạn vẫn cần các quy ước ở [DS2](lesson:ds-recovery), nhất là khi phiên bản mô hình đổi giữa các vòng.

[[32 quiz]]
.qs
Q: Bạn phát lại đúng chuỗi lệnh cũ của một agent từ cùng điểm xuất phát, nhưng lần này nó đi tới một trạng thái khác. Thành phần nào của MDP gây ra điều đó?
A) Hành động, vì mỗi lượt gồm nhiều token chứ không phải một
*B) Chuyển trạng thái, vì công cụ có thể trả kết quả khác
C) Phần thưởng, vì điểm thường chỉ xuất hiện ở cuối quỹ đạo
D) Trạng thái, vì lịch sử chứa thêm cả kết quả của công cụ
>A) Chuỗi lệnh đã được giữ y nguyên, nên hành động không phải thứ khác đi. Một lượt gồm bao nhiêu token cũng không đổi điều đó.
>C) Điểm chỉ được tính sau khi quỹ đạo đã đi xong. Nó đến muộn thì khó chia công, nhưng không đẩy môi trường sang trạng thái khác.
>D) Lịch sử chỉ ghi lại những gì công cụ trả về. Nguồn gốc của khác biệt là chính công cụ đã trả lời khác đi.
E: Hành động được giữ y nguyên, nên khác biệt phải đến từ phía môi trường: trang web, trình biên dịch, độ trễ, tác dụng phụ. Phần thưởng thưa cũng là một khó khăn của agent, nhưng nó làm ta khó chia công, không làm quỹ đạo rẽ hướng.
S: A5.4

Q: Sau bốn mươi lượt đọc trang web và file log, agent sắp chạm giới hạn ngữ cảnh. Cách nào làm ngữ cảnh gọn lại mà nó vẫn còn dữ kiện để làm tiếp?
A) Bỏ hẳn kết quả công cụ, chỉ giữ lại các lệnh đã gọi
*B) Tóm tắt phần cũ, ghi kết quả trung gian ra file
C) Rút ngắn phần suy nghĩ, giữ nguyên mọi trang đã đọc
D) Dùng KV cache để các token cũ khỏi chiếm ngữ cảnh
>A) Ngữ cảnh gọn thật, nhưng dữ kiện agent vừa tìm được cũng mất theo. Chỉ còn tên lệnh thì nó phải đi đọc lại từ đầu.
>C) Phần chiếm chỗ nhiều nhất là các trang đã đọc, mỗi trang có thể hàng nghìn token. Bớt vài dòng suy nghĩ chẳng thấm vào đâu.
>D) KV cache giúp khỏi tính lại các token cũ. Chúng vẫn nằm trong ngữ cảnh, vẫn tính vào giới hạn và còn chiếm bộ nhớ.
E: Thứ phình nhanh nhất là kết quả công cụ, có khi hàng nghìn token mỗi lượt. Tóm tắt và ghi ra ngoài làm nó gọn lại mà khi cần vẫn tìm lại được. KV cache chỉ giúp khỏi tính lại token cũ, còn chính nó cũng phình theo ngữ cảnh.
S: A5.6

Q: Mô hình nhớ nhầm một con số ngay ở bước đầu. Điều gì cho ReAct cơ hội sửa lỗi ấy, trong khi chain-of-thought thuần thì không?
A) Mỗi vòng viết nhiều Thought rồi chọn câu tốt nhất
*B) Mỗi Action đem về một Observation thật để đối chiếu
C) Toàn bộ kế hoạch được viết xong trước Action đầu tiên
D) Bài học từ lần thất bại trước được cất vào trí nhớ
>A) Nhiều Thought cùng sinh từ một trí nhớ sai thì dễ sai giống nhau. ReAct cũng không có bước chọn này, nó dựa vào kết quả từ bên ngoài.
>C) Đó là plan-and-execute. Kế hoạch viết xong trước khi có số liệu thật thì con số nhớ nhầm nằm luôn trong kế hoạch.
>D) Bạn đang nghĩ tới Reflexion, học từ lần thử trước sang lần sau. Câu hỏi này nói về việc sửa ngay trong một lần chạy.
E: Sau mỗi hành động, kết quả thật quay về ngữ cảnh, nên Thought kế tiếp có cái để so và sửa. Cất bài học từ lần thử trước là ý của Reflexion, nó làm việc giữa các lần thử chứ không phải trong một lần.
S: A5.1

Q: Toolformer chèn thử một lời gọi API vào giữa đoạn văn rồi chạy thật. Khi nào lời gọi này được giữ lại để fine-tune?
A) Khi người gán nhãn xác nhận chỗ đó nên gọi công cụ
*B) Khi có kết quả của nó, loss ở các token kế tiếp giảm
C) Khi lời gọi chạy không lỗi và trả về đúng định dạng
D) Khi reward model chấm đoạn mới cao hơn đoạn gốc
>A) Toolformer muốn tránh đúng việc thuê người gán nhãn này. Nó để phần chữ phía sau lời gọi tự làm giám khảo.
>C) Chạy được chỉ là điều kiện tối thiểu. Tra lịch ở giữa đoạn văn về nấu ăn vẫn chạy êm mà chẳng giúp đoán chữ nào phía sau.
>D) Ở đây không có reward model nào. Thước đo là loss của chính mô hình ngôn ngữ trên các token kế tiếp.
E: Tiêu chí là các token kế tiếp có dễ đoán hơn không, nên chính văn bản có sẵn làm người chấm. Chạy không lỗi thì chưa đủ: một lời gọi hợp lệ vẫn có thể chẳng giúp gì cho phần chữ phía sau.
S: A5.2

Q: Một agent Reflexion làm hỏng lần đầu, tới lần thứ ba thì làm được. Cái gì đã thay đổi giữa các lần thử?
A) Trọng số, vì mỗi lần hỏng là một bước cập nhật nhỏ
*B) Ngữ cảnh, vì nó đọc lại lời phê bình đã cất
C) Môi trường, vì nhiệm vụ được đặt lại dễ dần
D) Bộ công cụ, vì nó thêm công cụ sau mỗi lần hỏng
>A) Cụm "verbal reinforcement learning" dễ gợi ra bước cập nhật, nhưng Reflexion không tính gradient nào. Trọng số ở lần ba vẫn như lần đầu.
>C) Nhiệm vụ vẫn là nhiệm vụ cũ, không dễ đi. Nếu môi trường tự dễ dần thì ta chẳng cần lời phê bình nào.
>D) Thêm công cụ không nằm trong cách làm này. Thứ được thêm là một đoạn chữ nói mình đã sai ở đâu.
E: Bài học được viết thành lời, cất vào episodic memory rồi đọc lại. Tên gọi "verbal reinforcement learning" dễ làm ta tưởng có cập nhật trọng số, nhưng trọng số vẫn đứng yên.
S: A5.3

[[/]]
