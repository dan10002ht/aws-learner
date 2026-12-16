# Research — khung chuẩn cho course Software Architecture (16/12/2026)

Mục đích: lấy phạm vi course từ giáo trình và sách gốc, không từ trí nhớ. Mọi URL dưới đây đã tải trong ngày 16/12/2026,
trừ chỗ ghi khác.

## 1. Nguồn khung

| Nguồn | Dùng để | Mức đã đọc |
|---|---|---|
| [iSAQB CPSA-F 2025.1](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) | khung chính: yêu cầu → thiết kế → mô tả → đánh giá | learning goal phần 2–6 |
| [SWEBOK v4, chương 2–3](https://www.computer.org/education/bodies-of-knowledge/software-engineering/topics) | đối chiếu, chương Evaluation | mục lục |
| [Fundamentals of Software Architecture, bản 2](https://nealford.com/books/SAF2e.html) | danh sách style, quyết định, rủi ro | mục lục |
| [Learning DDD, bản xem trước của NXB](https://api.pageplace.de/preview/DT0400.9781098100100_A49444427/preview-9781098100100_A49444427.pdf) | thứ tự dạy DDD, chọn pattern theo độ phức tạp | mục lục |
| [DDD Reference, Evans](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf) | định nghĩa gốc (CC, trích được có ghi nguồn) | mục lục |
| [DDD Starter Modelling Process](https://github.com/ddd-crew/ddd-starter-modelling-process) | 8 bước làm DDD thật | phần tổng quan |
| [Software Architecture: The Hard Parts](https://raw.githubusercontent.com/nealford/architecturethehardparts.github.com/master/index.md) | tách service, sở hữu dữ liệu, contract | mục lục |
| [PoEAA](https://martinfowler.com/eaaCatalog/) · [Refactoring](https://refactoring.com/catalog/) | pattern nghiệp vụ, persistence, refactor | catalog |
| [microservices.io](https://microservices.io/patterns/index.html) · [Azure styles](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/) · [AWS patterns](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/introduction.html) | kiểm xem còn sót style/pattern nào | danh sách |

Chưa đọc được: trang O'Reilly chặn tải (403), nên chưa có mục lục *Building Evolutionary Architectures*. Sách trả phí chỉ
đọc mục lục; tác giả bài không được viết như thể đã đọc nội dung.

## 2. Đối chiếu khung với repo

"Đủ" = có bài dạy riêng. "Nhắc" = chỉ xuất hiện trong bài khác.

| Mục trong khung | Repo hiện tại | Bài mới |
|---|---|---|
| Kiến trúc là gì, vai trò (LG 01) | chưa | 1 |
| Quality attribute, quality scenario (LG 02-03, 02-04) | `sd-01` chỉ có NFR và ước lượng tải | 2 |
| Coupling, cohesion (LG 03-04, 03-06) | coupling nhắc ở 29 file, không bài nào dạy đo | 3 |
| View, C4, ADR (LG 04-03, 04-05, 04-08) | chưa | 4 |
| Clean code, refactoring | `be-05` dạy test; không có bài refactor | 5–6 |
| SOLID, DI, design pattern (LG 03-04, 03-09) | chưa (GoF: 0 file) | 7–9 |
| Interface, cross-cutting (LG 03-07, 03-10) | `be-01` dạy HTTP API, không dạy interface module | 10 |
| Transaction script, active record, domain model | 0 file | 11 |
| Layers, MVC, ports and adapters (LG 03-08) | layered mới ở mức hạ tầng (VPC, 3-tier) | 12–14 |
| Repository, unit of work | nhắc 1 file | 15 |
| Vertical slice | `cap-01` dùng theo nghĩa milestone | 16 |
| CQRS | đủ: `msg-16`; mục "đa số không cần CQRS" đã có | 17, chỉ phần trong code |
| Pipes and filters, plugin (LG 03-08) | 0 file | 18 |
| DDD chiến lược | 0 bài | 19–22 |
| DDD chiến thuật | 0 bài | 23–27 |
| Modular monolith, chia service | `sd-08` §5 có bảng so sánh và Conway | 28–29 |
| Sở hữu dữ liệu, API composition | 0 file | 30 |
| Contract giữa service | `be-05` §5 contract test, `msg-12` schema | 31 |
| Event-driven, event sourcing, saga, outbox | đủ: `msg-14`, `msg-15`, `msg-17`, `ds-20` | không viết, trỏ sang |
| Circuit breaker, bulkhead, idempotency | đủ: `ds-21`, `ds-22`, `be-07` | không viết |
| API gateway, BFF, service mesh | đủ: `be-10`, `kc-11`, `cn-17` | không viết |
| Multi-tenant | `kc-30` (IAM), `dst-24` (noisy neighbor); thiếu silo/pool | 32 |
| Service-based, space-based, web-queue-worker, SOA | 0 bài | 33 |
| Micro-frontend | 0 file | 34 |
| Fitness function, conformance (LG 05-03) | 0 file | 35 |
| Strangler, tách database | `clf-c02/10-migration-caf` nhắc; `dst-19` dạy migration schema | 36–37 |
| Đánh giá kiến trúc, ATAM (LG 05-02) | 0 file | 38 |
| Chọn style | `sd-08` §5, một bảng | 39 |
| Threat modeling | đủ: `sec-01` | không viết |
| Deployment (LG 03-11), hệ phân tán (LG 03-12) | đủ: course DevOps, Distributed | không viết |
| Data mesh | 0 file | bỏ: thuộc dữ liệu phân tích, để course data sau |

## 3. Case study đã đọc bài gốc

| Case | Sự thật trích được | Cẩn thận khi dùng |
|---|---|---|
| [Prime Video](https://web.archive.org/web/20240104065626/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90) (bản lưu) | bản đầu dùng Step Functions, chạm trần ở khoảng 5% tải dự kiến; gộp vào một process; công bố giảm 90% chi phí | chỉ là **một** dịch vụ giám sát audio/video, không phải cả Prime Video |
| [Segment](https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices) | hơn 140 service gộp còn một; thư viện chung lệch phiên bản giữa các repo; số cải tiến thư viện 32 → 46 sau một năm | bài gốc có mục Trade Offs, phải nêu cả mặt mất |
| [Shopify 1](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) · [2](https://shopify.engineering/shopify-monolith) | hơn 2,8 triệu dòng Ruby; có interface công khai rồi mà mỗi component vẫn phụ thuộc hơn nửa số còn lại, có vòng phụ thuộc | số liệu tại thời điểm bài viết |

## 4. Điều nghiên cứu làm thay đổi plan

1. iSAQB xếp Onion, Hexagonal, Clean là **từ đồng nghĩa** của Ports and Adapters. Dạy một luật chung trước, khác biệt sau.
2. *Learning DDD* dạy DDD chiến lược trước chiến thuật, và đặt transaction script, active record ngang hàng domain model:
   chọn theo độ phức tạp nghiệp vụ. Course phải dạy cả lúc **không** dùng DDD.
3. Fowler: với đa số hệ thống, CQRS thêm độ phức tạp rủi ro ([bài](https://martinfowler.com/bliki/CQRS.html)), và hai model
   có thể dùng chung một database. Bài 17 dạy mức nhẹ này.
4. Fowler khuyên [monolith trước](https://martinfowler.com/bliki/MonolithFirst.html), vì ranh giới service khó sửa hơn
   ranh giới trong monolith. Vì vậy modular monolith đứng trước chia service.
5. Bài học Shopify: đặt interface chưa đủ, phải kiểm cả **đồ thị phụ thuộc**. Bài 28 và 35 xoay quanh ý này.
