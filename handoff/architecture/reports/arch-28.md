# Bài 28 — Modular monolith

## Gate

```text
arch-28-modular-monolith.md: 16552 ký tự, 3 svg, 3 nhãn -> PASS
exit=0
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
exit=0
OK: 1 file sạch emoji
exit=0
exit=0
```

Theo thứ tự gate-arch.py, check-visuals.py, check-emoji.py và git diff --check. Đã render bằng rsvg-convert -b white và xem cả ba PNG. Mục 2.2 có ab-toggle thêm cạnh ngược, mục 2.3 có hình tĩnh về biên giao dịch. mr-pattern-scan dùng origin/main vì không có origin/master, báo 0 mục trên 0 file nên đã rà riêng lab mới. TypeScript 5.9.3 noEmit, strict, erasableSyntaxOnly qua với @types/node 26.6.6 trong cache, bộ kiểu của web thiếu node:sqlite. Không thêm dependency.

## Output đã chạy

Node 22.23.4. Trích npm test, grep -rilE 'deliver|preparing' src | sort ở từng thư mục và node check-boundaries.ts ở s4. Xem s4-modular.md để đọc toàn bộ TAP và 4 phép thử âm.

```text
# pass 28
# fail 0
src/adapters/sqlite.ts
src/app/events.ts
src/app/ports.ts
src/main.ts
# pass 29
# fail 0
src/delivery/api.ts
src/subscriptions/api.ts
src/subscriptions/app/events.ts
src/subscriptions/app/ports.ts
subscriptions -> billing, delivery
billing -> -
delivery -> -
```

Trong s4, grep hẹp và node --test test/delivery.test.ts cho các dòng sau.

```text
../s3-domain/src/adapters/sqlite.ts
src/delivery/api.ts
ok 1 - mở đơn chỉ cần mã gói và số kỳ, không cần bảng thu tiền hay lịch
```

Trên hai bản sao tạm, thay preparing bằng queued trong đúng hai file trên, dùng openStore(":memory:").store.deliver ở s3 và delivery(db) ở s4, truyền S7 và 2. In count(*) từ sqlite_schema với type='table' rồi in status của đơn.

```text
4 queued
1 queued
```

Lần lượt thêm import công khai ngược và câu SELECT tĩnh vào src/delivery/api.ts ở bản sao, khôi phục giữa hai lượt. Mỗi lần exit 1, khôi phục xong exit 0.

```text
Vòng phụ thuộc: subscriptions -> delivery -> subscriptions
src/delivery/api.ts: bảng paid_keys thuộc billing
```

## Mệnh đề và nguồn

Theo phạm vi ghi riêng của dispatch, bảng trích nguồn đặt tại report này thay cho file tmp/sources/arch-28.md. Đã đối chiếu bản tải trong tmp/sources/arch-shared-src.

| Mệnh đề | Trích tiếng Anh | Nguồn |
|---|---|---|
| Một ứng dụng có ranh giới theo nghiệp vụ | “all of the code powers a single application and there are strictly enforced boundaries between different domains” | [shopify.txt](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) |
| Từng có API nhưng đồ thị dày và có vòng | “every component depended on over half of all the other components. We also had lots of circular dependencies.” | [shopify2.txt](https://shopify.engineering/shopify-monolith) |
| Chuyển trách nhiệm giữa dịch vụ khó hơn | “Any refactoring of functionality between services is much harder than it is in a monolith.” | [mono1st.txt](https://martinfowler.com/bliki/MonolithFirst.html) |
| Không bảo đảm tách được về sau | “You cannot assume that you can take an arbitrary system and break it into microservices.” | [mono1st.txt](https://martinfowler.com/bliki/MonolithFirst.html) |
| Lỗi giao sau commit, không phát lại | H17 trong test/behavior.test.ts, repo.save trước publish | s4-modular/src/subscriptions/app/events.ts |

## OPENINGS.md

| 28 | Sau một năm, xem lại vì sao phải chạy cả bộ test thu tiền mỗi lần sửa luật kho | Delivery đọc bảng Billing, kho muốn đổi trạng thái mở đơn |

## Chỗ chưa chắc

Mở bài là tình huống giả định. Không có JOIN xuyên module ở s3. Đếm 4 file theo tên trong src là phép tìm để lần đường gọi, chưa đo công đọc, tốc độ test hay chi phí vận hành. Script dựa trên SQL và import tĩnh, không có cách ly quyền ở SQLite. Quy tắc không vòng là mục tiêu của lab, không gán cho mọi phiên bản Shopify.
