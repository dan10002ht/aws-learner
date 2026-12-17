# Bài 36

Đề nghị OPENINGS.md

| 36 | Nhánh viết lại bốn tháng tới ngày gộp không ai dám bật | Kho lo một kỳ quá hạn sinh hai đơn, chạy bóng trước khi chuyển quyền ghi |

Node 22.23.4, s4 gốc npm test 29/29. Mỗi bước dựng lại s4 cạnh s3, giữ nguyên afterCommit và đường import API. Đã chạy check-boundaries và behavior.test.ts ở cả bảy bước, mỗi bước 17 tình huống và một test bao ngoài. Bước final chỉ còn next.ts chép làm api.ts trong Delivery của bản sao. Không sửa cây gốc. Đã xem ba PNG nền trắng, hai tab cùng bố cục ở §2.2 và biểu đồ tỷ lệ ở §3.

Ngưỡng 25 chọn 24/100 gói theo SHA-256. Bước drift cố ý đổi trạng thái trong bản bóng, log có lệch dù HTTP vẫn qua. Phá tách kết nối trên bản sao làm 200 đơn thật trong SQLite giả lập, exit 1, 5 test lỗi tính cả test cha. Khôi phục về 100 đơn. Tất cả số đo từ lab, phép tính 48,6% là giả định.

Giới hạn gồm hai hàm chạy nối tiếp đồng bộ, một kết nối bóng theo tiến trình, so dòng cuối không bắt mọi sai lệch, chưa đo tải hoặc lùi trên cùng dữ liệu lịch sử. HTTP s4 có sẵn thiếu auth, trả String(e) lúc lỗi và chỉ dùng loopback với dữ liệu giả. mr-pattern-scan thấy 0 file vì file mới chưa đưa vào Git, đã đọc lại thay đổi thủ công.

## Gate

```text
arch-36-strangler-fig.md: 17181 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check PASS
```

## Chạy nguyên các khối sh trong bài, gồm phá và khôi phục ở thư mục tạm

```text
before gói 100 đơn 100
before # pass 18 # fail 0

> test
> node run.ts all

before gói 100 đơn 100
before # pass 18 # fail 0
Lệch S0 1 preparing queued
drift gói 1 đơn 1
drift # pass 18 # fail 0
shadow gói 100 đơn 100
shadow # pass 18 # fail 0
0 gói 100 đơn 100 mới 0 cũ 100
0 # pass 18 # fail 0
25 gói 100 đơn 100 mới 24 cũ 76
25 # pass 18 # fail 0
100 gói 100 đơn 100 mới 100 cũ 0
100 # pass 18 # fail 0
final gói 100 đơn 100
final # pass 18 # fail 0
1
shadow gói 100 đơn 200
# pass 13
# fail 5
shadow gói 100 đơn 100
shadow # pass 18 # fail 0
```

## Nguồn

Mệnh đề | Trích nguyên văn | URL
---|---|---
Chia nhỏ để thay dần | Once we have seams to isolate a few components, we can start replacing them. | https://martinfowler.com/bliki/StranglerFigApplication.html
Giữ hệ chạy được | Ensure that the system builds and runs correctly at all times, so you can continue to use Continuous Delivery while you are doing the replacement. | https://martinfowler.com/bliki/BranchByAbstraction.html
Tên gọi | Paul Hammant introduced the term “Branch by Abstraction” while arguing in favor of Trunk Based Development (he credits Stacy Curl with originally coming up with it). | https://martinfowler.com/bliki/BranchByAbstraction.html
Giữ nhóm ổn định | The team enhance the Toggle Router by teaching it the concept of user cohorts - groups of users who consistently experience a feature as always being On or Off. | https://martinfowler.com/articles/feature-toggles.html
