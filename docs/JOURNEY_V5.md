# Sân chơi, hoạt cảnh đoán trước và mạch nối giữa các bài

Lớp cuối cùng của bản dựng, chạy sau lớp giọng giảng (`docs/VOICE_V5.md`). Nó làm ba việc:

1. **Hoạt cảnh** (`anim`): học viên chọn một dự đoán trước, rồi hình mới trả lời. Trên hình có thể kéo ngang để tua, chạm để chạy hoặc dừng, kéo con trượt để đổi tham số, đặt hai phương án cạnh nhau, và làm một thử thách nhỏ.
2. **Sân chơi** (`play`): không có nút Chạy. Học viên kéo, bấm, chơi từng lượt, và có hai hoặc ba nhiệm vụ với điều kiện đạt rõ ràng.
3. **Mạch nối**: đầu bài có đường đi (bài trước → bài này → bài sau), một đoạn dẫn, một câu nhớ lại. Bản đồ chương nằm trong mục gập "Trong bài này". Cuối bài có đoạn dẫn sang bài kế. Mã bài trong văn bản (R7, KD3.2) tự thành link có xem trước.

## Tệp

| Việc | Tệp |
|---|---|
| Bộ máy hoạt cảnh và sân chơi | `source_and_tests/stage_v5.js`, `stage_v5.css` |
| Hình của hoạt cảnh (đã có từ trước) | `source_and_tests/animation_scenes_v5.js` |
| Dự đoán, con trượt, thử thách cho hoạt cảnh | `source_and_tests/anim_play_v5/*.js` |
| Sân chơi | `source_and_tests/playgrounds_v5/*.js` |
| Bài nào dùng sân chơi nào, đặt ở mục nào | `curriculum_data/journey_v5/playgrounds/*.txt` |
| Lời nối giữa các bài | `curriculum_data/journey_v5/bridges/*.json` |
| Ghép vào trang | `source_and_tests/journey_v5.py`, `journey_v5.js` |
| Kiểm tra nhanh và chụp hình | `source_and_tests/journey_tool.py` |

```bash
.venv/bin/python source_and_tests/journey_tool.py check klhill descent
.venv/bin/python source_and_tests/journey_tool.py shot klhill
.venv/bin/python source_and_tests/journey_tool.py text a.json a.txt
```

`check` và `shot` lấy các tệp `.js` đang có trên đĩa, nên không cần dựng lại cả khóa. Ảnh nằm trong `build/shots/`.

## Giọng văn

Nói như một giáo viên đang ngồi cạnh học viên. Gọi học viên là "bạn", dùng "ta" khi cùng làm. Câu ngắn, một ý một câu. Từ kỹ thuật giữ như trong bài (token, reward, gradient, teacher, student, prompt, checkpoint).

Tránh: gạch ngang dài (—), "không chỉ… mà còn…", "hành trình", "chìa khóa", câu khen chung chung ("rất quan trọng", "thú vị"), dồn ba tính từ, câu hỏi tu từ nối nhau, lặp cùng một khuôn mở bài ("Ở bài trước… Hôm nay…" cho mọi bài). Số thập phân dùng dấu phẩy: 0,75; trong toán là `$0{,}75$`.

## Viết một sân chơi

Mỗi sân chơi là một đối tượng `PLAY.<tên>` (chữ thường, số; mỗi tên chỉ có một lần trong cả khóa) đặt ở đầu dòng trong một tệp của `playgrounds_v5/`. Đọc bốn mẫu trước khi viết: `klhill` (kéo trên hình), `driver` (kéo cộng nút từng bước), `slots` (bấm vùng, chơi theo lượt), `darts` (mô phỏng chạy liên tục).

```js
PLAY.ten = {
  t: 'Tên ngắn, nói việc học viên sẽ làm',          // có thể chứa $…$
  hook: '1–3 câu: có gì trên hình, kéo hay bấm cái gì, để ý điều gì.',
  make: () => ({…}),                                 // trạng thái đầu, một object phẳng
  tween: ['x'],                                      // tùy chọn: các khóa số (hoặc mảng số) chuyển động mượt sau khi bấm
  drag: { id: (st, x, y) => { … } },                 // x, y theo tọa độ hình; tự kẹp giá trị bằng K.clamp
  press(st, id) { … },                               // khi bấm một vùng vẽ bằng zone()
  btn: [['id', 'Nhãn' /* hoặc st => nhãn */, st => { … }, st => bấmĐược]],   // tối đa 4 nút
  tick(st, dt) { … },                                // chỉ chạy khi st.run là true
  draw(st, h, zone) { return '…svg…'; },             // khung 400 × 280, chữ nhỏ nhất 12
  say(st) { return 'Một, hai câu đọc trạng thái hiện tại.'; },
  goals: [{ask, ok: st => boolean, say}, …],         // 2–3 nhiệm vụ
  demo: [e => { e.drag('id', x, y); e.btn('id'); e.press('id'); e.tick(2); }, …]  // cách đạt từng nhiệm vụ, làm nối tiếp
};
```

- `h(id, x, y, {c, r, t, label, val})` vẽ một điểm kéo được và phải cách mép ít nhất 4 đơn vị. `label` là tên cho trình đọc màn hình, `val` là giá trị hiện tại bằng chữ.
- `zone(id, x, y, rộng, cao, nhãn, {on})` vẽ một vùng bấm trong suốt, đặt **sau** hình mà nó phủ lên. Vùng tối thiểu 28 × 28.
- Trong mỗi tệp có sẵn `K` (`ANIM_V5.kit`): `T(x,y,chữ,{c,z,a,w,o})`, `R(x,y,w,h,màu,{r,s,sw,o,da})`, `C(x,y,r,màu,{s,o})`, `L(x1,y1,x2,y2,màu,{w,da,ar,o})` (`ar:1` là mũi tên), `P(điểm,màu,{w,f,z,da,o})`, `box`, `axes`, `curve(f,a,b,X,Y,số đoạn)`, `bars`, `N` (số kiểu Việt), `NM` (số trong `$…$`), `pc` (phần trăm), `mix`, `sum`, `seq`, `sig`, `clamp`, `soft`, `rng(seed)`, `gauss(r)`. Màu: `b` xanh dương, `o` cam, `g` xanh lá, `r` hồng đỏ, `p` tím, `t` chữ, `d` chữ mờ, `l` đường kẻ, `s2`, `s3` nền. Chỉ dùng các tên màu này để đúng cả giao diện sáng lẫn tối.
- Không có `$…$` trong chữ của hình (`K.T`), trong nhãn nút, `label`, `val`. Trong `t`, `hook`, `say`, `goals` thì công thức phải nằm trong `$…$`.
- Mọi ngẫu nhiên dùng `K.rng` với hạt giống cố định. Không dùng `Math.random`, thời gian thật hay biến ngoài đối tượng.
- Không khai báo gì ở cấp tệp ngoài các dòng `PLAY.x = {…}` (mỗi tệp được bọc trong một khối riêng, nên hằng phụ trợ cũng được phép nếu cần).

Thế nào là một sân chơi tốt:

- Học viên **quyết định** điều gì đó và thấy ngay hậu quả. Nếu mọi cách chơi đều cho kết quả như nhau thì đổi ý tưởng. Một dãy con trượt với một con số ở cuối là phương án cuối cùng, vì khóa học đã có rất nhiều bài thử kiểu đó.
- Các kiểu nên dùng xen kẽ: kéo vật trên hình; đóng vai một thành phần (bạn là router, bạn là người chấm, bạn là scheduler); chơi vài lượt có ngân sách; xếp, ghép hoặc chọn ô; canh thời điểm trong một mô phỏng đang chạy; tìm cách phá một cơ chế (đánh lừa reward, làm lệch thống kê).
- Nhiệm vụ đầu dễ và dạy cách dùng. Nhiệm vụ sau lộ ra điều đáng nhớ của bài: một đánh đổi, một điểm gãy, một trường hợp ngược trực giác. `say` của nhiệm vụ nói ra điều đó trong một hoặc hai câu.
- Số phải đúng: tính từ công thức thật ngay trong `draw`/`say`, không gõ sẵn số đẹp. Mô hình đồ chơi thì nói rõ là đồ chơi.
- Trên hình ít chữ. Mỗi thứ kéo được phải nhìn là biết kéo được.

`check` tự chạy: `demo` phải đạt từng nhiệm vụ; nhiệm vụ 1 chưa đạt lúc đầu; 160 thao tác ngẫu nhiên không được sinh NaN; chữ không tràn khung, không đè lên nhau; công thức KaTeX hợp lệ. Sau khi `check` báo OK, **phải mở ảnh** của mọi trạng thái (`shot`) và nhìn bằng mắt.

Dòng gán vào bài: `mã bài | sân chơi | mục | câu dẫn`. Sân chơi nằm ở **cuối mục** đó, nên chọn mục vừa giảng xong ý tưởng. Câu dẫn 12–55 từ, viết riêng cho bài: nối điều vừa đọc với việc sắp làm. Nó thay cho `hook`, nên phải đủ để học viên biết phải làm gì.

## Viết phần tương tác cho một hoạt cảnh

```js
ANIM_PLAY.<cảnh> = {
  pick: ['Lựa chọn 1', 'Lựa chọn 2', 'Lựa chọn 3'],  // 2–4 đáp án cho câu hỏi `q` của cảnh
  right: 1,                                           // hoặc v => chỉ số, khi đáp án đổi theo tham số
  show: {m: 'r'},                                     // tùy chọn: phương án cần bật lên để hình trả lời câu hỏi
  slide: {e: [min, max, bước]},                       // tùy chọn: tham số số học kéo được liên tục
  hunt: [{ask, ok: (v, t, film) => boolean, say, win: {v: {e: '1'}, t: 6}}]   // tùy chọn: 1–2 thử thách
};
```

- Đáp án sai phải là điều học viên thật sự hay nghĩ, không phải lựa chọn ngớ ngẩn. Các đáp án dài gần bằng nhau. Đừng để đáp án đúng luôn ở giữa.
- `right` phải khớp với `a` của cảnh ở **mọi** giá trị tham số. Nếu câu hỏi nói về một phương án cụ thể thì dùng `show`.
- `slide` chỉ dùng khi `make(v)` đọc tham số đó như một số và vẽ đúng trong cả khoảng. Mọi giá trị sẵn có phải nằm trên nấc của con trượt.
- `v` là tham số hiện tại (chuỗi), `t` là vị trí trên thanh tua (0 tới số bước trừ 1), `film` là kết quả của `make(v)`. `hunt` không được đạt sẵn lúc mở. Thử thách phải khiến học viên đổi tham số hoặc dừng ở đúng khoảnh khắc, và `say` nói ra điều rút được. Không thử thách nào hay thì bỏ trống.

### Núm kéo trên cảnh phẳng, và bản 3D

Cảnh phẳng nhận thêm `grab`: một danh sách núm kéo thẳng trên hình. Mỗi núm có `at(v, film, t)` cho biết chỗ đứng và `to(x, y, v, film, t)` đổi vị trí ngón tay thành giá trị của một lựa chọn. Tham số `t` là thời điểm đang xem, nên núm có thể bám theo một vật đang chạy. Mẫu ở `anim_play_v5/z_grab_*.js`.

Một bài có thể có thêm cảnh của riêng nó, gán bằng một dòng `mã bài | cảnh | mục | câu dẫn` trong `curriculum_data/journey_v5/scenes/*.txt`; cảnh ấy nằm ở cuối mục được chọn. Bản 3D của một cảnh nằm riêng trong `anim_space_v5/`, sân chơi 3D dùng `world` thay cho `draw`. Cách viết cả hai ở [SPACE_V5.md](SPACE_V5.md).

## Thứ tự menu

`curriculum_data/journey_v5/order.txt` là nơi duy nhất quyết định thứ tự. Mỗi dòng gồm các mã bài và tên chương, ví dụ:

```text
B1 LA1-LA3 | Đại số tuyến tính · Không gian và hình học
PB1-PB3 |
```

Dòng bắt đầu bằng `@` mở một phần mới của menu, gồm tên phần và một câu giới thiệu hiện ở trang chủ:

```text
@ Toán nền | Vector, đạo hàm, xác suất, entropy: những công cụ mọi bài sau đều dùng
```

`LA1-LA3` là cả dãy mã. Bỏ trống tên thì giữ tên chương đang có. Mỗi bài phải có đúng một chỗ, nếu không bản dựng sẽ dừng. Nền tảng đứng trước: một bài chỉ nên dựa vào những bài ở trên nó.

Khi dời một bài, hãy sửa cả những chỗ nối quanh nó:

1. `to` và `end` của bài đứng ngay trước chỗ cũ, ngay trước chỗ mới và của chính bài được dời.
2. `from`, `start` và `recall` của bài nào đang nối tiếp một bài nay đã ra phía sau.
3. Lời kể trong `chapters`, vì nó gắn với bài đầu chương.
4. Mục `.pre` ("Cần biết trước"), `.next` ("Được dùng lại ở") và những câu "bạn đã gặp ở…" trong `curriculum_data/voice_v5/`.

Mã bài và `id` giữ nguyên, nên tiến độ đã lưu và các liên kết không đổi. `journey_tool.py text` báo ngay những chỗ `to` lệch.

## Viết lời nối cho một bài

```json
"kl": {
  "from": ["opd", "g1-info"],
  "to": "od-sequence-gradients",
  "role": "So hai chiều KL và biết khi nào chọn chiều nào",
  "start": "Bài 3 dựng xong vòng học: student tự viết, teacher chấm từng token. …",
  "recall": {"q": "Trong OPD, ai viết các token đi trước vị trí đang được chấm?", "a": "Student. …"},
  "end": "Bạn đã chọn được chiều KL tại một vị trí. Nhưng …"
}
```

- `from`: một hoặc hai bài mà bài này thật sự dựa vào (mã `id`), bài gần nhất đứng trước. Thường có một bài ngay trước trong chương; bài kia có thể ở chương khác. Bài trong `from` phải đứng trước trong menu; test sẽ báo nếu không. `to`: bài kế tiếp trong menu, để mạch nối và nút chuyển bài luôn chỉ cùng một chỗ. Bài cuối cùng để `null`.
- `role`: 4–14 từ, là một nhãn trong bản đồ chương, không có dấu chấm cuối. Nói bài này góp phần gì.
- `start`: 30–90 từ. Nhắc **một điều cụ thể** học viên đã có từ bài trong `from` (một kết quả, một con số, một chỗ còn hở), rồi chỉ ra điều còn thiếu mà bài này lấp. Đừng lặp lại lede của bài hay câu mở đầu trong thân bài; đọc cả hai trước khi viết. Nhắc bài khác bằng mã bài (R7, KD3) để nó tự thành link; bài số một chữ số thì viết "bài 3".
- `recall`: một câu hỏi trả lời được trong 20 giây về điều cần từ bài trước, và lời đáp 1–2 câu giải thích vì sao lát nữa cần nó.
- `end`: 18–70 từ. Chốt lại điều học viên vừa làm được, rồi mở ra câu hỏi mà bài `to` trả lời. Lý do đọc tiếp phải cụ thể.
- `chapters`: `{"<id bài đầu chương>": "2–4 câu kể mạch của cả chương: bắt đầu từ câu hỏi nào, mỗi chặng thêm gì, kết ở đâu"}`. Chương là các bài có cùng `group`.
- Mọi thứ nói về bài khác phải đúng với nội dung bài đó. Mở tệp `curriculum_data/voice_v5/<id>.md` để kiểm tra, đừng đoán theo tiêu đề.
