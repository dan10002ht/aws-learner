# AWS-HUB "AWS thực chiến" — dàn ý CHỐT (34 bài, 10 chương) — 30/11/2026

Course học AWS để dựng + vận hành, không theo cert. Học trước; course cert (CLF/SAA/DVA) giữ nguyên, học sau để ôn thi.
Hub dạy cơ chế + làm thật; chỗ nào cert đã sâu thì hub tóm cơ chế cần cho việc làm và trỏ sang, không chép.
Ký hiệu: [L] lab dựng được bằng emulator local (sau này), [A] cần account AWS thật, [→x] trỏ bài cert/course khác.
Bài mẫu đã duyệt: hub-07.

| File | Chương | Bài | Phạm vi chính |
|---|---|---|---|
| hub-01-aws-la-api | 0 Bắt đầu đúng cách | AWS là một đống API | region/AZ, endpoint theo region/global, SigV4 ký request, control plane vs data plane, mọi console click là API call, đọc request bằng `--debug` [L] |
| hub-02-dung-account-an-toan | 0 | Dựng account an toàn | root + MFA, IAM Identity Center thay IAM user (bài cert còn dạy user admin), budget + anomaly detection, CloudTrail trail, alternate contacts, chặn region [A] |
| hub-03-cli-sdk-credential | 0 | CLI, SDK và credential chain | thứ tự credential chain, profile, `aws configure sso`/`sso login`, `--query`/jq, endpoint override, pager/retry [L] |
| hub-04-mo-hinh-chi-phi | 0 | Mô hình chi phí | tính tiền theo giờ/request/GB/data transfer, NAT + egress, ước lượng trước khi dựng bằng phép tính, Pricing Calculator [→clf-08, saa-19] |
| hub-05-iam-danh-gia-policy | 1 Identity & quyền | IAM đánh giá policy thế nào | identity vs resource policy, implicit/explicit deny, thứ tự đánh giá, condition, boundary, session policy [→saa-10, ch3-01] |
| hub-06-role-sts | 1 | Role và STS | assume role, trust vs permission, cross-account, external ID, OIDC từ GitHub Actions, thời hạn phiên [A] |
| hub-07-debug-accessdenied | 1 | Debug AccessDenied | ĐÃ VIẾT |
| hub-08-nhieu-account | 1 | Nhiều account: Organizations, SCP | vì sao tách account, OU, SCP/RCP, cấu trúc dev/stg/prod, IdC gán quyền theo account [→saa-ch3-05] |
| hub-09-vpc-tu-so-0 | 2 Mạng | VPC từ số 0 | CIDR plan, subnet public/private, route table, IGW/NAT, SG vs NACL; debug bằng flow logs + Reachability Analyzer [A][→clf-06, saa-16, networking] |
| hub-10-ket-noi-rieng-tu | 2 | Nối riêng tư | VPC endpoint gateway/interface, endpoint policy, peering vs TGW, tiết kiệm NAT bằng endpoint (phép tính tiền) [→saa-16] |
| hub-11-dns-edge | 2 | DNS và edge | Route 53 hosted zone/record/alias, ACM cert (us-east-1 cho CloudFront), CloudFront + OAC trước S3, cache cơ bản [A][→saa-17] |
| hub-12-ec2-thuc-chien | 3 Compute | EC2 thực chiến | AMI, user data, IMDSv2, instance profile, SSM Session Manager thay SSH/bastion, EBS gắn kèm [A][→clf-04] |
| hub-13-asg-alb | 3 | ASG và ALB | launch template, target group, health check ALB vs EC2, scaling policy, instance refresh, drain [A][→saa-12] |
| hub-14-ecs-fargate | 3 | Container trên ECS Fargate | task def, service, ALB target IP, task role vs execution role, logs, autoscaling; khi nào mới cần EKS [A][→capstone cap-03, cloudnative] |
| hub-15-lambda-duoi-nap | 3 | Lambda dưới nắp | execution environment, cold start, concurrency (reserved/provisioned), timeout, VPC, retry + DLQ/destination theo kiểu invoke [L][→dva-d1-02] |
| hub-16-s3-thuc-chien | 4 Dữ liệu | S3 thực chiến | consistency, key/prefix, versioning, lifecycle, presigned URL, Block Public Access, encryption mặc định [L][→clf-05, saa-14] |
| hub-17-rds-aurora-van-hanh | 4 | Vận hành RDS/Aurora | backup/PITR, read replica, Multi-AZ failover, RDS Proxy, parameter group, cửa sổ bảo trì [A][→saa-15] |
| hub-18-dynamodb | 4 | DynamoDB theo access pattern | partition key, hot partition, GSI, conditional write, capacity mode, streams [L][→dva-d1-04] |
| hub-19-chon-kho-du-lieu | 4 | Chọn kho dữ liệu và cache | cây quyết định S3/EBS/EFS/RDS/DynamoDB theo workload; ElastiCache cache-aside, invalidation [→datastores] |
| hub-20-sqs-sns | 5 Tích hợp | SQS và SNS | visibility timeout, DLQ + redrive, long polling, FIFO, fan-out + filter, idempotency [L][→saa-13] |
| hub-21-eventbridge-step-functions | 5 | EventBridge và Step Functions | event bus/rule, orchestration vs choreography, retry/catch, Standard vs Express [L][→dva-d1-05] |
| hub-22-api-gateway | 5 | API Gateway | REST vs HTTP API, Lambda proxy, authorizer, throttling/usage plan, CORS [L][→dva-d1-03] |
| hub-23-cloudformation-cdk | 6 IaC & delivery | CloudFormation và CDK | stack, change set, drift, rollback, CDK synth ra template [L][→clf-13, dva-d3-01] |
| hub-24-terraform-tren-aws | 6 | Terraform trên AWS | remote state S3 + lock, nhiều môi trường, import resource tạo từ console, plan đọc thế nào [→devops-02] |
| hub-25-ci-cd-oidc | 6 | CI/CD không access key | GitHub Actions + OIDC assume role, quyền tối thiểu cho pipeline, tách môi trường [A][→devops-01] |
| hub-26-chien-luoc-deploy | 6 | Chiến lược deploy | rolling, blue/green, canary trên ECS và Lambda alias, rollback [→dva-d3-03] |
| hub-27-observability | 7 Vận hành | Observability cho một app | metric/log/trace, dashboard, alarm + SNS -> on-call, Logs Insights [→sre, dva-d4-01] |
| hub-28-dieu-tra-cloudtrail | 7 | Điều tra bằng CloudTrail | trail vs event history, management vs data event, "ai xoá X", query bằng Athena/Lake [A][→saa-ch3-04] |
| hub-29-quota-throttling | 7 | Quota và throttling | Service Quotas, lỗi throttling, backoff + jitter trong SDK, xin tăng quota [L] |
| hub-30-secrets-kms | 7 | Secrets và KMS trong code | Secrets Manager vs Parameter Store, rotation, envelope encryption, chi phí KMS request [L][→saa-11] |
| hub-31-backup-dr-drill | 7 | Backup và diễn tập DR | AWS Backup, restore thử thật, đo RPO/RTO, runbook [→saa-18] |
| hub-32-su-co-bill | 8 Chi phí | Sự cố bill và dọn dẹp | phát hiện -> tìm resource mọi region -> dừng -> xin hoàn tiền; tag policy, quét tài nguyên mồ côi [→saa-ch4-04] |
| hub-33-capstone-serverless | 9 Capstone | App serverless end-to-end | API GW + Lambda + DynamoDB + SNS/SQS + Step Functions, IaC + pipeline [L ghép lab05->04->06->03->10] |
| hub-34-capstone-container | 9 | App container end-to-end | ECS Fargate + RDS + ALB + domain + pipeline [A][→cap-03] |

Chương (cho web/data/lessons.ts):
hub-ch0 "Chương 0 — Bắt đầu đúng cách" 01–04 · hub-ch1 "Chương 1 — Identity & quyền" 05–08 · hub-ch2 "Chương 2 — Mạng" 09–11 ·
hub-ch3 "Chương 3 — Compute" 12–15 · hub-ch4 "Chương 4 — Dữ liệu" 16–19 · hub-ch5 "Chương 5 — Tích hợp & event" 20–22 ·
hub-ch6 "Chương 6 — IaC & delivery" 23–26 · hub-ch7 "Chương 7 — Vận hành" 27–31 · hub-ch8 "Chương 8 — Chi phí" 32 · hub-ch9 "Chương 9 — Capstone" 33–34

## Ghi chú cho phase lab (sau khi course xong)
- labs/docker-compose.yml SERVICES thiếu kms, stepfunctions -> lab07, lab10 có thể không chạy.
- LocalStack community không enforce IAM -> lab07/08 phần deny có thể pass giả. LocalStack :latest cần auth token từ 03/2026.
- README labs còn path cũ ~/projects/aws-practice.
