Đã soát xong 8 bài (bỏ SVG). Kết quả kiểm tự động không có lỗi:
- **Phép tính:** tính lại toàn bộ bằng python3, đều đúng.
- **Bash:** `bash -n` qua hết mọi khối lệnh.
- **Wiki link:** mọi `[[slug]]` đều có trong `web/data/lessons.ts`.
- **Lab hub-29:** chạy thật trên loopback với boto3 1.44.14. Ra đúng như bài mô tả: `1 2` → lỗi sau 1 attempt; `3 2` → OK sau 2 retry, gap 391/1981 ms; `3 3` → lỗi.

Sửa nhiều nhất là hub-33: nội dung kỹ thuật đúng nhưng chữ quá mỏng, đọc như ghi chú.

**Chung cả đợt**
- [nên sửa] Mở bài lại lặp khuôn "trong buổi …": 28 "buổi nghe thử", 29 "buổi nghiệm thu", 31 "buổi diễn tập", 32 "buổi đối soát", 33 "buổi nghiệm thu". Hai bài 29 và 33 trùng cả bối cảnh nghiệm thu. Chữ "bàn giao" có ở 27, 31, 32 (đã dùng ở hub-12). Đề xuất: hub-33 mở bằng dòng log CI hoặc câu hỏi phỏng vấn; hub-29 hoặc hub-31 bỏ khung "buổi".
- [nhỏ] Hộp ⏸ đầu của 32 và 33 chỉ có A/B/C, thiếu câu hỏi dẫn.
- [nhỏ — giọng] Câu mệnh lệnh cụt kiểu ghi chú dày ở 27 (§2.1, §2.3), 28 (§2.1–2.2) và 33 (toàn bài). Phần chữ ngoài code của 33 chỉ khoảng 7.600 ký tự, trung bình 12,7 từ/câu.

**Bài 26 — Chiến lược deploy**
- [nên sửa] §1/§3/§4 — số liệu lệch nhau. §3 ghi "Đội bản đồ chọn 0,10", nhưng lab dùng 0,25 và mở bài "12 lần … ba lần lỗi" cũng là 25%. Đề xuất: thống nhất một trọng số, hoặc nói rõ lab nâng lên 0,25 để đủ mẫu.
- [nên sửa — mật độ] §2.2 đoạn blue/green nhồi nhiều thuật ngữ trong một đoạn: test route, bake time, `BLUE_GREEN`/`CANARY`/`LINEAR`, deployment controller, CodeDeploy. Đề xuất: gom bốn chiến lược vào một bảng 4 dòng (chuyển lưu lượng thế nào, rollback ra sao).
- [nhỏ] Hộp ⏸ thứ hai, phương án A ("đóng sự cố khi metric của green về 0") là phương án rơm, vì đề đã nói blue đọc lỗi. Đề xuất: thay bằng "chuyển về blue rồi chạy lại phép đọc của blue trên bản ghi mới".
- [nhỏ] Lab không chạm sàn/trần rolling của ECS ở §2.2. Đề xuất: thêm 1 câu nói rõ "lab không dựng ECS vì chi phí", để Tự kiểm câu 2 không đứng một mình.

**Bài 27 — Observability**
- [nên sửa] §4.1 — `SUB` được đọc ngay sau `subscribe`, nên khi chưa xác nhận email nó ra `PendingConfirmation`. Lời dặn "Chờ cột ARN hết trạng thái chờ" không có lệnh chờ. Đề xuất: vòng `until` có giới hạn, lặp tới khi `SUB` khác `PendingConfirmation`. Nếu hết lượt thì dọn vẫn chạy nhờ `delete-topic`.
- [nhỏ] Hộp ⏸ thứ hai, phương án C ("chắc chắn vượt ngưỡng … tăng số instance") là phương án rơm. Đề xuất: "coi thiếu điểm là breaching để alarm không im lặng", vì `breaching` là lựa chọn có thật.
- [nhỏ] §2.1 "Filter … có thể giao trùng" tối nghĩa và không có mệnh đề nguồn. Đề xuất: viết lại rõ ý, hoặc bỏ.

**Bài 28 — Điều tra CloudTrail**
- [nên sửa] §4 — lab giả định account đã có database `default` trong Glue ("có database `default` trong `AwsDataCatalog`"), trái luật "không giả định hạ tầng có sẵn". Account mới có thể chưa có database này. Đề xuất: `aws glue create-database --database-input Name=$TABLE` rồi dùng nó trong `CREATE`/`SELECT`, và `delete-database` ở khối dọn.
- [nên sửa] §4.2 — gọi `lookup-events … EventName=DeleteItem` nhưng không nói người học sẽ thấy gì. Lệnh này trả rỗng, và đó chính là ca mở bài. Đề xuất: thêm 1 câu "kỳ vọng `[]` vì DeleteItem là data event", đặt trước vòng chờ S3.
- [nhỏ] §2.1 định nghĩa lại Event history và trail ("Trail là cấu hình giao bản sao…"), mà Bài 2 đã dạy. Đề xuất: viết "như Bài 2" rồi chỉ nói phần data event selector.

**Bài 29 — Quota và throttling**
- [nên sửa] §4 — lab không tái hiện ca mở bài (960 lượt dồn vào một giây vượt 500/giây). Lab chỉ đo retry của SDK. Đề xuất: cho mock server đếm request theo cửa sổ 1 giây, trả `ThrottlingException` khi quá N. Rồi so hai cách bắn: 960 lượt cùng lúc với 24 lượt đã gộp. Vẫn 0 USD.
- [nhỏ] §4.2 ghim `boto3==1.44.14`, bản phát hành 29/11/2026, mới một ngày tuổi. Đề xuất: ghim bản ≥ 2 tuần tuổi có hỗ trợ `AWS_NEW_RETRIES_2026` (cần tra lại).
- [nhỏ] §2.2 câu "`total_max_attempts` tính cả lượt đầu" lặp ý Bài 3 §3. Đề xuất: viết "như Bài 3".

**Bài 30 — Secrets và KMS**
- [nên sửa] §4.2 — phép thử "đổi chỗ file `wrapped`" chỉ cho thấy thiếu file thì CLI báo lỗi, không chạm cơ chế envelope. Đề xuất: sinh một data key mới, rồi dùng nó mở payload cũ. Lệnh sẽ gặp `InvalidTag` của AES-GCM, khớp Tự kiểm câu 3 và hộp ⏸ thứ hai.
- [nhỏ] §2.2 chọn Parameter Store hay Secrets Manager nhưng không có con số nào. Đề xuất: thêm giá (SM 0,40 USD/secret/tháng; PS Standard miễn phí, giới hạn 4 KB) và quota throughput của `GetParameter`, nối sang Bài 29 (cần tra lại).

**Bài 31 — Backup và diễn tập DR**
- [nhỏ] §4 — bài viết "Chọn sandbox đã bật hỗ trợ DynamoDB" mà không đưa lệnh kiểm. Đề xuất: `aws backup describe-region-settings --query ResourceTypeOptInPreference.DynamoDB`.
- [nhỏ] §4.3 — nếu vault không xoá được thì role cũng không bị xoá và bị bỏ lại. Đề xuất: in rõ lệnh dọn role còn lại.
- Về kỹ thuật và lab: đúng. Ca 105 nằm ngoài bản sao được tái hiện đúng, các mốc RPO/RTO ở §3 khớp.

**Bài 32 — Sự cố bill**
- [nên sửa] §2.1 — "Giữ cùng thước đo như Unblended cost … để tác động của credit không bị tính thành biến động". Chỉ chọn Unblended thì credit vẫn hiện thành dòng âm. Đề xuất: lọc Charge type = Usage (loại Credit/Refund).
- [nên sửa] §4.2 — lab không cho thấy báo cáo theo tag bỏ sót volume, chỉ bảo người học "Giải thích vì sao…". Đề xuất: thêm `aws resourcegroupstaggingapi get-resources --region us-east-2 --resource-type-filters ec2:volume` để thấy volume chưa từng gắn tag không có trong kết quả. Lệnh này chạm cơ chế §2.3.

**Bài 33 — Capstone serverless**
- [sai — giọng] Toàn bài là câu cụt kiểu ghi chú: §2.1 "ARN trỏ đúng lần vừa gửi; số lượt nhận trên queue có thể gộp…", §2.3 chỉ có 4 câu, đáp án Tự kiểm 1–2 câu. Đề xuất: viết lại §2.1–2.3 thành văn xuôi có lý lẽ, mỗi chặng một đoạn nói bài gốc nào sở hữu cơ chế. Độn được khoảng 2.500 ký tự chữ dưới trần 18.000.
- [nên sửa] §4.3/§4.4 — đường CI chỉ là lời văn: tạo role, policy `UpdateApp`, sửa workflow Bài 25. Khối dọn ghi "dùng khối dọn Bài 25 … thay thao tác gỡ policy", không phải lệnh chạy được. Đề xuất: hoặc đưa lệnh `create-role`/`put-role-policy`/`delete-role` đầy đủ, hoặc ghi rõ "đường CI là tuỳ chọn" và chỉ giữ đường CLI.
- [nhỏ] Hộp ⏸ thứ hai, phương án C ("Tăng timeout route") là phương án rơm. §2.1 "Như Bài 15 và Bài 22, Lambda sau gateway trả 202" gán nhầm: ở đây 202 là do handler tự trả, không phải async invoke.
- [nhỏ] Template — `ApiRole`/`AuditRole` không có quyền ghi Logs, nên khi 4.3 hết lượt chờ thì người học không đọc được log worker. Đề xuất: thêm `logs:CreateLogStream`/`PutLogEvents`, hoặc nói rõ lý do bỏ.

| Bài | Verdict |
|---|---|
| 26 | SỬA NHẸ (trọng số lệch, §2.2 dày thuật ngữ) |
| 27 | SỬA NHẸ (chờ subscription, phương án rơm) |
| 28 | SỬA NHẸ (giả định Glue `default`, thiếu kỳ vọng cho Event history) |
| 29 | SỬA NHẸ (lab chưa tái hiện burst) |
| 30 | SỬA NHẸ (phép thử envelope yếu) |
| 31 | OK (chỉ lỗi nhỏ) |
| 32 | SỬA NHẸ (credit/Unblended, thiếu phép thử Tagging API) |
| 33 | SỬA NẶNG (văn ghi chú, đường CI/dọn không chạy được) |

Brain: không áp dụng, vì đây là việc soát nội dung chứ không phải debug app Avada.