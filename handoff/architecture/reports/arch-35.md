# Bài 35

## Gate

Theo thứ tự gate-arch, check-visuals, check-emoji và mã thoát git diff --check. Đã render bằng rsvg-convert -b white và xem từng PNG.

```text
arch-35-fitness-function.md: 17416 ký tự, 2 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
diff=0
```

## Lab trên bản sao tạm, Node 22.23.4

```text
import=3 cũ=3 gói=10 đọc=21/21
PASS
code=0
import=4 cũ=3 gói=10 đọc=21/21
s2 vòng adapters -> app -> adapters. Để tách được thư mục, chuyển hợp đồng vào phía gọi.
Mới: s2/app/probe.ts -> adapters/sqlite.ts. Để thử nghiệp vụ trong bộ nhớ, truyền port thay vì import.
FAIL
code=1
import=3 cũ=3 gói=10 đọc=21/21
Đã gỡ: s1/jobs/charge.ts -> db.ts. Xoá khỏi baseline để tránh tái phạm.
Mới: s1/jobs/retry.ts -> db.ts. Để thử nghiệp vụ trong bộ nhớ, truyền port thay vì import.
FAIL
code=1
import=3 cũ=3 gói=10 đọc=31/21
Vượt ngân sách đọc danh sách. Gộp truy vấn trong vòng lặp để tránh tăng chi phí mỗi gói.
FAIL
code=1
import=3 cũ=3 gói=10 đọc=21/21
PASS
code=0
18.9.1

  error app-independent-of-storage: s2/src/app/probe.ts → s2/src/adapters/sqlite.ts

x 1 dependency violations (1 errors, 0 warnings). 16 modules, 27 dependencies cruised.

code=1
import=3 cũ=3 gói=10 đọc=21/21
PASS
code=0
```

## Đối chiếu

Mệnh đề | Trích nguyên văn | URL
---|---|---
Định nghĩa | An architectural fitness function provides an objective integrity assessment of some architectural characteristic(s). | https://nealford.com/books/buildingevolutionaryarchitectures.html
Hai trục | triggered versus continual, atomic versus holistic | https://nealford.com/books/buildingevolutionaryarchitectures.html
Tác giả | Neal Ford, Rebecca Parsons, Patrick Kua | https://nealford.com/books/buildingevolutionaryarchitectures.html

## OPENINGS.md

| 35 | Đọc lại ADR sau mười tháng | Bảy file import database dù mọi lượt review đều đã đồng ý |

## Giới hạn

Đã chạy lại sáu khối bash trong Markdown, bỏ log cài npm, output khớp nguyên văn. dependency-cruiser 18.9.1 với TypeScript 5.9.3 chỉ kiểm chiều ở s2. Regex cố ý bỏ lọt import động, đồ thị thư mục bỏ file ở gốc, không kiểm đường gián tiếp. Bộ đếm chỉ bọc get và all của câu lệnh tạo trong lúc đo. Danh sách cũ có ba đường thực tế, bảy file mở bài là giả định. Thử riêng trên bản sao khi gỡ charge.ts cùng dòng baseline thì còn 2 và qua, đưa file về khi baseline vẫn là 2 thì bị chặn. Không chạy server s1 trong lượt đổi tên.
