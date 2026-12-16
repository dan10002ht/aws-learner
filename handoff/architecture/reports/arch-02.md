# Bài 2

Dòng đề nghị cho OPENINGS.md

| 2 | Hai người đồng ý “nhanh” rồi cãi nhau khi nghiệm thu | Đo thời gian hàm trên 10 gói và thời gian nhân viên chờ trên 1.000 gói |

## Gate

```text
arch-02-chat-luong-do-duoc.md: 17385 ký tự, 2 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check exit=0
```

Đã render rsvg-convert -b white và xem hai PNG về phạm vi đồng hồ và vị trí phân vị.

## Lab trên Mac mini M4, macOS 15.2

```text
> truoc
> node measure.ts --small

v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.094 0.107 21

> sau
> node measure.ts

v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.096 0.108 21
100 0.897 3.033 201
1000 9.318 19.106 2001
```

Bỏ mốc 1000 trên bản sao tạm rồi khôi phục và chạy npm test

```text
> sau
> node measure.ts

v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.100 0.132 21
100 0.920 3.140 201

> test
> node measure.ts

v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.100 0.241 21
100 0.996 4.186 201
1000 9.343 19.305 2001
```

Nguồn số truy vấn là listSubscriptions trong s0-crud/src/routes/admin.ts và phép đếm all/get trong measure.ts. Giữ nguyên app, thay phạm vi phép đo. Chưa đo giao diện, độ tin cậy với gói đã huỷ hoặc thời gian sửa luật. Ngưỡng 5 ms, 30 phút và tối đa ba ưu tiên là giả định sư phạm. 100 lượt tuần tự có dao động theo máy. Bộ đếm chỉ bao phủ hai phương thức hiện dùng.

| Mệnh đề | Nguyên văn | URL |
|---|---|---|
| Thuộc tính kiểm được | A quality attribute (QA) is a measurable or testable | https://www.informit.com/content/images/9780321815736/samplepages/0321815734.pdf |
| Kịch bản sáu phần, §4.4 tr. 69 | we capture them formally as six-part scenarios. | https://www.informit.com/content/images/9780321815736/samplepages/0321815734.pdf |
| Có thể giới hạn đối tượng | the whole system, or some piece or pieces of it. | https://www.informit.com/content/images/9780321815736/samplepages/0321815734.pdf |
| Bốn ý iSAQB LG 02-04 | can formulate scenarios for given qualities with context, stimulus, response, and measurement | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Đánh đổi LG 02-03 | impacting one quality can impact others, necessitating trade-offs, such as: | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
