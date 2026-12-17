# Bài 29 — Khi nào tách service

## Đề nghị cho OPENINGS.md

| 29 | Đề nghị của giám đốc sau họp sự cố | Tách cả ba module trong quý tới để kho ngừng ghi đơn mà bên thu vẫn hoàn thành |

## Gate

Đã chạy gate-arch.py, check-visuals.py, check-emoji.py và git diff --check theo brief. File mới chưa được Git theo dõi nên đã quét riêng khoảng trắng cuối dòng. mr-pattern-scan không xét TypeScript trong labs (0 file khớp). Đã chạy check-svg.mjs trên bản sao chỉ chứa hai bài, render nền trắng bằng rsvg-convert và xem PNG của cả hai hình.

```text
arch-29-khi-nao-tach-service.md: 16176 ký tự, 2 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
diff=0
✓ 4 inline SVG đều render OK và có <title>.
```

## Lab Node 22.23.4

npm test tại s4-modular trả # pass 29, # fail 0. Lab chạy npm test, rồi trên bản sao tạm chạy node --no-warnings split.ts --break và khôi phục bằng npm test. Trích stdout và stderr, bỏ cảnh báo SQLite và phần cuối stack trace. test, broken, restored là mã thoát ghi bằng echo.

```text
> test
> node score.ts && node network.ts && node split.ts

module in out waitIn waitOut shared changes score
subscriptions 0 2 0 2 0 2 -8
billing 1 0 1 0 0 1 -5
delivery 1 0 1 0 0 8 1
0 ms 0 0.000 error% 0.0000 0.0000
1 ms 8 8.002 error% 1.0000 0.9950
2 ms 16 16.002 error% 1.9900 2.0072
3 ms 24 24.005 error% 2.9701 2.9704
local 1
worker 0 ok rows 2
test=0
broken=1
local 1
worker 1 table deliveries has no column named status rows 1
node:internal/modules/run_main:123
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

1 !== 0

restored=0
```

## Mệnh đề và nguồn

Mệnh đề | Trích nguyên văn tiếng Anh | URL
---|---|---
Conway phản ánh giao tiếp | a copy of the organization's communication | https://martinfowler.com/bliki/ConwaysLaw.html
Inverse Conway | Change the communication patterns of the designers to encourage the desired software architecture. | https://martinfowler.com/bliki/ConwaysLaw.html
Chi phí vận hành | You need a mature operations team to manage lots of services, which are being redeployed regularly. | https://martinfowler.com/articles/microservice-trade-offs.html
Độ trễ | add up to some horrible latency characteristics. | https://martinfowler.com/articles/microservice-trade-offs.html

## Giới hạn và chỗ chưa chắc

Điểm là suy luận theo trọng số tự chọn, chỉ đo cạnh import, chỗ chờ và bảng SQL tĩnh trên s4. Tần suất đổi, nhóm trực và nhu cầu cô lập là giả định. Mô phỏng dùng xác suất độc lập, không đo mạng. split.ts chạy tiến trình con thật và dùng chung file SQLite, không triển khai service HTTP. Kết luận distributed monolith dựa trên phép đổi cột, phiên bản cũ lỗi và bên gọi chờ đồng bộ.
