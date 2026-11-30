Tôi đã đọc hết 8 bài (bỏ phần SVG) và đối chiếu với BRIEF, OUTLINE, bài mẫu hub-07, các bài hub-01..09, bảng nguồn và review đợt 1. Tôi tính lại mọi phép tính bằng python3 và tất cả đều đúng. Cả 23 wiki link đều có slug thật trong `web/data/lessons.ts`. Tên các bài hub được trỏ tới (20, 26, 30, 31, 34) khớp OUTLINE.

**Chung cho cả đợt**
- [nên sửa] Mở bài lại lặp khuôn, lần này là khuôn khác. Ba bài mở bằng chuỗi lỗi trong backtick: hub-10 `connect timeout after 3s`, hub-12 `worker-ready: no such file`, hub-14 `Target.ResponseCodeMismatch`. Kiểu này trùng với hub-03, và hub-12 còn thêm "Lúc 08:46". Hai bài mở cùng công thức "Dashboard của X hiện…" (hub-13, hub-15). Ba bài cùng ca "job dọn xoá nhầm": hub-08, hub-16, hub-17. Đề xuất: hub-14 mở bằng email hoá đơn hoặc lời lead, hub-15 mở bằng câu hỏi của đồng nghiệp, hub-17 đổi sang ca khác loại, ví dụ báo cáo đọc từ replica bị trễ.
- [nhỏ] hub-10 và hub-11 dùng y hệt phần đầu lab (`aws_lab()`, `LAB="hubNN-$(date -u +%s)-$RANDOM"`, `printf 'Account sandbox'`). Brief cấm lặp khung lab.

**Bài 10 — Nối riêng tư**
- [nên sửa] §3 — Ví dụ interface endpoint đem "600 GB" so với "27,00 USD phí NAT tránh được", nhưng 600 GB đó là lưu lượng S3, vốn đã đi gateway endpoint miễn phí. Đề xuất: ghi rõ đây là một dịch vụ khác (vd Secrets Manager/ECR) có 600 GB đi qua NAT.
- [nhỏ] §1 — Ca mở bài quá gần hub-09 (cũng là connect timeout, subnet mới, kiểm bảng route). Đề xuất: mở bằng hậu quả hoá đơn NAT tăng, là biến thể mà chính §2.1 đã nêu.
- [nhỏ — giọng] §2.1 có chuỗi câu cụt: "Khi debug, tra DNS… Đặt interface ở các AZ… Tính phí cho từng AZ."
- [độn] Có thể cắt khoảng 900 ký tự: đoạn cuối §2.2 ("Trước khi áp Deny diện rộng… dễ tìm nguyên nhân hơn") và hai câu cuối đoạn TGW ở §2.3.

**Bài 11 — DNS và edge**
- [sai] §4.2 — `aws_lab s3api get-bucket-policy … --output text | jq.` thiếu dấu cách nên shell báo `jq.: command not found`. Sửa thành `| jq .`.
- [nên sửa] §4.1 — "Phần DNS cần một miền bạn quản trị" là không đúng. Route 53 cho tạo zone với tên bất kỳ, và lab hỏi thẳng NS bằng `dig @"$NS"`, nên không cần sở hữu hay uỷ quyền miền. Viết như hiện tại dễ khiến người học bỏ qua phần này.
- [nhỏ] §1 — Câu mở đã lộ đáp án ("điều kiện `AWS:SourceArn` vẫn chứa ID của distribution đã ngừng"), nên hộp đoán trước không còn gì để đoán. Đề xuất: chỉ nói "bucket policy được chép từ bản cũ".
- [nhỏ — mật độ] §2.1–2.3 giới thiệu khoảng 13 thuật ngữ mới (hosted zone public/private, CNAME, apex, A/AAAA alias, alternate domain name, ACM, origin, OAC, cache key, TTL, invalidation). Đề xuất: gom phần public/private zone và AAAA vào một bảng nhỏ.
- [độn] Bỏ `put-public-access-block` và `--server-side-encryption AES256`, vì bucket mới đã mặc định có cả hai. Bỏ câu "Muốn có cùng bằng chứng trong ca trực…" ở §2.1.

**Bài 12 — EC2 thực chiến**
- [nên sửa] §4.1 — `run-instances` chạy ngay sau `add-role-to-instance-profile`. Do IAM đồng bộ chậm, lệnh này thường lỗi `Invalid IAM Instance Profile`. Câu dẫn "cho association lên hệ thống trước khi thử launch lại" thì khó hiểu. Đề xuất: thêm `a12 iam wait instance-profile-exists --instance-profile-name "$LAB"; sleep 10`.
- [nhỏ] §2.2 — Hộp "⏸ Dừng lại" thứ hai không có phương án A/B/C, và đáp án nằm ngay câu kế tiếp. Khuôn bài yêu cầu có phương án và đáp án mở đầu mục sau. Hub-13 §2.2 cũng mắc lỗi này.
- [nhỏ] §3 — Phép tính về TTL token hết hạn không gắn với ca mở bài (ca đó là GET kiểu v1, không có token). Đề xuất: nói rõ đây là biến thể, hoặc đổi sang phép tính bám đúng ca.
- [độn] Đoạn thứ hai của §2.3 (data volume, `lsblk -f`, `/dev/nvme…`) không được lab dùng tới. Cắt được khoảng 600 ký tự.

**Bài 13 — ASG và ALB**
- [nên sửa] §4.1 — `IID=$(…Instances[0].InstanceId)` chạy ngay sau `create-auto-scaling-group` nên gần như chắc chắn nhận `None`, kéo theo `wait target-in-service --targets Id=None` lỗi. Comment "lặp lệnh" chỉ là lời dặn. Đề xuất: viết một vòng `until` ngắn chờ đến khi có ID.
- [nhỏ] §4.3 dọn — Xoá SG `$EDGE` ngay sau khi ALB bị xoá dễ gặp `DependencyViolation` vì ENI của ALB chưa nhả. Đề xuất: thêm một câu nhắc như hub-14 đã làm.
- [nhỏ — giọng] Đoạn đầu §2.1 định nghĩa liền ALB, listener và target group trong ba câu cụt. Phép tính §3 với "+0,2 giây" quá hiển nhiên, nên rút gọn.

**Bài 14 — ECS Fargate**
- [sai — trùng] §1/§4 — Ca mở bài và lab gần như chép lại hub-13: `ResponseCodeMismatch`, probe hỏi path trả 404 trong khi `/` trả 200, ALB fail-open, sửa bằng health-check-path. Brief cấm lặp khung lab, và OUTLINE đặt trọng tâm bài này vào task role với execution role. Đề xuất: đổi ca thành task không lên được vì execution role thiếu `logs:CreateLogStream` hoặc sai ARN log group (§2.2 đã có sẵn hộp đoán cho ca này). Lab gài lỗi bằng policy sai ARN rồi đọc `stoppedReason`. Phần fail-open thì trỏ về Bài 13 thay vì giải thích lại.
- [nên sửa] §4 — Lab chỉ export `AWS_REGION` mà không set profile. Câu dẫn nói "profile sandbox" nhưng lệnh lại chạy bằng profile mặc định, có thể rơi vào account thật. Đề xuất: thêm `export AWS_PROFILE=sandbox` và gọi `sts get-caller-identity` ngay đầu. Hub-15 mắc cùng lỗi.
- [nên sửa] §3 — Câu "task ở subnet riêng" mà không tính NAT hay endpoint để kéo image và gửi log, trong khi riêng giờ NAT đã khoảng 32,85 USD/tháng. Đề xuất: hoặc cộng thêm khoản đó, hoặc đặt task ở public subnet và cộng 2 × 3,65 USD IPv4.
- [nhỏ] §2.1 định nghĩa lại listener và target group của Bài 13. Ở §4.2, nên nhắc rằng sau 300 giây grace, ECS sẽ thay task unhealthy nên IP sẽ đổi.

**Bài 15 — Lambda dưới nắp**
- [nên sửa] §4 — Thiếu profile, cùng lỗi với hub-14.
- [nên sửa] §2.3 — Đoạn cuối (SQS ESM, partial batch response, redrive policy) lấn sang Bài 20. Đề xuất: rút còn một câu trỏ sang Bài 20, cắt được khoảng 500 ký tự.
- [nhỏ] §4.1 — `create-function` chạy ngay sau `create-role` nên dễ báo "cannot be assumed". Đề xuất: thêm `aws iam wait role-exists` và `sleep 10` thay cho lời dặn "chạy lại".
- [độn] Đoạn "Xem `REPORT`…" ở §2.1 và đoạn reserved/pool socket ở §2.2 có thể gộp.

**Bài 16 — S3 thực chiến**
- Về kỹ thuật: đúng. Có ghi chú 404 cần quyền ListBucket, delete marker, lifecycle làm tròn mốc theo UTC, presign hết hạn cùng phiên tạm.
- [nhỏ] §4.1 — Bài nhắc "chờ 15 phút sau khi bật versioning" nhưng không có lệnh chờ nào. Đề xuất: nói rõ là chờ (`sleep 900`), hoặc ghi rõ lab chấp nhận bỏ qua bước này.
- [độn] Có thể cắt khoảng 800 ký tự: bỏ `put-public-access-block` vì đã là mặc định; bỏ câu "Hỏi đội nào có quyền mở lại báo cáo…" ở §2.2; rút đoạn BPA ở §2.3 còn hai câu.

**Bài 17 — Vận hành RDS/Aurora**
- [nên sửa] §4.1 — `SUBNET_GROUP='sandbox-private-db'` và `RUNNER_SG='sg-REPLACE'` bắt người học điền tay, lại giả định có sẵn một runner trong VPC mà không lab nào trước đó dựng. Cả hai vi phạm luật tự suy giá trị. Đề xuất: suy SG của runner qua IMDSv2 (`/latest/meta-data/network/interfaces/macs/$MAC/security-group-ids`), tự `create-db-subnet-group` từ subnet trong VPC của runner và xoá nó trong khối dọn. Ngoài ra, nói rõ nếu không có runner thì dùng môi trường VPC của CloudShell.
- [nhỏ] §3 — Phép tính failover không gắn với ca PITR, và "Ngưỡng gián đoạn = 2 × 60" là con số không mốc. Đề xuất: tính độ trễ của `LatestRestorableTime` (log upload mỗi 5 phút) cộng thời gian restore, hoặc ít nhất ghi rõ ngưỡng là SLO giả định.
- [nhỏ — mật độ] §2.2–2.3 có khoảng 10 khái niệm (Multi-AZ instance/cluster, replica, Aurora cluster/reader endpoint, Proxy, pinning, parameter group cluster/instance, maintenance/backup window). Đề xuất: gom Aurora endpoint và hai loại Multi-AZ vào một bảng, cắt được khoảng 700 ký tự.

| Bài | Verdict |
|---|---|
| 10 | SỬA NHẸ |
| 11 | SỬA NHẸ (có 1 lệnh sai `jq.`) |
| 12 | SỬA NHẸ |
| 13 | SỬA NHẸ |
| 14 | SỬA NẶNG (trùng ca và lab với 13, thiếu profile) |
| 15 | SỬA NHẸ |
| 16 | OK (chỉ cần cắt độn) |
| 17 | SỬA NHẸ (lab bắt điền tay, cần hạ tầng có sẵn) |

Brain: không áp dụng, vì đây là việc soát nội dung chứ không phải debug app Avada.