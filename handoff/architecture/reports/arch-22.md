# Bài 22

## Gate

Chạy gate-arch.py, check-visuals.py, check-emoji.py và git diff --check theo thứ tự trong brief.

```text
arch-22-context-map-acl.md: 17094 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
diff=0
```

TypeScript strict --noEmit cho hai lab thoát 0. Đã đối chiếu từng đoạn TypeScript trong bài với mã nguồn. Đã render rsvg-convert -b white và xem ba PNG (hai tab hiện trạng và mong muốn, hình dịch trạng thái). mr-pattern-scan chỉ quét JS theo cấu trúc repo Avada nên không kiểm được các file TypeScript này.

## Lab Node v22.23.4

node run.ts truoc, node run.ts sau. Trong bản sao, thay unknown bằng failed ở câu trả về, chạy bản sau (trích đầu lỗi), khôi phục và chạy lại.

```text
posted | posted | lỗi 2 -> 3 | báo -
sửa 2 file: count.ts, screen.ts
posted | Đã thu | lỗi 2 -> 0 | báo -
posted | Cần đối chiếu | lỗi 2 -> 2 | báo I7/posted
sửa 1 file: acl.ts
posted | Đã thu | lỗi 2 -> 0 | báo -
posted | Bị từ chối | lỗi 2 -> 3 | báo I7/posted
node:internal/modules/run_main:123
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

3 !== 2
posted | Cần đối chiếu | lỗi 2 -> 2 | báo I7/posted
sửa 1 file: acl.ts
posted | Đã thu | lỗi 2 -> 0 | báo -
```

## Mệnh đề và nguồn

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Mô tả nơi tiếp xúc và dịch (tr. 29) | Describe the points of contact between the models, outlining explicit translation for any communication, highlighting any sharing, isolation mechanisms, and levels of influence. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Hướng ảnh hưởng (tr. 28) | The upstream team may succeed independently of the fate of the downstream team. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Hiện trạng trước (tr. 29) | Map the existing terrain. Take up transformations later. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Partnership (tr. 30) | Institute a process for coordinated planning of development and joint management of integration. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Shared kernel (tr. 31) | Designate with an explicit boundary some subset of the domain model that the teams agree to share. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Customer/supplier (tr. 32) | downstream priorities factor into upstream planning. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Conformist (tr. 33) | slavishly adhering to the model of the upstream team. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| ACL (tr. 34) | Internally, the layer translates in one or both directions as necessary between the two models. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Open host service (tr. 35) | Open the protocol so that all who need to integrate with you can use it. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Published language (tr. 36) | a common medium of communication, translating as necessary into and out of that language. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Separate ways (tr. 37) | Declare a bounded context to have no connection to the others at all | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |

Đã đối chiếu với tmp/sources/arch-shared-src/dddpdf.txt sau khi chuẩn hoá khoảng trắng. Bản ghi nguồn ở tmp/sources/arch-22.md.

So sánh adapter theo Bài 9, lessons/architecture/arch-09-pattern-ranh-gioi.md. Nghĩa posted và quy tắc tranh chấp do provider.ts và sau/acl.ts của lab giả định. Số file đổi và kết quả đếm lỗi theo run.ts.

## Đề nghị OPENINGS.md

| 22 | Ba tên lạ trên màn chăm sóc khách | Trạng thái posted chưa giải thích được làm bộ đếm thu lỗi lên ba |

## Chỗ chưa chắc và giới hạn

Chỉ mô phỏng cổng giả, số tiền cố định và cảnh báo trong bộ nhớ. Không đo thời gian đối soát, không thực thi huỷ gói. Số file chỉ đếm code tiêu thụ sau khi biết nghĩa mới.
