# Báo cáo bài 32

Phần chữ có 12865 ký tự sau khi bỏ SVG. Viết lại theo khuôn 22/12: bỏ hộp đoán trước, bỏ toàn bộ phần lab (lệnh, output, bản sao tạm, test `count`), bỏ bảng đếm câu xoá khi chuỗi rời đi (cắt để vừa giới hạn độ dài). Giữ hình bridge (đổi "API chung" thành "Phần nhận yêu cầu (chung)", "Hàng A/B" thành "Hàng đợi in A/B", thêm nhãn "Bảng gói (chung)"), giữ ab-toggle hai câu truy vấn, giữ hai hộp Nguồn (AWS whitepaper, PostgreSQL RLS), giữ phép tính phân bổ 98/32 và ca 600 việc in. Ca 600 việc chuyển từ hộp đoán trước thành bảng từng lượt ở mục 4, có thêm "đổi một chi tiết" (cả hai chuỗi gửi 600 việc). Đã render ba SVG bằng `rsvg-convert -b white` và xem PNG; hình bridge bị cắt nhãn dưới nên nới viewBox lên 250.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-32-multi-tenant.md (exit 0)
arch-32-multi-tenant.md: 12865 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-32-multi-tenant.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-32-multi-tenant.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG. Cập nhật sau lượt sửa đọc thử.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Multi-tenant, tenant | 1 (tiêu đề) | 26 |
| Gói đăng ký, kỳ, túi | 7 | 7 |
| Chuỗi A, B và ba luật hợp đồng | 7 | 9–11 |
| Bảng kỳ `cycles` | 15 | 15 |
| Khoá chính | 22 | 22 |
| Phiên đăng nhập | 30 | 30 |
| Mã chuỗi (tức mã tenant), cột `tenant` | 32 | 32–33 |
| Người dùng khác tenant, vai trò | 37 | 35–40 |
| Tài nguyên | 49 | 49 |
| Silo, pool, bridge | 51 | 55–57 |
| Phần nhận yêu cầu, hàng đợi | 59 | 59 |
| Bản sao lưu, khôi phục | 88 | 88 |
| Kho gói (repository) | 94 | 94 |
| JOIN (câu ghép bảng) | 147 | 147 |
| Row-level security (RLS), vai trò database | 149 | 149 |
| Connection pool, transaction, `SET LOCAL` | 149 | 149 |
| Tiến trình in | 155 | 155 |
| Noisy neighbor | 157 | 157 |
| Phí duy trì, phân bổ theo CPU | 163 | 163–164 |
| Xen kẽ (round robin) | 157 ("đổi cách lấy việc") | 185 |
| Schema | 200 | 200 |
| Khoá lạc quan (optimistic lock) | 238 | 238 |

## Tự soát

- Một tên xuyên suốt: "chuỗi" (không lẫn "khách hàng"/"cửa hàng"), "hàng đợi in", "tiến trình in", "xen kẽ" (đã thay mọi "chia lượt"), "kho gói" chỉ dùng cho repository; "kho riêng" ở mục 5 đổi thành "database riêng".
- Luật nghiệp vụ ví dụ dựa vào (mỗi chuỗi chỉ xem gói mình, đánh số từ 1, giờ chốt theo chuỗi) nêu ở 1.1 trước ca lỗi 1.2.
- Phân vân: bỏ phần đếm câu xoá khi chuỗi rời đi và phần nâng cấp schema từng database chỉ còn một câu ở mục 5, để giữ dưới 13.000 ký tự.

## Lượt sửa theo đọc thử (22/12)

- 1.2: nêu bảng kỳ `cycles` (sáu kỳ mỗi gói) trước khi mục 2.2 nói "sáu kỳ của gói 7 bên B"; thêm câu gốc lỗi: vì luật 2, khoá chính phải là cặp (chuỗi, số gói) chứ không phải `id`.
- 1.3: gộp luật "mã chuỗi chỉ lấy từ phiên" vào bước 1 (còn hai bước); đặt một tên "mã chuỗi, tức mã tenant", cột `tenant`; thay mọi "mã tenant" còn lại bằng "mã chuỗi" (bullet Pool, tiêu đề 2.2, câu ý chính).
- Mục 2 viết lại câu sau câu in đậm theo góp ý (tách riêng: chỗ dễ sai là bước chọn database đúng tenant; dùng chung: từng câu truy vấn).
- 2.1: thêm "ví dụ trong hình chưa có yêu cầu khôi phục riêng nên bảng gói vẫn chung".
- 2.2: ghi rõ không dùng thẳng kết nối database là quy ước của nhóm, code không tự chặn. Đoạn RLS giải thích connection pool và cách sửa bằng đặt mã trong từng transaction (`SET LOCAL`).
- 3: câu kết luận đổi thành "Vì lãi hay lỗ phụ thuộc cách chia, trước khi báo giá phải kiểm chi phí thật có tăng theo thời gian CPU không."
- 4: sửa "đổi một chi tiết": cả A và B đều được hứa xong trong 600 giây thì 1.200 việc cần 1.200 giây, vượt sức một tiến trình dù sắp thứ tự thế nào; lúc đó mới thêm tiến trình in (ví dụ cho B một tiến trình riêng). Dùng "sắp thứ tự" thay "chia lượt" để giữ một tên "xen kẽ".
- Để giữ dưới 13.000 ký tự, cắt: câu "lấy mỗi tài khoản làm tenant" sau bảng 1.4, câu "B than in chậm" ở 2.1, "Không cần mua thêm máy", một vế Lý do ở mục 5, câu cuối đáp án Ôn lại, rút gọn hộp Chưa đo và vài câu ở 2.3, Đi sâu.
- Không có góp ý nào bị bỏ qua.
