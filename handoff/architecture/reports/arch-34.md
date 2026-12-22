# Báo cáo bài 34

Phần chữ có 12521 ký tự sau khi bỏ SVG. Viết lại theo khuôn 22/12: bỏ hai hộp đoán trước, toàn bộ phần lab (`demo.ts`, lệnh `node`, output, `escapeText`, cờ `--down`, bản sao tạm). Ca `/strict` và `/shared` của lab chuyển thành bảng từng lượt ở mục 4 ("ghép chặt" và "ghép từng chỗ"), thêm "đổi một chi tiết" là server im lặng cần thời hạn chờ. Bảng năm chỗ ghép rút còn bốn (gộp JavaScript lúc chạy với web component, bỏ chi tiết Shadow DOM). Giữ hai hình (trang ba nhóm giữ, dung lượng 485/428 byte), giữ hộp Nguồn của Cam Jackson, giữ phép đếm 57/371/114 byte và ràng buộc cent khi quay lui. Hình trang đổi "Nhóm tài khoản · điều hướng và bố cục" thành "Vỏ · nhóm Tài khoản · đăng nhập, bố cục" và "Lịch nhận" thành "Lịch giao" cho khớp chữ trong bài. Đã render hai SVG bằng `rsvg-convert -b white` và xem PNG.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-34-micro-frontend.md (exit 0)
arch-34-micro-frontend.md: 12521 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-34-micro-frontend.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-34-micro-frontend.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG. Cập nhật sau lượt sửa đọc thử.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Micro-frontend | 1 (tiêu đề) | 29 |
| Gói đăng ký, kỳ, trang tài khoản | 7 | 7 |
| Lịch giao (ngày, giá đơn), biên lai (tiền đã thu, phí giao) | 9 | 9–10 |
| Hai yêu cầu của trang | 14 | 14–15 |
| Build | 22 | 22 |
| Phát hành | 23 | 23 |
| Trang vỏ (vỏ), mảnh | 29 | 29, 35 |
| Component | 41 | 41 |
| Quay lui | 59 | 59 |
| Giờ chốt đơn | 63 | 63 |
| Package | 82 | 82 |
| Server ghép HTML | 83 | 83 |
| iframe, CSS | 84 | 84 |
| Web component | 85 | 85 |
| Framework (ví dụ React) | 92 | 92 |
| Promise.all, ghép chặt, ghép từng chỗ, mã 502 | 127 | 127–128 |
| Thời hạn chờ (timeout) | 139 | 139 |
| Cờ tính năng (feature flag) | 150 | 150 |
| Tải lười | 154 | 154 |
| Coupling (câu Ôn lại) | 185 | 185 |

## Tự soát

- Một tên xuyên suốt: "vỏ", "mảnh lịch giao", "mảnh biên lai", "nhóm Giao hàng / Thanh toán / Tài khoản", "ghép chặt / ghép từng chỗ", "đoạn thay thế"; SVG dùng cùng chữ.
- Hai yêu cầu (chữ đổi trong ngày; lịch lỗi vẫn tải được biên lai) nêu ở 1.1 trước ca 1.2, mục 4 kiểm đúng hai yêu cầu đó.
- Phân vân: số byte 485/428 vốn là output của lab cũ, giờ trình bày như phép đếm trên trang ví dụ; nếu muốn tuyệt đối không dùng số lấy từ lab thì đổi sang ký hiệu chữ. Chi tiết Shadow DOM và mã hoá ký tự đặc biệt khi ghép HTML (có trong bản cũ) đã bỏ để giữ phạm vi.

## Lượt sửa theo đọc thử (22/12)

- Phí giao chuyển sang mảnh biên lai, nhóm Thanh toán (giữ bảng phí) ngay từ 1.1; mảnh lịch giao giữ ngày giao và giá đơn kỳ tới. Hình trang sửa chữ theo ("Tiền đã thu, phí giao" / "Ngày giao, giá đơn"). 2.3 ghi rõ ngày mới thuộc mảnh lịch giao, phí mới thuộc mảnh biên lai; mục 5 "một nhóm giữ cả thao tác xác nhận, gồm ngày lẫn phí". Mục 3 và đáp án câu 2 đổi từ "phí giao" sang "giá đơn kỳ tới" cho mảnh lịch giao.
- Mục 5 trường hợp 1: nói rõ ca ba ngày ở 1.2 chỉ xảy ra một lần, và ca mở đầu chỉ đáng tách thành mảnh nếu kiểu chờ đó lặp lại hằng tuần; câu Lý do đổi thành "vì phần biên lai mới nằm sau cờ tính năng, nhóm Giao hàng phát hành bản sửa chữ ngay mà khách không thấy phần làm dở". Bỏ chữ "module" ở đây vì không còn cần.
- "Build" định nghĩa ngay ở 1.2 bước 2; 1.4 dùng "lúc build" thay "lúc đóng bản".
- "Thư viện" bỏ hẳn: mảnh đóng sẵn gọi là "package" (dòng 82, 163), thứ khách có thể tải hai bản gọi là "framework" (dòng 92, 154). Tránh "gói code" vì trùng chữ "gói đăng ký".
- Bảng chỗ ghép, dòng JavaScript lúc chạy: "CSS và biến toàn cục của hai mảnh có thể đè nhau; khách có thể tải hai bản framework (ví dụ hai bản React)".
- Đoạn bẫy web component viết lại theo góp ý (file JavaScript định nghĩa thẻ bị đóng vào bản build của vỏ; tìm chỗ quyết định tải file phiên bản nào).
- Mục 3: bỏ vế "đúng bằng 428 − 57"; thống nhất "18,90".
- Nguồn: "ví dụ của ông" thành "ví dụ của bài viết". Đã render lại hình trang và xem PNG.
- Không có góp ý nào bị bỏ qua.
