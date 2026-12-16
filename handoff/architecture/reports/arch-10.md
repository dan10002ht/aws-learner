# Bài 10

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Parnas 1972, phần kết, giao quyết định cho một module | “Each module is then designed to hide such a decision from the others.” | https://www.cs.lafayette.edu/~gexia/cs301/resources/parnas.html |
| Ousterhout, chương 6 trang 40, interface đủ dùng cho nhiều nơi | “Instead, the interface should be general enough to support multiple uses.” | https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf |
| Ousterhout, trang 44, cân số hàm với độ đơn giản | “Reducing the number of methods makes sense only as long as the API for each individual method stays simple.” | https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf |
| LG 03-07, khó dùng sai | “hard to misuse” | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| LG 03-10, xử lý lỗi xuyên suốt | “design cross-cutting concepts, for example persistence, communication, GUI, error handling, concurrency, energy efficiency” | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Cách gán kiểu ảnh hưởng kiểm trường thừa | “Where and how an object is assigned a type can make a difference in the type system.” | https://www.typescriptlang.org/docs/handbook/2/objects.html |
| Node bỏ kiểu | “Node.js will replace TypeScript syntax with whitespace, and no type checking is performed.” | https://nodejs.org/api/typescript.html |

## Gate và lab

```text
arch-10-interface-module.md: 17057 ký tự, 3 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check (exit 0)
✓ 6 inline SVG đều render OK và có <title>.

npm run -s truoc
job paid
admin paid
swapped preview
cents [1889,1889] receipts 2

npm run -s sau
job paid
admin paid
blocked expected { id, number }
s3 declined
cents [1889,1889] receipts 2
deliveries []
# pass 3
# fail 0

Đổi cách chọn tiền trên bản sao, dòng chung của hai bản
cents [1890,1890] receipts 2

Nuốt lỗi sau khi trả lại cách tính ban đầu
job paid
admin paid
blocked expected { id, number }
cents [1889,1889] receipts 2
deliveries ["s3/1"]
not ok 3 - thẻ bị từ chối không được báo thành công
  error: 'Missing expected rejection.'
# pass 2
# fail 1

Khôi phục
job paid
admin paid
blocked expected { id, number }
s3 declined
cents [1889,1889] receipts 2
deliveries []
# pass 3
# fail 0
diff -qr (exit 0)
```

Đã xem 3 PNG nền trắng bằng rsvg-convert, chạy check-svg.mjs riêng hai bài. Lab lấy gateway.ts nguyên từ s1-clean, phần pricing và thứ tự xử lý trong jobs/charge.ts theo README. Mỗi bên có hai nơi gọi. diff -u cho thấy hai dòng chọn tiền trong truoc/callers.ts và một dòng trong sau/billing.ts, không sửa sau/callers.ts.

## OPENINGS.md

| 10 | Hai tham số boolean bị đảo suốt hai tháng | Hàm bảy tham số chạy xem thử thay vì thu thật và gửi biên lai |

## Giới hạn

Chín câu hỏi là thước đo của bài, không phải chỉ số chuẩn. Đếm trên luồng thu thật, giữ song song hai cách làm tròn. Không đo truy vấn hay chạy transaction thật. Bản trích Ousterhout đọc trực tiếp qua ảnh trang in 39, 40, 44. Không suy diễn từ mục lục. mr-pattern-scan origin/main quét 0 file vì phạm vi mặc định chỉ gồm JavaScript của app Avada.
