# Bài 38 — review s4 và s5

Đã chạy bốn gate theo brief. git diff --check exit 0, không in gì. Đã render nền trắng và xem cả hai trạng thái ab-toggle cùng trục thời gian.

```text
arch-38-danh-gia-kien-truc.md: 17739 ký tự, 3 svg, 2 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
```

## Output lab

Lần lượt đo job từ s5, chạy review.ts trên bản sao, bỏ điều kiện lọc scheduled ở s5, khôi phục, đổi luật cả hai bản, kiểm bộ test cũ rồi cập nhật kỳ vọng đã lỗi thời. Test s5 sau đổi luật trước đổi kỳ vọng qua 32/33. Không sửa s4 thật.

```text
v22.23.4 darwin arm64 Apple M4
version p50_ms p95_ms orders
s4 0.090 0.103 110
s5 0.745 1.432 110
```

```text
v22.23.4 darwin arm64 Apple M4
s4
full=100 within5=100 p50_ms=1.209 p95_ms=1.371
correct=100 badDates=0
customer paid,skipped,failed,cancelled,cancelled,cancelled mail=5 rule=FAIL
automatic paid,skipped,failed,cancelled,cancelled,cancelled mail=6 rule=FAIL
s5
full=100 within5=100 p50_ms=1.225 p95_ms=1.531
correct=100 badDates=0
customer paid,skipped,failed,cancelled,cancelled,cancelled mail=5 rule=FAIL
automatic paid,skipped,failed,cancelled,cancelled,cancelled mail=6 rule=FAIL
```

```text
v22.23.4 darwin arm64 Apple M4
s4
full=100 within5=100 p50_ms=1.219 p95_ms=1.385
correct=100 badDates=0
s5
full=100 within5=100 p50_ms=1.195 p95_ms=1.399
correct=0 badDates=100
```

```text
v22.23.4 darwin arm64 Apple M4
s4
full=100 within5=100 p50_ms=1.199 p95_ms=1.340
correct=100 badDates=0
s5
full=100 within5=100 p50_ms=1.216 p95_ms=1.428
correct=100 badDates=0
```

```text
v22.23.4 darwin arm64 Apple M4
s4
customer paid,skipped,cancelled,cancelled,cancelled,cancelled mail=5 rule=PASS
automatic paid,skipped,cancelled,cancelled,cancelled,cancelled mail=6 rule=PASS
s5
customer paid,skipped,cancelled,cancelled,cancelled,cancelled mail=5 rule=PASS
automatic paid,skipped,cancelled,cancelled,cancelled,cancelled mail=6 rule=PASS
```

```text
not ok 16 - huỷ lần từ chối thứ ba, không gọi cổng kỳ bốn, chỉ một thư huỷ
```

```text
1..16
# tests 33
# suites 0
# pass 33
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2704.22775
```

## Nguồn và giới hạn

Bảng nguồn trong report theo phạm vi ghi của dispatch. Đã đọc atam.txt, mục Abstract, Description, các bước và kết quả.

| Mệnh đề | Trích gốc | Nguồn |
|---|---|---|
| Đánh giá theo mục tiêu chất lượng | “a method for evaluating software architectures relative to quality attribute goals” | [SEI Collection](https://www.sei.cmu.edu/library/architecture-tradeoff-analysis-method-collection/) |
| Các loại phát hiện | “risks, non-risks, sensitivity points, and tradeoff points” | [SEI Collection](https://www.sei.cmu.edu/library/architecture-tradeoff-analysis-method-collection/) |
| Xét kiến trúc trong bối cảnh yêu cầu | “in light of quality attribute requirements” | [SEI 2005-TN-027 §3](https://www.sei.cmu.edu/documents/2080/2005_004_001_14522.pdf#page=20) |
| Mốc 5 ms, 999 + 1, sửa luật 30 phút | Tiêu chí nội bộ | lessons/architecture/arch-02, labs/architecture/arch-38-review/review.ts |
| Không quét lại kỳ đã thu, retry một lần | H17, Delivery slow/lost/dead | s5-extracted/test, src/delivery/api.ts và src/subscriptions/app/charge.ts |

Chưa đo phút lao động, thời gian phục hồi dưới tải, lợi ích phát hành riêng. Đổi luật trong bản sao và đo số điều kiện, hai đường huỷ, lịch cùng thư. Bảng biên bản là suy luận theo ưu tiên Bài 2, không phải cuộc ATAM đầy đủ. Độ trễ thay đổi theo máy.

Đề nghị OPENINGS.md

| 38 | Hội đồng hỏi bản tách có đáng không, mỗi người trả lời theo cảm giác | Cùng thử ngày hẹn, thời gian danh sách, luật huỷ và lỗi tạo đơn |
