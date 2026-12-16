# Bài 12

Đề nghị OPENINGS.md

| 12 | Sơ đồ dự án đặt cạnh import thật | Nút tạm dừng nhanh đi thẳng tới hàm ghi nên trả 200 thay vì 409 |

Đã đọc lại Bài 11 trước khi viết. Gate theo brief, git diff --check không output, exit 0. Đã xem PNG nền trắng của hai tab §2.2 và hình nhánh quyết định §3.

```text
arch-12-layered-mvc.md: 16878 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
```

Node 22.23.4, test rồi check bản trước và bản sau, check ../s1-clean/src chỉ đọc, bản sao tạm tạo vòng, thay bằng mã HTTP, khôi phục

```text
truoc quick(2) 200
5 PASS
SKIP ui/controller.ts -> data/store.ts
files 3 imports 3 violations 1
sau quick(2) 409
5 PASS
files 3 imports 2 violations 0
SKIP routes/admin.ts -> db.ts
SKIP routes/subscriptions.ts -> db.ts
SKIP routes/subscriptions.ts -> mailer.ts
files 9 imports 16 violations 3
sau quick(2) 409
5 PASS
UP service/plans.ts -> ui/controller.ts
files 3 imports 3 violations 1
sau quick(2) 409
5 PASS
files 3 imports 2 violations 0
sau quick(2) 409
5 PASS
files 3 imports 2 violations 0
```

[Fowler về layer](https://martinfowler.com/bliki/PresentationDomainDataLayering.html) phân biệt bố trí logic với triển khai. [Microsoft N-tier](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier) định nghĩa đóng và mở. [Catalog MVC](https://martinfowler.com/eaaCatalog/modelViewController.html) và [GUI Architectures](https://martinfowler.com/eaaDev/uiArchs.html) phân vai tương tác và trình bày. Trích đoạn ở tmp/sources/arch-12.md.

Giới hạn của kết luận về s1 là giả định xếp jobs vào nghiệp vụ. Đếm cả import type, không phân tích cú pháp đa dòng, import động, alias hay phụ thuộc về ý nghĩa. Đếm thủ công status và total chuyển tiếp, pause xét điều kiện. Không dùng tỉ lệ 2/3 làm ngưỡng. mr-pattern-scan chạy với origin/main vì repo không có origin/master, công cụ chỉ quét JavaScript trong packages/extensions nên không bao phủ hai lab TypeScript. Đã soát thủ công phần dùng chung và các chỗ lặp có chủ ý giữa hai phiên bản.
