# AWS-HUB 33 — App serverless end-to-end

Dùng Bash, Node.js 22, npm, AWS CLI v2 có `configure export-credentials`, jq và curl
có `--aws-sigv4`. Đặt budget alarm rồi sửa profile, Region và account sandbox ở
đầu `env.sh`. Profile cần quyền dựng và xoá stack (gồm IAM role và `iam:PassRole`),
đọc và dừng execution, đổi trạng thái event source mapping, đọc log và
`execute-api:Invoke` trên hai route của lab.

Từ thư mục gốc repo, chạy tuần tự:

    bash labs/aws-hub-33/setup.sh
    bash labs/aws-hub-33/break.sh
    bash labs/aws-hub-33/ship.sh sampleId
    bash labs/aws-hub-33/cleanup.sh

Setup dựng hạ tầng, gửi M-001 và chờ GET 200. Break kiểm M-001 vẫn đọc được,
rồi gửi M-014 để quan sát POST 202, `BadInput` và GET 404. Ship cập nhật
`InputKey` theo đối số rồi kiểm cả execution lẫn cờ audit của M-014.
Dùng một lượt ship cho mã M-014. Nếu bước chờ sau POST hết giờ, tra execution
và GET hiện có trước khi gửi lại. Muốn lặp toàn bộ, dọn rồi dựng stack mới.
Dừng gửi request trước khi dọn. `.lab/env.json` giữ tên stack và thông tin chọn
account qua các phiên shell. `.lab/` cũng lưu `broken-run`, history và template.
Chép các bằng chứng cần giữ ra ngoài trước khi cleanup xóa thư mục này.

- `app/producer.py` và `app/worker.py` là mã chạy trên Lambda.
- `infra/workflow.cjs` là định nghĩa state machine. `infra/app.cjs` dựng các
  tài nguyên CloudFormation và nhúng Python vào template, nên không cần bootstrap.
- `env.sh` gom phần chọn account, ký request và đọc history.

Nếu muốn thử phần mở rộng CI sau `break.sh`, đặt
`.github/workflows/release.yml` của lab vào cùng đường dẫn ở gốc một repo
GitHub sandbox. Dùng role OIDC theo Bài 25 và giới hạn quyền phát hành vào
stack lab. Workflow gọi `cloudformation:DescribeStacks` và
`cloudformation:UpdateStack` trên stack đó, rồi dùng
`lambda:GetFunctionConfiguration` để chờ producer. Khi stack dùng quyền
của caller, cấp thêm `lambda:UpdateFunctionConfiguration` trên producer và
`iam:PassRole` giới hạn vào execution role của producer nếu thao tác cần
truyền role. Nếu stack có service role, quyền sửa tài nguyên thuộc service role.
Tạo repository
variables `HUB33_STACK`, `HUB33_REGION`, `HUB33_ACCOUNT` theo `.lab/env.json`,
và `HUB33_RELEASE_ROLE_ARN` theo role đã tạo. Chạy workflow thủ công
từ nhánh đã được role tin cậy, chờ job xong rồi chạy `ship.sh sampleId` để kiểm.
Nếu tự tạo role hoặc repo chỉ cho phần mở rộng, dọn chúng theo Bài 25.

Kiểm ngoại tuyến bằng `bash -n` với từng script và
`cd labs/aws-hub-33/infra && npm ci && npx cdk synth` từ thư mục gốc.
