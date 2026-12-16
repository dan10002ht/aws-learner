# Bài 19

## Gate

Chạy gate-arch.py, check-visuals.py, check-emoji.py trên riêng bài và git diff --check (exit 0, không in gì). Đã xem PNG của cả hai hình bằng rsvg-convert -b white. mr-pattern-scan origin/main thấy 0 file vì file mới chưa được Git theo dõi.

```text
arch-19-subdomain-ngon-ngu-chung.md: 17603 ký tự, 2 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
```

## Lab

Node 22.23.4, npm run --silent truoc, sau. Chạy lại sau trên bản sao mktemp khi thay nghĩa cancelled bằng “Gói và mọi kỳ đều đã huỷ” rồi chép lại file gốc. Chỉ ghi stdout.

```text
Tên riêng biệt trong bảng / code: 11 / 12
Chỉ trong bảng: Order
Chỉ trong code: Cycle, preparing
Tên riêng biệt trong bảng / code: 12 / 12
Chỉ trong bảng: không
Chỉ trong code: không
--- Bản hỏng ---
Tên riêng biệt trong bảng / code: 12 / 12
Chỉ trong bảng: không
Chỉ trong code: không
--- Khôi phục ---
Tên riêng biệt trong bảng / code: 12 / 12
Chỉ trong bảng: không
Chỉ trong code: không
| Đã huỷ | Với gói, chấm dứt đặt định kỳ. Với kỳ, loại kỳ đó khỏi lịch thu | Gói tạm dừng | cancelled |
```

## Mệnh đề và nguồn

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Domain là lĩnh vực hoạt động | A sphere of knowledge, influence, or activity. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Dùng cùng ngôn ngữ trong code | Commit the team to exercising that language relentlessly in all communication within the team and in the code. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Ưu tiên phần lõi | Apply top talent to the core domain, and recruit accordingly. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Phần hỗ trợ | Supporting subdomains keep the business operational but don't differentiate it from competitors. | https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis |
| Phần phổ thông | Generic subdomains represent problems that the industry already solved. | https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis |
| Tách độ khó kỹ thuật | Is the current technical solution more complex than it needs to be to provide the current functionality? | https://github.com/ddd-crew/core-domain-charts |

s2-hexagonal/src/app/types.ts và status.ts có 3 kiểu và 9 giá trị. ports.ts và adapters/sqlite.ts xác nhận DueCycle nhận status của gói. subscriptions.ts chỉ huỷ kỳ scheduled theo yêu cầu khách.

## Đề nghị cho OPENINGS.md

| 19 | Ba người họp cùng nói “đơn tuần này” | Hỗ trợ đếm 120 lịch hẹn, kho còn 84 đơn cần đóng, lập trình viên đếm 96 kỳ đã thu |

## Chỗ chưa chắc

Số liệu cuộc họp và lợi thế theo mẻ rang là giả thiết. Script chỉ kiểm tên theo định dạng hai file, không chứng minh nghĩa hoặc độ đầy đủ của nghiệp vụ.
