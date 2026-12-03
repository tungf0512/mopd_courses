# la-spaces
## Từ danh sách số tới không gian và phép biến đổi

[B1](lesson:b-linalg) đã giới thiệu vector, ma trận và rank. Bài này giải câu hỏi đứng sau shape: một phép biến đổi có thể tạo những đầu ra nào, làm mất những hướng đầu vào nào, và hệ phương trình có bao nhiêu nghiệm? Ta làm việc trên số thực, dùng vector cột. Với A có m hàng, n cột, ánh xạ x↦Ax đi từ Rⁿ sang Rᵐ; số chiều input và output không nhất thiết bằng nhau.

Một tập là không gian con khi chứa vector 0 và đóng dưới cộng vector, nhân vô hướng. Đường thẳng đi qua gốc trong mặt phẳng là ví dụ; đường x₁+x₂=1 là một tập affine, không là không gian con vì không chứa 0. Lớp y=Wx+b cũng là affine nếu b khác 0. Trong ML, tên gọi “linear layer” thường bao gồm bias; khi chứng minh tính tuyến tính cần giữ sự khác biệt này.

## Span, độc lập, basis và tọa độ

Span của các vector là tập mọi tổ hợp tuyến tính của chúng. Hai vector a=(1,2), b=(2,4) chỉ sinh một đường vì b=2a. Thêm c=(0,1) mở rộng thành cả mặt phẳng: mọi (u,v) viết được u·a+(v−2u)·c. Không cần hình dung hàng nghìn chiều để kiểm một hướng mới có thật sự thêm khả năng biểu diễn hay chỉ lặp hướng đã có.

Một basis là tập độc lập tuyến tính sinh toàn không gian đang xét; mọi vector có tọa độ duy nhất theo basis đó. Tọa độ phụ thuộc basis, còn vector trừu tượng không đổi. Với basis columns B=[[1,0],[2,1]], vector hình học x=(3,7) có coordinates c=(3,1) vì Bc=x. Nhầm coordinates c với x tương tự nhầm token ID với một tọa độ semantic trong EM1.

## Phép nhân ma trận là ghép ánh xạ

Cột j của A chính là ảnh của basis vector eⱼ. Vì x=Σⱼxⱼeⱼ nên Ax=ΣⱼxⱼA_:j: output luôn thuộc column space. Nếu B đi từ Rᵏ sang Rⁿ thì AB áp B trước, A sau. Sản phẩm BA có thể không có shape hợp lệ; kể cả có, hai thứ tự nói chung khác nhau. Nhân từng phần tử là phép khác matrix multiplication.

Ví dụ A=[[1,0],[0,2]] kéo giãn trục thứ hai; R=[[0,−1],[1,0]] xoay 90 độ. Với x=(1,0), ARx=(0,2), còn RAx=(0,1). Dấu chuyển vị cũng có quy tắc: (AB)ᵀ=BᵀAᵀ. Với batch lưu vector theo hàng, cùng phép x↦Ax được viết X Aᵀ; đừng sửa shape bằng transpose tùy ý trước khi xác định convention.

## Bốn không gian gắn với một ma trận

Column space Col(A) nằm trong Rᵐ; null space Null(A)={x:Ax=0} nằm trong Rⁿ. Row space là Col(Aᵀ) trong Rⁿ, còn left null space là Null(Aᵀ) trong Rᵐ. Hai không gian ở hai miền khác nhau không được cộng hoặc so góc trực tiếp khi m khác n. Rank r là dimension của column space, cũng bằng dimension của row space.

Định lý rank–nullity cho dim Null(A)=n−r. Trong Euclidean geometry, Null(A) vuông góc row space, còn Null(Aᵀ) vuông góc column space. Một hướng input trong null space hoàn toàn vô hình ở output của phép A đó. Điều này chỉ nói về ánh xạ đã cố định, không suy rằng một tham số vô hình với một batch sẽ vô hình với mọi dữ liệu của model.

$$\dim\operatorname{Null}(A)+\operatorname{rank}(A)=n,\qquad \operatorname{Null}(A)=\operatorname{Col}(A^\top)^\perp$$

## Giải một hệ có nghiệm không duy nhất

Cho A=[[1,2,0],[0,0,1]], b=(3,4). Hai phương trình là x₁+2x₂=3 và x₃=4. Viết x₂=t, ta có toàn bộ nghiệm x=(3−2t,t,4). Rank bằng 2, nullity bằng 1; vector null direction là (−2,1,0). Hiệu của hai nghiệm luôn nằm trong null space. Chọn t=0 chỉ là chọn một nghiệm, chưa có lý do gọi đó là nghiệm tốt nhất.

Khử Gauss dùng các phép biến đổi hàng khả nghịch để giữ tập nghiệm: đổi hàng, nhân hàng với số khác 0, cộng bội hàng khác. Pivot cho biết số hướng độc lập; hàng [0,…,0|c] với c khác 0 báo hệ vô nghiệm. Với A=[[1,2],[2,4]], b=(1,3), hàng thứ hai trừ hai lần hàng đầu cho 0=1. Khi ấy phải đặt một bài toán xấp xỉ như LA2 thay vì giả vờ tồn tại inverse.

## Injective, surjective và inverse khác nhau

A injective khi Null(A)={0}, tương đương full column rank; cần m≥n. A surjective lên toàn Rᵐ khi full row rank; cần n≥m. Một inverse hai phía chỉ tồn tại khi A vuông và full rank. Ma trận cao có thể có left inverse, ma trận rộng có thể có right inverse, nhưng không vì vậy mà có inverse hai phía hoặc nghiệm hệ số luôn duy nhất.

Trong hệ rộng đã giải, b nào cũng có nghiệm vì full row rank; nhưng nhiều x cùng tạo b. Trong hệ cao full column rank, một b nằm ngoài column space lại không có nghiệm chính xác dù nghiệm least squares duy nhất. Chỉ đếm số phương trình và ẩn không đủ: cần rank và vị trí của b. Pseudoinverse ở LA2 xử lý một tiêu chuẩn lựa chọn rõ, không thay định nghĩa khả nghịch.

## Norm, trace và giới hạn của cách biểu diễn

Độ dài Euclid của vector là căn tổng bình phương tọa độ. Norm Frobenius của A là căn tổng bình phương mọi entries; inner product ma trận là tr(AᵀB) khi cùng shape. Trace chỉ định nghĩa cho ma trận vuông và có cyclic identity khi các sản phẩm có shape phù hợp; nó không cho phép đảo thứ tự mọi ma trận. Những quy tắc này giúp đọc matrix gradients ở B7.

Lab dùng các ma trận hữu hạn để theo null direction, consistency, coordinates và composition; không triển khai một solver tổng quát. Artifact cần domain/codomain, row/column convention, rank, null directions, điều kiện tồn tại và tính duy nhất của nghiệm. Hãy giải một hệ trước khi nói “nhiều chiều hơn” nghĩa là thêm thông tin hoặc “nhiều tham số hơn” nghĩa là nhiều hướng dự đoán độc lập.

# la-projection
## Least squares chọn một đầu ra khả thi gần dữ liệu

[B1](lesson:b-linalg) có ví dụ chiếu lên một đường; LA1 giải rank và null space. Bài này tổng quát hóa hình chiếu rồi tách ba câu hỏi: prediction tối ưu là gì, coefficients có duy nhất không, và cách tính có ổn định không? Đặt A∈Rᵐˣⁿ, b∈Rᵐ và tối thiểu L(x)=½||Ax−b||² theo khoảng cách Euclid. Khi b ngoài Col(A), ta không giải được Ax=b chính xác nhưng vẫn có thể tìm prediction gần nhất.

Mọi y=Ax đều thuộc Col(A), một không gian con đóng trong hữu hạn chiều. Hình chiếu trực giao b̂ lên không gian ấy là duy nhất. Tính duy nhất của b̂ không đồng nghĩa x duy nhất: nếu A có null space, cộng một null vector vào x không đổi y. Hãy tách không gian prediction và không gian parameters trước khi diễn giải một nghiệm regression hoặc một direction của adapter.

## Điều kiện residual vuông góc

Gọi r=b−Ax. Thay x bằng x+εδ tạo prediction đổi εAδ. Khai triển loss cho đạo hàm theo ε tại 0 là −δᵀAᵀr. Muốn tối ưu theo mọi δ, cần Aᵀr=0, hay AᵀAx=Aᵀb. Đây là normal equations; nó nói residual không còn thành phần trong các hướng prediction có thể điều chỉnh. Với objective quadratic lồi này, điều kiện cũng đủ cho tối ưu.

Nếu A full column rank, AᵀA xác định dương và hệ số nghiệm duy nhất. Biểu thức x=(AᵀA)⁻¹Aᵀb hữu ích để suy toán, nhưng không là chỉ dẫn luôn tạo inverse trong code. Nếu rank thiếu, normal equations vẫn có nghiệm least squares nhưng inverse ấy không tồn tại. Tính residual nhỏ cũng chưa cho biết coefficients gần một ground truth khi bài toán rất nhạy.

## Một ví dụ projection có số và phần dư

Cho a=(1,2), A chỉ có một cột a, b=(2,0). aᵀb=2, aᵀa=5 nên x=2/5. Prediction (2/5,4/5), residual (8/5,−4/5), aᵀr=0. Squared residual norm bằng 16/5, loss bằng 8/5. Tổng squared norm của b bằng 4, tách thành prediction norm²=4/5 và residual norm²=16/5 theo Pythagoras.

Projection matrix P=aaᵀ/(aᵀa)=[[1,2],[2,4]]/5 thỏa Pᵀ=P và P²=P. Chiếu lần nữa không đổi kết quả. Tuy nhiên P nói chung không giữ độ dài: hướng vuông góc với a bị đưa về 0. Tất cả eigenvalues của một orthogonal projector là 0 hoặc 1; không gọi nó là rotation chỉ vì công thức có chuyển vị.

$$P=QQ^\top,\qquad Q^\top Q=I,\qquad \widehat b=Pb,\qquad Q^\top(b-\widehat b)=0$$

## Orthonormal basis và QR

Nếu columns Q là orthonormal basis cho Col(A), tọa độ hình chiếu là Qᵀb và prediction QQᵀb. Q có thể không vuông: QᵀQ=I nhưng QQᵀ là projector, chưa là identity toàn output space. Đây là một ví dụ cụ thể cho việc chỉ nói “ma trận trực giao” mà bỏ shape có thể gây nhầm.

Với A full column rank, thin QR viết A=QR, R vuông tam giác trên khả nghịch. Least squares trở thành giải Rx=Qᵀb bằng triangular solve; phần residual ngoài Col(Q) không thể giảm. Gram–Schmidt giải thích cách trừ các hình chiếu để tạo basis, nhưng dạng cổ điển có thể mất trực giao do rounding. Các solver thực thường dùng biến thể ổn định hơn như Householder; lab chỉ minh họa hình học, không chứng nhận một QR implementation production.

## Pseudoinverse chọn nghiệm có norm nhỏ nhất

Khi rank thiếu, SVD A=UΣVᵀ cho Moore–Penrose pseudoinverse A⁺=VΣ⁺Uᵀ, với singular values dương được nghịch đảo và zero giữ zero. x⁺=A⁺b là nghiệm least squares có Euclidean norm nhỏ nhất. Mọi nghiệm least squares khác có dạng x⁺+z, z∈Null(A). “Nhỏ nhất” ở đây theo parameter norm đã chọn, không tự nghĩa là tốt nhất về generalization hoặc fairness.

Với A=[1,1], b=2, tất cả x=(t,2−t) fit chính xác. Norm²=t²+(2−t)²=2(t−1)²+2 nhỏ nhất tại (1,1). Prediction đều bằng 2 nhưng parameter norms khác. Trong số học hữu hạn, singular values rất nhỏ cần cutoff theo scale/tolerance; numerical rank có thể khác exact rank. LA3 giải vì sao nghịch đảo một singular value nhỏ khuếch đại sai số.

## Ridge đổi objective và làm co hướng học

Thêm λ||x||²/2 với λ>0 cho hệ (AᵀA+λI)x=Aᵀb, có nghiệm duy nhất. Với A=[1,1], b=2, symmetry cho x₁=x₂=2/(2+λ); tại λ=2, x=(½,½), prediction bằng 1. Ridge chủ động chấp nhận residual để giảm norm; nó không phải một cách tính khác của nghiệm exact-fit (1,1).

Theo SVD, hệ số filter của ridge trên hướng σ là σ/(σ²+λ), thay vì 1/σ của pseudoinverse tại σ>0. Hướng singular nhỏ bị hạn chế khuếch đại. λ có ý nghĩa theo loss reduction và feature units; đổi sum sang mean mà giữ nguyên λ thay tỷ trọng regularization. Bias/intercept có thể được miễn phạt trong một recipe nhưng phải nêu rõ.

## Metric, weights và numerical stability

Nếu residual được chấm bằng rᵀWr với W symmetric positive definite, orthogonality và projection theo W-inner product, không theo Euclid cũ. Feature scaling hoặc sample weights cũng có thể đổi coefficients/objective; đừng dùng một kết quả sau chuẩn hóa như thể chỉ đổi cách hiển thị tọa độ. Centering trong regression/PCA phải fit trên training data để tránh đưa holdout information vào preprocessing.

Với full column rank, κ₂(AᵀA)=κ₂(A)²; tạo normal equations có thể làm bài toán tính toán nhạy hơn. QR/SVD giải cùng least-squares objective với đặc tính số khác, còn ridge đổi objective. Lab cung cấp projection/minimum-norm/ridge fixtures, không benchmark solver. Artifact cần metric, rank/tolerance, regularizer, reduction và residual; hãy giải thích mỗi lựa chọn thay bài toán hay chỉ thay thuật toán tính.

# la-spectrum
## Eigenvectors và singular vectors trả lời hai câu hỏi

Trị riêng cần ma trận vuông: Av=λv cho một hướng được ánh xạ về chính đường của nó. Ma trận thực không đối xứng có thể có trị riêng phức hoặc không đủ eigenvectors để diagonalize. Ví dụ rotation 90 độ không có real eigenvector khác 0, trong khi singular values đều bằng 1. Vì vậy không thay eigenvalue decomposition cho SVD chỉ vì software có cả hai functions.

Với A real symmetric, spectral theorem cho A=QΛQᵀ, Q orthogonal và λ real. Với ma trận bất kỳ m×n, SVD cho các orthonormal input/output directions vᵢ,uᵢ và scales σᵢ≥0 sao cho Avᵢ=σᵢuᵢ. Input và output directions có thể ở các không gian khác chiều. Negative eigenvalue mô tả đảo dấu trên một eigen-direction; singular value đo stretch nên không âm.

## PSD là điều kiện trên mọi hướng

A symmetric positive semidefinite khi vᵀAv≥0 với mọi v, tương đương eigenvalues không âm. Positive definite yêu cầu >0 với mọi v khác 0. Ma trận covariance có property này vì vᵀCov(X)v=Var(vᵀX)≥0 khi moments tồn tại. AᵀA cũng PSD vì vᵀAᵀAv=||Av||²; nó PD chỉ khi A full column rank.

Không kiểm PSD bằng việc nhìn các entries đều dương. [[1,2],[2,1]] có entries dương nhưng theo v=(1,−1), quadratic form bằng −2 và eigenvalue theo hướng đó bằng −1. Ngược lại một PSD covariance có thể có off-diagonal âm. Hessian tại một interior local minimum của hàm C² phải PSD; PSD tại một điểm riêng lẻ chưa chứng minh đó là minimum hoặc hàm convex toàn miền, như CA2 sẽ chỉ rõ.

## SVD định lượng xấp xỉ hạng thấp

Sắp σ₁≥σ₂≥… và giữ k terms A_k=Σᵢ≤k σᵢuᵢvᵢᵀ. Định lý Eckart–Young–Mirsky cho nghiệm tối ưu trong các matrices rank≤k theo Frobenius và spectral norm. Error Frobenius bình phương là Σᵢ>kσᵢ², spectral error là σ_(k+1). Ties có thể làm subspace/basis lựa chọn không duy nhất. Không suy tối ưu cho task loss, quantization constraints hoặc mọi norm khác từ kết quả này.

Ở đây 0≤k≤min(m,n); quy ước singular values ngoài danh sách hữu hạn bằng 0. Khi k đã bao phủ toàn rank, các errors bằng 0, còn nếu chỉ giữ một phần của nhóm singular values bằng nhau thì có thể chọn nhiều bases/subspaces tối ưu. Dấu của từng cặp singular vectors cũng có thể đổi đồng thời mà A không đổi; không so một vector riêng lẻ giữa hai software runs như một định danh duy nhất.

Với A=diag(3,1), rank-one truncation diag(3,0) có Frobenius error 1 và giữ 9/10 tổng squared singular values. Nhân rank-one matrix ấy với 100 vẫn rank 1 nhưng norm tăng 100 lần. Low rank giới hạn số hướng, không giới hạn update magnitude; đó là cầu nối chính xác tới LoRA/SF4. Một direction singular nhỏ còn có thể quan trọng cho downstream labels dù đóng ít reconstruction energy.

$$\|A-A_k\|_F^2=\sum_{i>k}\sigma_i^2,\qquad \|A-A_k\|_2=\sigma_{k+1}$$

## PCA cần centering và một objective cụ thể

Đặt data matrix X có n observations theo hàng và d features theo cột, đã trừ training mean μ. Covariance convention C=XᵀX/n có eigenvectors là right singular vectors của X, eigenvalues σᵢ²/n. PCA chọn k directions để tối đa projected variance, tương đương tối thiểu squared reconstruction error quanh mean. Nếu dùng n−1, eigenvalues đổi scale nhưng eigenvectors không đổi khi n>1.

Toy data gồm (2,0),(−2,0),(0,1),(0,−1), đã centered. C=diag(2,½), nên PC1 là trục x, explained-variance ratio bằng 2/(2+½)=4/5. Projection rank 1 giữ hai điểm trên trục x và đưa hai điểm còn lại về gốc. Reconstruction squared error trung bình bằng ½, đúng bằng eigenvalue bị bỏ. Tỷ lệ 80% là variance của dataset theo units này, không là 80% nhãn hoặc năng lực reasoning được giữ.

Không center là tối ưu một objective quanh gốc khác; scale feature thứ hai lên 3 cho covariance diag(2,4½), khiến PC1 chuyển sang trục y. Standardization vì vậy là quyết định metric/data, không luôn là thao tác trung tính. PCA fit trên cả holdout làm leakage; whitening còn chia theo căn eigenvalues và cần policy cho directions zero/rất nhỏ.

## Condition number gắn với bài toán và norm

Với square nonsingular A, κ₂(A)=||A||₂||A⁻¹||₂=σ_max/σ_min≥1. Với A symmetric positive definite, nó bằng λ_max/λ_min. Với indefinite matrix, signed eigenvalue ratio không là công thức ấy. Full-column-rank rectangular matrices có analogous singular-value ratio; rank-deficient inverse problem không có finite inverse condition number theo nghĩa này.

Cho A=diag(1,10⁻⁶), b=(1,0), nghiệm x=(1,0). Đổi b thành (1,10⁻⁶), perturbation nhỏ về norm, nghiệm thành (1,1). Số điều kiện 10⁶ mô tả worst-case sensitivity, không khẳng định mọi perturbation đều bị khuếch đại đúng mức ấy. Determinant nhỏ cũng không tự là condition number: cI có κ₂=1 cho mọi c khác 0, dù determinant có thể rất nhỏ hoặc rất lớn.

## Độ nhạy của bài toán khác độ ổn định thuật toán

Trace và determinant tổng hợp spectrum theo những cách khác. Với square A, trace là tổng eigenvalues, determinant là tích eigenvalues có multiplicities; với symmetric PSD, trace cũng là tổng nonnegative directional variances nếu A là covariance. Hai matrices diag(100, 0.01) và identity2 đều determinant 1 nhưng điều kiện số lần lượt 10000 và 1. Một summary scalar không giữ toàn bộ spectrum; riêng determinant không cho biết hướng nào nhạy nhất hoặc PCA nên giữ bao nhiêu components.

Một solver backward stable có thể trả nghiệm chính xác cho input gần input gốc, nhưng forward error vẫn lớn khi bài toán ill-conditioned. Residual nhỏ không tự chứng minh coefficient error nhỏ. Ngược lại clipping singular values hoặc ridge có thể ổn định numerical outputs bằng cách đổi estimator/objective; cần đánh giá bias và downstream behavior riêng thay vì gọi mọi khác biệt là lỗi solver.

Lab dùng diagonal/2D fixtures để tính spectrum, PCA, low-rank errors và perturbation amplification; không tự viết general eigensolver hoặc SVD. Artifact cần symmetry/PSD assumptions, rank, metric, centering/scaling, solver tolerance và error units. Dự đoán một direction giữ hay mất trước khi đọc kết quả; biểu đồ đẹp hoặc explained variance cao chưa thay đánh giá nhiệm vụ thật.
