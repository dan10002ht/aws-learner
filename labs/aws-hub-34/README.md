# AWS-HUB 34 — container và migration

Sửa `AWS_PROFILE` và `ZONE` ở đầu `env.sh`. Dùng AWS CLI v2, Bash, Node.js 22, npm, jq, curl, Git có danh tính và GitHub CLI đăng nhập vào GitHub.com. Token GitHub cần quyền tạo repo cá nhân, sửa workflow và xoá repo (với OAuth của gh, scope `workflow` và `delete_repo`). Setup cần quyền tạo hạ tầng theo CDK, gồm IAM OIDC/PassRole, CloudFormation, Route 53/ACM, ECS/ECR, VPC/ALB, RDS, Logs và Secrets Manager. Hosted zone public phải đã uỷ quyền và nằm trong account sandbox. Chạy từ cùng mạng IPv4 trong suốt bài.

Từ gốc repo:

```bash
bash labs/aws-hub-34/setup.sh
bash labs/aws-hub-34/ship.sh baseline
bash labs/aws-hub-34/ship.sh broken
bash labs/aws-hub-34/ship.sh expand
bash labs/aws-hub-34/cleanup.sh
```

Baseline phải thành công trước. Broken mong đợi HTTP 500 ở route đọc nhãn và expand sửa schema mà không triển khai lại image. Để thử pipeline đúng thứ tự trên stack mới, chạy `baseline` rồi `safe` thay cho `broken` và `expand`. Bước migration phải có exit code 0 trước rollout. Lab giữ cột cũ để còn tương thích khi rollback.

Setup sao chép app và workflow vào repo GitHub riêng. Trạng thái và bản Git đặt ở `${XDG_STATE_HOME:-$HOME/.local/state}/aws-hub-34`. Cleanup tự tìm trạng thái từ Bash mới với cùng người dùng và `XDG_STATE_HOME`, kiểm lại account rồi dọn tài nguyên. Nếu một API dọn thất bại, giữ trạng thái để thử lại. Ngân sách tham chiếu khoảng 0,21 USD cho hai giờ tại us-east-1. Dọn ngay sau khi thử.

`app/` chứa Flask, Dockerfile, dependencies và truy vấn baseline. `infra/` chứa CDK đã ghim phiên bản. `.github/workflows/release.yml` là mẫu được setup chép vào repo riêng, còn các script ở đây điều phối bài lab.
