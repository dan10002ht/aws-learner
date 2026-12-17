# Bài 34

## Gate

Theo thứ tự gate-arch, check-visuals, check-emoji và mã thoát git diff --check. Đã render bằng rsvg-convert -b white và xem từng PNG.

```text
arch-34-micro-frontend.md: 16032 ký tự, 2 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
diff=0
```

## Lab trên bản sao tạm, Node 22.23.4

```text
node demo.ts
/shared 200 427 Đã thu | Giao thứ ba
/own 200 485 Đã thu | Giao thứ tư
/shared 200 428 Đã thu | Giao thứ tư
node demo.ts --down
/shared 200 427 Đã thu | Giao thứ ba
/own 200 485 Đã thu | Giao thứ tư
/shared 200 428 Đã thu | Giao thứ tư
/strict 502 0 trắng
/shared 200 315 Đã thu | Giao hàng tạm gián đoạn
/shared 200 428 Đã thu | Giao thứ tư
```

## Đối chiếu

Mệnh đề | Trích nguyên văn | URL
---|---|---
Định nghĩa theo khả năng giao độc lập | An architectural style where independently deliverable frontend applications are composed into a greater whole | https://martinfowler.com/articles/micro-frontends.html
Chia nhóm theo nghiệp vụ | vertical slices of business functionality | https://martinfowler.com/articles/micro-frontends.html
Năm cách ghép | Integration approaches | https://martinfowler.com/articles/micro-frontends.html
Chi phí mã trùng | duplication of dependencies | https://martinfowler.com/articles/micro-frontends.html

## OPENINGS.md

| 34 | Bản sửa một dòng bị giữ ba ngày | Giao hàng chờ nhánh Thanh toán khi cùng phát hành trang tài khoản |

## Giới hạn

Đo thân HTML không nén, không đo trình duyệt. Ba server cùng tiến trình. Đã thử ngắt hẳn Giao hàng, chưa đo thời gian chờ khi server chậm.
