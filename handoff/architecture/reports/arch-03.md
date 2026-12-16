# Bài 3 — Coupling và cohesion

## Phạm vi

Bài `lessons/architecture/arch-03-coupling-cohesion.md`, lab `labs/architecture/arch-03-coupling/` gồm `package.json`, `create.ts`, `pairs.ts`, `imports.ts`. Phiếu trích ở `tmp/sources/arch-03.md`. Không sửa OPENINGS, không commit vào repo chính.

Dòng đề nghị cho OPENINGS.md

| 3 | Bảng cặp file luôn sửa cùng nhau trong ba tháng | Màn xem giá và tác vụ thu không import nhau nhưng cùng sửa năm lần vì mỗi bên giữ một công thức giảm giá |

## Gate

```text
arch-03-coupling-cohesion.md: 17771 ký tự, 3 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
✓ 1538 inline SVG đều render OK và có <title>.
```

`git diff --check` exit 0, không in gì. Kiểm thêm khoảng trắng cuối dòng trên file mới bằng rg, không có. Bản check-visuals và check-emoji ở tmp cũng qua. `mr-pattern-scan . origin/main` báo 0 mục trên 0 file vì chỉ quét JS theo glob của app Avada, không đánh giá lab TS. Repo chỉ có origin/main.

Đã render từng SVG bằng rsvg-convert -b white, xem đủ ba PNG ở tmp/sources/arch-03-{0,1,2}.png. Mục 2.3 dùng ab-toggle cho đường import và nơi phải sửa. Mục 4 dùng ma trận tam giác tĩnh để đếm các cặp. Đã chỉnh dấu cộng vào đúng ô (2,3) và (4,5) rồi xem lại PNG.

Lần đầu check-svg bắt một dòng trống trong SVG đầu, đã xoá rồi chạy lại đạt. Theo brief mới, mục 2.3 có câu chốt và bảng ba câu hỏi quyết định gom hay để riêng. Đã chạy lại bốn gate trong brief sau khi sửa.

## Bằng chứng lab

Node v22.23.4. Chạy lần lượt toàn bộ khối bash trong bài bằng cùng shell, exit 0. Cả 5 khối text khớp nguyên văn từng đoạn output. Cuối log dưới đây chạy thêm git log riêng pricing.ts, node label.test.ts, git rev-list --count HEAD và git status --porcelain ở A/B/C. Ba test qua, ba repo tạm sạch. Thử riêng một bản A khác dùng charge.ts ở HEAD^ với preview.ts ở HEAD được `14.18 1890`, chép lại charge.ts từ HEAD rồi kiểm trạng thái sạch.

| Theo cùng 5 yêu cầu | A | B |
|---|---:|---:|
| Lượt sửa file nghiệp vụ tính tiền | 10 | 5 |
| Cạnh import nội bộ của phần giá | 2 | 3 |
| Xem giá và thu một túi | 14.18 1418 | 14.18 1418 |

Kiểm lại từng commit bằng `git log --min-parents=1 --format=%s --name-only`. C là bản dựng lại A kèm format, từ 2 cặp lên 15. Bỏ đúng mã HEAD khi thống kê thì còn 2 cặp, vẫn giữ đủ 13 commit.

```text
11 commits, 2 pairs
5 charge.ts + preview.ts
3 label.test.ts + label.ts
Apply the 25% spring discount
End the holiday promotion
Run the 20% holiday promotion
Raise the winter discount to 10%
Offer 5% off the subscription
diff --git a/charge.ts b/charge.ts
index 61e7e35..1f97d92 100644
--- a/charge.ts
+++ b/charge.ts
@@ -1,5 +1,5 @@
 import { cents } from "./plan.ts";
 export function total(quantity: number) {
-  return Math.round(cents * quantity * (100 - 0) / 100);
+  return Math.round(cents * quantity * (100 - 25) / 100);
 }
 export const charge = (quantity: number) => total(quantity);
diff --git a/preview.ts b/preview.ts
index a9920e2..1a3d5ae 100644
--- a/preview.ts
+++ b/preview.ts
@@ -1,5 +1,5 @@
 import { cents } from "./plan.ts";
 export function total(quantity: number) {
-  return Math.round(cents * quantity * (100 - 0) / 100);
+  return Math.round(cents * quantity * (100 - 25) / 100);
 }
 export const preview = (quantity: number) => (total(quantity) / 100).toFixed(2);
file Ca Ce I
calendar.ts 0 0 —
charge.ts 0 1 1.00
label.test.ts 0 1 1.00
label.ts 1 0 0.00
plan.ts 2 0 0.00
preview.ts 0 1 1.00
pricing.ts
11 commits, 1 pair
3 label.test.ts + label.ts
file Ca Ce I
calendar.ts 0 0 —
charge.ts 0 1 1.00
label.test.ts 0 1 1.00
label.ts 1 0 0.00
plan.ts 1 0 0.00
preview.ts 0 1 1.00
pricing.ts 2 1 0.33
14.18 1418
14.18 1418
12 commits, 15 pairs
6 charge.ts + preview.ts
4 label.test.ts + label.ts
Format TypeScript files

 calendar.ts   | 2 +-
 charge.ts     | 4 ++--
 label.test.ts | 2 +-
 label.ts      | 2 +-
 plan.ts       | 2 +-
 preview.ts    | 4 ++--
 6 files changed, 8 insertions(+), 8 deletions(-)
11 commits, 2 pairs
5 charge.ts + preview.ts
3 label.test.ts + label.ts
Apply the 25% spring discount
End the holiday promotion
Run the 20% holiday promotion
Raise the winter discount to 10%
Offer 5% off the subscription
12
12
13
```

## Mệnh đề và nguồn

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Liên kết đủ để làm việc, không tối thiểu bằng mọi giá | loose, but functionally sufficient, coupling (R1) of building blocks | [iSAQB LG 03-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) |
| Thay tĩnh bằng động có thể vẫn giữ coupling | know that forgoing static dependencies in favor of dynamic dependencies does not necessarily reduce the underlying coupling | [iSAQB LG 03-06](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) |
| Tách loại phụ thuộc về thứ tự, dữ liệu và event | messaging/events, composition, creation, inheritance, temporal coupling, coupling via data | [iSAQB LG 03-06](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) |
| Change locality là dấu hiệu gần đúng cho cohesion và coupling | The degree to which code that changes together lives together. | [Shopify Engineering](https://shopify.engineering/shopify-monolith) |
| Shopify xem số component trong PR | The number of components touched should go down over time. | [Shopify Engineering](https://shopify.engineering/shopify-monolith) |
| Ca đếm package phụ thuộc vào package đang xét | The number of other packages that depend upon classes within the package | [JDepend](https://github.com/clarkware/jdepend/blob/master/docs/JDepend.html) |
| Ce đếm package được dùng | The number of other packages that the classes in the package depend upon | [JDepend](https://github.com/clarkware/jdepend/blob/master/docs/JDepend.html) |
| Độ bất ổn | I = Ce / (Ce + Ca) | [JDepend](https://github.com/clarkware/jdepend/blob/master/docs/JDepend.html) |
| JDepend trả 0 nếu tổng bằng 0 | `if (totalCoupling > 0) { return efferentCoupling()/totalCoupling; } return 0;` | [JavaPackage.instability, gộp khoảng trắng](https://github.com/clarkware/jdepend/blob/master/src/jdepend/framework/JavaPackage.java) |

Ví dụ giá và thứ tự ghi/đọc là tình huống của bài. Ba phép làm tròn trong s0 đối chiếu `src/routes/subscriptions.ts`, `src/routes/admin.ts` và `src/jobs/charge.ts`.

## Giới hạn và chỗ chưa chắc

Lịch sử mô phỏng, chưa đo thời gian sửa thực hoặc chi phí chuyển đổi. Một commit tương ứng một yêu cầu. Parser git log chỉ dành cho tên file đơn giản của lab, không theo đổi tên. Parser import chỉ đếm file TS ở gốc với kiểu import tĩnh một dòng của lab, tính cả test. Dấu — khi Ca + Ce bằng 0 là quy ước riêng đã giải thích trong bài. Chưa kiểm trang web theo yêu cầu không mở trình duyệt.
