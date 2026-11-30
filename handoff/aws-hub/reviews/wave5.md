Bài 34 cần **SỬA NẶNG** vì giọng văn. Kỹ thuật và lab chỉ cần **SỬA NHẸ**: hạ tầng synth được, giá đúng, và lab có tái hiện ca mở bài.

Tôi đã kiểm lại:
- Synth lại CDK bằng `aws-cdk-lib@2.278.0`. Template 20,2 KB, dưới giới hạn 51.200 byte của `cloudformation deploy`, không cần bootstrap. Có ACM DNS validation, alias A, ECR `EmptyOnDelete`, RDS `DeletionPolicy: Delete`, quyền của deploy role đủ cho workflow, và không có NAT.
- Tính lại giá bằng python3: 0,0123426 USD/task/giờ, tổng 0,08714 USD/giờ, 2 giờ ≈ 0,174 USD, dự trù 0,21 USD. Đều đúng.
- `bash -n` qua cả 7 khối lệnh.
- SHA ghim của 2 action khớp tag v7.0.1 và v6.3.1. Ba wiki link đều có trong `web/data/lessons.ts`.
- Đối chiếu nguồn: subject OIDC dạng `owner@id/repo@id` và API dispatch trả `workflow_run_id` đều khớp tài liệu GitHub.

**Findings**
- [sai — giọng] §2, §4.3, §4.6 — Văn ghi chú, nặng hơn lỗi của bài 33. Phần chữ ngoài code chỉ khoảng 6.400 ký tự, bài 33 khoảng 8.100, bài 07 khoảng 13.500. Ví dụ: "Probe 200 chưa thử truy vấn của route đọc nhãn." §2.2 chỉ có 3 câu. §4.3 gồm "CDK (Bài 23) tách subnet RDS khỏi ALB và task. Task dùng IPv4 để kéo image… Service ở 0 task tới lúc có image." Tổng cả bài (tính cả code) là 17.967, sát trần 18.000, nên code đang chiếm chỗ. Đề xuất:
  - Cắt khoảng 2.000 ký tự code: bỏ `sslPolicy` và `deregistration_delay`, gộp các vòng dọn.
  - Viết lại §2.1–2.2 thành văn xuôi, mỗi chặng (domain/cert → ALB → task → RDS → pipeline) một đoạn, nói bài nào sở hữu cơ chế và vì sao bằng chứng ở chặng đó chưa đủ.
  - Giải thích các lựa chọn ghép có con số: subnet public + IP công khai thay NAT (NAT ≈ 0,045 USD/giờ + phí xử lý dữ liệu), DB ở subnet isolated, service khởi đầu 0 task.
- [nên sửa] §1/§4.4 — Bài 34 lặp lớp lỗi của bài 33. Bài 33 là "smoke qua nhưng lệch field ở biên", bài 34 là "health qua nhưng truy vấn lệch cột". Cả hai cùng mạch: dùng mã định danh (ARN / `X-Release`) để lần ra chỗ lệch. Câu "Lượt sau sửa câu SQL, giữ nguyên schema" cũng thiếu thực tế. Đề xuất: đóng khung thành lỗi thứ tự migration (code lên trước khi `ALTER` chạy) theo expand/contract. Ca này đúng chất container + RDS, khớp link `be-02`, và khác hẳn bài 33.
- [nên sửa] §4.4 `ship()` — Lần push đầu tạo workflow rồi gọi `.../workflows/release.yml/dispatches` ngay. GitHub có thể chưa đăng ký workflow, nên trả 404 và lab gãy ở bước đầu. Đề xuất: lặp có giới hạn (`for i in 1..10; do gh api … && break; sleep 3; done`), hoặc chờ `gh workflow view release.yml` thành công.
- [nên sửa] ⏸ đầu — Phương án A dài gấp đôi B/C và chứa sẵn cả quy trình đúng: "…rồi đối chiếu với truy vấn trong commit của job 58". Như vậy là lộ đáp án. Đề xuất: rút A về cùng độ dài với B/C.
- [nên sửa] ⏸ thứ hai — Phương án B ("kiểm target group toàn `healthy` rồi gọi `/healthz`") là phương án rơm, vì cả bài vừa chứng minh `/healthz` không đủ. Đề xuất: đổi thành một lựa chọn có thật, ví dụ "đọc deployment `COMPLETED` cộng `rolloutState` rồi chốt".
- [nhỏ] §2.1 — "Ngay cả `SELECT 1` cũng bỏ sót cột…" nói tới một probe không tồn tại: `/healthz` của app không chạm DB. Đề xuất: bỏ câu này, hoặc nói rõ là ví dụ ngoài lab.
- [nhỏ] §1 — Chưa rõ app làm gì ("người nhắc thoại viết tay tên đạo cụ" rồi nhảy sang "phát hành `props`"). Đề xuất: thêm một mệnh đề nói app hiện nhãn đạo cụ cho người nhắc thoại.
- [nhỏ] §4.3 — `aws-cdk-lib@2.278.0` phát hành 20/11/2026, mới 10 ngày, dưới mốc 2 tuần mà review đợt 4 đặt ra. Đề xuất: ghim một bản phát hành trước 16/11.
- [nhỏ] §4.1 — Bài dặn "xác nhận query chọn đúng một zone" nhưng không có lệnh kiểm. Nếu có 2 zone trùng tên, `ZONE_ID` sẽ thành 2 dòng. Đề xuất: thêm `[ "$(wc -l <<<"$ZONE_ID")" = 1 ]`.
- [nhỏ] §4.4 — "Chỉ lưu `GOOD` khi lượt đầu trả 200…" chỉ là lời văn. Đề xuất: thêm một lệnh `curl … | jq -e '.label=="Lantern"'` trước khi gán `GOOD`.
- [nhỏ] §4.6 — Bài viết "Chờ run dừng" nhưng không có lệnh, và khối dọn phụ thuộc các biến của phiên Bash cũ. Đề xuất: thêm `gh run list --repo "$REPO" --status in_progress` / `gh run cancel`, và ghi `STACK ZONE_ID DOMAIN REPO OIDC OWN_OIDC WORK` ra file env ở §4.1.
- [nhỏ] §3 — Dự trù đã tính đủ ALB, RDS và Fargate. Đề xuất: thêm một câu "lab không có NAT (natGateways: 0)", để người học thấy NAT là khoản đã chủ động tránh, không phải bị quên.
- [nhỏ] §5 — Các đáp án Tự kiểm chỉ 1–2 câu. Câu 2 nhắc trạng thái `COMPLETED`, nhưng khái niệm này không xuất hiện ở đâu khác trong bài.

Những phần đạt chuẩn: dòng khép course trỏ `/aws`; bài tham chiếu 11/13/14/17/25/26 bằng tên mà không dạy lại; dòng mở bài mới so với OPENINGS.md (kiểu "ngắt cảnh sân khấu" chưa bài nào dùng); khối dọn có xoá CNAME validation, revision ngoài stack, OIDC provider (nếu lab tự tạo), repo GitHub và thư mục làm việc.

Verdict: SỬA NẶNG