# Bài 4 — Vẽ và ghi quyết định

## Gate

```text
arch-04-c4-adr.md: 17238 ký tự, 2 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
```

git diff --check không in dòng nào, exit 0. mr-pattern-scan với origin/main báo 0 file đổi vì file mới chưa tracked, repo không có origin/master. Đã xem hai PNG rsvg-convert -b white sau khi dời nhãn khỏi mũi tên.

## Lab

Node v22.23.4. npm test ở s0-crud qua 5/5. grep import db trong routes và jobs trả về admin.ts, subscriptions.ts, charge.ts. npm test ở arch-04-c4-adr chạy hai bản đầu. Chạy lại các lệnh bài trên thư mục tạm, cuối cùng tự viết thêm 003 về việc giữ hai route để tái hiện sai lệch.

```text
Đúng hình thức: 1 ADR
Đúng hình thức: 1 ADR
Đúng hình thức: 1 ADR
0
2
Đúng hình thức: 2 ADR
002.md: thiếu Context
002.md: trạng thái sai (done)
002.md: liên kết sai (Supersedes: [001](099.md))
1
Đúng hình thức: 2 ADR
Đúng hình thức: 3 ADR
```

Bản ghi đè vẫn qua, số dòng có “bộ nhớ” lần lượt là 0 ở bản ghi đè và 2 ở bản gốc. Bản sai 3 mục trả exit 1. Script dùng cú pháp đơn giản, liên kết đứng riêng một dòng, không kiểm lý do hay lịch sử Git.

## Nguồn

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Mức 1 tập trung vào người và hệ thống | Draw a diagram showing your system as a box in the centre, surrounded by its users and the other systems that it interacts with. | https://c4model.com/diagrams/system-context |
| Mức 2 gồm ứng dụng và kho dữ liệu | In C4, a container is an application or a data store. | https://c4model.com/diagrams/container |
| Phân biệt Docker | Not Docker! | https://c4model.com/abstractions/container |
| Mức 3 mở một container | A single container. | https://c4model.com/diagrams/component |
| Nhãn quan hệ giữa container | Relationships between containers (typically these represent inter-process communication) should have a technology/protocol explicitly labelled. | https://c4model.com/diagrams/notation |
| ADR giữ lịch sử | If a decision is reversed, we will keep the old one around, but mark it as superseded. | https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions |
| Hệ quả có cả mặt bất lợi | not just the "positive" ones. | https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions |

Nygard trình bày Title, Context, Decision, Status, Consequences trong mục Decision. Đã đọc tmp/sources/arch-shared-src/nygard.txt và trang gốc. Code làm căn cứ cho hình nằm trong s0-crud/src/server.ts, db.ts, routes/*.ts, jobs/charge.ts, gateway.ts và mailer.ts.

## Dòng đề nghị cho OPENINGS.md

| 4 | Người mới hỏi vì sao, người biết đã nghỉ | Muốn tách job thu tiền khỏi API để bảo trì, dễ bỏ sót SQLite trong bộ nhớ |

## Giới hạn

Không xác định được động cơ lịch sử từ code. Bản ghi mẫu giả định mục tiêu chạy một lệnh. Bản 002 là quyết định giả định, chưa thay đổi triển khai. Mức 1 vẽ hai vai trò dịch vụ mô phỏng, mức 2 đặt cả hai hàm giả và job bên trong API. Chưa đo thời gian bàn giao.
