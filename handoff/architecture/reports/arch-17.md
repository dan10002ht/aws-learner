# Bài 17

## Gate và hình

```text
arch-17-cqrs-trong-code.md: 16443 ký tự, 2 svg, 3 nhãn -> PASS
exit 0
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
exit 0
OK: 1 file sạch emoji
exit 0
git diff --check exit 0
```

Đã render rsvg-convert -b white và xem hai PNG tĩnh ở §2.1 (hai đường chung SQLite) và §2.3 (hai thứ tự ngược nhau). Không mở trình duyệt.

## Lab

Node 22.23.4, stdout theo thứ tự npm run -s truoc, npm run -s sau, npm test -s. Đếm get/all riêng, 10 lượt làm nóng, 100 mẫu. So deepEqual và chuỗi JSON tại cả ba cỡ. SQLite có cảnh báo thử nghiệm trên stderr.

```text
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.090 0.103 21
100 0.836 3.002 201
1000 8.576 17.261 2001
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.025 0.031 1
100 0.135 0.210 1
1000 1.216 1.369 1
nextDue 2031-02-01 2031-02-01
{"id":"s1","email":"an0@example.com","status":"active","total":14.18,"nextDue":"2031-02-01"}
Khớp từng trường và thứ tự.
```

Bản sao tạm, thêm skipped vào điều kiện rồi thử độc lập sắp theo ngày. Cả hai làm assert.deepEqual đỏ. Khôi phục xanh rồi patch -p1 < column.patch, node verify.ts --column kiểm [1,0,0]. Trích stdout.

```text
nextDue 2031-02-01 2031-01-06
nextDue 2031-02-01 2031-01-20
+++ copy/truoc/app/ports.ts
+++ copy/truoc/app/admin.ts
+++ copy/truoc/adapters/sqlite.ts
+++ copy/sau/list.ts
nextDue 2031-02-01 2031-02-01
{"id":"s1","email":"an0@example.com","status":"active","total":14.18,"nextDue":"2031-02-01","skippedCount":1}
Khớp từng trường và thứ tự.
```

## Nguồn và giới hạn

- [Fowler, CQS](https://martinfowler.com/bliki/CommandQuerySeparation.html) — Meyer, mức phương thức, ngoại lệ pop.
- [Fowler, CQRS](https://martinfowler.com/bliki/CQRS.html) — hai model có thể chung DB, event sourcing tuỳ chọn, chỉ dùng cục bộ khi lợi ích xứng đáng. Trích dẫn ở tmp/sources/arch-17.md.
- s2-hexagonal/src/app và adapters/sqlite.ts chép vào truoc, chỉ thêm ORDER BY rowid ở all. Đoạn đếm và lấy hạng từ arch-02-quality-scenario/measure.ts.
- Chưa đo tải đồng thời hay HTTP. Gói phải có plan. SQL gốc không cam kết thứ tự nên cố định rowid cả hai bản trong lab. Giữ cách làm tròn admin khác job. Ba file so với một là số file trong patch cụ thể, không tính UI. Bảy giây là giả thiết.

## OPENINGS.md

| 17 | Đặt con trỏ vào kiểu dữ liệu để thêm cột | Nhân viên muốn đếm kỳ đã bỏ nhưng kiểu gói còn dùng cho job thu tiền |
