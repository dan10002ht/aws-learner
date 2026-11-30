# AWS-HUB 33 — App serverless end-to-end

Dùng Bash, Node.js 22, npm, AWS CLI v2 có `configure export-credentials`, jq và curl
có `--aws-sigv4`. Đặt budget alarm rồi sửa profile, Region và account sandbox ở
đầu `env.sh`. Profile cần quyền dựng và xoá stack (gồm IAM role và `iam:PassRole`),
đọc và dừng execution, đổi trạng thái event source mapping, đọc log và
`execute-api:Invoke` trên hai route của lab.

Từ thư mục gốc repo, chạy tuần tự:

    bash labs/aws-hub-33/setup.sh
    bash labs/aws-hub-33/break.sh
    bash labs/aws-hub-33/ship.sh
    bash labs/aws-hub-33/cleanup.sh

Setup dựng hạ tầng. Break trả POST 202, trace dừng ở `BadInput`, rồi GET có
chữ ký trả 404. Ship chỉ đổi `InputKey` và kiểm cả execution lẫn cờ audit.
Dùng một lượt ship cho mã M-014. Nếu bước chờ sau POST hết giờ, tra execution
và GET hiện có trước khi gửi lại. Muốn lặp toàn bộ, dọn rồi dựng stack mới.
Dừng gửi request trước khi dọn. `.lab/env.json` giữ tên stack và thông tin chọn
account qua các phiên shell. `.lab/` cũng lưu history và template để đối chiếu.
Chép các bằng chứng cần giữ ra ngoài trước khi cleanup xóa thư mục này.

- `app/producer.py` và `app/worker.py` là mã chạy trên Lambda.
- `infra/workflow.cjs` là định nghĩa state machine. `infra/app.cjs` dựng các
  tài nguyên CloudFormation và nhúng Python vào template, nên không cần bootstrap.
- `env.sh` gom phần chọn account, ký request và đọc history.

Nếu muốn thử phần mở rộng CI sau `break.sh`, đặt
`.github/workflows/release.yml` của lab vào cùng đường dẫn ở gốc một repo
GitHub sandbox. Dùng role OIDC theo Bài 25 và giới hạn quyền phát hành vào
stack lab. Role cần đọc, cập nhật và chờ stack, cũng như đọc cấu hình Lambda
cho waiter. Phiên CloudFormation cần quyền thực hiện thay đổi cấu hình
producer và đọc các tài nguyên liên quan theo template. Tạo repository
variables `HUB33_STACK`, `HUB33_REGION`, `HUB33_ACCOUNT` theo `.lab/env.json`,
và `HUB33_RELEASE_ROLE_ARN` theo role đã tạo. Chạy workflow thủ công
từ nhánh đã được role tin cậy, chờ job xong rồi chạy `ship.sh` để kiểm.
Nếu tự tạo role hoặc repo chỉ cho phần mở rộng, dọn chúng theo Bài 25.

Kiểm ngoại tuyến bằng `bash -n` với từng script và
`cd labs/aws-hub-33/infra && npm ci && npx cdk synth` từ thư mục gốc.
