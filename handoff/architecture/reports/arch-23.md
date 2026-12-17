# Bài 23

Node 22.23.4, npm run truoc rồi npm run sau, npm test trong arch-23-money. S3 gốc npm test 28/28. Đã render rsvg-convert -b white và xem cả 3 PNG, hình tĩnh ở 2.1, hai tab ở 3.

```text
1890 cent, giảm 25%, 1 túi { customer: '14.17', admin: 14.18, gateway: 1417 }
1890 cent, giảm 25%, 2 túi { customer: '28.35', admin: 28.35, gateway: 2835 }
{ pairs: 600, mismatch: 221, wrong: 234 }

1890 cent, giảm 25%, 1 túi { customer: '14.18', admin: 14.18, gateway: 1418 }
1890 cent, giảm 25%, 2 túi { customer: '28.35', admin: 28.35, gateway: 2835 }
{ pairs: 600, mismatch: 0, wrong: 0 }
```

Trên bản sao tạm đổi sang làm tròn từng túi, npm run sau và trích npm test

```text
1890 cent, giảm 25%, 1 túi { customer: '14.18', admin: 14.18, gateway: 1418 }
1890 cent, giảm 25%, 2 túi { customer: '28.36', admin: 28.36, gateway: 2836 }
{ pairs: 600, mismatch: 0, wrong: 0 }
not ok 2 - hai túi tính chung
# pass 3
# fail 1
```

Chép lại compare.ts, 4/4 qua. Gate

```text
arch-23-value-object-entity.md: 16370 ký tự, 3 svg, 2 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
```

git diff --check exit 0, không output.

| Mệnh đề | Nguồn |
|---|---|
| Định danh xuyên vòng đời, value object bất biến | [Evans, Entities và Value Objects](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf), trích ở tmp/sources/arch-23.md |
| Ba kiểu chốt giá và miền của Money | s2-hexagonal/src/app/pricing.ts, s3-domain/src/domain/money.ts, ba nơi gọi trong src/app và schema adapters/sqlite.ts |
| 13 cặp cùng sai | compare.ts, 234 − 221. Chạy riêng Node đối chiếu thấy 1806 25 13.54 13.54 1354 |
| Sai số đầu vào | Node in (18.9*.75).toPrecision(18), tích nhân 100 và JSON.parse("25.0000000000000001") được 14.1749999999999989, 1417.5 và 25 |

Giới hạn đo ở hàm, một loại tiền, 600 cặp một túi và ca hai túi riêng. Quy ước cuối tháng là giả định, chưa có nghiệp vụ trong s3.

| 23 | Đặt hai màn hình cạnh nhật ký thanh toán | Gói giảm 25% cho ba cách ghi số tiền, đổi sang hai túi để tìm lúc làm tròn |
