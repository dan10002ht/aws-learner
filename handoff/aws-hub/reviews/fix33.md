Review chéo Bài 33 lượt làm lại — verdict SỬA NHẸ. Sửa MỌI finding [sai] và [nên sửa]; [nhỏ] sửa khi rẻ.

- [sai] hub-33:76 — "Event source mapping … đã thực hành ở Bài 20" sai: hub-20 không có Lambda/event source mapping; chỉ hub-15:85 nhắc SQS ESM. Trỏ Bài 15 hoặc nói bài này mới dựng mapping lần đầu.
- [nên sửa] hub-33:72 — "Phép thử đọc bảng gốc để loại độ trễ của index" — bảng không có GSI. Bỏ câu hoặc nói "không dùng GSI vì GSI chỉ eventually consistent (Bài 18)".
- [nên sửa] hub-33:5, :21 — lab không có chi tiết "mẫu từ bản trước vẫn đọc được" mà §2.1 dựa vào. setup.sh gửi M-001 qua bản đúng và chờ hàng có; break.sh GET M-001 ra 200 trước khi gửi M-014.
- [nên sửa] hub-33:62 — hộp ⏸ thứ hai lộ đáp án ("của chính ARN này" loại sẵn B/C). Bỏ cụm đó.
- [nên sửa] hub-33:5 — mở bài chỉ hướng đáp án ⏸ đầu ("kèm một mã theo dõi"). Bỏ hoặc dời chi tiết vào phương án B.
- [nên sửa] hub-33:139-169 — §4 không có khối output minh hoạ. Thêm 1–2 khối (TSV history, POST 202, Signed GET 404, JSON audited) dòng đầu `# Minh hoạ cấu trúc — giá trị là ví dụ, chưa chạy thật`.
- [nên sửa] hub-33:149-152 — lệnh tự chạy không chạy được nguyên văn trong Bash mới (thiếu export AWS_PROFILE/AWS_REGION, $RUN phải tự chép; đừng bảo source env.sh vì set -euo pipefail). Cho break.sh ghi ARN ra .lab/broken-run và bài đọc từ đó, thêm dòng export.
- [nên sửa] hub-33:123 — chi phí lab chỉ đưa kết quả 0,00087 USD; đưa phép nhân từng dòng vào code block, giải thích 1.200 request SQS (poller long poll 20 s trong 1 giờ).
- [nên sửa] labs/aws-hub-33/cleanup.sh:9-12 — gặp *_IN_PROGRESS thì exit 1 ("chạy lại nếu lỗi"). Thay bằng vòng until có giới hạn đọc StackStatus.
- [nên sửa] hub-33:74 — hai câu liền lặp ý subscription thứ hai. Bỏ câu sau.
- [nhỏ] hub-33:76 — đừng giải thích lại idempotency (Bài 20 sở hữu); viết "worker idempotent theo nghĩa Bài 20".
- [nhỏ] hub-33:76 — visibility 30 s / timeout 5 s không có lý do; thêm nửa câu (AWS khuyên visibility ≥ 6× timeout hàm) kèm nguồn.
- [nhỏ] hub-33:84 — "job lấy phiên OIDC của role" lệch; job đổi OIDC token lấy phiên role. Nói rõ hai danh tính: role phát hành chỉ update stack; profile người kiểm có execute-api:Invoke + states:GetExecutionHistory.
- [nhỏ] hub-33:109-117 — §3 lại chuỗi câu cụt; gộp 2–3 câu "vì… nên…".
- [nhỏ] hub-33:156-166 — bước sửa chỉ chạy ship.sh; cho ship.sh nhận tham số (bash ship.sh sampleId) để người học tự chọn sau khi đọc history; <details> lời giải.
- [nhỏ] hub-33:5 — "bàn lưu vết" chưa rõ; thêm mệnh đề nói nó làm gì.
- [nhỏ] setup.sh:28-33 — iam wait role-exists + sleep 10 sau CREATE_COMPLETE vô tác dụng; bỏ.
- [nhỏ] infra/app.cjs:134 — SourceArn ghim stage $default; đổi `${api.ref}/*/${sourcePath}` (hoặc */*) cho an toàn.
- [nhỏ] README.md:32-34 — quyền role phát hành mơ hồ; liệt kê action (cloudformation:*Stack/ChangeSet trên stack, lambda:UpdateFunctionConfiguration, iam:PassRole role producer nếu cần…).
- [nhỏ] worker.py:13 — ConditionalCheckFailed khi hàng vắng → message lặp mỗi 30 s suốt retention, không DLQ; thêm nửa câu trỏ DLQ Bài 20.

Sau khi sửa: chạy lại gate + check-emoji + bash -n + cdk synth, giữ file bài ≤ 18.000 ký tự. Commit mới trên nhánh, thêm mục "Lượt 2" vào report tmp/aws-hub/reports/hub-w6a.md (đường dẫn tuyệt đối /Users/dantt1002/projects/aws/tmp/aws-hub/reports/hub-w6a.md), kết thúc DONE, báo worker_done.
