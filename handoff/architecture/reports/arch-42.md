# Bài 42 — Tự soát

12042 ký tự phần chữ sau khi bỏ SVG. Đã xem ba PNG do `rsvg-convert -b white` tạo. Hai nhãn tồn trong sổ và chú thích lọc 7, 8 đều đọc được. Đã đối chiếu cách truyền Calendar với mã mẫu. API được tạo lúc khởi động và truyền vào Nhắc khi lập danh sách.

## Kết quả gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-42-*.md
arch-42-chuyen-tung-buoc.md: 12042 ký tự, 3 svg -> PASS
(exit 0)
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-42-*.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
(exit 0)
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-42-*.md
OK: 1 file sạch emoji
(exit 0)
git diff --check
(exit 0)
```

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Chuyển app theo từng bước (tiêu đề) | 1 | 19 |
| Test | 23 | 23 |
| Refactor | 29 | 31 |
| Tổng số lọc đang giữ | 56 | 56 |
| Giao dịch, hoàn tác | 110 | 110 |
| Module, API công khai, ranh giới | 114 | 114 |
| Lịch, Nhắc, Xưởng | 116 | 116 |
| Import, kiểu Calendar | 118 | 118 |
| Dependency injection | 120 | 120 |
| Tích hợp liên tục (CI) | 142 | 142 |
| SQL | 144 | 144 |
| Ca giữ nguyên | 193 | 193 |
| Chỉ mục duy nhất có điều kiện | 205 | 205 |
| C4 | 229 | 229 |
