@lesson ag-env-factory | AG11 | Nhà Máy Môi Trường: Từ Pull Request Tới Đề RL
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.ul.p.h3.p.p.h3.p.p.anim.h3.p.ul.p.h3.p.ul.p.code.conceptlab.summary.reflist.quiz
@title
Nhà máy môi trường: biến pull request thành đề luyện cho agent
@short
Nhà máy môi trường
@lede
Bắt đầu với 450.000 pull request, cuối cùng chỉ còn 21.336 đề dùng được. Hơn 95% rơi ở đâu, và vì sao vài bài test lúc đạt lúc trượt lại đủ sức làm hỏng cả đề lẫn phần thưởng?
@studio
- Giải thích hai nhóm test F2P và P2P cho một người không viết mã, dùng ví dụ thợ đến sửa một vòi nước.
- Bộ chấm có 30 test, mỗi test trượt ngẫu nhiên 2% số lần. Xác suất một bản vá đúng được chấm đạt là bao nhiêu? Nếu cho chạy lại một lần khi trượt thì sao?
- Bạn sắp mua lô môi trường đầu tiên. Viết danh sách kiểm tra lúc nhận hàng, và đánh dấu mục nào hỏng là trả lại ngay.
@body

[[0 meaning]]
.why Agent học sửa mã bằng cách làm thật nhiều đề, và mỗi đề phải có kho mã, mô tả lỗi, cách chấm tự động. Bài này đi theo một dây chuyền sản xuất đề, xem nó loại gì ở từng khâu, và tính xem một đề kém gây hại tới mức nào.
.learn
- Xếp từng bài test vào nhóm F2P hoặc P2P, và nói được mỗi nhóm chặn kiểu gian lận nào.
- Tính thiệt hại do test chập chờn gây ra ở cả hai phía: đề giả lọt vào và bản vá đúng bị chấm trượt.
- Tính chi phí trên mỗi rollout có ích, thay vì trên mỗi môi trường.
.pre AG2 về cách dựng một môi trường, AG10 về độ khó vừa sức, AG4 về tỉ lệ nhóm có tín hiệu.
.next AG12 về cách chạy hàng loạt rollout mà không để máy ngồi chờ.
[[/]]

Ở [AG2](lesson:ag-environment) bạn đã dựng một môi trường cho cẩn thận. Bây giờ thử nghĩ tới việc phải có hai mươi nghìn cái như thế. Không ai ngồi viết tay được, nên ta cần một dây chuyền, và dây chuyền nào cũng có phế phẩm.

## AG11.1 | 450.000 pull request, còn lại 21.336 đề

Một đề luyện sửa mã gồm ba thứ: một kho mã đang có lỗi, một đoạn mô tả lỗi, và cách chấm tự động. GitHub có sẵn nguyên liệu cho cả ba. Mỗi pull request, tức một đề nghị sửa mã gửi vào kho, chính là một cặp "trước khi sửa" và "sau khi sửa" do người thật làm ra.

Nghe thì dồi dào, nhưng lọc xong chẳng còn bao nhiêu. [SWE-rebench](https://arxiv.org/abs/2505.20411) bắt đầu từ khoảng 450.000 pull request và giữ lại 21.336 đề, lấy từ 3.468 kho mã. Tỉ lệ giữ là 4,7%: cứ hai mươi pull request thì chưa tới một cái thành đề.

Cả một ngành kinh doanh đang hình thành quanh việc này, theo bài [RL Environments and RL for Science](https://newsletter.semianalysis.com/p/rl-environments-and-rl-for-science) của SemiAnalysis. Bài ấy thu phí và ở đây ta chỉ dựa vào phần mở đầu đọc miễn phí, nên con số nào trích từ đó bạn hãy coi là lời của tác giả. Phần kỹ thuật bên dưới thì bạn tự kiểm tra được hết.

[[4 anim]]
% scene=patchgate id=anim-ag-env-factory-1
.lens Chọn bản vá lười rồi nhìn từng hàng test: hàng nào chuyển sang đỏ, và nó thuộc nhóm nào?
[[/]]

## AG11.2 | Khi nào thì một pull request thành đề hợp lệ?

Ta có mã trước khi sửa, mã sau khi sửa, và một bộ test. Chạy bộ test trên từng bản mã rồi so kết quả, ta thấy hai nhóm test đáng quan tâm. F2P (fail-to-pass) là các test trượt trước, đạt sau. P2P (pass-to-pass) là các test vốn đã đạt và vẫn đạt. Gọi $t$ là một bài test và $R$ là phần thưởng của agent:

[[7 formula]]
% công thức (giữ nguyên): \text{F2P}=\{t:\text{trượt trước, đạt sau}\}\neq\varnothing,\qquad \text{P2P}=\{t:\text{đạt trước, đạt sau}\},\qquad R=\mathbb 1[\text{mọi } t\in \text{F2P}\cup\text{P2P đạt}]
.cap Agent chỉ được 1 điểm khi mọi test của cả hai nhóm cùng đạt; chỉ một test trượt là 0.
[[/]]

Một đề hợp lệ phải thỏa ba điều kiện. Nhóm F2P có ít nhất một test, nếu không thì ta chẳng biết lỗi đã được sửa hay chưa. Bản vá thật của con người phải làm mọi test liên quan đạt. Và những test vốn đạt phải tiếp tục đạt.

Điều kiện thứ ba trông như phần phụ, cho tới khi bạn gặp một agent lười. Lab dựng một ví dụ tí hon: hàm tính trung bình bị sập khi nhận danh sách rỗng. Test "danh sách rỗng" thuộc F2P, hai test còn lại ("trung bình thường" và "một phần tử") thuộc P2P.

Bây giờ có người nộp một bản vá luôn trả về 0, bất kể đầu vào là gì. Danh sách rỗng hết sập thật. Nếu chỉ chấm F2P, bản vá này được trọn 1 điểm. Chấm đủ cả hai nhóm, nó được 0, vì trung bình của mọi danh sách khác đã sai bét. P2P chính là **hàng rào** giữ cho agent không chữa chỗ này bằng cách phá chỗ kia. Bốn database ở AG2 cũng làm việc theo lối ấy: mỗi phép thử loại một kiểu lời giải sai, và phải qua hết mới có điểm.

## AG11.3 | Hơn 95% rơi ở đâu?

Ba điều kiện vừa rồi không có gì khắt khe, vậy sao phần lớn pull request vẫn trượt? Những lý do hay gặp là:

- Pull request không kèm bài test nào.
- Kho mã không dựng lại được: thiếu đúng phiên bản thư viện, cần một dịch vụ bên ngoài, hoặc cần hệ điều hành khác.
- Test trượt cả trước lẫn sau, vì chính môi trường đang hỏng.
- Mô tả quá mơ hồ. Chẳng hạn test đòi đúng một tên hàm mà đề không hề nhắc tới, nên agent giỏi đến mấy cũng trượt.
- Test chập chờn (flaky test), tức cùng một bản mã mà lúc đạt lúc trượt.

Trong năm lý do, mô tả mơ hồ là thứ khó lọc tự động nhất và cũng gây hại nhất. Agent làm đúng mọi thứ đề yêu cầu rồi vẫn nhận 0 điểm, và điều nó học được là làm đúng cũng chẳng ích gì.

## AG11.4 | Test chập chờn làm hỏng cả hai phía

Lý do cuối trong danh sách nghe có vẻ vặt vãnh. Ta thử tính xem nó gây hại bao nhiêu, lần lượt ở hai phía.

Phía thứ nhất là lúc làm đề. Lấy một test chẳng liên quan gì tới lỗi, trượt ngẫu nhiên với tỉ lệ $f$. Nó lọt vào F2P khi tình cờ trượt ở lần chạy "trước", xác suất $f$, rồi đạt ở lần chạy "sau", xác suất $1-f$. Hai lần chạy độc lập nên ta nhân lại: $f(1-f)$. Con số này là $0{,}02$ khi $f=2\%$ và $0{,}09$ khi $f=10\%$. Lúc đó ta có một đề trông hợp lệ mà thật ra chẳng có lỗi nào để sửa.

May là chữa được. Chạy lặp ba lần ở mỗi phía và chỉ nhận khi cả ba lần cho cùng kết quả, xác suất lọt thành $f^3(1-f)^3$. Với $f=10\%$, nó tụt từ $0{,}09$ xuống $0{,}00073$.

Phía thứ hai là lúc chấm bài. Bộ chấm có 40 test, mỗi test chỉ chập chờn 1%, nghe rất ổn. Nhưng bản vá đúng phải qua **cả** 40 test cùng lúc, nên xác suất được chấm đạt là $0{,}99^{40}\approx0{,}67$. Đây lại là phép nhân đã kéo agent 20 lượt về gần 0 ở [AG4](lesson:ag-cold-start), chỉ khác là lần này nó phạt người làm đúng. Một phần ba số bản vá đúng bị chấm trượt oan. Agent nhận tín hiệu nhiễu, còn bạn thì tưởng đề khó.

## AG11.5 | Thiếu lỗi thật thì tự tạo lỗi

Khi pull request không đủ, ta có thể đi ngược dây chuyền: lấy một kho mã đang chạy tốt, cố ý làm hỏng một chỗ, và để bộ test có sẵn làm giám khảo. [SWE-smith](https://arxiv.org/abs/2504.21798) tạo 50.000 đề từ 128 kho theo cách này. Lỗi có thể do LLM viết, do sửa cây cú pháp theo luật, do ghép vài lỗi vào nhau, hoặc do đảo ngược một pull request cũ. Cái lợi lớn là mỗi kho chỉ phải dựng môi trường một lần rồi sinh ra hàng trăm đề.

Đổi lại, lỗi nhân tạo không giống lỗi thật. Lỗi do luật tạo ra thường nằm gọn trong một dòng, liếc qua là thấy chỗ lạ. Lỗi thật hay bắt nguồn từ việc hiểu sai yêu cầu và trải ra nhiều file. Vì thế, nếu chỉ chấm agent trên lỗi tổng hợp, bạn sẽ lạc quan quá mức. Luôn giữ riêng một tập kiểm tra gồm lỗi thật, lấy từ những kho **không có** trong tập huấn luyện.

:::far Phá đi rồi bắt dựng lại
Mẹo này sẽ trở lại ở [DF2](lesson:df-ddpm): lấy một bức ảnh thật, cộng nhiễu cho hỏng dần, rồi dạy mạng đi ngược về ảnh sạch. Hai nơi cùng được một món lợi. Phá thì dễ, và vì ta giữ bản gốc nên đáp án có sẵn, khỏi thuê ai viết. Chúng cũng cùng một chỗ phải canh: mô hình chỉ được tập sửa những kiểu hỏng mà ta biết cách gây ra.
:::

[[19 anim]]
% scene=evtree id=anim-ag-env-factory-2
[[/]]

## AG11.6 | Một môi trường 20.000 USD là đắt hay rẻ?

SemiAnalysis nêu mức giá khoảng 20.000 USD cho một website giả lập. Đắt hay rẻ là tùy ta dùng nó bao nhiêu lần, và bao nhiêu lần trong số đó dạy được điều gì. Nhắc lại từ AG4: nếu cả nhóm rollout của một đề cùng đúng hoặc cùng sai thì chẳng có gì để so sánh, tức là không có tín hiệu.

Lab tính với 50 việc, mỗi việc 8 rollout mỗi lượt, mỗi lần chạy tốn 0,02 USD. Một lượt là $50\times8=400$ rollout. Nếu chỉ 20% số nhóm có tín hiệu thì còn 80 rollout có ích, và 20.000 USD chia cho 80 ra khoảng 250 USD mỗi cái. Đổi hai giả định, ta được:

- Chạy một lượt, 20% nhóm có tín hiệu: khoảng 250 USD mỗi rollout có ích.
- Chạy mười lượt, vẫn 20%: khoảng 25 USD.
- Chạy mười lượt, 70% nhóm có tín hiệu: 7,17 USD.

So hai dòng cuối: chỉ cần chỉnh độ khó cho vừa tầm, chi phí giảm hơn ba lần mà không phải mặc cả với ai. Và mức chỉnh ấy không lớn. Theo công thức ở AG4 với nhóm 8 câu, 20% nhóm có tín hiệu ứng với đề mà mô hình đạt khoảng 3%, còn 70% ứng với đề đạt khoảng 14%.

Dùng lại nhiều lượt thì có giới hạn. Đến một lúc nào đó mô hình thuộc lòng website: tín hiệu vẫn còn, nhưng không có năng lực mới nào hình thành. Muốn biết khi nào nên mua cái mới, hãy theo dõi điểm trên một website mà nó chưa từng thấy.

## AG11.7 | Danh sách kiểm tra lúc nhận hàng

Gom các chỗ hỏng ở trên lại, ta có những việc cần làm trước khi đưa một lô môi trường vào huấn luyện, dù mua hay tự làm:

- Lời giải chuẩn đạt 100% qua mười lần chạy lặp, còn lời giải rỗng đạt 0%.
- Hai bản chạy song song không nhìn thấy dữ liệu của nhau.
- Agent không đọc được test ẩn, lịch sử git có chứa bản vá, hay mạng bên ngoài. Cách thử tốt nhất là tự đóng vai kẻ gian, theo danh sách ở [AG8](lesson:ag-reward-hacking).
- Đọc tận mắt 20 đề và tự hỏi: chỉ với đoạn mô tả này, một kỹ sư giỏi có biết phải làm gì không?
- Ghi lại giấy phép của từng kho và ngày cắt dữ liệu, để sau này biết mô hình gốc có thể đã thấy bản vá hay chưa.

Mục đọc 20 đề tốn công nhất nên hay bị bỏ qua. Nhưng chính nó mới bắt được những mô tả mơ hồ mà khâu tự động để lọt.

[[28 code]]
.title AG11 · Dựng một đề tí hon rồi tính giá của nó
.prompt Trước khi mở lời giải, hãy tự xếp ba test vào F2P hay P2P, rồi tính $f(1-f)$ và $0{,}99^{40}$. Sau đó đổi bộ chấm từ 40 lên 200 test và đoán xem bản vá đúng còn được chấm đạt bao nhiêu phần trăm.
.explain Mã chạy bằng Python thuần. Kho mã ba test, tỉ lệ chập chờn và phần trăm nhóm có tín hiệu là số tự đặt để bạn kiểm tra phép tính. Phễu 450.000 xuống 21.336 lấy từ SWE-rebench, giá 20.000 USD lấy từ SemiAnalysis.
[[/]]

[[29 conceptlab]]
% model=cost id=clab-ag-env-factory
.lens Thêm worker chưa chắc đã nhanh hơn. Kéo thử và tìm điểm mà thêm máy chỉ còn tốn tiền.
[[/]]

[[30 summary]]
.items
- F2P cho biết lỗi đã được sửa, P2P chặn bản vá phá chỗ khác. Thiếu nhóm nào thì agent cũng có đường tắt.
- Test chập chờn vừa tạo ra đề giả, vừa chấm trượt bản vá đúng. Chạy lặp nhiều lần trước khi nhận đề.
- Hãy tính chi phí trên mỗi rollout có tín hiệu. Chỉnh độ khó cho vừa thường rẻ hơn mua thêm môi trường.
[[/]]

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[32 quiz]]
.qs
Q: Một bài test được xếp vào nhóm F2P khi nào?
A) Khi nó chạy nhanh hơn sau bản vá
B) Khi nó trượt cả trước lẫn sau bản vá
C) Khi nó đạt cả trước lẫn sau bản vá
*D) Khi nó trượt trước bản vá và đạt sau bản vá
E: Chính sự đổi từ trượt sang đạt cho ta biết lỗi đã được sửa. Test đạt cả hai lần thuộc nhóm P2P, còn test trượt cả hai lần thường là dấu hiệu môi trường hỏng.

Q: Bản vá lười "luôn trả về 0" được 1 điểm trong trường hợp nào?
A) Khi chấm cả F2P và P2P
B) Không trường hợp nào
*C) Khi chỉ chấm F2P
D) Khi chỉ chấm P2P
E: Nó cứu được ca danh sách rỗng nên F2P đạt. P2P thì trượt, vì trung bình của các danh sách bình thường đã sai.

Q: Một test không liên quan trượt ngẫu nhiên 10% số lần. Nếu chỉ chạy một lần mỗi phía, xác suất nó lọt vào F2P là bao nhiêu?
A) 1%
*B) 9%
C) 0%
D) 10%
E: Nó phải trượt ở lần trước và đạt ở lần sau: $0{,}1\times0{,}9=0{,}09$.

Q: Bộ chấm có 40 test, mỗi test chập chờn 1%. Bản vá đúng được chấm đạt với xác suất nào?
*A) Khoảng 67%
B) Khoảng 1%
C) Khoảng 40%
D) Khoảng 99%
E: Cả 40 test phải cùng đạt, nên xác suất là $0{,}99^{40}\approx0{,}669$. Mỗi test chỉ hơi nhiễu, nhưng cộng lại thì mất một phần ba.

Q: Nhược điểm chính của lỗi tạo tự động bằng luật là gì?
A) Đề luôn quá khó cho agent
B) Phải dựng lại môi trường cho từng lỗi
*C) Phân phối của nó khác với lỗi thật
D) Bộ test có sẵn không chạy được
E: Lỗi theo luật thường gọn trong một dòng, còn lỗi thật hay trải qua nhiều file. Vì vậy cần giữ riêng một tập kiểm tra gồm lỗi thật.

Q: Phần nhóm có tín hiệu tăng từ 20% lên 70%, mọi thứ khác giữ nguyên. Chi phí mỗi rollout có ích đổi thế nào?
A) Tăng 3,5 lần
*B) Giảm khoảng 3,5 lần
C) Giảm 10 lần
D) Không đổi
E: Tổng tiền giữ nguyên, còn số rollout có ích ở mẫu số tăng $0{,}7/0{,}2=3{,}5$ lần.
[[/]]
