@lesson lab-b300 | G0 | Setup server GPU B300: từ driver tới bài kiểm tra đầu tiên
@sig frameworkmap.meaning.p.cards2.h3.ul.anim.conceptlab.h3.ol.key.h3.ol.gpulab.gpulab.warn.note.summary.reflist.quiz
@title
Làm quen server GPU B300: từ driver tới lần đo đầu tiên
@short
Cài đặt server GPU B300
@lede
Bạn vừa được giao một server 8 GPU. Trước khi chạy bài lab nào, hãy trả lời ba câu: trong tay mình có gì, đã cài đúng phần mềm cho nó chưa, và nó thật sự chạy nhanh cỡ nào?
@studio
- Giải thích cho một bạn chưa từng dùng server GPU: 288 GB bộ nhớ và 8 TB/s băng thông ảnh hưởng tới hai việc khác nhau nào? Mỗi việc cho một ví dụ.
- Vẽ lại chồng phần mềm từ driver lên tới thư viện. Tầng nào pip cài giúp bạn, tầng nào không? Nếu gặp lỗi "no kernel image is available" thì lỗi nằm ở tầng nào?
- Chạy hai lab rồi so kết quả với thông số NVIDIA công bố. Đoán trước phép đo nào sẽ cách xa thông số nhất, và nghĩ cách kiểm tra xem lời giải thích của bạn có đúng không.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Mọi bài lab trong khóa học đều chạy trên server này. Bỏ ra mười lăm phút cài đúng và tự đo tốc độ, bạn tránh được hàng giờ gỡ lỗi về sau. Bạn cũng có trong tay những con số thật về sức tính, băng thông và tốc độ giao tiếp, để trước mỗi thí nghiệm có thể nhẩm xem nó mất bao lâu.
.learn
- Hiểu mỗi thông số của B300 ảnh hưởng tới việc gì.
- Cài đúng chồng phần mềm cho compute capability 10.3.
- Tự kiểm tra một GPU, rồi kiểm tra giao tiếp giữa 8 GPU.
.pre Không cần biết gì về phần cứng. F4 về hai con số Adam nhớ cho mỗi tham số, để hiểu vì sao huấn luyện tốn bộ nhớ hơn chạy.
.next P1 dùng sức tính và băng thông đo ở đây để đoán mã nhanh hay chậm; S1 tính bộ nhớ và số phép tính cho cả một mô hình; mọi GPU lab đều chạy trên môi trường này.
[[/]]

**NVIDIA B300** là GPU cho trung tâm dữ liệu, thuộc thế hệ **Blackwell Ultra**. Thường thì 8 chiếc được lắp chung trên một bo mạch **HGX B300** (hoặc trong một máy DGX B300) và nói chuyện với nhau qua NVLink thế hệ 5. Bảng thông số của nó rất dài, nhưng bạn chỉ cần để ý bốn mục dưới đây: chứa được bao nhiêu, lấy dữ liệu ra nhanh cỡ nào, các GPU nói chuyện với nhau nhanh cỡ nào, và tính nhanh cỡ nào. Với mỗi mục, hãy thử đoán xem nó giúp được việc gì trước khi đọc phần giải thích.

[[3 cards2]]
.cards
- Bộ nhớ: 288 GB HBM3e mỗi GPU :: Gấp khoảng $3{,}6$ lần H100 (80 GB). Cả node 8 GPU có khoảng $2{,}3$ TB. Con số này quyết định mô hình to cỡ nào thì còn chứa được.
- Băng thông bộ nhớ: khoảng 8 TB/s :: Tốc độ đưa dữ liệu từ bộ nhớ tới chỗ tính. Nó quan trọng với những việc đọc nhiều mà tính ít, như sinh từng token của LLM.
- NVLink 5: $1{,}8$ TB/s mỗi GPU :: Đường nói chuyện giữa các GPU trong cùng node. Bạn cần nó khi chia một mô hình ra nhiều GPU mà các mảnh phải trao đổi liên tục, như tensor hay expert parallelism (bài S4).
- Tính toán độ chính xác thấp :: Tensor Core, phần chuyên nhân ma trận của GPU, ở thế hệ 5 hỗ trợ cả số FP8 (1 byte) và FP4 (nửa byte). NVIDIA công bố khoảng 15 PFLOPS ở định dạng NVFP4, tính cho phép nhân ma trận dày (dense).
[[/]]

## G0.1 | Đổi thông số thành câu trả lời cho việc của bạn

Con số trong bảng thông số chỉ có ích khi nó giúp bạn quyết định điều gì. Ta lấy lại từng con số ở trên và hỏi nhờ nó mình biết trước được chuyện gì.

- **288 GB cho bạn biết cái gì vừa.** Ở F4, Adam phải nhớ thêm hai con số cho mỗi tham số. Cộng chúng với trọng số, gradient và một bản sao chính xác của trọng số, ta được khoảng 16 byte cho mỗi tham số (S1 đếm từng khoản). Fine-tune toàn bộ một mô hình 7B, tức 7 tỉ tham số, vì vậy cần khoảng 112 GB. Một GPU B300 chứa được, còn dư chỗ cho activation. Với GPU 80 GB thì bạn buộc phải chia ra nhiều GPU.
- **8 TB/s cho bạn biết sinh chữ nhanh tới đâu.** LLM sinh chữ lần lượt từng token, và với batch nhỏ, mỗi token đòi đọc lại toàn bộ trọng số từ bộ nhớ. GPU tính xong rất nhanh rồi ngồi chờ dữ liệu, nên băng thông mới là thứ chặn tốc độ. P1 vẽ chuyện này thành hình roofline, S2 dùng nó cho cả hệ thống phục vụ.
- **NVLink cho bạn biết nên chia việc thế nào.** Hai GPU trong cùng node trao đổi dữ liệu nhanh hơn rất nhiều so với hai GPU ở hai máy nối qua mạng. Vì vậy những kiểu song song phải trao đổi liên tục, như tensor parallelism, nên nằm gọn trong một node.
- **FP8 và FP4 là một cuộc đánh đổi.** Dùng ít bit hơn thì nhanh hơn và nhẹ hơn, nhưng số kém chính xác hơn (bài S3). Các lab bên dưới dùng bf16, kiểu số 2 byte an toàn và phổ biến khi huấn luyện.

:::slow Băng thông chặn tốc độ sinh chữ thế nào?
Lấy một mô hình 7 tỉ tham số lưu bằng số 2 byte, nặng 14 GB. Mỗi token phải đọc hết 14 GB ấy một lần. Với $8$ TB/s, tức $8000$ GB/s, riêng việc đọc đã mất $14/8000=0{,}00175$ giây. Một giây vì thế được nhiều nhất khoảng $570$ token cho một câu, dù GPU có tính nhanh tới đâu. Thay bằng GPU tính nhanh gấp đôi mà băng thông như cũ, con số $570$ vẫn đứng yên.
:::

[[6 anim]]
% scene=memstack id=anim-lab-b300-1
.lens Một mô hình 7 tỉ tham số ở FP16 chỉ nặng 14 GB. Vì sao huấn luyện nó lại cần nhiều bộ nhớ hơn thế nhiều lần? Xem từng phần chồng lên nhau, rồi thử đổi sang LoRA.
[[/]]

[[7 conceptlab]]
% model=cost id=lab-b300-lab-1
.lens Thêm GPU thì việc xong sớm hơn, nhưng tổng giờ GPU phải trả có giảm không? Đổi số worker và chi phí giao tiếp trong mô hình giả định này để xem.
[[/]]

## G0.2 | Bốn tầng phần mềm, từ dưới lên

Những con số trên chỉ thành sự thật khi phần mềm biết dùng phần cứng này. Phần lớn lỗi khi cài đặt đến từ hai tầng phần mềm không khớp phiên bản với nhau. Biết có những tầng nào thì khi gặp lỗi, bạn biết phải nhìn vào đâu.

1. **Driver NVIDIA**, cài trên máy chủ, là lớp nói chuyện trực tiếp với phần cứng. CUDA 13 cần driver đời mới, dòng R580 trở lên. Kiểm tra bằng lệnh `nvidia-smi`.
2. **CUDA runtime, cuBLAS, cuDNN, NCCL** là các thư viện tính toán và giao tiếp. Khi bạn cài PyTorch bằng pip, chúng được **tải kèm**. Bạn không cần tự cài CUDA Toolkit, trừ khi muốn tự biên dịch kernel, tức chương trình nhỏ chạy trên GPU.
3. **PyTorch** là framework chính cho mọi bài lab.
4. **Các thư viện phía trên** gồm transformers, datasets, TRL, vLLM và những thứ tương tự (bài FW1–FW3).

:::key Vì sao phải chọn đúng bản PyTorch
Mỗi thế hệ GPU có một mã kiến trúc, và kernel phải được biên dịch cho đúng mã đó. B300 là **sm_103**, còn gọi là compute capability 10.3. CUDA 12.9 là bản đầu tiên cho biên dịch tới sm_103, và CUDA 13.0 hỗ trợ đầy đủ.

Nếu bản PyTorch của bạn không có kernel cho kiến trúc này, bạn sẽ gặp lỗi *"no kernel image is available for execution on the device"*. Cách an toàn là cài bản PyTorch dựng với CUDA 13 (**cu130**), rồi chạy script kiểm tra bên dưới. Các bản phát hành thay đổi thường xuyên, nên hãy lấy lệnh cài mới nhất từ trang "Get Started" của PyTorch.
:::

## G0.3 | Cài đặt theo thứ tự, kiểm tra từng chặng

Bốn tầng ấy được cài từ dưới lên, và mỗi bước nên kiểm tra xong mới sang bước sau. Làm một mạch tới cuối rồi mới thử thì khó biết bước nào hỏng.

1. Chạy `nvidia-smi`. Bạn phải thấy đủ 8 GPU B300, phiên bản driver và dòng "CUDA Version". Dòng này cho biết bản CUDA cao nhất mà driver hỗ trợ, chưa nói gì về bản bạn đang dùng.
2. Chạy `nvidia-smi topo -m` để xem các GPU nối với nhau qua NVLink (ký hiệu bắt đầu bằng NV) hay chỉ qua PCIe.
3. Tạo một môi trường Python riêng cho mỗi dự án, bằng venv hoặc uv, với Python 3.12. Nhờ vậy các dự án không giẫm lên phiên bản thư viện của nhau.
4. Cài PyTorch bản cu130 trước, rồi mới cài các thư viện khác.
5. Chạy **Lab 1** để kiểm tra GPU và đo tốc độ. Sau đó chạy **Lab 2** để kiểm tra giao tiếp giữa 8 GPU.
6. Tạo thêm một môi trường **riêng** cho vLLM. vLLM thường đòi đúng một phiên bản PyTorch cụ thể, nên cài chung rất dễ làm hỏng môi trường chính.

[[13 gpulab]]
.goal Xác nhận PyTorch nhìn thấy đủ GPU với đúng kiến trúc. Sau đó đo tốc độ nhân ma trận ở ba độ chính xác và đo băng thông bộ nhớ.
.expect Bạn sẽ thấy 8 dòng GPU tên B300, CC 10.3, dung lượng khoảng 260–280 GiB. Con số này nhỏ hơn 288 vì GiB lớn hơn GB và hệ thống giữ lại một phần. BF16 cho TFLOPS cao hơn TF32, và TF32 cao hơn FP32 thuần nhiều lần. Tốc độ đo được luôn thấp hơn thông số lý thuyết, đó là chuyện bình thường.
.map
- G0.2 · Chồng phần mềm :: `torch.version.cuda` cho biết bản CUDA runtime đi kèm PyTorch, có thể khác bản cài trên hệ thống. `get_arch_list()` liệt kê những kiến trúc đã có sẵn kernel trong bản PyTorch này.
- Key · sm_103 :: Dòng "CC" in ra compute capability, với B300 phải là **10.3**. Nếu script dừng ở phép nhân đầu tiên với lỗi "no kernel image", hãy đổi sang bản PyTorch cu130.
- G0.1 · Tính toán :: `bench_matmul` đo TFLOPS ở FP32 thuần, ở TF32 (cho số fp32 chạy trên Tensor Core) và ở BF16. Ba con số cách nhau rất xa. Bài S3 về độ chính xác sẽ giải thích vì sao.
- G0.1 · Băng thông :: `bench_copy` chép một mảng 4 GiB. Mỗi byte được đọc một lần và ghi một lần, nên lưu lượng thật gấp đôi kích thước mảng.
- Bài P1 · Đo thời gian :: Đừng bỏ các lệnh `torch.cuda.synchronize()`. CPU chỉ xếp việc vào hàng đợi của GPU rồi đi tiếp, nên không đồng bộ thì bạn chỉ đo được thời gian xếp hàng.
[[/]]

[[14 gpulab]]
.goal Chạy 8 tiến trình, mỗi tiến trình giữ một GPU. Kiểm tra phép all-reduce có cộng đúng không, rồi đo băng thông giao tiếp.
.expect Bạn sẽ thấy "all_reduce dung: True" và bus bandwidth từ hàng trăm GB/s trở lên khi các GPU nối qua NVLink. Nếu chỉ được vài chục GB/s, hãy xem lại `nvidia-smi topo -m`, vì có thể dữ liệu đang đi qua PCIe.
.map
- G0.3 · Bước 5 :: `torchrun` khởi động 8 tiến trình và đặt sẵn các biến môi trường. `init_process_group("nccl")` nối chúng lại bằng thư viện giao tiếp NCCL.
- Bài S4 · all-reduce :: Phần 1 kiểm tra đúng định nghĩa: mỗi GPU góp một giá trị, và mọi GPU cùng nhận về tổng. Khi huấn luyện song song dữ liệu, gradient được đồng bộ bằng chính phép này.
- G0.1 · NVLink :: Phần 2 đo tốc độ all-reduce trên 512 MB. Công thức bus bandwidth nhân thêm $2(n-1)/n$ để phản ánh lượng dữ liệu thật sự chạy trên đường truyền, giống công cụ chuẩn nccl-tests.
[[/]]

:::warn Khi có gì đó không chạy
**"no kernel image is available".** Bản PyTorch thiếu kernel cho sm_103. Hãy cài bản cu130 mới hơn.

**Driver quá cũ.** Dòng "CUDA Version" trong `nvidia-smi` thấp hơn bản CUDA của PyTorch. Hãy cập nhật driver.

**Chỉ muốn dùng vài GPU.** Đặt `CUDA_VISIBLE_DEVICES=0,1` trước lệnh chạy.

**GPU bận mà không rõ vì sao.** Xem bảng tiến trình trong `nvidia-smi` để tìm chương trình cũ còn giữ bộ nhớ.
:::

:::note Một lối đi khác: container NGC
Nếu không muốn tự ghép phiên bản, bạn có thể dùng container NGC, nơi NVIDIA đã đóng gói framework cùng các thư viện tương thích như CUDA runtime, cuDNN và NCCL. Riêng driver vẫn phải cài trên máy chủ: container dùng nhờ driver đó qua NVIDIA Container Toolkit chứ không thay thế nó. Hãy chọn một tag đã phát hành, ghi lại tag hoặc digest và yêu cầu driver của nó để lần sau dựng lại được đúng môi trường.
:::

[[17 summary]]
.items
- B300 có 288 GB HBM3e, băng thông khoảng 8 TB/s, NVLink 5 với $1{,}8$ TB/s mỗi GPU, và compute capability 10.3 (sm_103).
- Cài PyTorch bản cu130 cùng driver đủ mới. Bạn không cần tự cài CUDA Toolkit, và nên để vLLM ở môi trường riêng.
- Lab 1 kiểm tra kiến trúc, đo sức tính và băng thông. Lab 2 kiểm tra all-reduce giữa 8 GPU và đo bus bandwidth.
[[/]]

[[18 reflist]]
[[/]]

[[19 quiz]]
.qs
Q: Khi chọn bản PyTorch cho B300, bạn cần kernel dành cho kiến trúc nào?
A) sm_80 (compute capability 8.0)
B) sm_90 (compute capability 9.0)
*C) sm_103 (compute capability 10.3)
D) sm_120 (compute capability 12.0)
E: sm_80 là A100, sm_90 là H100, còn sm_120 là dòng Blackwell cho máy cá nhân và workstation. Thiếu kernel cho sm_103 thì phép tính đầu tiên trên B300 đã báo lỗi.

Q: Bạn cài PyTorch bằng pip trên server mới. Có phải tự cài CUDA Toolkit không?
A) Có, thiếu nó PyTorch không thấy GPU
*B) Không, chỉ cần driver đủ mới, trừ khi bạn tự biên dịch kernel
C) Chỉ cần cài riêng cuDNN
D) Phải biên dịch lại PyTorch từ mã nguồn
E: Gói cài (wheel) của PyTorch đã kèm CUDA runtime, cuBLAS, cuDNN và NCCL. Thứ duy nhất nằm ngoài gói là driver trên máy chủ.

Q: Vì sao phải gọi `torch.cuda.synchronize()` trước khi đọc đồng hồ?
A) Để GPU chạy ở xung nhịp cao nhất
*B) Vì CPU chỉ giao việc cho GPU rồi đi tiếp, không chờ thì đo sai
C) Để giải phóng bộ nhớ trước khi đo
D) Để bật TF32 cho phép nhân ma trận
E: GPU chạy bất đồng bộ. Không chờ nó xong, bạn chỉ đo được thời gian CPU gửi lệnh, một con số nhỏ đến vô lý.
[[/]]
