# Bài 9

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Facade thu gọn, adapter khớp interface | “While Facade simplifies a more complex API” · “interface to match another” | https://martinfowler.com/articles/gateway-pattern.html |
| iSAQB xếp proxy với hai mẫu giao tiếp | “Interfacing patterns like Adapter, Facade, and Proxy.” | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Nơi ghép đối tượng gần điểm vào | “As close as possible to the application's entry point.” | https://blog.ploeh.dk/2011/07/28/CompositionRoot/ |
| Timeout không chứng minh chưa thu | “A timeout or failure doesn't necessarily mean that side effects haven't happened.” | https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ |

## Gate và lab

```text
arch-09-pattern-ranh-gioi.md: 17779 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check (exit 0)

npm run -s truoc
paid settled
[1890,425]
npm run -s sau
paid settled
past_due [1890,425]
paid settled
past_due ["18.90","4.25"]
unknown
charges [1890]
# pass 3
# fail 0

retry (hai dòng cuối)
paid
charges [1890,1890]
not ok 3 - hết hạn chờ thì giữ kết quả chưa rõ và chỉ có một khoản
# pass 2
# fail 1
Khôi phục
# pass 3
# fail 0
```

Bản sao tạm khi đổi API A cả hai bản đều gặp `TypeError: Cannot read properties of undefined (reading 'replace')`. Sau khi sửa, output như ban đầu và 3/3 test qua. diff -qr thấy gates.ts, truoc/renew.ts, truoc/resumeDebt.ts, sau/charge.ts. File nghiệp vụ 2 → 0. Đã xem 7 PNG rsvg-convert nền trắng gồm hai tab, bốn bước và toàn cảnh.

## OPENINGS.md

| 9 | Thông báo còn 30 ngày đổi API | Cổng đổi tên trường và đơn vị khi luồng thu thứ ba đang viết |

## Giới hạn

Timeout mô phỏng sau khi ghi, chưa đo mạng. Proxy và decorator phân biệt theo ý định trong ví dụ, không quy bảng cho iSAQB. Cổng A giả chỉ trả D05 khi từ chối, không có kết quả chờ xử lý.
