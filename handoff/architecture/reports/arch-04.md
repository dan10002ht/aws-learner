# Bài 4 — Kiểm tra bản viết lại

Phần chữ có 12959 ký tự sau khi bỏ SVG. Đã render từng hình (mức 1 và hai tab mức 2) bằng `rsvg-convert -b white` và xem PNG.

Thay đổi chính so với bản cũ: bỏ hai hộp đoán trước, lab `check.ts`, lệnh `grep`/`sed`/`awk` và output, đường dẫn `labs/`. Hình mức 1 bỏ dòng tên file mô phỏng. Hình mức 2 vẽ lại thành ab-toggle "Chạy chung | Tách, thu tiền thiếu DB_FILE". ADR 001 bản viết vội và bản viết cho người sau đưa thành bảng bốn mục; vòng đời 001 → 002 (superseded) và ca ghi đè 001 thành mục 4.

Sau lượt đọc thử: bản đang chạy giờ dùng file SQLite, với `DB_FILE` ghi trong `.env` mà chỉ chương trình API nạp. Chương trình thu tiền mới không nạp `.env` nên mở database trong bộ nhớ, sinh ra lỗi hai database. Đã sửa mục 1.1, 1.2, hình mức 2 (cả hai tab, ab-note), bảng ADR, bảng mục 3, bảng mục 4 và đáp án ẩn ở mục 4. Container: nói thẳng rằng ở mức 2 kho dữ liệu cũng tính là container. ADR bản viết cho người sau có thêm điều kiện "xét lại khi tiệm cần thu tiền lúc chương trình API nghỉ", nên giữ được 3/3. Viết lại đáp án Ôn lại (đổi giới hạn 2 → 3 kỳ thì sửa phép kiểm ở cả hai phần). "Điều gì trở thành sự thật" → "quyết định kéo theo hệ quả gì"; thêm vế "khi muốn tách"; giải thích 2 + 1 = 3. Bỏ đoạn "view", câu "ai được bỏ kỳ hộ" và câu về mail ở mức 3. "Chương trình thu tiền" được định nghĩa, phân biệt với "phần thu tiền"; bỏ chữ "hàm thu tiền".

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-04-c4-adr.md: 12959 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký, kỳ, phần thu tiền, cổng thanh toán | 7 | 7 |
| chương trình API, `POST /jobs/charge` | 11 | 11 |
| SQLite, `DB_FILE`, `.env`, database trong bộ nhớ | 13 | 13 |
| chương trình thu tiền | 19 | 19 |
| C4 | 25 (tiêu đề mục) | 27 |
| system context (mức 1), container (mức 2), component (mức 3) | 29–31 | 29–31 |
| ADR | 25 (tiêu đề mục) | 33 |
| Docker container, container trong C4 | 35 (tiêu đề mục) | 37–40 |
| bộ định tuyến HTTP | 155 | 155 |
| Context, Decision, Status, Consequences | 167–170 | 165–170 (cột "Câu hỏi"), 172 |
| proposed, accepted, deprecated, superseded | 169 | 172 |
| coupling (Ôn lại Bài 3) | 254 | 254 |
