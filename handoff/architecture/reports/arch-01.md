# Bài 1

OPENINGS.md

| 1 | Quản lý sản phẩm hỏi “bao lâu xong?” | Đổi thư và đổi nghĩa của huỷ gói khi thu lỗi |

## Gate

```text
arch-01-quyet-dinh-kho-doi.md: 16983 ký tự, 3 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check exit=0
```

Đã render bằng rsvg-convert -b white và xem sơ đồ cùng hai trạng thái ab-toggle.

## Bản sao tạm, Node 22.23.4

```text
base
# tests 5
# pass 5
# fail 0
1 cancelled failed cancelled cancelled cancelled cancelled cancelled Đã huỷ
3 cancelled failed scheduled scheduled scheduled scheduled scheduled Đã huỷ vì không thu được tiền
mail
# tests 5
# pass 5
# fail 0
1 cancelled failed cancelled cancelled cancelled cancelled cancelled Đã huỷ gói cà phê
3 cancelled failed scheduled scheduled scheduled scheduled scheduled Đã huỷ vì không thu được tiền
 {../base/src => src}/routes/subscriptions.ts | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
rule
# tests 5
# pass 5
# fail 0
1 cancelled cancelled cancelled cancelled cancelled cancelled cancelled Đã huỷ
3 cancelled cancelled cancelled cancelled cancelled cancelled cancelled Đã huỷ vì không thu được tiền
 {../base/src => src}/jobs/charge.ts          | 1 +
 {../base/src => src}/routes/subscriptions.ts | 2 +-
 2 files changed, 2 insertions(+), 1 deletion(-)

Bỏ sót charge.ts
# tests 5
# pass 5
# fail 0
1 cancelled cancelled cancelled cancelled cancelled cancelled cancelled Đã huỷ
3 cancelled failed scheduled scheduled scheduled scheduled scheduled Đã huỷ vì không thu được tiền
 {../base => .}/src/routes/subscriptions.ts | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

Đã khôi phục và chạy lại rule, kết quả như trên. Chỉ xét một kỳ tới hạn, chưa thử nhiều kỳ quá hạn cùng lúc hoặc chuyển dữ liệu cũ. Đổi cả failed là yêu cầu giả định có xác nhận trong bài, khác hành vi gốc. Chi phí đổi là tiêu chí suy luận, không phải định nghĩa duy nhất.

| Mệnh đề | Nguyên văn | URL |
|---|---|---|
| Kiến trúc gồm quan hệ và hệ quả | components/building blocks with interfaces and relationships | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Quyết định theo vòng đời | architecture decisions and their consequences on the entire systems and its lifecycle | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Làm rõ yêu cầu | clarify and scrutinize the requirements and constraints. | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Johnson qua Fowler | the shared understanding that the expert developers have of the system design. | https://martinfowler.com/architecture/ |
| Khó đổi là một dấu hiệu | usually its major components and aspects that are hard to change. | https://martinfowler.com/architecture/ |
