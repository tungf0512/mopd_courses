# Giọng văn và công thức trong bài học

Mọi chữ người học đọc nằm trong `curriculum_data/voice_v5/<lesson-id>.md`, mỗi bài một file. Tầng này chạy gần cuối builder, ngay trước tầng sân chơi và mạch nối ([JOURNEY_V5.md](JOURNEY_V5.md)): nó thay phần văn xuôi do các tầng trước tạo ra, còn code, hoạt cảnh, công thức lớn, nguồn và đáp án đúng vẫn lấy từ tầng trước. Muốn sửa câu chữ, sửa ở đây.

## Viết cho ai

Một học sinh giỏi, tò mò, đã biết chút Python, đang học một mình và **không có ai bên cạnh để hỏi**. Bạn là người thầy ngồi cạnh, vẽ ra giấy và nói chuyện. Bạn thích chủ đề này và muốn người kia cũng thấy nó hay.

Gọi người học là "bạn", nói về việc cùng làm là "ta". Không dùng "người học", "learner", "chúng tôi".

## Một bài học hay đi như thế nào

1. **Mở bằng một tình huống hoặc câu hỏi** mà người chưa học bài vẫn hiểu được. `@lede` là một, hai câu gợi tò mò. Ngay sau khối `meaning` có thể thêm một đoạn dẫn ngắn: bạn đã biết gì, hôm nay thiếu gì.
2. **Mỗi mục có lý do để tồn tại.** Câu đầu nối với mục trước hoặc nêu một thắc mắc mà mục này giải đáp. Người đọc phải biết vì sao cần công thức trước khi thấy công thức.
3. **Trực giác trước, ký hiệu sau, con số ngay sau đó.** Nói bằng lời, viết công thức, rồi thay số. Mỗi ký hiệu được giới thiệu ở lần đầu xuất hiện.
4. **Đi từng bước.** Một đoạn một ý. Nếu bản gốc nhồi năm ý vào một đoạn, hãy tách ra và nối chúng lại bằng lời. Không nhảy bước trong phép tính.
5. **Chỉ ra chỗ người ta hay hiểu sai**, và vì sao hiểu như vậy là tự nhiên.
6. **Kết thúc mục bằng điều người học mang theo được**, hoặc câu hỏi dẫn sang mục sau. Đừng mục nào cũng kết giống nhau.

Các bước trên là ý để cân nhắc, không phải khuôn. Mười mục mở đầu bằng "Hãy tưởng tượng" thì cũng máy móc như cũ.

## Hai người đọc, hai loại hộp

Hình dung hai học sinh đọc cùng một trang. Một bạn hụt chân khi thuật ngữ chưa được giải thích, khi phép biến đổi nhảy bước, khi công thức tới trước lời. Bạn kia đọc lướt được, nhưng muốn biết vì sao làm thế này chứ không làm thế kia, và ý này là ý nào ở chương khác. Bài phải để bạn thứ nhất đi hết mà không hụt, và cho bạn thứ hai ít nhất một chỗ dừng lại nghĩ.

Hai loại hộp phục vụ hai bạn ấy:

```text
:::slow Tiêu đề, thường là câu hỏi người học sẽ hỏi
Giảng lại bước khó nhất bằng một ví dụ nhỏ hơn hoặc số tròn hơn. Khoảng 90 từ.
:::

:::far Tiêu đề
Một liên hệ thật với miền khác hay bài khác, hoặc một câu hỏi mở. Khoảng 90 từ.
:::
```

Trang hiện `slow` với nhãn "Chậm lại một nhịp" và `far` với nhãn "Nối rộng ra". Mỗi bài nhiều nhất một hộp mỗi loại. `slow` đặt ngay sau đoạn nó giảng lại và không được chỉ nói lại đoạn ấy bằng lời khác. `far` phải kiểm được: dẫn bài nào thì mở bài đó ra xem. Hộp không chứa số liệu hay khẳng định mới về một bài báo.

Khi dẫn sang bài khác, nói rõ cái gì giống nhau ("vẫn là phép trừ baseline ở R3, chỉ khác là baseline bây giờ là trung bình của nhóm"), đừng chỉ "xem R7". Mục `.pre` và `.next` kèm lý do cho từng mã bài. `.next` chỉ dẫn tới bài đứng sau trong menu.

## Tiếng Việt tự nhiên

- Viết câu tiếng Việt trọn vẹn. Bản gốc hay viết kiểu "Standard sigmoid SimPO loss là...", "objective chưa chứng minh...". Hãy hiểu ý rồi **nói lại từ đầu**, đừng thay từng chữ.
- Đọc thầm thành tiếng. Câu nào bạn không nói với một người bạn thì viết lại.
- Câu dài ngắn xen kẽ. Chủ ngữ rõ: ta, bạn, mô hình, dữ liệu.
- **Giữ tiếng Anh** cho thuật ngữ mà cộng đồng dùng hằng ngày: token, prompt, policy, reward, gradient, loss, logit, batch, optimizer, checkpoint, rollout, teacher, student, attention, embedding, benchmark, và tên phương pháp. Lần đầu gặp trong bài thì giải thích bằng nửa câu.
- **Dịch** những từ tiếng Anh thường không phải thuật ngữ: contract → quy ước; claim → khẳng định; scope → phạm vi; evidence → bằng chứng; assumption → giả định; counterexample → phản ví dụ; law → phân phối; quantity → đại lượng; valid → hợp lệ; expected → kỳ vọng; trade-off → đánh đổi; recipe → công thức huấn luyện; retention → giữ kỹ năng cũ; failure mode → kiểu hỏng; setup → thiết lập; output → đầu ra; response → câu trả lời.
- Bỏ các câu rào đón lặp lại ("không tự chứng minh", "chưa là bằng chứng", "không suy ra", "không gọi mọi..."). Giữ **một** lưu ý thật sự quan trọng, nói rõ sai ở đâu và hậu quả là gì. Giữ đúng mức chắc chắn: kết quả của một bài báo vẫn là của bài báo đó.

## Tránh giọng máy

- Không lặp đi lặp lại "không chỉ... mà còn", "không phải X, mà là Y"; không dùng "đóng vai trò quan trọng", "điều thú vị là", "nói cách khác" ở khắp nơi, "hãy cùng khám phá", "tóm lại".
- Không khen bài học, không trấn an kiểu "đừng lo". Không câu chốt nghe như khẩu hiệu ở cuối mỗi đoạn.
- Không dùng gạch ngang dài (—) để nối câu. Không emoji. In đậm tối đa một, hai chỗ mỗi mục, cho đúng ý chính.
- Ví von phải giúp hiểu cơ chế và chỉ dùng một hình ảnh cho một ý. Không ép.
- Danh sách gạch đầu dòng chỉ dùng khi các ý song song thật sự; lập luận thì viết thành đoạn.

## Không được làm sai nội dung

- Giữ nguyên mọi **con số, kết quả tính, điều kiện áp dụng, chiều của bất đẳng thức, tên người, tên bài báo và liên kết**. Không thêm số liệu hay khẳng định mới về bài báo. Ví dụ đời thường tự đặt thì được, miễn người đọc thấy rõ đó là ví dụ.
- Nếu bản gốc có chỗ sai hoặc mâu thuẫn, sửa cho đúng khi chắc chắn và báo lại; nếu không chắc, giữ nguyên ý và báo lại.
- Được tách, gộp, đổi thứ tự đoạn trong một mục. Độ dài phần giảng khoảng 90–130% bản gốc; bài có quiz cần ít nhất 800 từ giảng.

## Công thức

- **Mọi** ký hiệu và biểu thức toán nằm trong `$...$`: `$\beta d$`, `$m=\beta d-\gamma$`, `$O(n^2)$`, `$x_t$`, `$p(x)$`, `$\le$`, kể cả trong tiêu đề mục, danh sách, quiz, `.cap`, `.lens`.
- Số thập phân dùng dấu phẩy và bọc: `$0{,}5$`. Hàng nghìn viết `$16\,384$` trong công thức, `16.384` trong văn xuôi. Số đứng một mình trong câu chữ ("0,31 giây", "chia 4 nhóm") có thể để thường.
- Chỉ số bằng chữ dùng `\text{}`: `$a_{\text{old}}$`. Tên hàm: `\log`, `\operatorname{softplus}`. Xác suất có điều kiện: `\pi(y\mid x)`. KL: `\mathrm{KL}(p\,\|\,q)`.
- Công thức dài hoặc quan trọng thì tách riêng thành một dòng `$$...$$`.
- Tên biến trong mã, tên tham số, tên file, lệnh dùng `` `code` ``. Phép toán đang nằm trong `` `code` `` mà thật ra là toán thì chuyển sang `$...$`.
- Tiền viết "5 USD", không dùng dấu `$`.

## Khuôn file

```text
@lesson id | mã | tên cũ       (giữ nguyên)
@sig ...                       (giữ nguyên)
@title
Tên bài, chữ thường, không công thức, dễ hiểu
@short
Tên ngắn trong menu, tối đa 40 ký tự
@lede
...
@studio
- câu 1: giải thích lại bằng lời
- câu 2: tự suy từ đầu
- câu 3: áp dụng vào tình huống mới
@body

[[1 meaning]]                  khối neo: giữ số, loại và thứ tự
.why ...
.learn
- ...
.pre ...
.next ...
[[/]]

## SP1.1 | Tiêu đề mục         giữ mã mục, viết lại tiêu đề

Đoạn văn. **đậm**, *nghiêng*, `code`, [chữ](lesson:id), [chữ](https://...)

- danh sách

1. danh sách số

:::note Tiêu đề hộp            key, note, warn, analogy, slow, far
Nội dung
:::

$$công thức riêng dòng$$
```

Dòng bắt đầu bằng `% ` là ghi chú, không hiện ra. Khối neo của code có `.title .prompt .explain`; của công thức có `.cap`; `mathdeep` có `.name .read .whole .intuition .origin`; quiz có `Q: A) *B) C) D) E:` với `*` ở đáp án đúng. Vị trí đáp án đúng không được đổi.

- `.cap` nói công thức này đọc ra sao bằng một câu, hoặc bỏ trống. Câu cũ "Đọc cùng định nghĩa và giả định trong phần này." phải bỏ.
- `.prompt` và `.explain` của code: nói cụ thể bài này cần tính gì, quan sát gì. Bỏ các câu chung chung lặp ở mọi bài.
- Quiz: hỏi như người thầy hỏi. Lựa chọn sai phải nghe hợp lý, và đáp án đúng không nên là câu dài nhất một cách lộ liễu. Giải thích phải nói **vì sao**.
- `.read` giữ nguyên phần bên trái dấu `::`.

## Lời giải nhắc tới một lựa chọn

Trang xáo thứ tự đáp án. Trong dòng `E:` hãy viết `‹B›` thay cho "B", trang sẽ đổi sang chữ cái đang hiện. Nếu được thì nhắc lại ý của lựa chọn, người học khỏi phải dò.

## Kiểm tra

```bash
.venv/bin/python source_and_tests/voice_tool.py base
```

```bash
.venv/bin/python source_and_tests/voice_tool.py check simpo-objective
```

`base` chụp lại các bài trước tầng này (chạy lại khi sửa tầng trước). `check` báo thiếu khối, mất liên kết, mất số, công thức KaTeX hỏng và ký hiệu toán còn nằm ngoài `$...$`. Dòng "Số mới" và "Số không còn" cần tự đọc lại: `200` trong một ví dụ tự đặt là bình thường, còn một kết quả tính bị mất thì phải trả về.

Bài mẫu: `curriculum_data/voice_v5/simpo-objective.md`.

## Chữ nằm ngoài các bài

Những phần dùng chung không thuộc riêng bài nào có file riêng. Cả bốn đều được `voice_v5.py` ghép.

| File | Chữ ở đâu |
|---|---|
| `curriculum_data/voice_shell_v5.json` | Tên các chương và bảng thuật ngữ |
| `curriculum_data/voice_misc_v5.json` | Danh sách nguồn, bản đồ framework, lộ trình, bảng của MR15 (`text`: chữ cũ → chữ mới) và các hình vẽ (`figures`) |
| `curriculum_data/voice_viz_v5.json` | Các hình kéo thả đời đầu (cặp chữ cũ, chữ mới) |
| `source_and_tests/voice_ui_v5.js` | Các khung tự học, dự đoán trước, dừng lại nghĩ, ôn tập |

Chữ của mô hình tính toán nằm trong `curriculum_data/interactive_labs_v5/models.json` và `source_and_tests/interactive_labs_v5.js`; chữ của hoạt cảnh nằm trong `source_and_tests/animation_scenes_v5.js`. Nếu một đoạn "chữ cũ" không còn khớp với tầng trước, build sẽ dừng và báo tên đoạn đó.

Công thức trong `<option>`, thuộc tính HTML và chữ của SVG không qua được KaTeX, nên ở những chỗ đó hãy viết bằng lời.

Thứ tự số mục trong một bài phải tăng dần. Mười bốn bài từng bị đảo số (ví dụ B4.10 đứng trước B4.7) đã được đánh số lại ở tầng này.
