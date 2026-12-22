# Bài 14 — Kiểm tra bản viết lại

Phần chữ có 12945 ký tự sau khi bỏ SVG. Bỏ lab, lệnh, output, hộp đoán trước, tên bản `s1`/`s2` (gọi "bản trước" / "bản hexagonal"), giá 18,9 và 1889 cent vì không dùng lại. Kịch bản demo giờ thay cả ba adapter (kho demo, cổng thẻ giả, thư giả) trong `demo.ts`; bản cũ giữ `chargeCard`/`sendMail` của lab vốn đã ghi vào mảng. Giữ các con số 9→12 file, 298→404 dòng (+106, ≈35,6%), 19→26 import, 6→0 import ra adapter, 1→4 file phải mở; giữ phép thử cài lỗi `cycle.number + 1` (5 ca qua port vẫn xanh, HTTP báo 3 kịch bản). Bỏ chi tiết 31 dòng `ports.ts`, 53→26 và 31→71 dòng. Giữ hai hình (ab-toggle server/demo, ma trận ba phép thử), đổi nhãn cho một tên xuyên suốt: "Hàm thu", "Kho SQLite", "Kho demo", "Cổng thẻ", "Thư", "Qua port / Qua HTTP / Contract". Đã render từng hình bằng `rsvg-convert -b white` và xem PNG.

## Kết quả bốn gate

~~~
arch-14-dung-hexagonal.md: 12945 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

Số dòng tính trên file thật (kể cả SVG), sau lượt sửa.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký, kỳ, lịch chạy tự động, hàm thu | 7 | 7 |
| cổng thẻ | 9 | 9 |
| thư | 10 | 10 |
| luật mất mạng không tính lần lỗi | 12 | 12 |
| SQLite, bản tự import | 14 | 14 |
| port, adapter, composition root | 35 (tiêu đề 1.3) | 37 |
| phía vào, phía ra | 41 | 41 |
| kho = port `CycleStore` | 42 | 42 |
| DueCycle | 46 (khai báo trong code) | 46 |
| cents, amount | 46 (code) | 58 |
| makeCharge, price | 58 | 58 |
| sqliteStore (kho SQLite), demoStore (kho demo) | 76 | 76 |
| mũi tên trong hình Server/Demo là lời gọi lúc chạy | 86 | 86 |
| test qua port, test qua HTTP | 107 (tiêu đề 1.4) | bảng ngay dưới |
| bí danh `c`, `s` trong SQL | 138 | 138 |
| câu SQL không lọc gói đã huỷ | 146 | 146 |
| Map | 148 | 148 |
| contract test | 152 | 152 |
| bước nhảy (so với file phải mở) | 180 | 180 |

Chỗ còn phân vân: bảng đếm dòng là số đo trên lab cũ (report cũ), nay bài không còn lab nên ghi "đếm trên code mẫu của khoá". Đã cắt con số 5 ca / 3 kịch bản vì chưa được giới thiệu trong bài.

## Lượt sửa sau đọc thử (22/12)

- 1.2 thêm lý do thật cho kho demo: laptop demo không được chép database thật (có email, mã thẻ khách). Cổng thẻ giả, thư giả thay cho mạng và tài khoản thử.
- Đổi tên: kiểu port kho `Billing` thành `CycleStore`, hàm tạo `billing(...)` thành `makeCharge(...)`. "Kho" định nghĩa là port `CycleStore`; hai adapter là `sqliteStore` (kho SQLite) và `demoStore` (kho demo); `store` chỉ là tên tham số.
- 2.1: lý do gộp là "bốn thao tác cùng đọc, ghi một nguồn dữ liệu là bảng kỳ"; tách bốn tham số được nói rõ là rủi ro (đọc kho demo, ghi kho SQLite).
- 1.1: nói rõ một lịch chạy tự động gửi request HTTP kèm ngày mỗi sáng; nêu luật "mất mạng không tính là lần lỗi" ngay ở 1.1, trước khi 1.4 và 2.1 dùng.
- Mục 3: hàng 6 → 0 đổi thành "import từ code nghiệp vụ tới database, thư, cổng thẻ", giải thích 6 = 3 của hàm thu + 3 của hai file xử lý request; "file phải mở" ghi rõ kể cả file xuất phát, quy ra 3 bước nhảy theo Bài 13. Cắt "5 ca / 3 kịch bản" cùng đoạn cài lỗi (ý đó đã có ở bảng 1.4 và câu tự kiểm 2).
- Nêu đơn vị `amount` (đơn vị tiền của gói) và `cents` (xu), giải thích `price`. Khai báo `DueCycle` trong code ports.ts.
- "Bản trước" thống nhất thành "bản tự import" ở 1.4, mục 3, tự kiểm.
- SQL in đủ `SELECT … FROM … JOIN` để có bí danh `c`, `s`; ghi rõ câu không lọc gói đã huỷ, hàm thu tự bỏ qua.
- Hình Server/Demo: câu dẫn ghi "mũi tên là lời gọi lúc chạy, không phải chiều import"; ghi chú tab Server bỏ câu thứ hai.
- Viết lại các câu ở 1.2 (bước 2), mục 5 (port cho công thức, port phía vào).
- Để giữ dưới 13.000 ký tự: bỏ đoạn kiểu TypeScript so theo hình dạng, rút đoạn contract test thừa, rút đáp án chi tiết đổi dữ liệu.
