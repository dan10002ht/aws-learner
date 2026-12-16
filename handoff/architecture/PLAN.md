# Plan — course Software Architecture (16/12/2026)

Trạng thái: **dantt đã duyệt làm đủ** (16/12/2026); mục tiêu người học là đi theo hướng software architect. Nguồn và bảng đối chiếu: `research/curriculum-sources.md`.

## 1. Course để làm gì

Học xong, người học nhìn một codebase và: chỉ ra chỗ phụ thuộc sai; chọn được mức kiến trúc vừa đủ; chia module hoặc service
theo nghiệp vụ; ghi quyết định lại; chuyển dần hệ cũ mà không viết lại từ đầu.

- **Người học**: dev backend đã đi làm, biết TypeScript, chưa học kiến trúc bài bản.
- **Không làm**: ôn phỏng vấn hay "thiết kế hệ thống X" (System Design đã có); dạy lại broker, saga, raft; ôn thi iSAQB.
- **Coi là hỏng nếu**: người học ra về và áp DDD, CQRS, microservices cho mọi CRUD. Bài nào cũng phải có mục "khi nào không dùng".

## 2. Ví dụ xuyên suốt

App giả định bán cà phê đặt định kỳ: gói, kỳ giao, thu tiền, thu lỗi thì thử lại, tạm dừng, bỏ qua một kỳ, huỷ.
Nghiệp vụ đủ khó để cần kiến trúc, và từ "subscription" mang nghĩa khác nhau ở Billing và Giao hàng, hợp để dạy bounded context.
Không dùng tên, code hay số liệu công ty thật.

Một codebase TypeScript ở `labs/architecture/`, mỗi chương một trạng thái để so sánh:

| Trạng thái | Sau chương | Code trông thế nào |
|---|---|---|
| `s0-crud` | 1 | route gọi thẳng database, luật nghiệp vụ rải nhiều file |
| `s1-clean` | 2 | hàm và module gọn, có test giữ hành vi |
| `s2-hexagonal` | 3 | nghiệp vụ tách khỏi HTTP, database, cổng thanh toán |
| `s3-domain` | 5 | aggregate, value object, domain event |
| `s4-modular` | 6 | modular monolith, ranh giới có CI kiểm |
| `s5-extracted` | 7 | một module tách thành service qua strangler |

Code chạy tại máy, không cần cloud, nên output trong bài phải là **output chạy thật**.

## 3. Dàn bài: 42 bài, 8 chương

Cột Loại: **L** = lõi, **M** = mở rộng.

### Chương 1 — Nền tảng để ra quyết định

| # | Bài | Phạm vi chính | Thực hành | Loại |
|---|---|---|---|---|
| 1 | Kiến trúc là những quyết định khó đổi | kiến trúc so với thiết kế, chi phí thay đổi, giới thiệu app | đếm số file phải sửa cho một yêu cầu nhỏ trên `s0` | L |
| 2 | Biến "nhanh, ổn định" thành thứ đo được | quality attribute, quality scenario, đánh đổi, chọn 3 ưu tiên | viết 3 scenario có số đo | L |
| 3 | Coupling và cohesion | các loại coupling, phụ thuộc vào/ra, change locality | đo file hay đổi cùng nhau bằng `git log` | L |
| 4 | Vẽ và ghi quyết định | view, C4 mức 1–3, ADR | vẽ C4 cho `s0`, viết ADR đầu tiên | L |

### Chương 2 — Thiết kế trong code

| # | Bài | Phạm vi chính | Thực hành | Loại |
|---|---|---|---|---|
| 5 | Clean Code và code smell | đặt tên, hàm, lỗi, trùng lặp; khi chẻ nhỏ quá lại khó đọc | tìm và xếp hạng smell trong `s0` | L |
| 6 | Refactor mà không vỡ | characterization test, bước nhỏ | gỡ một hàm thu tiền dài | L |
| 7 | SOLID và dependency injection | năm nguyên lý, composition root, giới hạn của SOLID | thay cổng thanh toán giả mà không sửa nghiệp vụ | L |
| 8 | Pattern cho hành vi thay đổi | strategy, state, observer, command | máy trạng thái subscription | L |
| 9 | Pattern bọc ranh giới | adapter, facade, proxy/decorator, factory | bọc hai cổng thanh toán | M |
| 10 | Thiết kế interface của module | information hiding, module sâu/nông, lỗi và log là mối quan tâm xuyên suốt | thu hẹp API của module billing | L |

### Chương 3 — Kiến trúc bên trong một ứng dụng

| # | Bài | Phạm vi chính | Thực hành | Loại |
|---|---|---|---|---|
| 11 | Bốn cách viết nghiệp vụ | transaction script, active record, domain model, event-sourced; chọn theo độ phức tạp | viết cùng luật huỷ bằng hai cách | L |
| 12 | Layered và MVC | chiều phụ thuộc, tầng đóng/mở, tầng chỉ chuyển tiếp | tìm import ngược tầng | L |
| 13 | Hexagonal, Onion, Clean | một luật chung, khác biệt thật, cái giá | đảo chiều một phụ thuộc | L |
| 14 | Dựng hexagonal bằng TypeScript | port, adapter, composition root, test qua port | `s1` → `s2` | L |
| 15 | Nghiệp vụ gặp database | repository, unit of work, data mapper, optimistic lock | tạo lost update rồi chặn lại | L |
| 16 | Vertical slice | gom theo tính năng, so với gom theo tầng | viết "bỏ qua một kỳ" theo slice | M |
| 17 | CQRS ngay trong code | tách command/query, chung một database [→ msg-16] | màn danh sách không đi qua domain model | L |
| 18 | Pipeline và plugin | pipes and filters, microkernel | pipeline tính giá, plugin khuyến mãi | M |

### Chương 4 — DDD chiến lược

| # | Bài | Phạm vi chính | Thực hành | Loại |
|---|---|---|---|---|
| 19 | Subdomain và ngôn ngữ chung | core, supporting, generic; ubiquitous language | bảng thuật ngữ, phân loại subdomain | L |
| 20 | Event storming | từ sự kiện tới ranh giới; làm một mình hoặc với nhóm | storming luồng thu tiền lỗi | L |
| 21 | Bounded context | một từ nhiều nghĩa, ranh giới model và ranh giới sở hữu | tách "subscription" của Billing và Giao hàng | L |
| 22 | Context map và anti-corruption layer | các kiểu quan hệ giữa context, dịch model | viết ACL cho cổng thanh toán | L |

### Chương 5 — DDD chiến thuật

| # | Bài | Phạm vi chính | Thực hành | Loại |
|---|---|---|---|---|
| 23 | Value object và entity | định danh, bất biến, tiền và kỳ hạn | thay `number` bằng `Money`, bắt lỗi làm tròn | L |
| 24 | Aggregate giữ invariant | luật phải luôn đúng, aggregate root, biên transaction | phá invariant từ ngoài rồi khoá lại | L |
| 25 | Aggregate to hay nhỏ | tranh chấp ghi, tham chiếu bằng id, nhất quán sau | đo xung đột giữa hai cách chia | L |
| 26 | Domain event và hai loại service | domain service, application service, event trong process [→ msg-17] | thu tiền xong thì mở kỳ giao | L |
| 27 | DDD bao nhiêu là đủ | anemic model, heuristic chọn mức, test theo mức | gỡ DDD khỏi một module không cần | L |

### Chương 6 — Kiến trúc ở mức hệ thống

| # | Bài | Phạm vi chính | Thực hành | Loại |
|---|---|---|---|---|
| 28 | Modular monolith | module theo context, API công khai, đồ thị phụ thuộc | `s3` → `s4` | L |
| 29 | Khi nào tách service | lực tách, lực gộp, Conway, distributed monolith [→ sd-08] | chấm điểm từng module | L |
| 30 | Ai sở hữu dữ liệu | database riêng/chung, API composition, bản sao đọc [→ ds-20] | bỏ một câu JOIN xuyên module | L |
| 31 | Contract giữa các phần | sync/async, chặt/lỏng, versioning [→ be-05, msg-12] | đổi contract mà client cũ không vỡ | L |
| 32 | Kiến trúc multi-tenant | silo, pool, bridge; cô lập và chi phí [→ dst-24, kc-30] | gây rồi chặn lỗi lộ dữ liệu chéo tenant | M |
| 33 | Các style còn lại | service-based, web-queue-worker, SOA, space-based, serverless | ghép 5 bài toán với style | M |
| 34 | Micro-frontend | chia theo nghiệp vụ, cách ghép, cái giá [→ be-10] | ghép hai mảnh giao diện | M |

### Chương 7 — Tiến hoá và đánh giá

| # | Bài | Phạm vi chính | Thực hành | Loại |
|---|---|---|---|---|
| 35 | Fitness function | biến luật kiến trúc thành kiểm tra CI | dependency-cruiser chặn import sai | L |
| 36 | Strangler fig | chuyển dần, branch by abstraction, đường lùi | chuyển một luồng sang bản mới | L |
| 37 | Tách database | expand/contract, đồng bộ, đối soát [→ dst-19, msg-11] | `s4` → `s5`, có bước lệch dữ liệu | M |
| 38 | Đánh giá kiến trúc | review theo scenario, ATAM rút gọn, rủi ro | review `s4` bằng scenario của bài 2 | M |
| 39 | Chọn kiến trúc | team, nghiệp vụ, tải; Segment, Prime Video, Shopify | viết ADR cho ba tình huống | L |
| 40 | Trình bày và bảo vệ quyết định | việc của architect, RFC, phản biện, nói chi phí với người không làm kỹ thuật | viết RFC một trang rồi trả lời 5 câu phản biện | L |

### Chương 8 — Capstone

| # | Bài | Phạm vi chính | Loại |
|---|---|---|---|
| 41 | Thiết kế lại một app CRUD khác | scenario → event storming → context map → C4 → ADR | L |
| 42 | Chuyển app theo từng bước | refactor có test, ranh giới có CI, tự chấm theo rubric | L |

**Lõi 34 bài, mở rộng 8 bài.** Học nhanh phần DDD/CQRS: 3 → 11 → 13 → 14 → 17 → 19 → 21 → 22 → 24 → 26 → 27.

## 4. Khuôn bài

Theo `handoff/aws-hub/BRIEF-lesson.md`: tình huống → đoán trước → cơ chế → con số và phép tính → thực hành có bước cố ý
làm hỏng → tự kiểm → đi sâu. Khác hub ở bốn điểm:

1. Có mục **"Khi nào không dùng"**, nêu dấu hiệu cụ thể.
2. Có code **trước và sau** của cùng một yêu cầu, kèm một số đo: file phải sửa, số import sai, test phải đổi.
3. Trích định nghĩa từ nguồn gốc; chỗ các tác giả bất đồng thì nói rõ, không gộp thành "chuẩn".
4. Code dài để trong `labs/architecture/`, bài chỉ trích đoạn cần đọc.

## 5. Thứ tự làm

| Phase | Việc | Qua khi |
|---|---|---|
| 0 | dantt duyệt dàn bài | chốt số bài và thứ tự |
| 1 | `s0-crud`, brief, gate (sửa từ `gate-hub.py`), viết mẫu **bài 24** | dantt duyệt giọng và độ sâu |
| 2 | chương 1–3 (18 bài), `s1`, `s2` | gate, test lab, critic |
| 3 | chương 4–5 (8 bài còn lại), `s3` | như trên |
| 4 | chương 6–7 (13 bài), `s4`, `s5` | như trên |
| 5 | capstone (2 bài), đăng ký web, đọc lại cả course | `tsc`, `build`, xem trang thật |
| 6 | quiz và hình bổ sung | sau khi nội dung ổn |

Mỗi đợt tối đa 4 lane Codex, Claude làm brief, soát và commit. Lab của một trạng thái phải xong **trước** các bài dùng nó, để các
lane không tự chế code lệch nhau. Gom push theo đợt.

## 6. Việc phải kiểm ở phase 1

- Chọn database cho lab: ưu tiên SQLite để khỏi cài đặt; phải thử xem có tái hiện được tranh chấp ghi ở bài 15 và 25 không,
  không được thì dùng Postgres qua Docker.
- `register.py` và `gate-hub.py` đang viết cứng cho `hub-`, cần bản riêng cho `arch-`.
- Course "System Design & Architecture" trùng chữ với course này trên web; đề xuất hiển thị là "Software Architecture".
