@lesson ds-weight-sync | DS3 | Đồng Bộ Trọng Số Trainer → Inference: Băng Thông, Phiên Bản Token & Chuyển Đổi An Toàn
@sig meaning.h3.p.p.anim.h3.p.p.h3.p.formula.p.h3.p.ul.p.h3.p.p.anim.h3.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Đưa trọng số mới sang máy sinh câu: nhanh, đúng phiên bản, đổi an toàn
@short
Đồng bộ trọng số
@lede
Trainer vừa học xong một bước, nhưng cụm máy sinh câu vẫn đang viết bằng mô hình cũ. Chuyển 140 GB trọng số sang đó mất bao lâu, và những câu đang viết dở thì tính sao?
@studio
- Hai người chép chung một cuốn sách, nhưng mỗi người cầm một lần in khác nhau. Hãy dùng hình ảnh đó để giải thích lỗi trộn phiên bản, và vì sao đọc bản chép vẫn khó thấy sai.
- Tự suy hệ số $(M+n-1)/M$ của cách gửi dây chuyền bằng cách vẽ lịch cho 3 mảnh và 2 máy. Khi $M$ rất lớn, hệ số tiến về đâu?
- Viết quy trình đổi trọng số cho một cụm nhiều GPU: nạp vào đâu, đổi lúc nào, thử bằng câu nào, và nếu thấy sai thì quay lại ra sao?
@body

[[0 meaning]]
.why Trong RL và OPD cỡ lớn, nơi học và nơi sinh câu là hai cụm máy khác nhau. Bài này tính thời gian đưa trọng số mới sang, theo dõi token nào do phiên bản nào viết, và chỉ ra những lỗi trộn phiên bản không hề báo động.
.learn
- Tính thời gian gửi trọng số theo ba cách: lần lượt, theo cây và theo dây chuyền.
- Chọn cách xử lý những câu đang viết dở khi trọng số mới tới.
- Giải thích vì sao cập nhật nhỏ có thể không làm bản bfloat16 nhúc nhích.
.pre DS2 về phục hồi, NE2 về lịch chạy, và TM1 về policy đã sinh ra dữ liệu.
.next KC3 về rollout viết dở qua nhiều vòng, TM3 về cách kiểm tra cả hệ thống.
[[/]]

## DS3.1 | Người học đã đổi ý, người làm bài chưa biết

Khi huấn luyện mô hình lớn bằng RL hay OPD, người ta thường chia hai cụm GPU: một cụm là trainer, một cụm chuyên sinh câu trả lời. Cứ sau mỗi lần cập nhật, trọng số mới phải đi từ cụm này sang cụm kia. Nếu cụm sinh câu ngừng lại để đợi, GPU của nó ngồi không. Nếu nó không đợi, nó viết bằng mô hình cũ.

[DS2](lesson:ds-recovery) có nhắc một chuyện khó: trọng số đổi giữa chừng thì câu trả lời thành sản phẩm của nhiều phiên bản nối nhau. Ở đó là do máy hỏng. Hôm nay mọi máy đều chạy tốt, và nó vẫn xảy ra sau mỗi bước huấn luyện. Câu hỏi của cả bài là **phiên bản nào đang ở đâu**.

[[4 anim]]
% scene=versions id=anim-ds-weight-sync-1
.lens Khi đổi ngay giữa câu, câu 1 và câu 3 chứa token của hai phiên bản. Chuyển sang chế độ "viết nốt rồi đổi" để xem cái giá phải trả nằm ở đâu.
[[/]]

## DS3.2 | 140 GB đi qua đường ống

Lấy một mô hình 70 tỉ tham số, mỗi tham số 2 byte: tổng cộng 140 GB. Qua đường truyền 50 GB/s, nó mất $140/50=2{,}8$ giây. Qua mạng 10 Gbit/s, tức $1{,}25$ GB/s, nó mất 112 giây. Đó là mức tối thiểu, chưa tính đóng gói và chờ đợi.

Mấy giây ấy nhiều hay ít thì phải so với nhịp huấn luyện. Giả sử một bước huấn luyện mất 30 giây và cụm sinh câu dừng hẳn trong lúc nhận. Với mạng nhanh, phần chờ chiếm $2{,}8/(30+2{,}8)\approx8{,}5\%$ thời gian. Với mạng chậm, chuyển trọng số mất 112 giây, lâu gần gấp bốn lần việc học.

Huấn luyện LoRA thì chuyện đổi hẳn. LoRA giữ nguyên ma trận gốc và chỉ học hai ma trận mỏng cộng thêm vào ([SF4](lesson:sft-adapters)), nên chỉ phải gửi hai ma trận ấy. Với ma trận gốc $4096\times4096$ và rank 16, chúng có $2\times4096\times16$ số, nặng 256 KiB. Ma trận đầy đủ có $4096\times4096$ số, nặng 32 MiB. Tỉ lệ là $4096/(2\times16)=128$ lần.

## DS3.3 | Gửi cho mười sáu máy mà gần như gửi cho một

Phép tính vừa rồi mới có một máy nhận. Nếu có 16 máy và nguồn gửi lần lượt từng máy, ta mất $16\times2{,}8\approx45$ giây. Phí quá, vì máy nhận xong rồi lại ngồi chơi. Cho máy nào nhận xong thì gửi tiếp cho máy khác (gửi theo cây), số bản sao sẽ gấp đôi sau mỗi vòng: 1, 2, 4, 8, 16, 32. Cần đủ 17 bản (nguồn và 16 máy) nên phải 5 vòng, khoảng 14 giây.

Vẫn còn chỗ phí: mỗi máy phải nhận trọn mô hình rồi mới bắt đầu gửi. Ta cắt mô hình thành $M$ mảnh và cho các máy đứng thành dây chuyền, vừa nhận mảnh 2 vừa chuyển mảnh 1 cho người kế tiếp. Gọi $n$ là số máy nhận. Mảnh đầu tiên mất $n$ nhịp để tới máy cuối, sau đó mỗi nhịp có thêm một mảnh tới nơi, còn $M-1$ mảnh nữa là xong. Tổng cộng $M+n-1$ nhịp. Gửi cả mô hình cho một máy mất $S/B$, với $S$ là dung lượng và $B$ là băng thông, nên một mảnh chỉ mất $\frac1M\cdot\frac SB$. Nhân số nhịp với độ dài mỗi nhịp:

[[10 formula]]
% công thức (giữ nguyên): T_{\rm pipeline}\approx \frac{M+n-1}{M}\cdot\frac{S}{B},\qquad \frac{100+16-1}{100}\times 2{,}8\approx 3{,}2\ \text{giây}
.cap Phân số đầu cho biết chậm hơn gửi một máy bao nhiêu lần. Với 100 mảnh và 16 máy, chỉ là $1{,}15$ lần.
[[/]]

:::slow Vì sao cắt nhỏ lại nhanh, khi tổng số byte vẫn thế?
Thử 4 mảnh và 3 máy. Máy 1 nhận bốn mảnh ở các nhịp 1 tới 4. Máy 2 luôn trễ hơn một nhịp, nên nhận ở nhịp 2 tới 5. Máy 3 nhận ở nhịp 3 tới 6. Cả ba xong sau $4+3-1=6$ nhịp, mà mỗi nhịp chỉ bằng $1/4$ thời gian gửi trọn mô hình, tức $1{,}5$ lần gửi cho một máy.

Thêm một máy chỉ thêm một nhịp, và mảnh càng nhỏ thì nhịp càng ngắn. Cắt thành 100 mảnh, ba máy chỉ mất $102/100$ lần.
:::

Quay lại 16 máy: từ 45 giây còn $3{,}2$ giây, gần bằng gửi cho một máy. Điều kiện là mỗi máy nhận và gửi cùng lúc, cả hai chiều đều đủ tốc độ. Nếu nhiều máy phải chung một đường lên thì công thức này lạc quan quá mức.

:::far Cùng một phép đếm với pipeline parallelism
$M+n-1$ chính là số lượt $m+p-1$ ở [S4](lesson:sys-parallel), nơi $m$ micro-batch chảy qua $p$ nhóm lớp. Cùng một dây chuyền, bên kia chở activation, bên này chở trọng số.

Vậy sao không cắt thành một triệu mảnh? Vì mỗi mảnh còn tốn một khoản cố định $\alpha$ để khởi động việc gửi. Thử cộng $\alpha$ vào độ dài mỗi nhịp rồi tìm $M$ tốt nhất.
:::

## DS3.4 | Trọng số mới tới khi câu còn viết dở

Gửi nhanh tới đâu thì lúc trọng số mới tới, cụm sinh câu vẫn đang bận. Một câu trả lời dài cần 60 giây để viết, mà trainer cứ 30 giây lại có bản mới, nên lần nào cũng gặp những câu viết dở. Bạn có ba lựa chọn, không cái nào miễn phí:

- **Viết nốt bằng bản cũ rồi mới đổi.** Mỗi câu thuộc đúng một phiên bản, dễ nghĩ và dễ kiểm tra. Đổi lại, bạn phải chờ câu dài nhất, hoặc giữ hai bản trọng số trong bộ nhớ.
- **Bỏ những câu dở.** Đơn giản nhất, nhưng câu dài hay bị bắt gặp lúc còn dở nên bị bỏ nhiều hơn. Đây lại là độ lệch về phía câu ngắn mà DS2 đã tính và [NE2](lesson:ne-scheduling) đã cảnh báo, chỉ khác là không máy nào hỏng.
- **Đổi ngay giữa câu.** Nửa đầu do bản 7 viết, nửa sau do bản 8. Bạn phải ghi phiên bản và log-xác suất cho từng token. KV cache tính bằng bản 7 cũng không dùng được cho bản 8, nên phải chạy lại phần đã viết. Bỏ qua bước này thì query của bản 8 sẽ đi hỏi key và value của bản 7, và các token mới đến từ một mô hình lai không ứng với checkpoint nào cả.

Cách thứ ba vẫn dùng được, miễn là loss biết chuyện gì đã xảy ra. Tỉ số importance lấy xác suất mô hình đang học cho token, chia cho xác suất lúc token được sinh. [TM1](lesson:tm-policy-laws) gọi mẫu số ấy là $b$, và $b$ phải là của đúng phiên bản đã sinh ra **từng token**.

Thử một token ở nửa sau. Bản 8 viết nó với xác suất $0{,}4$, mô hình đang học cũng cho $0{,}4$, nên tỉ số đúng là $1$: chẳng có gì phải sửa. Nếu cả câu bị ghi là của bản 7, mà bản 7 chỉ cho token này $0{,}2$, tỉ số thành $2$. Token ấy được học nặng gấp đôi, và không có thông báo lỗi nào.

## DS3.5 | Mọi GPU phải đổi cùng một nhịp

Trộn phiên bản còn có thể xảy ra ở một chỗ kín hơn: ngay bên trong một phép tính. Mô hình lớn được cắt ra nhiều GPU. Nếu GPU 0 đã nhận bản mới mà GPU 1 còn bản cũ, phép nhân ma trận sẽ ghép nửa mô hình này với nửa mô hình kia. Chữ sinh ra trông vẫn bình thường, nên nhìn bằng mắt khó mà thấy. Cách an toàn là nạp bản mới vào một vùng nhớ riêng, đợi mọi GPU xác nhận đã nạp đủ và khớp mã kiểm tra (checksum), rồi cùng chuyển ở ranh giới giữa hai bước sinh token.

Đổi xong, bạn nên thử ngay. Giữ sẵn một bộ nhỏ các câu cố định, chấm log-xác suất của chúng ở cụm sinh rồi so với trainer. Lệch cỡ sai số làm tròn là bình thường. Lệch nhiều ở vài câu thì nên nghi: thiếu một tầng, nhầm adapter, hay sai kiểu lượng tử hóa. [TM3](lesson:tm-system-audit) tìm lỗi cho cả hệ thống cũng bắt đầu như vậy: đóng băng dữ liệu, cho hai máy chấm cùng những token.

[[19 anim]]
% scene=numerics id=anim-ds-weight-sync-2
.lens Giữ định dạng bfloat16 và xem giá trị thật nhích dần từ 1. Nó phải đi quá điểm giữa thì số được lưu mới nhảy sang nấc kế tiếp.
[[/]]

## DS3.6 | Học rồi mà bản gửi đi vẫn y như cũ

Có khi bạn làm đúng mọi bước, trọng số "mới" đã sang tới nơi, vậy mà cụm sinh câu không thay đổi gì. Lý do nằm ở phép làm tròn. Trainer giữ trọng số bằng FP32, còn cụm sinh nhận bản bfloat16. Ngay trên số 1, hai giá trị bfloat16 liền nhau cách nhau $2^{-7}\approx0{,}0078$. Phép làm tròn chọn nấc gần nhất, nên một trọng số bằng 1 vừa được cộng $0{,}0001$ sẽ về đúng 1. Muốn sang nấc kế tiếp, tổng thay đổi phải vượt nửa khoảng cách, tức $0{,}0039$. Với những bước $0{,}0001$ cùng chiều, phải khoảng 40 bước.

Việc học vẫn diễn ra, vì bản FP32 vẫn cộng dồn từng chút. Chỉ là policy sinh dữ liệu đi theo bậc thang, còn policy đang học đi theo đường dốc, và giữa hai lần nhảy chúng lệch nhau. Hai engine ở [chương 5](lesson:icepop) lệch nhau vì tính khác nhau; ở đây chúng lệch dù việc gửi không sai một byte.

Tình huống tệ thật sự là khi ai đó làm tròn luôn bản chính về bfloat16 sau mỗi bước: khi ấy mỗi lần cộng $0{,}0001$ đều bị xóa sạch, và trọng số đứng yên mãi. [S3](lesson:sys-precision) giải thích vì sao các số dấu phẩy động lại cách nhau như thế.

## DS3.7 | Nên theo dõi những gì?

Các lỗi trong bài giống nhau ở một điểm khó chịu: loss vẫn chạy, chữ vẫn đẹp, không ai báo gì. Muốn thấy chúng, bạn phải tự ghi số:

- Thời gian chuyển, thời gian chờ, và phần trăm thời gian cụm sinh câu ngồi không.
- Phân bố tuổi của token, tức là trainer đang ở bước nào trừ đi bước của phiên bản đã viết token ấy.
- Tỉ lệ câu chứa nhiều phiên bản, và tỉ lệ câu bị bỏ, chia theo độ dài.
- Độ lệch log-xác suất trên bộ câu kiểm tra sau mỗi lần đổi trọng số.

Với tuổi của token, đừng chỉ nhìn trung bình. Một nhóm nhỏ câu rất dài có thể mang tuổi rất cao mà trung bình vẫn đẹp, và đó thường lại là những bài khó nhất. Hãy xem thêm phân vị 95, tức mức tuổi mà chỉ 5% số token vượt qua, chia theo độ dài câu.

[[26 code]]
.title DS3 · Thời gian gửi và nấc làm tròn
.prompt Hãy tính tay trước: thời gian gửi cho một máy, cho 16 máy theo ba cách, và số lần LoRA nhẹ hơn. Rồi đoán xem sau bao nhiêu lần cộng $0{,}0001$ thì bản bfloat16 của số 1 mới đổi. Thử cắt mô hình thành 10 mảnh thay vì 100 và giải thích con số mới.
.explain Chương trình in ra $2{,}8$, $44{,}8$, $14$ và $3{,}22$ giây, rồi mô phỏng phép làm tròn bfloat16 để thấy số 1 đứng yên tới bước 39 và nhảy ở bước 40. Các con số về mô hình và đường truyền là ví dụ tự đặt, nên thời gian thật trên máy của bạn sẽ dài hơn.
[[/]]

[[27 conceptlab]]
% model=numerics id=clab-ds-weight-sync
.lens Cùng ba logit, cộng thêm một lượng chung thật lớn rồi so hai cách tính softmax. Hai cụm máy dùng hai cách tính khác nhau cũng có thể cho log-xác suất khác nhau, dù trọng số giống hệt.
[[/]]

[[28 summary]]
.items
- Cắt mô hình thành mảnh và gửi theo dây chuyền thì gửi cho 16 máy chỉ lâu hơn gửi cho một máy khoảng $1{,}15$ lần, nếu mỗi máy nhận và gửi được cùng lúc.
- Đổi trọng số giữa câu thì phải ghi phiên bản và log-xác suất theo từng token, và tính lại KV cache.
- Bản làm tròn thay đổi theo bậc thang, nên mô hình sinh dữ liệu và mô hình đang học có thể lệch nhau ngay cả khi việc gửi hoàn hảo.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Một mô hình 70 tỉ tham số, mỗi tham số 2 byte, gửi qua đường truyền 50 GB/s. Ít nhất mất bao lâu?
A) $1{,}4$ giây
*B) $2{,}8$ giây
C) 28 giây
D) 112 giây
E: Mô hình nặng 140 GB, và $140/50=2{,}8$. Con số 112 giây là khi dùng mạng 10 Gbit/s.

Q: Cắt mô hình thành 100 mảnh, gửi dây chuyền cho 16 máy. So với gửi cho một máy thì lâu hơn bao nhiêu?
A) Gấp 16 lần
B) Gấp 4 lần
*C) Gấp khoảng $1{,}15$ lần
D) Chỉ bằng $1/16$
E: Cần $100+16-1=115$ nhịp thay vì 100 nhịp. Các máy gửi và nhận gối nhau nên gần như không ai ngồi chờ.

Q: Trọng số vừa đổi trong lúc một câu đang viết dở. KV cache của phần đã viết còn dùng được không?
*A) Không, phải chạy lại phần đã viết bằng bản mới
B) Có, vì các token không đổi
C) Có, chỉ cần tính lại V
D) Có, chỉ cần đổi token ID
E: Token vẫn thế, nhưng K và V được tính bằng trọng số cũ. Dùng tiếp sẽ tạo ra một mô hình lai không ứng với checkpoint nào.

Q: Mỗi lần đổi trọng số, ta bỏ hết những câu đang viết dở. Dữ liệu thu được bị lệch thế nào?
A) Câu trung bình dài ra
B) Không lệch, vì bỏ ngẫu nhiên
C) Lệch theo teacher
*D) Nghiêng về câu ngắn
E: Câu dài mất nhiều thời gian viết hơn, nên dễ còn dở đúng lúc trọng số mới tới.

Q: Một trọng số bằng 1 được cập nhật thêm $0{,}0001$, rồi gửi đi bằng bfloat16. Cụm sinh câu nhận được số nào?
A) $1{,}0001$
*B) $1$, y như cũ
C) $1{,}0078$
D) $0{,}9999$
E: Nấc kế tiếp sau 1 cách khoảng $0{,}0078$, mà $0{,}0001$ còn xa mới tới nửa khoảng ấy nên bị làm tròn về 1.

Q: GPU 0 đã dùng bản mới, GPU 1 còn dùng bản cũ. Vì sao lỗi này khó phát hiện?
A) Vì hệ thống dừng ngay trước khi kịp ghi log
B) Vì tốc độ chỉ giảm một nửa
*C) Vì câu sinh ra trông vẫn bình thường
D) Vì loss thành NaN
E: Không có lỗi nào được báo. Muốn thấy, hãy chấm log-xác suất trên một bộ câu cố định và so với trainer.
[[/]]
