# Đề xuất cải thiện trải nghiệm học

Ngày viết: 24/12/2026. Xem trên bản commit `0650d47`.

> **Đợt 1 đã làm xong trên bản này:** A3, A4, A5, C1, B3, A2, bước xáo đáp án của A1 và phần chuẩn bị của D2. Các con số bên dưới là số đo **trước** khi sửa. [Cách hoạt động](UX_V5.md).
>
> **Đợt 2 đã làm xong trên bản này:** A1, C2, B1, B2, C3, C5. [Cách hoạt động](STUDY_V5.md) · [Cách viết câu hỏi](QUIZ_V5.md). Trên 64 bài nằm ở sáu đường học, đáp án đúng nay dài nhất ở 10% số câu, trước đây là 67%.
>
> **Đợt 3 đã làm xong trên bản này:** C4, C7, B4, C6, D1. [Bài code](RUN_V5.md) · [Dự án](PROJECT_V5.md) · [Tách tệp](SPLIT_V5.md). Bài code, phần đào sâu và lời giải thích cho từng đáp án sai có ở 64 bài trên sáu đường học. Các bài quá dài được gập phần đào sâu, không tách thành bài mới, nên mã bài và tiến độ cũ giữ nguyên.
>
> **Đợt 4 đã làm xong trên bản này:** thêm 60 bài vòng hai, mỗi bài có câu hỏi viết lại, lời giải cho từng đáp án sai, bảng ký hiệu, phần đào sâu và bài code. Thêm bốn cách luyện lấy từ khoa học học tập: hỏi độ chắc chắn trước khi hiện đáp án, ôn tới khi đúng ở nhiều ngày, viết ra trước khi xem tóm tắt, sáu bộ "Chọn cách nào?" trộn nhiều chương, và 15 ví dụ mẫu che dần từng bước. [Cách hoạt động](LEARN_V5.md).
>
> Còn lại: hơn 200 bài ngoài sáu đường học và vòng hai vẫn giữ câu hỏi cũ. Năm người học thử theo [bộ hướng dẫn](USER_TEST_KIT.md) vẫn chưa được mời. Chưa có người học thật nào dùng bài chẩn đoán, lịch ôn, bước hỏi độ chắc chắn hay ví dụ rút dần.

## Kết luận ngắn

Nội dung khóa học đã đủ rộng và đủ sâu. Chỗ yếu bây giờ nằm ở **đường đi quanh nội dung**: người học khó biết mình nên học bài nào, học xong khó biết mình đã hiểu thật chưa, và quay lại sau vài ngày thì trang không giúp được nhiều.

Vì vậy tôi đề nghị tạm ngừng thêm bài mới, và làm năm việc này trước:

1. **Sửa bộ câu hỏi.** Hiện chỉ cần chọn đáp án dài nhất là đúng 64% số câu. ([A1](#a1-sửa-bộ-câu-hỏi-để-không-đoán-được))
2. **Phân biệt "đã làm" với "đã hiểu".** Trả lời sai hết, bài vẫn được ghi là hoàn thành. ([A2](#a2-tách-đã-làm-khỏi-đã-hiểu))
3. **Mỗi bài có một địa chỉ riêng**, để nút Back, dấu trang và việc gửi link hoạt động. ([A3](#a3-mỗi-bài-một-địa-chỉ))
4. **Chọn đích, nhận lộ trình riêng.** Muốn tới bài MOPD chỉ cần khoảng 76 bài, không phải 339. ([B1](#b1-chọn-đích-nhận-lộ-trình-riêng))
5. **Ôn bằng câu hỏi ngắn mỗi ngày**, thay cho việc viết lại cả bài vào ô trống. ([C2](#c2-ôn-mỗi-ngày-bằng-câu-hỏi-ngắn))

## Tôi đã xem gì

- Đi qua trang như một người mới, trên máy tính (1366×860) và điện thoại (390×844).
- Đo tự động cả 341 trang bài học và 1.822 câu trắc nghiệm trên file đang chạy công khai.
- Thử vài tình huống thật: trả lời sai hết, tải lại trang, đổi giao diện, chỉ dùng bàn phím.

Có ba giới hạn cần nhớ khi đọc:

- **Chưa có người học thật nào tham gia.** Các con số nói trang đang thế nào, còn việc nó ảnh hưởng tới kết quả học ra sao là suy luận của tôi. Mục [D2](#d2-cho-năm-người-học-thử) nói cách kiểm tra.
- **Thời gian đọc là ước lượng**, tính theo 220 tiếng mỗi phút, chưa kể lúc làm bài, chơi mô phỏng hay viết code.
- **Tôi không chấm lại độ đúng của nội dung** trong lần xem này.

## Những gì đang tốt, nên giữ

- Mỗi bài có lời nối với bài trước và bài sau. Rất ít khóa học làm được điều này.
- Hoạt cảnh hỏi trước rồi mới cho xem, và mỗi bài có ít nhất một sân chơi.
- Cả 1.822 câu hỏi đều có lời giải thích.
- 325 bài có bài tập code kèm lời giải.
- Tải lại trang thì vẫn ở đúng bài, đúng chỗ đang đọc.

## Bảng tổng hợp

Công sức: **Nhỏ** là sửa một chỗ trong mã; **Vừa** là thêm một tính năng; **Lớn** là phải viết hoặc duyệt lại nội dung ở nhiều bài.

| Mã | Đề xuất | Lợi ích | Công sức | Đợt |
|---|---|---|---|---|
| A1 | Sửa bộ câu hỏi để không đoán được | Rất cao | Lớn | 1–2 |
| A2 | Tách "đã làm" khỏi "đã hiểu" | Rất cao | Vừa | 1 |
| A3 | Mỗi bài một địa chỉ | Cao | Nhỏ | 1 |
| A4 | Menu gập theo chương, nút "Học tiếp" | Cao | Nhỏ | 1 |
| A5 | Dùng được bằng bàn phím, nhớ giao diện | Vừa | Nhỏ | 1 |
| B1 | Chọn đích, nhận lộ trình riêng | Rất cao | Vừa | 2 |
| B2 | Bài chẩn đoán đầu vào | Cao | Vừa | 2 |
| B3 | Ô tìm kiếm | Cao | Vừa | 1 |
| B4 | Ghi thời lượng, chia phần lõi và phần đào sâu | Cao | Lớn | 2–3 |
| C1 | Vào bài nhanh hơn | Cao | Nhỏ | 1 |
| C2 | Ôn mỗi ngày bằng câu hỏi ngắn | Rất cao | Vừa | 2 |
| C3 | Trạm kiểm tra cuối chương | Cao | Vừa | 2 |
| C4 | Chạy code ngay trên trang | Cao | Vừa | 3 |
| C5 | Chạm vào thuật ngữ hoặc ký hiệu để xem nghĩa | Cao | Vừa | 2 |
| C6 | Giải thích riêng cho từng đáp án sai | Vừa | Lớn | 3 |
| C7 | Một dự án đi suốt khóa | Cao | Lớn | 3 |
| D1 | Tải trang nhẹ hơn, học được khi mất mạng | Vừa | Vừa | 3 |
| D2 | Cho năm người học thử | Rất cao | Nhỏ | 1 |

---

## A. Những chỗ đang cản người học

### A1. Sửa bộ câu hỏi để không đoán được

**Đang thế nào**

| Đo trên 1.822 câu, mỗi câu 4 lựa chọn | Kết quả |
|---|---|
| Luôn chọn đáp án dài nhất thì đúng | **64%** (đoán bừa: 25%) |
| Đáp án đúng dài hơn ba đáp án sai ít nhất 1,3 lần (so với trung bình) và là dài nhất | 1.004 câu |
| Đáp án đúng nằm ở vị trí B | 41% |
| Số bài mà mọi câu đều có đáp án đúng ở cùng một vị trí | 49 bài |

Riêng những câu có lựa chọn viết bằng lời, đáp án đúng là câu dài nhất trong 81% trường hợp. Chương lệch nhiều gồm "RL sau tiền huấn luyện" (87%) và "DPO" (76%). Chương "Lan truyền ngược" gần như không lệch (20%), vì đáp án ở đó là những con số.

**Vì sao đáng sửa trước.** Quiz là thứ duy nhất trên trang cho người học biết mình đúng hay sai. Nếu đoán được, nó báo "bạn hiểu rồi" cho người chưa hiểu. Giữ các lựa chọn dài gần bằng nhau cũng là một quy tắc quen thuộc khi viết câu trắc nghiệm ([Haladyna 2002](https://bookdown.org/stefanmosjos/manualesitems/_book/haladyna-2002.html)).

**Nên làm**

1. **Xáo vị trí khi hiển thị.** Trước đó phải sửa khoảng 48 lời giải thích đang gọi đáp án bằng chữ cái ("Chọn A là đã quên…"). Đổi thành gọi bằng nội dung.
2. **Viết lại 1.004 câu lệch rõ.** Rút gọn đáp án đúng và chuyển phần lý do xuống lời giải. Viết đáp án sai thành điều người học thật sự hay nhầm.
3. **Thêm một test** báo lỗi khi đáp án đúng dài nhất ở quá 35% số câu của một chương.

Ví dụ, câu ở bài U2 về việc chuyển từ GRPO sang GSPO:

| | Đáp án đúng |
|---|---|
| Hiện tại | GSPO cắt trên trung bình nhân của cả câu, và phân bố của nó có thể rất khác tỉ số từng token |
| Nên là | GSPO cắt trên tỉ số của cả câu, không phải từng token |

**Xong khi:** chiến thuật "chọn câu dài nhất" đúng dưới 35%, mỗi vị trí A–D chiếm 20–30%.

### A2. Tách "đã làm" khỏi "đã hiểu"

**Đang thế nào.** Tôi mở bài 2 và cố tình chọn sai mọi câu. Trang hiện "Bạn đã hoàn thành bài này" và mặt trăng sáng thêm. Tải lại thì các câu trả lời biến mất, không còn dấu vết là đã sai câu nào.

**Nên làm**

- Lưu kết quả từng câu: đúng ngay lần đầu, đúng khi làm lại, hay còn sai.
- Cho làm lại những câu sai ngay cuối bài.
- Thay một dấu hoàn thành bằng ba mức:

| Mức | Khi nào | Mặt trăng của bài |
|---|---|---|
| Đã học | Trả lời hết câu hỏi | Trăng khuyết |
| Đã nắm | Đúng ít nhất 80%, tính cả lần làm lại | Trăng bán nguyệt |
| Còn nhớ | Trả lời đúng ở lần ôn cách đó ít nhất 3 ngày | Trăng tròn |

- Ở cuối bài, nói cụ thể: "Bạn sai 2 câu về cách chia trung bình. Đọc lại mục 2.3 rồi thử lại."

**Lưu ý.** Người đã học rồi phải giữ được tiến độ cũ. Chuyển mọi bài đang hoàn thành thành mức "Đã học".

**Xong khi:** trả lời sai hết không thể đạt mức "Đã nắm", và tải lại trang vẫn thấy câu nào từng sai.

### A3. Mỗi bài một địa chỉ

**Đang thế nào.** Mở bài nào thì thanh địa chỉ và tiêu đề tab vẫn y nguyên. Kéo theo ba phiền toái:

- Nhấn Back là rời khỏi khóa học, thay vì về bài trước.
- Không lưu dấu trang được cho một bài.
- Không gửi được link "đọc bài này đi" cho bạn học.

**Nên làm.** Dùng địa chỉ dạng `…html#/grpo` và `…html#/grpo/2.3` cho từng mục. Tiêu đề tab đổi theo bài, ví dụ "2 · GRPO". Thêm nút nhỏ "Chép link" cạnh mỗi tiêu đề mục. Cách này chạy được trên GitHub Pages, không cần máy chủ.

**Xong khi:** dán link vào cửa sổ mới thì mở đúng bài và đúng mục, Back và Forward đi đúng thứ tự đã đọc.

### A4. Menu gập theo chương, nút "Học tiếp"

**Đang thế nào**

- Menu dài khoảng 19.500 px, bằng 22 màn hình. Mở bài 2 thì mục của nó nằm ở vị trí 11.480 px mà menu vẫn đứng ở đầu, nên không thấy mình đang ở đâu.
- Trang chủ luôn ghi "Bắt đầu học" và đưa về bài lộ trình, kể cả khi đã học dở.
- Trang chủ liệt kê đủ cả khóa: dài khoảng 21 màn hình trên máy tính và 29 màn hình trên điện thoại.
- Dòng "0/339 bài" là thứ người mới thấy đầu tiên. Với nhiều người, con số ấy đủ làm nản.

**Nên làm**

- Gập menu thành 8 phần lớn (Toán nền, Học sâu, Transformer, Huấn luyện LLM, Học tăng cường, Học từ sở thích, Phần lõi, Nhánh mới), rồi tới 69 chương. Chỉ mở phần đang học, mỗi chương ghi "3/5".
- Tự cuộn tới bài đang mở.
- Trang chủ cho người quay lại:

```text
Chào bạn quay lại
┌────────────────────────────────────────────┐
│ Học tiếp: PG3 · GRPO: baseline và độ lệch  │
│ Còn khoảng 9 phút · chương này 2/5         │
│ [ Học tiếp ]        [ Ôn 6 câu, 3 phút ]   │
└────────────────────────────────────────────┘
Đường tới MOPD   ███████░░░░░   41/76
```

- Tiến độ tính theo **chương đang học** và **đích đã chọn**. Con số 339 chỉ nên nằm ở trang giới thiệu.

**Xong khi:** từ lúc mở trang tới lúc đọc tiếp chỉ mất một lần nhấn, và menu luôn cho thấy bài hiện tại.

### A5. Dùng được bằng bàn phím, nhớ giao diện

**Đang thế nào**

- Mục trong menu và đáp án quiz là thẻ `div`, phím Tab không dừng ở đó. Người chỉ dùng bàn phím hoặc trình đọc màn hình không trả lời được câu nào.
- Chọn giao diện sáng rồi tải lại thì trang quay về giao diện tối.
- Nhãn chương trong menu cỡ 10 px, độ tương phản 4,14. Mức thường dùng cho chữ nhỏ là 4,5.
- Chưa có kiểu trình bày khi in.

**Nên làm**

- Đổi menu và đáp án thành `button`, thêm phím tắt: `1`–`4` chọn đáp án, `←` `→` chuyển bài, `/` mở tìm kiếm.
- Lưu giao diện vào trình duyệt. Lần đầu thì theo cài đặt của máy.
- Nhãn menu tối thiểu 12 px, tăng tương phản.
- Kiểu in mở sẵn các phần gập và ẩn menu.

**Xong khi:** học trọn một bài, kể cả quiz, mà không cần chuột.

---

## B. Giúp người học chọn đúng đường

### B1. Chọn đích, nhận lộ trình riêng

**Đang thế nào.** Cả khóa có khoảng 1,15 triệu tiếng, tức chừng 87 giờ chỉ để đọc. Bài Lộ trình có ghi vài lối tắt, nhưng chúng chỉ là chữ: chọn xong, người học vẫn đứng trước menu 343 dòng.

Trang đã có sẵn dữ liệu để làm tốt hơn. Mỗi bài khai báo nó dựa vào bài nào (`from`). Lần ngược từ bài đích, tôi được:

| Đích | Số bài cần đi qua | Chỉ đọc |
|---|---|---|
| Bài 6, MOPD | 76 | khoảng 21 giờ |
| Bài 2, GRPO | 66 | khoảng 18 giờ |
| DP1, DPO | 50 | khoảng 14 giờ |
| N6, mô hình suy luận | 25 | khoảng 7 giờ |
| N4, diffusion | 19 | khoảng 6 giờ |

Danh sách này là bản nháp. `from` được viết để nối mạch kể, nên có bài thừa: đường tới MOPD hiện kéo theo cả ba bài phân cụm CL1–CL3.

**Nên làm**

- Lần đầu vào, hỏi một câu: "Bạn muốn làm được gì?" Đưa ra 5–6 đích, thêm lựa chọn "Học hết từ đầu".
- Lọc menu theo đường đã chọn. Bài ngoài đường vẫn mở được, chỉ ẩn mặc định.
- Nút chuyển bài đi theo **bài kế tiếp trên đường của bạn**.
- Thêm trường `needs` cho mỗi bài, chỉ ghi bài **bắt buộc** phải biết trước, tách khỏi `from`. Có thể khởi đầu từ `from` rồi duyệt tay các đường chính.

**Xong khi:** người chọn đích MOPD thấy danh sách ngắn hơn hẳn 339 bài, và mọi bài trong đó đều cần thật.

### B2. Bài chẩn đoán đầu vào

**Đang thế nào.** Sáu câu chẩn đoán ở mục LT.8 rất hay, nhưng nằm gần cuối một trang dài. Lời giải lại ở ngay bên dưới, và kết quả không dẫn tới việc gì.

**Nên làm.** Chuyển thành bài 8–12 câu có chấm, đặt ngay sau bước chọn đích. Mỗi câu gắn với một nhóm bài. Kết quả là một việc cụ thể, không phải điểm số:

> Bạn chắc phần xác suất và gradient, nên có thể bỏ qua 9 bài. Phần KL còn yếu: hãy bắt đầu từ F2.

Luôn có lối "Bỏ qua, cho tôi học từ đầu". Người học cũng được phép thử vượt một chương bằng trạm kiểm tra ở [C3](#c3-trạm-kiểm-tra-cuối-chương).

**Xong khi:** hai người có nền khác nhau nhận hai điểm bắt đầu khác nhau.

### B3. Ô tìm kiếm

**Đang thế nào.** Không có cách tìm một bài hay một khái niệm trong 343 trang. Tìm bằng Ctrl+F chỉ thấy bài đang mở.

**Nên làm.** Ô tìm ở đầu menu, mở bằng phím `/`:

- Tìm trong tên bài, mã bài, tiêu đề mục và thuật ngữ.
- Gõ không dấu vẫn ra: "chung cat" tìm được "chưng cất".
- Hiểu từ tương đương: "importance sampling" và "lấy mẫu theo trọng số".
- Mở thẳng tới mục, dùng địa chỉ ở A3.

**Xong khi:** gõ "gae", "clip ppo" hay "chung cat" thì bài đúng nằm trong ba kết quả đầu.

### B4. Ghi thời lượng, chia phần lõi và phần đào sâu

**Đang thế nào.** Một nửa số bài dài từ 14 phút đọc trở lên, bài dài nhất (KD6) khoảng 40 phút. Trên điện thoại, một bài thường dài 19 màn hình. Trước khi vào bài, người học không biết mình cần bao lâu.

**Nên làm**

- Ghi ở đầu bài: "Phần lõi 12 phút · đào sâu thêm 10 phút · code 15 phút".
- Đánh dấu mục nào thuộc phần lõi, mục nào là chứng minh hoặc mở rộng. Phần đào sâu gập lại mặc định, kèm một câu nói nó dành cho ai.
- Thêm mục lục bám theo màn hình, có dấu cho mục đã đọc.
- Tách 8 bài dài hơn 6.000 tiếng: KD6, U18, MR15, LS, bài 6, bài 4, U17 và F8. Bài 4 và bài 6 nên làm trước vì nằm trên đường chính.

**Xong khi:** phần lõi của mỗi bài đọc xong trong 15 phút và đủ để học bài kế tiếp.

---

## C. Trong lúc học và sau khi học

### C1. Vào bài nhanh hơn

**Đang thế nào.** Giữa tên bài và mục đầu tiên có năm khối gập: nhớ lại bài trước, bản đồ chương, danh sách phần tương tác, bài tập xuyên suốt, khởi động. Mục đầu tiên bắt đầu ở khoảng 1,6 màn hình trên máy tính và 2,4 màn hình trên điện thoại. Cả bài có 10 khối gập và 7 ô nhập chữ.

Mỗi khối đều có lý do riêng. Đặt cạnh nhau, chúng khiến người học phải quyết định nhiều lần trước khi học được gì.

Phần đối chiếu cũng chưa giúp nhiều. Khối khởi động hỏi: "Sau bài này bạn sẽ làm được X". Mở "các ý cần có" thì ý đầu tiên lại là chính câu X đó. Chuyện này xảy ra ở 339 trên 341 bài, vì cả hai cùng lấy từ mục tiêu bài học.

**Nên làm**

- Đầu bài chỉ giữ ba thứ: lời nối, **một** câu hỏi khởi động trả lời bằng một lần chạm, và nút vào bài.
- Bản đồ chương chuyển sang mục lục. Phần chọn mức gợi ý chuyển vào cài đặt, chỉ hỏi một lần.
- Gộp "Dừng lại", "Góc tự học" và "Bài tập xuyên suốt" thành một hoạt động cuối bài.
- Phần đối chiếu phải là **lời giải mẫu**, dài 2–4 câu, viết riêng cho từng bài.

**Xong khi:** mục đầu tiên hiện ra trong một màn hình trên máy tính, và không khối đối chiếu nào lặp lại câu hỏi.

### C2. Ôn mỗi ngày bằng câu hỏi ngắn

**Đang thế nào.** Trang có lịch 1, 3, 7, 14, 30 ngày, đúng tinh thần ôn giãn cách. Nhưng để được nhắc, người học phải tự mở khối cuối bài, viết ít nhất 30 ký tự rồi tự chấm. Tới hạn, họ lại phải viết tiếp vào ô trống. Tôi đoán rất ít người đi hết quy trình này.

Câu "so bài này với bài…" cũng thường chọn bài đầu tiên của chương, ở 268 trên 341 bài, dù hai bài có liên quan hay không.

**Nên làm**

- Xong một bài thì **tự lên lịch** 2–3 câu, ưu tiên câu vừa sai.
- Nút "Ôn hôm nay" gom câu tới hạn từ nhiều bài thành một lượt 5–10 câu, khoảng 3 phút.
- Sai thì gặp lại ngay cuối lượt và lại vào ngày mai. Đúng thì giãn ra.
- Trộn câu từ các chương khác nhau, để người học phải tự nhận ra nên dùng công cụ nào.
- Đổi số trong câu có phép tính, tránh việc nhớ đáp án thay vì nhớ cách làm.
- Có trần mỗi ngày. Nghỉ một tuần quay lại vẫn chỉ thấy 10 câu, không phải 120.

**Cơ sở.** Tự nhớ lại và ôn giãn cách là hai cách có bằng chứng tốt nhất trong tổng quan của Dunlosky (2013), đã ghi ở [ghi chú khoa học học tập](LEARNING_SCIENCE_v5_RESEARCH_NOTES.md). Kết hợp hai cách, ôn cho tới khi đúng rồi lặp lại sau vài ngày, cũng cho kết quả tốt trong vài nghiên cứu ở lớp đại học ([tổng quan 2022](https://journals.sagepub.com/doi/full/10.1177/09637214221100484); tôi mới xem phần tóm tắt).

**Phụ thuộc:** cần A1 và A2 xong trước. Ôn bằng những câu đoán được thì không có ích.

**Xong khi:** người học không phải thiết lập gì mà hôm sau vẫn có câu để ôn.

### C3. Trạm kiểm tra cuối chương

**Đang thế nào.** Mọi câu hỏi đều nằm ngay trong bài vừa dạy nó, nên người học luôn biết trước phải dùng kiến thức nào. Hết chương không có gì cho biết mình đã sẵn sàng đi tiếp.

**Nên làm.** Cuối mỗi chương trên đường chính, thêm một trạm 6–8 câu trộn lẫn:

- 3 câu nhận ra tình huống: "Loss giảm nhưng reward đứng yên. Bạn nghi điều gì trước?"
- 2 câu tính tay với số mới.
- 1 đoạn code có lỗi cần tìm.
- 1 câu nối với một chương trước.

Kết quả chỉ ra bài cần xem lại. Không bao giờ khóa đường đi tiếp. Nên làm trước năm chương: xác suất, attention, policy gradient, GRPO và KL.

**Xong khi:** mỗi câu sai dẫn tới đúng một mục cần đọc lại.

### C4. Chạy code ngay trên trang

**Đang thế nào.** Có 395 bài tập code ở 325 bài. Người học phải chép ra, tự cài môi trường, rồi so với lời giải bằng mắt. Khoảng 373 bài không nhắc tới PyTorch hay thư viện huấn luyện nào, nên nhiều khả năng chạy được ngay trong trình duyệt.

**Nên làm.** Dùng Pyodide (Python chạy trong trình duyệt), chỉ tải khi người học nhấn "Chạy thử". Đặt nó trong web worker để trang không đứng hình ([tài liệu](https://pyodide.org/en/stable/usage/webworker.html)). Mỗi bài tập có:

- khung code có sẵn chỗ trống;
- 2–4 kiểm tra tự động, báo lỗi bằng lời: "Tổng xác suất là 1,2. Bạn quên chia cho tổng?";
- lời giải chỉ mở sau một lần thử, hoặc khi nhấn "Cho tôi xem luôn".

Làm thử với 10 bài trước, đo thời gian tải lần đầu trên mạng di động. Bài cần GPU thì giữ nguyên trong `labs/`.

**Xong khi:** người học sửa và chấm được một bài softmax mà không cài gì.

### C5. Chạm vào thuật ngữ hoặc ký hiệu để xem nghĩa

**Đang thế nào.** Bảng thuật ngữ nằm riêng ở cuối menu, muốn tra phải rời bài. Nó có 75 mục, phần lớn về RL và distillation. Nhiều từ dùng thường xuyên chưa có: *importance sampling*, *rejection sampling*, *LoRA*, *MoE*, *speculative decoding*, *flow matching*.

Ký hiệu là rào cản lớn hơn: $\pi$, $\theta$, $A$, $\beta$, $\rho$ mang nghĩa khác nhau ở các chương khác nhau.

**Nên làm**

- Thuật ngữ được gạch chân mờ ở lần xuất hiện đầu trong mỗi bài. Chạm vào hiện một câu nghĩa, một ví dụ và link tới bài dạy nó.
- Mỗi bài có bảng nhỏ "Ký hiệu trong bài này", luôn mở được bằng một nút.
- Bổ sung khoảng 80 thuật ngữ nền: toán, Transformer, huấn luyện và phục vụ mô hình.

**Xong khi:** gặp ký hiệu lạ, người học biết nghĩa mà không rời chỗ đang đọc.

### C6. Giải thích riêng cho từng đáp án sai

**Đang thế nào.** Mỗi câu có một lời giải chung. Người chọn B và người chọn D nhầm hai kiểu khác nhau nhưng đọc cùng một đoạn.

**Nên làm.** Thêm một câu ngắn cho mỗi đáp án sai: "Bạn đã chia theo số token. Đề hỏi trung bình theo câu." Làm cùng lúc với việc viết lại câu ở A1 thì đỡ công nhất. Ưu tiên các bài trên đường tới MOPD.

**Xong khi:** trong các bài đường chính, chọn sai câu nào cũng biết mình nhầm ở bước nào.

### C7. Một dự án đi suốt khóa

**Đang thế nào.** Mỗi bài có ví dụ số và lab riêng. Hay cho từng ý, nhưng học xong 76 bài người học chưa có một thứ hoàn chỉnh do mình làm ra.

**Nên làm.** Một mô hình tí hon biết làm phép cộng, lớn dần theo khóa:

| Chặng | Người học thêm gì | Thấy được gì |
|---|---|---|
| Toán nền | Softmax, cross-entropy, KL viết tay | Hàm loss đúng tới 6 chữ số |
| Transformer | Attention, khối, vòng huấn luyện | Mô hình viết được phép cộng, còn sai nhiều |
| SFT | Dữ liệu và mặt nạ loss | Đúng hơn với số nhỏ |
| RL | Reward và GRPO | Đúng hơn với số có nhớ |
| Chưng cất | Hai teacher: một giỏi cộng, một giỏi trừ | Một student làm được cả hai |
| Đánh giá | Khoảng tin cậy, kiểm tra quên kỹ năng | Bản báo cáo một trang |

Cột cuối là dự kiến, cần chạy thật trước khi viết vào bài. Mỗi chặng có checkpoint sẵn, ai kẹt vẫn đi tiếp được. Toàn bộ nên chạy trên CPU laptop.

Phần `labs/` đã có nhiều mảnh dùng lại được. Việc chính là nối chúng thành một mạch và viết 6 trang hướng dẫn.

**Xong khi:** một người đi hết đường MOPD có trong tay một repo nhỏ tự chạy được.

---

## D. Nền móng và cách biết mình làm đúng

### D1. Tải trang nhẹ hơn, học được khi mất mạng

**Đang thế nào.** Lần mở đầu tải 5,2 MB đã nén (17 MB sau khi mở ra), dù chỉ đọc một bài. Từ máy tôi mất khoảng 1,4 giây để tải, nhưng mạng di động yếu sẽ chậm hơn nhiều. Bộ vẽ công thức và phông chữ lấy từ bên ngoài, nên mất mạng thì công thức hiện thành ký hiệu thô.

**Nên làm.** Tách nội dung bài thành các tệp theo chương, chỉ tải chương đang đọc và tải trước chương kế. Để KaTeX trong repo. Thêm service worker giữ lại các bài đã mở. Vẫn xuất kèm bản một file cho ai muốn mang đi.

**Đánh đổi.** Bản một file đang rất tiện: mở lên là chạy, dễ kiểm thử. Đây là thay đổi kiến trúc, nên làm sau các việc tác động thẳng tới việc học.

### D2. Cho năm người học thử

Đây là việc rẻ nhất và cho nhiều thông tin nhất. Nên làm **trước** khi bắt tay vào đợt 2.

Mời năm người: hai người mới học ML, hai kỹ sư đã biết PyTorch, một người đang nghiên cứu. Ngồi cạnh, không giúp, giao bốn việc:

1. "Bạn muốn hiểu GRPO. Hãy tìm chỗ bắt đầu."
2. "Học trọn một bài, nghĩ gì thì nói ra."
3. "Tìm lại chỗ nói về importance sampling."
4. Ba ngày sau: hỏi 5 câu về bài đã học, không báo trước.

Ghi lại: họ dừng ở đâu, bỏ qua khối nào, trả lời đúng mấy câu sau ba ngày.

Trên trang, thêm nút "Chỗ này khó hiểu" cạnh mỗi mục. Nút này mở sẵn một GitHub issue có mã bài và tên mục, người học tự gửi. Không cần theo dõi ngầm, không thu dữ liệu cá nhân.

**Số nên theo dõi**

| Câu hỏi | Cách đo |
|---|---|
| Họ có nhớ không? | Tỉ lệ đúng ở lần ôn sau 3 và 7 ngày |
| Họ có đi tiếp không? | Số người quay lại học bài thứ hai trong tuần |
| Câu hỏi có tốt không? | Câu nào ai cũng đúng hoặc ai cũng sai |
| Bài nào khó hiểu? | Số lần nhấn "Chỗ này khó hiểu" theo mục |

Đừng dùng số bài hoàn thành hay thời gian trên trang làm thước đo chính. Cả hai có thể tăng mà không ai học được nhiều hơn.

---

## Những việc tôi khuyên chưa nên làm

- **Thêm bài mới.** 339 bài đã vượt xa điều một người học hết được. Chỉ nên thêm khi đường chính có lỗ hổng rõ ràng.
- **Thêm hoạt cảnh.** Mỗi bài đã có khoảng 80 chỗ bấm được. Nên bớt những cái không trả lời câu hỏi nào.
- **Bảng xếp hạng, chuỗi ngày học.** Chúng thưởng cho việc có mặt, dễ khiến người lỡ một ngày bỏ luôn. Mặt trăng là hình ảnh đủ đẹp, chỉ cần nó phản ánh đúng việc hiểu bài.
- **Chatbot trả lời mọi thứ.** Trang tĩnh cần thêm máy chủ và khóa API, còn câu trả lời sai rất khó phát hiện với người mới. Có thể thay bằng nút "Chép câu hỏi kèm ngữ cảnh bài" để họ dán vào trợ lý mình đang dùng.

## Thứ tự làm

**Đợt 1. Gỡ vướng.** Phần lớn là việc nhỏ và không đụng tới nội dung.
A3 địa chỉ bài → A4 menu và "Học tiếp" → A5 bàn phím → C1 đầu bài gọn → B3 tìm kiếm → A2 ba mức tiến độ → xáo đáp án (bước 1 của A1). Song song: D2 với năm người.

**Đợt 2. Học đúng đường, nhớ được lâu.**
Viết lại câu hỏi trên đường chính (A1) → C2 ôn mỗi ngày → B1 chọn đích → B2 chẩn đoán → C3 trạm kiểm tra cho năm chương → C5 thuật ngữ.

**Đợt 3. Làm được việc thật.**
C4 chạy code → C7 dự án xuyên khóa → B4 chia lõi và đào sâu → C6 phản hồi theo lỗi → D1 tách tệp.

**Đợt 4. Học sâu hơn, không chỉ học thêm.**
Vòng hai gồm 60 bài cạnh các đường học → hỏi độ chắc chắn → ôn tới khi đúng, ở ba ngày khác nhau → viết ra trước khi xem tóm tắt → "Chọn cách nào?" → ví dụ mẫu rút dần.

Nếu chỉ chọn một việc, hãy chọn **A1 cùng A2**. Ôn tập, chẩn đoán, lộ trình và trạm kiểm tra đều dựa vào việc câu hỏi đo đúng điều người học hiểu.

## Cách kiểm lại các con số

Các số trong tài liệu được đo bằng Playwright trên `latest/mopd-course-research-edition-v5-learning-science.html`:

- **Câu hỏi:** đọc các khối `quiz` trong `LESSONS`. Độ dài lựa chọn tính sau khi bỏ thẻ HTML và dấu LaTeX. Khi hai lựa chọn cùng dài nhất, lấy cái đứng trước.
- **Độ dài bài:** đếm tiếng trong phần nhìn thấy, không tính khối gập, quiz và hình.
- **Lộ trình:** lần ngược `from` trong `curriculum_data/journey_v5/bridges/`, tính cả bài đích.
- **Code không cần PyTorch:** lọc theo từ khóa, chưa chạy thử từng bài.
