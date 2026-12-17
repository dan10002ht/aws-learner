# Lab — Software Architecture

Một app bán cà phê đặt định kỳ, đi qua nhiều kiến trúc. Cần **Node 22.18 trở lên**, không cần cài package.

| Thư mục | Là gì |
|---|---|
| `s0-crud/` | điểm xuất phát: route và job gọi thẳng database |
| `s1-clean/` | sau chương 2, tách hàm và so hành vi với `s0-crud/` qua HTTP |
| `s2-hexagonal/` | sau chương 3, tách nghiệp vụ khỏi HTTP và SQLite, dùng chung bộ so hành vi của `s1-clean/` |
| `s3-domain/` | sau chương 5, dùng Money, aggregate Subscription và event trong process. Test HTTP cần thư mục s2 bên cạnh. Dùng database mới vì tiền lưu bằng cent. |
| `arch-NN-*/` | bài tập nhỏ của riêng bài NN, chạy độc lập |

Các trạng thái `s4-modular` và `s5-extracted` thêm dần theo chương.

```bash
cd labs/architecture/s0-crud
npm test          # kiểm hành vi hiện tại
npm start         # http://localhost:4100
```

`node:sqlite` in một dòng `ExperimentalWarning`; cảnh báo này không ảnh hưởng tới lab.
