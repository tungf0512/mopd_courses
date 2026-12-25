/* Sau AdamW: trực giao hóa bản cập nhật và phép lặp Newton–Schulz. */
ANIM_PLAY.op4spec = {pick: ['Vẫn là vòng tròn', 'Que mảnh, còn chút bề dày', 'Đoạn thẳng, mất hẳn bề dày'], right: v => ({o: 0, g: 1, s: 2})[v.m],
  hunt: [{ask: 'Tìm bản cập nhật chia đều cho hai hướng, mỗi hướng 50%.', ok: (v, t) => v.m === 'o' && t >= 1.99, say: 'Trực giao hóa đưa cả hai giá trị kỳ dị về 1. Dấu từng ô thì làm điều ngược lại: hướng yếu còn 0%.', win: {v: {m: 'o'}, t: 2}}]};
ANIM_PLAY.op4ns = {pick: ['Đủ, nhưng số lớn cũng bị lắc', 'Chưa, nó mới đi được một phần tư', 'Đủ, cả hai số về đúng bằng 1'], right: v => v.f === 'q' ? 0 : 1,
  hunt: [{ask: 'Tìm đa thức và số vòng mà số nhỏ vượt lên trên cả số lớn.', ok: (v, t) => v.f === 'q' && t >= 2.99, say: 'Sau vòng 3, số nhỏ là $1{,}075$ còn số lớn là $0{,}720$. Muon chấp nhận độ lệch này để chỉ phải chạy năm vòng.', win: {v: {f: 'q'}, t: 3}}]};
