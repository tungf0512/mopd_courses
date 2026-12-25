@lesson cl-kmeans | CL1 | K-means: Objective, Hình học, Lloyd Steps & Giới hạn
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.quiz
@title
K-means: chia nhóm bằng khoảng cách, và những gì khoảng cách không biết
@short
K-means và hình học chia nhóm
@lede
Bốn điểm nằm ở 0, 2, 8 và 10. Mắt bạn thấy ngay hai nhóm. Làm sao để máy cũng thấy, và khi nào thì cái máy "thấy" lại không phải điều bạn cần?
@studio
- Giải thích cho một người chưa học ML: vì sao "ai gần tâm nào thì theo tâm ấy" rồi "dời tâm về giữa nhóm" không bao giờ làm tổng bình phương khoảng cách tăng lên?
- Tính tay một vòng cho bốn điểm 0, 2, 8, 10 để thấy tổng giảm từ 8 xuống 4. Rồi thêm một tâm không có điểm nào theo, và nói rõ bạn xử lý nó ra sao.
- Tự nghĩ ra một tập dữ liệu, hoặc một cách đổi đơn vị đo, khiến K-means chia nhóm trái ý bạn. Bạn sẽ dùng cách đánh giá nào để phát hiện chuyện đó?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why K-means là một trong những thuật toán đơn giản nhất của ML, đủ nhỏ để tính trọn một vòng bằng tay. Nhờ vậy ta thấy rõ một chuyện lặp lại suốt khóa học: thuật toán chỉ làm đúng điều hàm mục tiêu đòi hỏi, còn hàm ấy có đúng ý ta hay không là việc của ta.
.learn
- Viết hàm mục tiêu, giải thích hai bước gán điểm và dời tâm, kể cả khi có nhóm rỗng.
- Cài thuật toán Lloyd bằng NumPy, đọc quá trình giảm và phân biệt nghiệm tốt cục bộ với nghiệm tốt nhất.
- Phân tích ảnh hưởng của đơn vị đo, điểm cách đều hai tâm và điểm ngoại lai.
- Phân biệt K-means với Gaussian mixture và với router học được trong MoE hay MOPD.
.pre B1 cho độ dài vector, tức cách đo khoảng cách. N1 cho thói quen viết hàm mục tiêu trước rồi mới chọn thuật toán. B7 cho phép đạo hàm giúp bạn suy ra vì sao tâm mới là trung bình.
.next CL2 cho mỗi điểm thuộc về nhiều nhóm cùng lúc, mỗi nhóm một phần. B5 và MR4 cho thấy việc định tuyến có mục tiêu khác với chia nhóm.
[[/]]

## CL1.1 | Khi không ai dán nhãn cho bạn

Ở các bài trước, dữ liệu thường đi kèm đáp án. Lần này bạn chỉ có một đống điểm. K-means đặt ra một câu hỏi hẹp: cho trước số nhóm $K$, hãy đặt $K$ cái tâm và cho mỗi điểm theo một tâm, sao cho tổng *bình phương khoảng cách* từ các điểm tới tâm của chúng nhỏ nhất. Với bốn điểm 0, 2, 8, 10 và $K=2$, ta đoán một tâm sẽ ở gần 1, một tâm ở gần 9.

Ta đoán được là nhờ các con số ấy đã nằm trên cùng một thước đo. Thử đổi bài toán: mỗi người có tuổi và thu nhập tính bằng đồng. Chênh nhau 30 tuổi là rất nhiều, nhưng so với chênh nhau vài triệu đồng thì con số 30 chẳng là gì, và khoảng cách sẽ gần như chỉ nhìn vào thu nhập. K-means không biết điều gì quan trọng với bạn. Nó chỉ biết khoảng cách trên những con số bạn đưa, nên trước khi chạy hãy trả lời: mỗi điểm là cái gì, được biểu diễn bằng số nào, đo khoảng cách ra sao, và chia nhóm để làm gì.

[[5 anim]]
% scene=kmeans id=anim-cl-kmeans-1
.lens Hai việc luân phiên: mỗi điểm chọn tâm gần nhất, rồi mỗi tâm dời về trung bình của nhóm mình. Bước nào làm tâm di chuyển, bước nào làm điểm đổi màu?
[[/]]

[[6 conceptlab]]
% model=kmeans id=cl-kmeans-lab-1
.lens Đổi vị trí ban đầu của hai tâm rồi chạy một vòng trên cùng bốn điểm. Có chỗ đặt nào khiến kết quả sau một vòng tệ hơn hẳn không?
[[/]]

## CL1.2 | Viết câu hỏi thành công thức, rồi chạy thử một vòng

Gọi $x_i$ là điểm thứ $i$, một vector $D$ chiều. Gọi $\mu_k$ là tâm thứ $k$, và $c_i\in\{0,\dots,K-1\}$ là số hiệu nhóm mà điểm $i$ đi theo. Ta cần chọn hai thứ rất khác nhau: $c$ là những lựa chọn rời rạc, còn $\mu$ là những vị trí có thể xê dịch liên tục. Tổng cần làm nhỏ là:

[[9 formula]]
% công thức (giữ nguyên): J(c,\mu)=\sum_{i=1}^{N}\|x_i-\mu_{c_i}\|_2^2
.cap Mỗi điểm góp bình phương khoảng cách tới tâm của nhóm mình. Không có xác suất nào trong công thức này.
[[/]]

Đặt hai tâm ban đầu ở 0 và 8. Bước một, mỗi điểm chọn tâm gần nhất: 0 và 2 theo tâm thứ nhất, 8 và 10 theo tâm thứ hai. Tổng là $0^2+2^2+0^2+2^2=8$. Bước hai, giữ nguyên nhóm và dời mỗi tâm về trung bình: hai tâm mới là 1 và 9. Tổng còn $1+1+1+1=4$. Cho các điểm chọn lại lần nữa thì không ai đổi nhóm, và thuật toán dừng. Tất cả chỉ có thế, và cách làm này được gọi là **thuật toán Lloyd**.

Để ý rằng tên nhóm là do ta đánh số. Đổi nhóm 0 thành nhóm 1 và ngược lại thì tổng $J$ vẫn y nguyên. Đây là điểm khác với bài toán phân loại, nơi mỗi nhãn có một ý nghĩa cho trước.

## CL1.3 | Vì sao tổng chỉ giảm chứ không tăng?

Hãy xét từng bước một. Khi các tâm đứng yên, mỗi điểm chuyển sang tâm gần nhất, nên phần đóng góp của nó không thể lớn hơn trước. Khi các nhóm đứng yên, ta hỏi: đặt tâm ở đâu thì tổng bình phương khoảng cách trong nhóm nhỏ nhất? Lấy đạo hàm theo $\mu$ rồi cho bằng 0, ta được $2\sum_i(\mu-x_i)=0$. Nhóm có $n$ điểm thì đó là $n\mu=\sum_ix_i$, tức $\mu$ bằng tổng chia cho số điểm, đúng là trung bình cộng.

:::slow Sao lại là trung bình mà không phải chỗ khác?
Lấy nhóm $\{8,10\}$ rồi thử đặt tâm. Ở $8$, tổng là $0+4=4$. Ở $10$ cũng là $4$. Ở $9$, tổng là $1+1=2$. Bình phương phạt khoảng cách dài rất nặng: đang ở $8$ mà nhích sang phải một chút, điểm $8$ mất rất ít còn điểm $10$ được lợi nhiều. Cứ thế ta còn muốn nhích, cho tới khi các độ lệch hai bên triệt tiêu nhau, $(8-9)+(10-9)=0$.
:::

Bước nào cũng chỉ có thể giữ nguyên hoặc làm giảm $J$, nên cả quá trình không bao giờ đi lên, nếu bỏ qua lỗi làm tròn.

Dù vậy, đi xuống mãi vẫn có thể dừng ở lưng chừng. Lấy bốn đỉnh của một hình chữ nhật nằm ngang: $(0,0)$, $(0,1)$, $(3,0)$, $(3,1)$. Đặt hai tâm ở $(1{,}5;\,0)$ và $(1{,}5;\,1)$. Hai điểm dưới theo tâm dưới, hai điểm trên theo tâm trên, trung bình của mỗi nhóm trùng luôn với tâm, thế là thuật toán dừng ngay với $J=4\times1{,}5^2=9$. Trong khi đó, chia theo bên trái và bên phải chỉ tốn $J=4\times0{,}5^2=1$. Thuật toán mắc kẹt vì mỗi lần nó chỉ sửa một thứ, hoặc nhóm hoặc tâm.

Bởi vậy người ta chạy nhiều lần với các chỗ đặt tâm khác nhau. Khi báo cáo, hãy ghi rõ số lần chạy và điều kiện dừng: dừng vì không điểm nào đổi nhóm, vì tâm gần như đứng yên, hay chỉ vì hết số vòng? Một chữ "converged" in ra màn hình không cho biết điều đó.

:::far Nhịp hai bước này còn trở lại
Giữ một nửa, tối ưu nửa kia, rồi đổi vai: EM ở CL2 đi đúng nhịp ấy, và policy iteration ở R6.2 cũng vậy, với "chấm điểm policy" rồi "sửa policy". Cả ba đều không thụt lùi, miễn mỗi nửa được làm đúng. Khác ở chỗ dừng. Với bảng giá trị chính xác và hữu hạn trạng thái, policy iteration dừng ở policy tốt nhất, còn K-means và EM có thể kẹt. Trước khi tới R6, thử đoán xem bài toán kia có gì mà bài này thiếu.
:::

## CL1.4 | Nhóm rỗng và điểm đứng chính giữa

Mô tả thuật toán thì gọn, đến lúc viết mã mới thấy có hai chỗ chưa ai quyết định. Chỗ thứ nhất: một tâm không có điểm nào theo thì trung bình của nó là $0/0$. Lab chọn cách giữ nguyên tâm ấy. Nhóm rỗng không góp gì vào $J$, nên để tâm đứng yên không làm tổng tăng, và lập luận ở CL1.3 vẫn đúng. Có người chọn cách khác, chẳng hạn ném tâm rỗng tới một điểm ngẫu nhiên. Làm vậy cũng được, nhưng bạn phải xem lại lập luận kia còn dùng được không.

Chỗ thứ hai: một điểm cách đều hai tâm thì theo ai? Theo bên nào tổng cũng bằng nhau. Lab dùng `argmin`, lấy tâm có số hiệu nhỏ hơn, nhờ thế lần nào chạy cũng ra một kết quả. Hai chi tiết này giải thích vì sao hai thư viện có thể cho nhãn khác nhau trên cùng dữ liệu. Khi so sánh, hãy ghép lại tên nhóm cho khớp rồi mới so cách chia, so giá trị $J$ và quy tắc xử lý khi hòa. Đừng so thẳng các số hiệu nhóm.

## CL1.5 | Đổi đơn vị là đổi luôn bài toán

Nhân một đặc trưng với 100, chẳng hạn đổi mét sang centimet, thì phần đóng góp của nó vào bình phương khoảng cách tăng 10.000 lần. Dữ liệu ngoài đời vẫn vậy, nhưng cách chia nhóm có thể khác hẳn. Ở N1.5, chuẩn hóa đặc trưng chỉ giúp gradient descent đi nhanh hơn, còn đường thẳng khớp nhất vẫn cho cùng dự đoán. Ở đây nó đổi cả đáp án, vì nó quyết định đặc trưng nào có tiếng nói.

Khi chuẩn hóa, hãy tính trung bình và độ lệch chuẩn trên phần dữ liệu dùng để học, rồi áp dụng đúng phép biến đổi ấy cho phần dữ liệu đánh giá. Nếu tính trên tất cả, bạn đã để lộ thông tin của phần đánh giá.

Có những phép biến đổi vô hại. Dời hay xoay toàn bộ các điểm và các tâm thì mọi khoảng cách giữ nguyên, còn co giãn từng trục khác nhau thì không. Với embedding, nhiều người muốn dùng cosine thay cho khoảng cách Euclid. Khi các vector dài ngắn khác nhau, tâm gần nhất theo hai cách đo có thể là hai tâm khác nhau. Đó là một bài toán khác, có tên là spherical clustering, với hàm mục tiêu và bước dời tâm riêng. Bạn không thể chỉ thay một dòng tính khoảng cách rồi mang theo mọi lập luận ở CL1.3.

## CL1.6 | Chọn $K$ bằng cách nào, và khi nào thì nên bỏ cuộc?

Câu hỏi hay gặp nhất: lấy $K$ bằng mấy? Phản xạ tự nhiên là thử nhiều giá trị rồi chọn $J$ nhỏ nhất. Cách này luôn chọn $K$ lớn nhất, vì thêm một tâm thì nghiệm tốt nhất chỉ có thể tốt lên hoặc giữ nguyên. Cho mỗi điểm một tâm riêng thì $J=0$, và bạn chẳng học được gì. $J$ ở đây giống sai số huấn luyện ở B3: mô hình càng linh hoạt thì con số ấy càng nhỏ, bất kể nó học được gì. Muốn chọn $K$, phải có thêm một tiêu chí ở bên ngoài: phạt độ phức tạp, hoặc xem nhóm có giúp ích cho việc bạn định làm không.

Chọn chỗ đặt tâm ban đầu cũng vậy. Lấy vài điểm dữ liệu làm tâm rồi chạy nhiều lần là một khởi đầu ổn, nhưng lần chạy có $J$ thấp nhất chưa chắc là lần hữu ích nhất.

Cũng có những hình dạng mà K-means không hợp, dù chọn $K$ khéo tới đâu. Bình phương khoảng cách phạt rất nặng những điểm ở xa, nên một điểm ngoại lai đủ sức kéo cả tâm đi. Mỗi nhóm luôn là vùng "gần tâm này nhất", nên hai vành tròn lồng nhau, một dải cong, hay hai nhóm đông thưa rất khác nhau đều dễ bị chia sai. Hãy vẽ thử hai vành tròn ra giấy và đoán K-means sẽ cắt chúng ở đâu. Thuật toán khác có thể hợp hơn ở đó và kém hơn ở chỗ khác. Điều cần xét là hàm mục tiêu có khớp với hình dạng dữ liệu và câu hỏi của bạn không.

## CL1.7 | Từ gán cứng tới gán mềm

Trong K-means, một điểm chỉ thuộc đúng một nhóm, kể cả khi nó nằm gần như chính giữa. CL2 sẽ nới điều đó bằng Gaussian mixture: mỗi điểm thuộc về từng nhóm với một tỉ lệ, tính từ tỉ trọng, tâm và độ rộng của nhóm. Hai cách gặp nhau trong một trường hợp giới hạn, khi mọi nhóm cùng độ rộng và độ rộng ấy co về 0; CL2.3 sẽ thử bằng số.

Riêng K-means thì không ước lượng độ rộng và cũng không cho ra xác suất. Khoảng cách từ một điểm tới tâm chưa phải là độ tin cậy. Nếu bạn định dùng nhóm để quyết định câu hỏi nào gửi cho teacher nào, vẫn phải đo xem cách gửi ấy có làm kết quả tốt hơn không.

Nhìn sang MoE, bạn sẽ thấy router cũng "chia token cho các nhóm", và rất dễ nghĩ hai thứ là một. Khác nhau ở mục tiêu: router được học cùng các expert để giảm loss của tác vụ, có thể kèm giới hạn sức chứa hay khoản phạt lệch tải, trong khi K-means chỉ quan tâm khoảng cách. Khi gặp một cách chia nhóm mới, ba câu hỏi này giúp bạn định vị nó: gán cứng hay mềm, điểm số nào quyết định, và nếu đổi cách biểu diễn thì kết quả đổi ra sao?

## CL1.8 | Tự tay chạy một vòng

Lấy lại bốn điểm 0, 2, 8, 10 nhưng đặt ba tâm ở 0, 8 và 100. Giữ nguyên tâm rỗng như lab, sau một vòng ta có ba tâm 1, 9, 100 và $J=4$. Bạn hãy tự nói thành lời: vì sao không được gọi hàm lấy trung bình trên một danh sách rỗng, và vì sao tâm thứ ba không cho thấy có một nhóm thứ ba? Tiếp theo, thay điểm 10 bằng 100, đặt hai tâm ở 0 và 8, rồi đoán kết quả trước khi chạy. Khi thuật toán dừng, một tâm nằm hẳn ở 100 cho riêng điểm ngoại lai, tâm kia ở khoảng $3{,}33$ gánh cả ba điểm còn lại, và $J\approx34{,}67$. Một điểm lạ đã xóa mất nhóm $\{8,10\}$ mà mắt ta thấy lúc đầu.

Bạn nên tự viết mã từ mô tả trong bài trước khi mở lời giải. Lab tách riêng bước gán và bước dời tâm, lưu lại $J$ sau mỗi vòng, và dữ liệu đủ nhỏ để dò từng dòng. Muốn học được nhiều, hãy đổi thang đo của một đặc trưng hoặc chỗ đặt tâm, thay vì chỉ đổi seed. Khi ghi lại kết quả, nhớ kèm $N$, $D$, $K$, cách xử lý nhóm rỗng, cách xử lý khi hòa và ngưỡng dừng.

[[29 code]]
.title CL1 · Thuật toán Lloyd trên bốn điểm
.prompt Trước khi mở mã, hãy tự tính tâm và $J$ sau từng bước với hai tâm đầu ở 0 và 8. Sau đó đổi điểm 10 thành 100, hoặc thử bốn đỉnh hình chữ nhật ở CL1.3, và đoán xem thuật toán dừng ở đâu.
.explain Chương trình cho hai tâm 1 và 9, nhóm $(0,0,1,1)$, và $J$ lần lượt là 8, 4, 4. Vòng cuối không đổi gì nên thuật toán dừng. Thêm một tâm rỗng ở 100 thì $J$ vẫn đi đúng 8, 4, 4, vì nhóm rỗng không góp gì vào tổng.
[[/]]

[[30 summary]]
.items
- Mỗi bước của Lloyd tối ưu một nửa bài toán khi nửa kia đứng yên, nên $J$ không tăng. Thuật toán vẫn có thể kẹt ở một cách chia kém.
- Đơn vị đo, chỗ đặt tâm ban đầu, cách xử lý khi hòa và nhóm rỗng đều làm thay đổi kết quả, nên phải ghi rõ.
- Số hiệu nhóm chỉ là tên gọi, có thể hoán đổi. $J$ nhỏ chưa có nghĩa là nhóm hữu ích cho việc của bạn.
[[/]]

[[31 reflist]]
[[/]]

Khoảng cách còn dẫn tới một ý lớn khác. [LA2](lesson:la-projection) và [LA3](lesson:la-spectrum) dùng phép chiếu để tìm những hướng giữ lại nhiều thông tin nhất, đó là PCA. PCA cũng đo sai số bằng bình phương khoảng cách, nhưng nó cho bạn các *hướng*, còn K-means cho bạn các *nhóm*.

[[33 quiz]]
.qs
Q: Bốn điểm 0, 2, 8, 10 và hai tâm ban đầu ở 0 và 8. Sau một lần gán và một lần dời tâm, hai tâm và tổng $J$ là gì?
A) Tâm 0 và 8, $J=8$
*B) Tâm 1 và 9, $J=4$
C) Tâm 2 và 10, $J=0$
D) Tâm 5 và 5, $J=4$
E: Hai nhóm là $\{0,2\}$ và $\{8,10\}$, trung bình 1 và 9. Mỗi điểm cách tâm của mình 1 đơn vị nên tổng bốn bình phương bằng 4.

Q: Vì sao lab giữ nguyên tâm khi nhóm của nó rỗng?
A) Để chắc chắn tìm được nghiệm tốt nhất
B) Vì trung bình của nhóm rỗng bằng 0
*C) Để có một quy tắc rõ ràng mà không làm $J$ tăng
D) Vì mọi thư viện đều làm như vậy
E: Nhóm rỗng không góp gì vào tổng, nên để tâm đứng yên là vô hại. Đây là lựa chọn của lab, thư viện khác có thể đặt lại tâm ở chỗ mới.

Q: Nhân một đặc trưng với 100 thì chuyện gì xảy ra?
*A) Nó góp vào bình phương khoảng cách nhiều gấp 10.000 lần
B) Các nhóm không bao giờ thay đổi
C) Các nhóm trở thành lớp có ý nghĩa thật
D) Kết quả chắc chắn tốt hơn
E: Khoảng cách Euclid cộng bình phương từng trục, nên trục có số lớn sẽ lấn át các trục khác. Đổi đơn vị là đổi bài toán.

Q: Hai lần chạy cho nhãn $(0,0,1,1)$ và $(1,1,0,0)$. Có thể kết luận hai cách chia khác nhau không?
A) Có, vì các số không giống nhau
*B) Không, có thể chỉ là đổi tên hai nhóm
C) Có, vì $J$ chắc chắn khác nhau
D) Không, vì chưa thể tính được $J$
E: Hai điểm đầu vẫn chung một nhóm, hai điểm sau vẫn chung một nhóm. Phải ghép lại tên nhóm cho khớp rồi mới so sánh.
[[/]]
