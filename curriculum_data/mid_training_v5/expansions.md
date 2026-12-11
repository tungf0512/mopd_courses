# n-llm
## Từ tinyGPT tới continued training: đọc tiếp MT1–MT6
Một tinyGPT train từ random initialization minh họa pretraining objective. Nếu dùng pretrained weights rồi thay corpus, context hoặc capability data, câu hỏi đã chuyển sang adaptation. Loss có thể vẫn là next-token CE nhưng data distribution, targets, optimizer history và checkpoint-selection protocol khác. Mid-training là tên theo recipe, không phải một stage bắt buộc để model trở thành assistant.
[MT1](lesson:mt-stage-objectives) định nghĩa CPT/DAPT/TAPT và ranh giới với SFT/RL; [MT2](lesson:mt-data-mixtures) giải mixture/exposure; [MT3](lesson:mt-continuation-retention) xử lý continuation và replay. [MT4](lesson:mt-long-context) học context dài, [MT5](lesson:mt-reasoning-data) kiểm synthetic reasoning data và [MT6](lesson:mt-evaluation) đánh giá trước/sau common post-training. Hãy mang theo contract next-token, valid targets và causal visibility từ tinyGPT; nhãn stage không thay chúng.

# g1-sampling
## Đổi data recipe nhưng vẫn next-token: cầu nối tới Mid-training
Teacher forcing chỉ nói cách condition và tính targets; nó không xác định mọi corpus, mask hoặc sample weighting. Continued training có thể tăng domain exposure, thay length distribution hoặc dùng teacher traces. Trước khi so loss hai stages, giữ rõ tokenizer, selected targets và denominator. Một giảm loss trên pool mới không tự chứng minh downstream gain hoặc retention.
[MT1–MT2](lesson:mt-stage-objectives) bắt đầu từ chính objective này rồi quy đổi document shares sang token shares. [MT4](lesson:mt-long-context) tách document packing, positions và attention masks; [MT6](lesson:mt-evaluation) đặt common-SFT comparator. Mục tiêu không phải thêm một tên vào vòng đời, mà hiểu intervention nào đã thay training distribution và evidence nào đo được tác động của nó.

# b-sft
## Mid-training và SFT: cùng CE chưa có nghĩa cùng intervention
Một stage dùng reasoning conversations vẫn cần khai báo loss masks; format giống chat không tự chứng minh assistant-only SFT. Ngược lại broad continued training có thể học domain information nhưng chưa có đúng instruction/template behavior. Nếu bắt đầu từ instruct checkpoint, cũng cần đo lại chat behavior sau adaptation thay vì mặc định alignment được giữ.
[MT1](lesson:mt-stage-objectives) so data/targets/update/interface; [MT3](lesson:mt-continuation-retention) giải vì sao LoRA, replay và reference penalties có tradeoffs riêng. [MT6](lesson:mt-evaluation) so base, mid-only, SFT-only và mid+SFT để tách stage gain khỏi final-pipeline gain. Common downstream config hữu ích, nhưng tổng compute của hai pipelines vẫn cần được report riêng.
