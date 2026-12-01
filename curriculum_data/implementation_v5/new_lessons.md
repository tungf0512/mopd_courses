# b-calculus
## Bắt đầu từ một phép thay đổi nhỏ
Một mô hình học bằng cách thay tham số sao cho loss giảm. Vì vậy giải tích trong ML trả lời một câu rất cụ thể: nếu sửa một đại lượng một ít, đầu ra sẽ đổi theo hướng nào và bao nhiêu ở bậc nhất? Đạo hàm không phải chính loss, cũng không phải độ chắc chắn của mô hình. Nó mô tả độ nhạy tại điểm đang xét, theo biến và hệ tọa độ đã chọn. Trong bài này vector được viết dạng cột; gradient của scalar là vector cột, còn Jacobian có hàng là thành phần đầu ra và cột là biến đầu vào.

Hãy tưởng tượng loss là bản đồ độ cao. Gradient chỉ hướng tăng nhanh nhất theo chuẩn Euclid tại vị trí hiện tại; negative gradient là hướng giảm nhanh nhất với cùng độ dài Euclid ở bậc nhất. Nếu đổi cách đo độ dài hoặc đổi tham số, phát biểu về hướng nhanh nhất phải xét lại. Bước quá lớn vẫn có thể tăng loss dù hướng ban đầu đúng. Đó là cầu nối tới learning rate, preconditioning và trust region, không phải một bảo đảm rằng cứ có gradient là tối ưu thành công.

## Đạo hàm riêng và đạo hàm toàn phần
Với f(x,y)=x²+xy, giữ y cố định khi lấy đạo hàm theo x cho ∂f/∂x=2x+y; giữ x cố định khi lấy theo y cho ∂f/∂y=x. Tại (2,3), gradient là (7,2). Theo hướng v=(1,−1), biến thiên bậc nhất với bước ε là ε·(7−2)=5ε. Bạn có thể thay trực tiếp (2+ε,3−ε) vào f và thu thêm phần bậc hai; sự khác biệt ấy giải thích vì sao xấp xỉ cục bộ có giới hạn.

Nếu y lại phụ thuộc x qua y=x² thì không được giữ y cố định nữa. Khi đó f(x,y(x))=x²+x³, nên đạo hàm toàn phần là 2x+3x². Tại x=2, điểm trên đường này là (2,4), đạo hàm riêng theo x bằng8 nhưng đạo hàm dọc đường bằng16. Chain rule cộng thêm nhánh ∂f/∂y·dy/dx=2·4=8. Nhầm biến nào đang bị cố định chính là nguyên nhân của nhiều lỗi detach, cached features và sampler trong ML.

## Từ residual tới gradient của hồi quy
Đặt θ có shape[D], A có shape[N,D], b có shape[N], residual r=Aθ−b và L=½rᵀr. Một nhiễu dθ tạo dr=A dθ. Vì dL=rᵀdr=rᵀA dθ=(Aᵀr)ᵀdθ, gradient là Aᵀr, shape[D]. Hệ số½ triệt tiêu hệ số2 của bình phương. Nếu loss lấy trung bình theo N, gradient cũng phải chia N; không được đổi reduction trong code rồi giữ nguyên phép tính tay.

$$\nabla_\theta\tfrac12\|A\theta-b\|_2^2=A^\top(A\theta-b),\qquad H=A^\top A$$

Tự tính với A=[[1,2],[0,1]], θ=[1,−1], b=[0,1]. Prediction là[−1,−1], residual[−1,−2], loss2,5 và gradient[−1,−4]. Hessian bằng[[1,2],[2,5]]. Một bước θ mới=θ−ηg có mức đổi loss bậc nhất −17η, nhưng còn số hạng bậc hai dương. Đây là lý do gradient đúng và learning rate phù hợp là hai câu hỏi khác nhau. Không cần nghịch đảo AᵀA để tính gradient.

## Jacobian, JVP và VJP nhìn bằng shape
Cho g(x₁,x₂)=(x₁x₂,x₁²+x₂). Tại x=(2,3), Jacobian J=[[3,2],[4,1]]. Nó là một phép biến đổi tuyến tính cục bộ từ thay đổi input sang thay đổi output, không phải chính hàm phi tuyến g. Với hướng input v=(1,−1), Jv=(1,3). Đây là Jacobian–vector product: một câu hỏi về tác động của một hướng thay đổi, thường không cần dựng toàn ma trận J.

Nếu scalar loss phía sau có gradient theo output u=(2,−1), chain rule truyền ngược bằng Jᵀu=(2,3). Đây là vector–Jacobian product theo quy ước vector cột của bài. Kiểm tra vô hướng uᵀ(Jv)=vᵀ(Jᵀu)=−1 giúp bắt lỗi transpose. Backprop là việc ghép các phép truyền ngược này trên computational graph; không có yêu cầu mỗi lớp phải vật chất hóa một Jacobian khổng lồ.

## Softmax–cross-entropy, suy thay vì nhớ
Với logits z, xác suất pᵢ=exp(zᵢ)/Σexp(zⱼ) và nhãn one-hot y, loss là logΣexp(zⱼ)−Σyᵢzᵢ. Đạo hàm của log-sum-exp theo zᵢ là pᵢ; đạo hàm số hạng nhãn là yᵢ. Vì vậy gradient theo logits là p−y. Đây là gradient của scalar loss theo logits, chưa phải gradient theo mọi trọng số trong model: vẫn phải đi tiếp qua Jacobian của mạng.

$$\frac{\partial L}{\partial z_i}=p_i-y_i,\qquad p=\operatorname{softmax}(z)$$

Lấy z=[0,log2,0], target là class chỉ số1. Khi đó p=[¼,½,¼], loss=log2 và gradient=[¼,−½,¼]. Tổng các thành phần gradient bằng0: cộng cùng một hằng số vào mọi logit không làm softmax đổi. Với logits=W h và W có shape[C,D], gradient W cho một mẫu là(p−y)hᵀ. Nhãn mềm cũng cho dạng này khi y là phân phối cố định, tổng bằng1; nếu target phụ thuộc tham số mà không detach, phải xét thêm đường đạo hàm ấy.

## Hessian không phải chứng nhận thành công
Hessian mô tả biến thiên của gradient; với hàm hai lần khả vi, khai triển cục bộ có số hạng½dᵀHd. Ví dụ L=x²−y² có gradient0 tại gốc nhưng Hessian diag(2,−2): đi theo trục x tăng loss, theo trục y giảm loss. Gradient0 chỉ cho stationary point. Trong bài toán lồi khả vi, stationary point là nghiệm tối ưu toàn cục; với mạng neural không được tự mang kết luận đó sang.

Trong hồi quy, AᵀA nửa xác định dương vì vᵀAᵀAv=||Av||²≥0. Nó chỉ xác định dương khi A có full column rank. Khi có null space, nhiều θ có thể cho cùng prediction. Thêm regularizer làm đổi objective; pseudoinverse, weight decay và chọn learning rate là các thao tác khác nhau, cần giải thích đúng câu hỏi mỗi thao tác giải quyết.

## Khi distribution lấy mẫu cũng thay đổi
Với kỳ vọng theo pθ, có hai nguồn đạo hàm: integrand đổi và trọng số phân phối đổi. Trong trường hợp rời rạc hữu hạn có support cố định, pθ dương và khả vi, có thể viết tổng rồi áp product rule. Số hạng từ phân phối là fθ(x)∇logpθ(x); số hạng trực tiếp là ∇fθ(x). Với biến liên tục, muốn đổi thứ tự đạo hàm/tích phân cần điều kiện kiểm soát phù hợp, không chỉ viết ký hiệu rồi coi đẳng thức luôn đúng.

Ví dụ X có Bernoulli(p), p=sigmoidθ, reward=X không phụ thuộc trực tiếp θ. E[X]=p nên đạo hàm là p(1−p). Score-function khôi phục kết quả đó qua kỳ vọng của X(X−p). Ngược lại X~Uniform(0,θ) có support di động: chỉ đạo hàm log-density bên trong khoảng sẽ bỏ mất boundary term. Bởi vậy “đạo hàm qua sampler bị detach” và “gradient đầy đủ của objective lấy kỳ vọng” cần được phân biệt trước khi đọc OPD ở MR2.

## Bài tự giải và cách tự sửa
Trước khi xem code, hãy viết lại bốn kết quả: gradient hồi quy, JVP/VJP ở ví dụ trên, gradient softmax và lý do saddle không phải minimum. Sau đó đổi θ của hồi quy thành[0,0], tính loss và gradient mới. Đáp án: residual=[0,−1], loss½, gradient=[0,−1]. Nếu bạn ra shape[N] cho gradient θ, hãy quay lại phép chuyển vị, thay vì sửa code bằng reshape ngẫu nhiên.

Lab dùng float64 và sai phân trung tâm với bước nhỏ để đối chiếu các hàm trơn. Bước quá nhỏ làm tăng cancellation; bước quá lớn làm tăng truncation error. Không dùng phép kiểm ở đúng điểm gãy ReLU để kết luận autograd sai, và khi kiểm surrogate phải giữ đúng các trọng số được xem là hằng số trong đặc tả. Lưu lại hàm đang đạo hàm, biến cố định, tolerance và phản ví dụ; một scalar loss khớp chưa đủ khẳng định backward khớp.

# cl-kmeans
## Từ khoảng cách đến một câu hỏi học máy
Bạn có các điểm dữ liệu nhưng không có nhãn nhóm. K-means đặt một câu hỏi hẹp: với số tâm K đã chọn, làm sao gán mỗi điểm cho một tâm và chọn các tâm để tổng bình phương khoảng cách Euclid nhỏ? Đó là một objective cụ thể trên biểu diễn đã cho, không phải máy tìm “nhóm thật” trong mọi dataset. Nếu embedding thay đổi, ý nghĩa khoảng cách thay đổi; nếu feature dùng đơn vị khác, kết quả có thể đổi dù các đối tượng ngoài đời vẫn như cũ.

Một ví dụ dễ hình dung là bốn điểm trên trục số0,2,8,10. Với K=2, ta mong có một tâm gần1 và một tâm gần9. Nhưng mong đợi đó xuất phát từ hình học của dữ liệu này. Nếu hai feature là tuổi và thu nhập tính theo đồng, khoảng cách có thể bị feature thu nhập chi phối. Trước khi gọi thuật toán, hãy mô tả đối tượng, biểu diễn, metric và mục đích sử dụng nhóm; clustering không tự cung cấp các quyết định đó.

## Viết objective với đủ chỉ số
Gọi xᵢ∈Rᴰ là điểm thứ i, μₖ∈Rᴰ là tâm và cᵢ∈{0,…,K−1} là assignment. Objective J(c,μ)=Σᵢ||xᵢ−μcᵢ||². Không có xác suất nhóm trong công thức này. Assignment là lựa chọn rời rạc; tâm là tham số liên tục. K-means khác classifier ở chỗ không được cung cấp target class để tối ưu và tên của các cụm có thể hoán vị mà không đổi chất lượng objective.

$$J(c,\mu)=\sum_{i=1}^{N}\|x_i-\mu_{c_i}\|_2^2$$

Lấy tâm ban đầu0 và8 trong ví dụ bốn điểm. Assignment nearest-center cho hai nhóm{0,2} và{8,10}; objective bằng0²+2²+0²+2²=8. Giữ assignments rồi cập nhật tâm thành trung bình mỗi nhóm, được1 và9; objective còn1+1+1+1=4. Reassign theo tâm mới không đổi nhóm. Đây là phép tính tay bạn phải dự đoán được trước khi mở lab.

## Vì sao hai bước Lloyd không làm objective tăng?
Khi giữ tâm cố định, mỗi cᵢ chọn một tâm gần nhất nên không thể làm tổng khoảng cách lớn hơn assignment cũ. Khi giữ assignments và cụm có phần tử, tâm tối ưu cho tổng bình phương khoảng cách là arithmetic mean. Có thể suy bằng đạo hàm theo μ: 2Σ(μ−xᵢ)=0. Hai bước tối ưu từng nhóm biến này tạo chuỗi objective không tăng dưới số học chính xác và đúng quy tắc cập nhật.

Đừng đổi phát biểu đó thành tìm được global optimum. Objective phối hợp assignment và tâm là không lồi, các khởi tạo có thể dừng ở nghiệm khác nhau. Trong số học hữu hạn còn cần tolerance và giới hạn vòng lặp. Một trace loss phẳng có thể là hội tụ assignment, tâm không đổi đáng kể hoặc tiêu chí dừng quá lỏng. Báo rõ điều kiện dừng và số lần khởi tạo thay vì chỉ in “converged”.

## Cụm rỗng và điểm bằng khoảng cách
Khi không có điểm được gán cho một tâm, công thức mean chia cho0. Lab chọn giữ nguyên tâm rỗng. Với assignment đang cố định, cụm rỗng không đóng góp cost nên giữ tâm không làm cost tăng; bước nearest-center tiếp theo cũng không tăng cost. Đây là một policy cụ thể để lập luận về trace, không phải lựa chọn tối ưu cho mọi bài thực hành. Các cách tái khởi tạo cụm rỗng cần nêu rõ chúng có giữ nguyên lập luận hay không.

Nếu một điểm cách đều hai tâm, nhiều assignments cùng tối ưu. Lab dùng argmin chọn chỉ số đầu, giúp tái lập tie-breaking. Tên và thứ tự tâm không có ý nghĩa thống kê; so hai kết quả bằng việc tâm chỉ số0 có bằng nhau có thể báo khác dù partition tương đương. Khi đối chiếu implementation khác, so objective, partition sau alignment và tie policy, không dùng nhãn số thô làm chân lý.

## Scale feature là thay objective
Nhân một feature với100 làm phần đóng góp bình phương của feature ấy tăng10.000 lần. Vì vậy chuẩn hóa không phải bước trang trí trước K-means; nó quyết định feature nào được ưu tiên trong geometry. Standardization nên fit trên tập dùng để học biểu diễn/nhóm, rồi áp cùng phép biến đổi cho dữ liệu đánh giá; nhìn toàn bộ dữ liệu trước khi thiết kế đánh giá có thể làm lộ thông tin phân phối cần được giữ riêng.

Translation hoặc rotation trực giao chung cho mọi điểm/tâm giữ Euclidean distance; phép co giãn không đồng đều theo trục thì không. Với cosine similarity, spherical clustering có objective và cập nhật khác; không thay khoảng cách trong code rồi vẫn gọi mọi chứng minh của Euclidean K-means. Ví dụ embeddings có norm khác nhau: nearest Euclidean center và cosine-nearest center có thể chọn nhóm khác, cần quyết định dựa vào task chứ không theo tên thuật toán.

## Khởi tạo, K và giới hạn của mô hình
Tâm khởi tạo từ các điểm dữ liệu là một cách đơn giản để bắt đầu. Nhiều restarts giúp quan sát sự nhạy với khởi tạo, nhưng chọn best run theo training objective chưa chứng minh hữu ích cho downstream task. K tăng thường giúp giảm hoặc giữ nguyên giá trị objective tối ưu vì có thêm tâm; do đó không chọn K bằng việc training distortion nhỏ nhất mà không phạt độ phức tạp hoặc xét ý nghĩa sử dụng.

K-means dễ bị outlier kéo tâm vì bình phương khoảng cách phạt mạnh các điểm xa. Một nhóm thuôn dài, manifold cong hoặc density rất khác nhau có thể không khớp mô hình các vùng nearest-center. Hãy vẽ toy có hai vành tròn hoặc một cụm có outlier rồi dự đoán lỗi. Không cần kết luận một thuật toán clustering khác luôn tốt hơn; bài học là objective và cấu trúc dữ liệu phải phù hợp với câu hỏi.

## Từ hard assignment đến biến ẩn
K-means tạo hard assignment, còn GMM ở CL2 mô hình hóa density và cho responsibilities mềm dựa trên mixing weights, means và variances. Trong một giới hạn có điều kiện, hai cách liên hệ với nhau, nhưng K-means không tự ước lượng covariance hoặc xác suất được hiệu chuẩn. Khoảng cách từ một điểm tới tâm cũng không tự là xác suất teacher đáng tin. Muốn dùng cluster để định tuyến teacher, vẫn phải đánh giá chất lượng định tuyến theo nhiệm vụ thực tế.

Nối với MoE: một router neural có thể phụ thuộc input và được học cùng các experts dưới task loss, capacity constraints hoặc regularizer. Việc cả hai đều “chia dữ liệu cho nhóm” không khiến learned router tương đương với Lloyd algorithm. Cách liên hệ hữu ích là hỏi hard/soft routing, metric/score nào đang dùng và tác động của việc đổi biểu diễn, chứ không đồng nhất hai phương pháp.

## Bài thực hành và lời giải kiểm tra
Tự thực hiện một vòng với dữ liệu[0,2,8,10] và ba tâm[0,8,100]. Với policy giữ tâm rỗng, tâm mới là[1,9,100], objective4. Hãy giải thích vì sao không được gọi mean của danh sách rỗng và vì sao cụm thứ ba không có bằng chứng là một nhóm hữu ích. Sau đó thay một điểm10 bằng100; dự đoán tâm bị kéo về đâu, so objective và biểu đồ trước khi quyết định kết quả có phù hợp mục đích không.

Lab có hàm assignment tách khỏi update, lưu history và dùng dữ liệu nhỏ để đọc từng dòng. Hãy tự viết từ đặc tả trước, sau đó đối chiếu lời giải. Bài chuyển giao là thay feature scale hoặc initialization, không chỉ đổi seed rồi xem số in ra. Báo rõ N,D,K, policy cụm rỗng, tie-breaking, tolerance và objective đang đo. Các kiểm tra trong code là công cụ cho người học chạy khi muốn, không phải kết quả benchmark đã đo trong bài.

# cl-em
## Vì sao thêm biến mà bài toán lại dễ hơn?
Giả sử dữ liệu đến từ hai quần thể nhưng bạn chỉ thấy số đo x, không biết mỗi x thuộc quần thể nào. Một Gaussian duy nhất có thể nằm giữa hai đỉnh và mô tả không tốt cả hai. Gaussian mixture nói rằng trước hết chọn thành phần z theo weights π, rồi sinh x từ Gaussian tương ứng. z là biến ẩn: nó mô tả câu chuyện sinh dữ liệu, không phải nhãn được cung cấp để huấn luyện.

Tham số gồm weights không âm tổng1, means và variances/covariances hợp lệ. Mixture là một mô hình density; các component không nhất thiết ứng với lớp ngữ nghĩa ngoài đời. Hai bộ tham số chỉ hoán vị tên component cho cùng density, nên không chấm nghiệm bằng thứ tự label. Bài này dùng ví dụ một chiều để bạn nhìn rõ từng phép tính, rồi mới nêu công thức nhiều chiều và liên hệ teacher mixture.

## Likelihood và nút khó của log tổng
Với điểm xᵢ, density là ΣₖπₖN(xᵢ;μₖ,σ²ₖ). Log-likelihood dữ liệu là tổng log của biểu thức ấy. Khó khăn nằm ở log của tổng: không được thay bằng tổng log của từng component, vì đó là một objective khác. Nếu z đã biết, ta chỉ cộng log weight và log density của component được chọn, và cập nhật dễ hơn. EM khai thác cấu trúc này mà không giả vờ quan sát được z.

$$\ell(\theta)=\sum_i\log\sum_k\pi_k\,\mathcal N(x_i;\mu_k,\sigma_k^2)$$

Density liên tục có thể lớn hơn1 và có đơn vị nghịch đảo của x; nó không phải xác suất của đúng một giá trị x. Vì vậy đừng áp các trực giác Bernoulli trực tiếp vào giá trị Gaussian density. Khi so likelihood giữa các cách scale biến, còn có phép đổi biến/Jacobian cần xét; bài thực hành giữ cùng dữ liệu và đơn vị đo để việc so có ý nghĩa.

## E-step là suy luận, không phải sửa tham số
Giữ θ cũ, tính responsibility rᵢₖ=P(zᵢ=k|xᵢ,θ cũ) bằng Bayes. Tử số là weight nhân density, mẫu số cộng trên mọi component. Mỗi hàng responsibilities tổng1. Đó là posterior assignment dưới model hiện tại, chưa phải xác suất component phản ánh một nhóm “đúng” ngoài đời và cũng không phải bảo đảm model đã hiệu chuẩn.

$$r_{ik}=\frac{\pi_k\mathcal N(x_i;\mu_k,\sigma_k^2)}{\sum_j\pi_j\mathcal N(x_i;\mu_j,\sigma_j^2)}$$

Tính tay với hai means−1 và1, variance đều1, weights½. Với x=0, hai density bằng nhau nên responsibilities[½,½]. Với x=1, tỉ số density của component mean1 so mean−1 là exp2; do đó responsibility bên phải là exp2/(1+exp2)≈0,8808, không phải1. Một điểm gần mean vẫn có thể thuộc component còn lại theo mô hình. Hard-assign nó ngay là thay đổi thuật toán so với EM mềm.

## M-step: bài toán weighted estimation
Giữ responsibilities từ E-step, đặt Nₖ=Σᵢrᵢₖ. Cập nhật πₖ=Nₖ/N, μₖ=Σrᵢₖxᵢ/Nₖ và variance bằng weighted squared residual quanh mean mới chia Nₖ. Mean mới phải dùng trong công thức variance; dùng mean cũ làm thay đổi M-step. Trong nhiều chiều, thay bình phương bằng outer product để tạo covariance; phải giữ đối xứng và tính hợp lệ số học.

Một ví dụ hai điểm x=[−1,1] với responsibilities[[0,8;0,2],[0,2;0,8]] cho counts[1,1], weights½, means[−0,6;0,6] và variances0,64 mỗi thành phần. Những responsibilities này được đặt làm ví dụ M-step, không khẳng định chúng sinh ra từ bộ tham số của ví dụ E-step trước. Với component trái, 0,8·(−1+0,6)²+0,2·(1+0,6)²=0,128+0,512=0,64. Tách hai ví dụ giúp tránh tạo một “vòng EM” không nhất quán.

## ELBO giải thích điều gì về tính đơn điệu?
Với một phân phối q(z) có support phù hợp, logpθ(x)=F(q,θ)+KL(q||pθ(z|x)), trong đó F là kỳ vọng log joint cộng entropy của q. E-step chọn posterior của tham số cũ để bound khít. M-step tối đa hóa F theo θ khi q được giữ cố định. Từ bound khít và việc tăng F suy ra observed log-likelihood không giảm cho exact EM trong setting thỏa các điều kiện ấy.

$$\log p_\theta(x)=\mathbb E_q[\log p_\theta(x,z)-\log q(z)]+D_{KL}(q\|p_\theta(z\mid x))$$

Điều này không nói mọi neural alternating update hoặc minibatch gradient step đều tăng likelihood. Variational E-step có thể không làm bound khít; approximate M-step cần ít nhất kiểm điều kiện tăng objective đang xét. Nếu thêm prior, penalty hoặc heuristic, phải viết lại objective và nói rõ guarantee nào còn dùng được. Một trace tăng trên toy không thay thế việc xác định đúng thuật toán và giả định.

## Local optimum và covariance collapse
EM không biến mixture likelihood thành hàm lồi. Khởi tạo khác nhau có thể cho nghiệm khác; bắt đầu hai component giống hệt trên dữ liệu đối xứng có thể giữ chúng giống nhau. Với Gaussian mixture covariance tự do, một component có thể co variance về0 quanh một điểm và đẩy likelihood lên rất cao. Đây là dấu hiệu bài toán maximum likelihood có degeneracy, không phải mô hình đã học được một quần thể chính xác vô hạn.

Lab công khai việc không có variance floor ngầm và dừng nếu variance không dương. Trong thực tế có thể dùng constraint, prior hoặc regularization, nhưng phải công bố. Một floor cố định có thể được phân tích như ràng buộc variance trong một mô hình cụ thể; không vì thế suy ra mọi thao tác clamp sau một M-step bất kỳ đều giữ mọi định lý của EM. Theo dõi effective counts, variance nhỏ nhất và nhiều initialization để biết chuyện gì đang xảy ra.

## Ổn định số và cách đọc code
Nếu nhân nhiều density nhỏ hoặc exponentiate các log-joint rất âm trực tiếp, responsibilities có thể thành0/0. Tính log-joint rồi trừ log-sum-exp theo hàng trước khi exponentiate giúp giữ tỷ số ổn định. Hãy ghi shape: log-joint[N,K], normalizer[N], responsibilities[N,K], counts[K]. Một lỗi reduce theo cột có thể vẫn tạo ma trận đúng shape nhưng sai Bayes; vì thế cần ví dụ đối xứng có đáp án tay.

EM trong lab một chiều giữ số component nhỏ và toàn batch để đọc được E/M steps. Nó không phải một thử nghiệm chọn số thành phần tối ưu. Khi dùng held-out likelihood, giữ data split và cùng đơn vị; khi dùng cluster downstream, đo thêm mục tiêu sử dụng thay vì chỉ density. Một component có weight nhỏ không tự là thành phần sai, nhưng counts quá nhỏ khiến ước lượng mean/variance rất bất định.

## Liên hệ và bài tự giải
K-means dùng hard assignment theo khoảng cách; GMM dùng posterior mềm theo cả weights và variances. HMM ở CL3 dùng biến ẩn phụ thuộc theo chuỗi, nên E-step cần forward–backward thay vì Bayes từng điểm độc lập. Teacher routing cũng có weights, nhưng nếu weights được học bằng reward/student loss, không được gọi đó là EM chỉ vì có hai bước luân phiên. Muốn viện dẫn EM, phải chỉ ra joint model, biến ẩn và bound tương ứng.

Bài tự giải: với ví dụ M-step ở trên, nếu cố giữ variance1 thay vì cập nhật0,64 thì ta đang tối ưu family nào? Đáp án: Gaussian mixture với variance cố định; E-step tiếp theo phải dùng variance1. Hãy viết lại objective và chỉ rõ tham số nào được phép đổi. Bài chuyển giao là tạo case khởi tạo đối xứng hoặc component thiếu effective observations, dự đoán biểu hiện và đề xuất cách xử lý có khai báo, thay vì âm thầm cộng epsilon vào mọi công thức.

# cl-hmm
## Ba câu hỏi khác nhau về chuỗi
Bạn quan sát một chuỗi tín hiệu nhưng trạng thái tạo tín hiệu bị ẩn. Ví dụ hai trạng thái hoạt động của một thiết bị cùng có thể phát hai loại tín hiệu0/1; một tín hiệu đơn lẻ chưa xác định chắc trạng thái. Hidden Markov Model thêm một chuỗi trạng thái ẩn và một mô hình phát quan sát. Bài học quan trọng đầu tiên là tách ba câu hỏi: chuỗi quan sát có likelihood bao nhiêu, posterior trạng thái là gì, và chuỗi trạng thái nào có joint probability lớn nhất.

Ba câu hỏi cần phép cộng, chuẩn hóa hoặc phép max ở các chỗ khác nhau. Một implementation đổi sum thành max không chỉ tăng tốc cùng một phép tính; nó đang giải câu hỏi khác. Cũng không được gọi mô hình là POMDP chỉ vì trạng thái bị ẩn. POMDP thêm actions ảnh hưởng dynamics/reward và bài toán chọn policy; HMM trong bài này chỉ mô hình hóa phân phối của chuỗi, không có điều khiển.

## Định nghĩa và những giả định phải giữ
Gọi zₜ là trạng thái, oₜ là quan sát, π là initial distribution, Aᵢⱼ=P(zₜ₊₁=j|zₜ=i) và Bⱼ(o)=P(oₜ=o|zₜ=j). Mỗi hàng A/B tổng1 và π tổng1. Ta giả định first-order Markov cho trạng thái, cùng conditional independence của emission khi biết state hiện tại. Đây là lựa chọn mô hình; nếu quan sát cần phụ thuộc dài hạn không được state biểu diễn, HMM nhỏ có thể bị misspecification.

$$p(z_{1:T},o_{1:T})=\pi_{z_1}B_{z_1}(o_1)\prod_{t=2}^{T}A_{z_{t-1},z_t}B_{z_t}(o_t)$$

Model ở đây dùng độ dài T cho trước, không thêm xác suất end-state. Nếu bài toán có kết thúc ngẫu nhiên cần mô hình hóa, phải đưa end probability hoặc transition tương ứng vào joint. Không được trộn công thức của hai quy ước rồi so likelihood. Lab chấp nhận probabilities bằng0 có chủ đích, dùng log0=−∞; chuỗi bất khả thi sẽ báo rõ thay vì chia cho likelihood0 và sinh posterior NaN.

## Forward: cộng các đường đi mà không liệt kê hết
Đặt αₜ(j)=P(o₁:ₜ,zₜ=j). Bắt đầu α₁(j)=πⱼBⱼ(o₁). Để tới state j ở bước tiếp theo, cộng probability qua mọi state trước rồi nhân emission mới. Vì mọi đường cùng state có cùng cách tiếp nối theo Markov property, ta gộp được chúng mà không cần giữ từng history. Chi phí cho dense transitions là O(TK²), thay vì Kᵀ chuỗi trạng thái.

$$\alpha_{t+1}(j)=B_j(o_{t+1})\sum_i\alpha_t(i)A_{ij},\qquad p(o_{1:T})=\sum_j\alpha_T(j)$$

Tính tay với π=[0,6;0,4], A=[[0,7;0,3],[0,4;0,6]], B=[[0,5;0,5],[0,1;0,9]] và observations[0,1,0]. Forward lần lượt là[0,3;0,04], [0,113;0,1026], [0,06007;0,009546]. Likelihood bằng0,069616. Đừng chuẩn hóa mỗi hàng rồi lấy tổng hàng cuối làm likelihood: các hệ số chuẩn hóa đã mang thông tin về độ khó của từng quan sát và phải được giữ lại.

## Backward và smoothing nhìn tương lai
Đặt βₜ(i)=P(o từ t+1 đến T | zₜ=i), tức likelihood của phần quan sát tương lai khi biết state hiện tại; β tại T bằng1. Recursion cộng AᵢⱼBⱼ(oₜ₊₁)βₜ₊₁(j) theo j. Nhân αₜ và βₜ rồi chia likelihood cho posterior của zₜ khi biết toàn bộ observations: smoothing, khác filtering chỉ dùng quá khứ và hiện tại.

Trong ví dụ trên, β ở bước giữa là[0,38;0,26], β đầu là[0,2032;0,2164]. Posterior state0 ở bước đầu bằng0,3·0,2032/0,069616=0,06096/0,069616. Hãy giữ phân số này trước khi làm tròn. Nếu triển khai ra posterior không tổng1 theo state, hãy kiểm normalization, hướng transition và emission ở t hay t+1 trước khi thêm một phép normalize để che lỗi.

## Viterbi tìm joint best path
Viterbi thay phép cộng các đường tới một state bằng lấy max và lưu backpointer của state trước tốt nhất. Ở cuối chọn state có score lớn nhất, rồi lần ngược backpointers. Lưu mỗi max score mà bỏ backpointer sẽ không đủ phục hồi path. Trong log-space, nhân thành cộng; thuật toán vẫn cần phân biệt max với log-sum-exp của forward.

Một phản ví dụ nhỏ: π=[0,6;0,4], A=[[0,4;0,6],[0,99;0,01]], và hai state đều phát một symbol duy nhất với xác suất1. Với chuỗi dài2, joint masses cho AA,AB,BA,BB là0,24;0,36;0,396;0,004. Mode marginal ở thời điểm đầu là A và ở cuối cũng A, nhưng path có joint mass lớn nhất là BA. Vì vậy lấy argmax posterior từng thời điểm không thay được Viterbi, ngay cả khi cả hai output trông như một chuỗi nhãn hợp lệ.

## Baum–Welch là EM cho dependency theo thời gian
E-step cần cả γₜ(i)=P(zₜ=i|o) và ξₜ(i,j)=P(zₜ=i,zₜ₊₁=j|o). Expected transition counts lấy tổng ξ theo thời gian; expected occupancy làm mẫu số. M-step đặt initial distribution từ γ đầu, transition từ normalized expected counts và discrete emission từ expected counts của từng symbol trong từng state. Với nhiều chuỗi độc lập, cộng counts từng chuỗi; không nối giả transition qua boundary giữa hai chuỗi.

Mẫu số của transition dùng occupancy trước các bước có transition, tức t=1 đến T−1; emission dùng cả T thời điểm. Đây là lỗi off-by-one dễ gặp. Nếu một state không có expected counts, có thể giữ hàng cũ như một lựa chọn khi objective không xác định duy nhất hàng đó; hãy công bố policy. Exact E/M steps cho likelihood không giảm trong điều kiện phù hợp, nhưng không hứa global optimum hoặc khả năng khôi phục latent state thật.

## Ổn định số và oracle độc lập
Xác suất của chuỗi dài có thể underflow dù mọi xác suất cục bộ hợp lệ. Lab dùng log-space và log-add-exp; một cách khác là scale α từng bước và cộng log scaling factors. Hãy kiểm cả likelihood lẫn posterior khi so hai cách. Dịch log likelihood bằng một hằng số rồi quên ghi lại có thể giữ argmax nhưng làm mọi likelihood báo cáo sai.

Với K=2,T=3 chỉ có8 paths, nên enumeration là oracle độc lập thích hợp để đối chiếu forward, posterior và Viterbi. Nó không phải implementation để dùng trên chuỗi dài. Thử thêm zeros vào A/B, một quan sát bất khả thi và chuỗi dài1. Phân biệt lỗi hợp đồng đầu vào với case hợp lệ có likelihood0; posterior điều kiện trên sự kiện xác suất0 không được định nghĩa bởi việc chia0/0.

## Tự giải và chuyển giao tới agent
Đóng lời giải và tự viết joint của một path, forward recurrence và lý do marginal modes không phải joint MAP. Với ví dụ đầu, tính contribution của path AAA:0,6·0,5·0,7·0,5·0,7·0,5=0,03675. Nó nhỏ hơn likelihood tổng0,069616 vì tổng còn chứa các path khác. Nếu bạn lấy Viterbi score làm likelihood của observations, bạn đang bỏ các giải thích còn lại của dữ liệu.

Nối sang R12: belief update trong POMDP cũng có bước predict rồi condition bằng observation, nhưng transition còn điều kiện theo action và sau inference phải chọn hành động. Nối sang LLM: hidden activations neural không tự thỏa giả định finite-state HMM. Điều nên mang theo là tư duy tách latent state, observation, history và câu hỏi inference; không phải kết luận rằng mọi mô hình chuỗi đều có thể giải chính xác bằng cùng một forward–backward này.
