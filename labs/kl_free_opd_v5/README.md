# KD6 · BinaryOPD và C-MOPD

Đọc `curriculum_data/kl_free_opd_v5/lesson.md` rồi dùng `directional_rewards.py` để đối chiếu các phép tính hữu hạn. File dùng standard library; không load model/framework, không là trainer hoặc reproduction upstream. Chưa thực thi lab trong lần cập nhật này.

## Lộ trình thực hành

1. Từ p=(.6,.3,.1),q=(.2,.3,.5), tự suy binary rewards [-1,0,+1], expected logit direction [-.30,.15,.15] và softmax probability tangent [-.108,.081,.027]. Phân biệt tangent với finite step.
2. Phân loại sáu token positions [1.2,.9,.1,-.1,-.9,-1.2] với epsilon=.8 thành A/A/B/B/C/C. Dựng positive A-only,A+B và negative C-only,B+C bằng giấy.
3. Tính consensus cho [.9,-.2,.1], [.9,-1,.1], [-.9,.2,-.1], [-.9,1,-.1], domain0/epsilon.8. Đáp án lần lượt +1/0/−1/0. Đổi đúng biên ±.8 và giải thích strict comparisons.
4. Dùng student probability .1 và teacher probabilities .25/.08/.12; đổi code teacher xuống .03, rồi đổi domain sang code. So C-MOPD với AvgBinary/AvgLogRatio; mỗi teacher probability thuộc distribution riêng.
5. `masked_reward_mean([1,0,0,0],[1,1,1,1])` có giá trị tính tay1/4; chia cho kept count sẽ thành1. `microbatch_token_weights([2,8],[1,1])` cho1/4 và1/16, khác global token mean1/10.

## Hàm tham khảo

- `binary_reward`: dấu của teacher/student log-prob difference, equality0.
- `consensus_reward`: strict unanimity hoặc domain direction qua non-domain veto.
- `score_direction`: exact expected reward-weighted score theo logits tại prefix cố định.
- `probability_tangent`: softmax Jacobian nhân logit direction.
- `disagreement_groups`: A/B/C trên token positions, không giả định các positions tạo một PMF.
- `masked_reward_mean`: chỉ minh họa denominator, không là policy loss khả vi.
- `microbatch_token_weights`: effective per-token weight của sequence-weighted microbatch token means; bỏ epsilon nhỏ và distributed reduction.

Lệnh tùy chọn khi người học muốn tự chạy: `python3 labs/kl_free_opd_v5/directional_rewards.py`.
