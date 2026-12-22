# Báo cáo bài 35

Phần chữ có 12981 ký tự sau khi bỏ SVG. Viết lại theo khuôn 22/12: bỏ toàn bộ lab, lệnh chạy, output, hộp đoán trước. Đã trích từng SVG, render bằng `rsvg-convert -b white` và xem PNG: chữ trong hình Venn và ma trận hiển thị đủ, không tràn.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-35-fitness-function.md (exit 0)
arch-35-fitness-function.md: 12981 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-35-fitness-function.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-35-fitness-function.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Fitness function | 1 | 27–36 |
| Gói đăng ký, kỳ, luật không bỏ quá 2 kỳ liền nhau | 7 | 7 |
| Phần nghiệp vụ, phần lưu trữ | 7 | 7 |
| ADR | 9 | 9 |
| Port | 13 | 13 |
| Bản sửa (merge request) | 17 | 17 |
| Đường import (kể cả cách tìm theo mẫu chữ) | 33 | 33 |
| Đường vi phạm | 34 | 34 |
| CI | 35 | 35 |
| Test hành vi | 42 | 44–47 |
| Baseline | 67 | 67 |
| Mới thêm, đã gỡ | 80 | 80–81 |
| Theo thay đổi, liên tục | 88 | 88 |
| Phép kiểm đơn, phối hợp | 90 | 90 |
| p95 | 95 (SVG) | 99 |
| Truy vấn N+1 | 103 | 103 |
| Trần | 105 | 105 |
| Import động | 132 | 132 |
| Hai nhóm (gói, thanh toán) | 149 | 149 |
| Superseded | 185 | 185 |

## Giữ, đổi, bỏ so với bản cũ

- Giữ: định nghĩa và nguồn Ford/Parsons/Kua, hai trục phân loại, baseline theo cặp (nguồn, đích), so tập thay vì so tổng, baseline lấy từ nhánh chính, con số 21/31 lần đọc và 47,6%, ví dụ import động lọt regex, kết quả dependency-cruiser (ghi "trên code mẫu của khoá"), ba trường hợp "khi nào không dùng".
- Đổi: gộp hai codebase mẫu (`s1` jobs/routes và `s2` app/adapters) thành một cấu trúc `app/` và `db/`. Mở bài dùng 3 file vi phạm (đúng số trên code mẫu) thay cho 7 file giả định, để mô hình mục 4 khớp với ví dụ.
- Bỏ: lab và output, phần vòng phụ thuộc theo thư mục, ngoại lệ có hạn 30/06/2027, luật tên gọi chỉ review được, đường gián tiếp qua `helper.ts`.

## Phân vân

- Gate đạt nhưng 12981 ký tự hơi vượt khoảng nhắm 12.500.
- Đường dẫn `app/charge.ts`, `db/sqlite.ts` là tên minh hoạ, không trùng đúng đường dẫn trong code mẫu cũ.

## Lượt sửa theo đọc thử (22/12)

Gate sau lượt sửa (cả 4 exit 0):

```text
arch-35-fitness-function.md: 12981 ký tự, 2 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check (exit 0)
```

Đã sửa:
- Định nghĩa "Mới thêm" và "Đã gỡ" ngay ở 2.2 (so với baseline lấy từ nhánh chính). Bảng mục 4 sửa theo đúng định nghĩa: đổi tên có `charge` ở cột Đã gỡ; tách "gỡ import mà quên xoá khỏi baseline" (chặn) khỏi "gỡ và xoá" (đạt), nên bảng thành 6 bản sửa.
- 2.2 nói rõ việc phải xoá đường đã gỡ là luật CI ép, không phải lời dặn; thêm câu muốn thêm đường vào baseline (ví dụ đổi tên) phải được người giữ baseline duyệt riêng.
- Bản sửa ở 1.2 giờ so với dòng 2 (đường mới `retry.ts`), không phải dòng 3.
- 2.3 viết lại câu thứ nhất thành "Câu thứ nhất hỏi đặc tính đó có thể đổi vào lúc nào."
- Câu dependency-cruiser theo đúng câu đề xuất (đường dẫn đích là chuỗi cố định, đọc được mà không chạy chương trình).
- §5 mục ba giới thiệu "nhóm làm gói và nhóm làm thanh toán" trước, rồi dùng câu đề xuất.
- 1.3 bước 1 nói ngay bản đầu tìm theo mẫu chữ (dòng bắt đầu bằng `import`); mục 4 trỏ lại đó.
- 1.1 nêu luật "không bỏ quá 2 kỳ liền nhau".
- Chốt tên: "đường import" là mọi cặp (file nguồn, file đích); "đường vi phạm" là đường import bị cấm; baseline là danh sách đường vi phạm; bỏ "dòng baseline", "vi phạm" đứng riêng, "đường sai". 1.2 dùng "số file import database".
- "code mẫu của khoá" thành "code mẫu của khoá học".
- Để giữ dưới 13.000: bỏ đoạn import kiểu ở 2.1 (gộp thành một câu), dòng thứ ba của bảng 1.4, câu thứ hai của hộp Nguồn và hộp Chưa đo, câu "phạm vi quét rỗng" trong details, rút đáp án Tự kiểm 2.

Không sửa: không có mục nào bỏ qua.
