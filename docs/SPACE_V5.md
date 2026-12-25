# Hoạt cảnh trong không gian ba chiều

Nhiều hoạt cảnh và một số sân chơi được dựng lại trong không gian 3D. Bản phẳng vẫn còn nguyên: cùng cảnh, cùng số bước, cùng câu hỏi đoán trước. Học viên đổi qua lại bằng nút "Xem phẳng" / "Xem 3D", và trang nhớ lựa chọn đó.

Trong một cảnh 3D, học viên có thể:

- kéo nền để xoay, cuộn hoặc chụm hai ngón để phóng to;
- kéo các núm tròn để đổi một đại lượng thật, rồi xem lời dẫn và con số tính lại;
- chạm vào một vật để xem con số và ý nghĩa của nó;
- làm tất cả những việc trên bằng bàn phím. Mỗi núm là một thanh trượt có tên và giá trị cho trình đọc màn hình.

## Tệp

| Việc | Tệp |
|---|---|
| Bộ máy vẽ 3D | `source_and_tests/space_v5.js` |
| Cảnh 3D | `source_and_tests/anim_space_v5/*.js` |
| Núm kéo trên các cảnh phẳng | `source_and_tests/anim_play_v5/z_grab_*.js` |
| Sân chơi 3D | cùng chỗ với sân chơi phẳng, trong `source_and_tests/playgrounds_v5/*.js` |
| Thư viện three.js đã rút gọn | `source_and_tests/vendor/` |
| Kiểm tra và chụp hình | `source_and_tests/space_tool.py` |
| Test | `source_and_tests/test_space_v5.py` |

```bash
.venv/bin/python source_and_tests/build_learning_science_v5.py --output build/trial.html
```

```bash
.venv/bin/python source_and_tests/space_tool.py check ravine svd
```

```bash
.venv/bin/python source_and_tests/space_tool.py sheet build/xem.png ravine svd --night --turn 40
```

Công cụ đọc các tệp cảnh đang có trên đĩa và mở chúng trong `build/trial.html`, nên sửa cảnh xong là kiểm được ngay. Sửa bộ máy (`space_v5.js`, `stage_v5.js`) thì phải dựng lại tệp thử trước. Xong việc nhớ xóa `build/trial.html`, vì một tệp thử cũ làm kết quả kiểm tra sai lệch.

## Thư viện

Bộ máy dùng [three.js](https://threejs.org/) 0.188.0, giấy phép MIT, kèm trong `source_and_tests/vendor/three-LICENSE`. Chỉ những lớp cần dùng được đóng gói, khoảng 138 KB sau khi nén.

- Trang nhẹ chỉ tải `latest/v5/three.js` khi có một cảnh 3D sắp hiện ra. Lần mở trang đầu tiên không tải nó.
- Bản một tệp mang sẵn thư viện bên trong nên vẫn chạy khi không có mạng.
- Cả trang dùng chung một bộ vẽ WebGL. Hình được chép sang từng khung, vì trình duyệt giới hạn số ngữ cảnh WebGL mở cùng lúc.
- Máy không có WebGL thì cảnh được vẽ bằng canvas thường, đơn giản hơn nhưng vẫn kéo và chơi được.

Muốn thêm một lớp của three.js thì sửa `vendor/three-v5.entry.js` rồi đóng gói lại theo lệnh ghi ở đầu tệp đó.

## Viết một cảnh

```js
SPACE.ten = {
  view: {at: [x, y, z], span: 6, yaw: -20, pitch: 30, floor: 0},
  own: () => ({…}),                  // trạng thái riêng mà các núm thay đổi
  make(v, u) {
    return {
      caps: […],                     // chỉ khi núm làm đổi con số; dài bằng caps của cảnh phẳng
      draw(w, s, {k, u, x}) { … }    // s(i): tiến độ 0..1 của bước i; k: bước hiện tại
    };
  },
  say({k, u, v, film}) { … },        // câu đọc trạng thái, có thể bỏ
  grab: { id(p, {u, v, set}) { … } },// p = [x, y, z] nơi học viên kéo tới
  press(id, {u, v, set}) { … }       // cho vật có tap: 'id'
};
```

- `v` là các lựa chọn của cảnh (chuỗi). `u` là trạng thái riêng. `set('tên', giá trị)` đổi chính nút hoặc con trượt của cảnh.
- `u` trong tham số thứ ba của `draw` là trạng thái riêng, không phải tiến độ của bước. Tiến độ lấy bằng `s(k)`.
- Trục x sang phải, y ra xa người xem, z lên trên. Hình rộng 400 × 300. `floor` là mặt nhận bóng.
- Từ vựng của `w`: `ball`, `box`, `rod`, `cone`, `arrow`, `line`, `dash`, `skin`, `surf`, `sheet`, `disc`, `ring`, `grid`, `axes`, `text`, `hud`, `grip`. Phần đầu của `space_v5.js` ghi đủ tham số.
- Màu dùng cùng tên và cùng nghĩa với cảnh phẳng: `b`, `g`, `o`, `r`, `p`, `t`, `d`, `l`, `s3`.

Sân chơi 3D thay `draw` bằng `world(st, w)` và `view`. Hàm trong `drag` nhận `(st, p)` với `p` là tọa độ trong không gian. `dial` tạo con trượt ngay trên hình.

## Thế nào là một cảnh 3D tốt

- **Chiều sâu phải có nghĩa.** Nó là thời gian, là một tham số thứ hai, là loss tính theo độ cao, là lớp của mô hình. Nếu chiều sâu chỉ để trang trí cho một biểu đồ cột thì để cảnh phẳng.
- **Có thứ để cầm.** Một núm đổi một đại lượng thật và làm lộ ra điều học viên chưa ngờ tới.
- **Bước 0 không lộ đáp án** của câu hỏi đoán trước.
- **Ít chữ.** Tối đa khoảng tám nhãn cùng lúc, cỡ từ 12. Chừa góc trên bên phải và góc trên bên trái cho các nút.
- **Câu dẫn đúng ở cả hai bản.** Câu dẫn của bài và nhiệm vụ săn dùng chung cho cảnh phẳng và cảnh 3D. Gọi tên thứ cần nhìn ("đỉnh của toán", "phần lách"), đừng tả hình dạng hay vị trí chỉ có ở một bản ("đường nét đứt", "hai cột bên phải").
- **Số tính từ công thức**, giống cảnh phẳng. Số tự đặt để minh họa thì ghi rõ là minh họa, ngay trong lời dẫn hoặc trong lời hiện ra khi chạm vào vật.

`check` tự chạy mọi bước, mọi lựa chọn, kéo từng núm tới nhiều vị trí và bấm từng vật. Nó báo khi có giá trị không phải số, chữ tràn khung, chữ đè nhau, nút không đổi gì. Máy quay lắc nhẹ lúc mới mở nên các nhãn cần cách nhau thêm một chút. Sau khi `check` báo OK vẫn phải mở ảnh ra xem.
