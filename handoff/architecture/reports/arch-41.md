# Bài 41 — Tự soát

12167 ký tự phần chữ sau khi bỏ SVG. Đã xem hai PNG do `rsvg-convert -b white` tạo. Mô tả hình C4 khớp ba vai trò trong hình. Bảng quan hệ và hai sơ đồ dùng chung tên các phần với đề bài.

## Kết quả gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-41-*.md
arch-41-thiet-ke-lai.md: 12167 ký tự, 2 svg -> PASS
(exit 0)
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-41-*.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
(exit 0)
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-41-*.md
OK: 1 file sạch emoji
(exit 0)
git diff --check
(exit 0)
```

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| CRUD (tiêu đề) | 1 | 7 |
| Tổng số lọc đã lĩnh | 9 | 9 |
| Thiết kế lại theo luật nghiệp vụ | 23 | 25 |
| Giao dịch | 33 | 33 |
| Kịch bản chất lượng | 58 | 58 |
| Ca đối chứng | 60 | 60 |
| Event storming, lệnh, sự kiện | 64 | 64 |
| Lịch, Nhắc, Sửa (ba phần của app) | 71 | 71 |
| Bounded context | 73 | 73 |
| Context map và chiều cung cấp dữ liệu | 77 | 77 |
| C4, container | 81 | 81 |
| ADR | 83 | 83 |
| Node.js | 109 | 109 |
| HTTP, JSON, SQL, SQLite | 168 | 168 |
