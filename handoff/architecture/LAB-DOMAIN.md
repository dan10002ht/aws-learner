# Nghiệp vụ và lỗi cài sẵn của lab (dành cho tác giả, không đưa cho người học)

## Luật nghiệp vụ

- Subscription có trạng thái `active`, `paused`, `past_due`, `cancelled`. Tạo mới sinh sẵn 6 kỳ.
- Kỳ (`cycle`): `scheduled` → `paid`, `failed`, `skipped` hoặc `cancelled`.
- Không bỏ quá 2 kỳ liền nhau. Chỉ bỏ được kỳ `scheduled` khi subscription đang `active`.
- Thu tiền kỳ tới hạn; lỗi thì `past_due`; lỗi lần thứ 3 thì huỷ.
- Thu được tiền thì tạo đơn giao.

## Lỗi cài trong `s0-crud`, và bài sẽ dùng

| Lỗi | Chỗ | Bài |
|---|---|---|
| Admin bỏ kỳ không kiểm luật 2 kỳ liền nhau | `routes/admin.ts` | 1, 24 |
| Tổng tiền tính ở 3 nơi bằng 3 cách làm tròn. Gói 18.90 bị thu 1889 cent; gói weekly, số lượng 1, giảm 25% hiện 14.17 ở màn khách và 14.18 ở màn admin | `routes/subscriptions.ts`, `routes/admin.ts`, `jobs/charge.ts` | 3, 5, 23 |
| Thu lỗi 3 lần thì huỷ subscription nhưng không huỷ các kỳ còn lại, khác với khách tự huỷ | `jobs/charge.ts` | 1, 8, 24 |
| Không tiếp tục lại được sau khi tạm dừng | chưa có route | 8 (yêu cầu mới) |
| Hàm thu tiền trộn truy vấn, tính tiền, cổng thanh toán, mail, giao hàng | `jobs/charge.ts` | 6, 7, 14, 26 |
| Thu tiền xong mới ghi database, không idempotent | `jobs/charge.ts` | 26, trỏ sang ds-21 |
| Danh sách admin truy vấn N+1 | `routes/admin.ts` | 2 (đo), 17 |
| Thẻ lỗi mà có 4 kỳ quá hạn cùng lúc: huỷ ở kỳ thứ ba rồi vẫn thu tiếp kỳ thứ tư, gửi hai mail huỷ | `jobs/charge.ts`, đọc trạng thái một lần trước vòng lặp | 8, 26 |
| Ngày bắt đầu sai: gói đã được ghi trước khi sinh kỳ ném lỗi, còn lại gói không có kỳ | `routes/subscriptions.ts`, không có transaction | 15 |

Test của `s0-crud` **ghim hành vi hiện tại**, kể cả con số 1889.

`s1-clean` giữ nguyên **mọi** lỗi trên; `s1-clean/test/behavior.test.ts` so hai bản qua HTTP, SQLite, mail và thanh toán.
