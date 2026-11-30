Tôi đã đọc đủ 8 bài (bỏ phần SVG), đối chiếu với brief, OUTLINE, bài mẫu 07 và bảng nguồn của bài 04 và 06. Mọi phép tính tôi đã tính lại bằng python3 và đều đúng: bài 02 (30 USD, 41–47 USD, 0,0005 USD), bài 04 (77,40 / 72,00 / 117,90 / 57,60 / 86,40), bài 05 (2.090 / 42 / 1.788), bài 06 (3 lần cấp phiên, dư 20 phút), bài 08 (0,000015 USD), bài 09 (123 / 251 / 39, tổng 0,2231 USD). Cả 17 wiki link đều có slug thật trong `web/data/lessons.ts`. Câu về GitHub immutable subject sau 15/07/2026 khớp với bản tải trong `hub-06-src/oidc-claims.html`.

**Bài 1 — hub-01-aws-la-api**
- [nhỏ] §4 — Tình huống mở bài là `DescribeInstances` trả danh sách rỗng, nhưng lab dùng `DescribeAvailabilityZones`, nên Region nào cũng trả dữ liệu và người học không thấy lại "0 máy". Đề xuất: thêm một lệnh `describe-instances --query 'length(Reservations)'` ở hai Region, hoặc nói rõ trong bài rằng lab chỉ so endpoint và signing scope.
- [nhỏ] §4.2 — Lab dùng `rg`, không phải máy nào cũng có. Đề xuất: thay bằng `grep -E` cho mọi người chạy được.
- [nhỏ] §2.1 — Đoạn "Region là... AZ là... Khi tạo máy... Một máy ở Virginia thuộc phạm vi khác." là chuỗi câu định nghĩa đặt cạnh nhau. Đoạn "Từ 'global' ở đây mô tả cách dịch vụ cung cấp API. Phạm vi tài nguyên vẫn cần đọc theo từng dịch vụ" thì trừu tượng. Đề xuất: gộp các câu và nối bằng "vì... nên...".
- Verdict: **SỬA NHẸ**

**Bài 2 — hub-02-dung-account-an-toan**
- [nên sửa] §2.1/§4.1 — Bài bảo dựng organization instance của Identity Center ngay trên account độc lập, nhưng không nói hệ quả: account đó trở thành management account. Trong khi đó §2.3 lại khuyên "Management account nằm ngoài phạm vi của SCP, nên đặt workload vào member account". Đề xuất: thêm một câu nói rõ hệ quả này, khuyên không chạy workload ở management account, và trỏ sang Bài 8.
- [nên sửa] §4.4 — Phần dọn dẹp chỉ là lời văn ("Dừng ghi và xoá trail tạm trước, rồi làm rỗng và xoá bucket"). Brief yêu cầu một khối dọn. Đề xuất: thêm `aws cloudtrail stop-logging` rồi `delete-trail --name hub02-trail-$SUFFIX`, sau đó `aws s3 rb s3://hub02-... --force`, và `aws budgets delete-budget` (có điều kiện).
- [nên sửa] §2.3 trùng với Bài 8 — Đoạn về phạm vi SCP và việc management account được miễn bị dạy lại ở Bài 8 §2.2. Phần permission set và assignment cũng được định nghĩa lại ở Bài 8 §2.3. Đề xuất: Bài 2 giữ `aws:RequestedRegion` và rút phần SCP còn 1–2 câu trỏ sang Bài 8; Bài 8 trỏ ngược về Bài 2 thay vì định nghĩa lại permission set.
- [nên sửa] §3 — Mô hình không nói lần cập nhật Budgets trước diễn ra lúc nào, nên con số "8–12 giờ" không biết tính từ mốc nào. Đề xuất: ghi "lần cập nhật trước lúc 09:00".
- [nhỏ] §4 — Bài 2 lại tự trỏ tới chính nó: "Đặt budget alarm theo bước 4.1 của **Bài 2**". Đề xuất sửa thành "Bước 4.1 dưới đây dựng budget trước khi tạo trail". Con số 100 PUT/giờ cho trail đa Region chưa có nhãn "Chưa đo", và giả định trail chỉ sống 1 giờ chưa được nói ra.
- [nặng — giọng] §2.1 và §4.2 là chuỗi mệnh lệnh cụt: "Tắt data events, Insights và CloudWatch Logs. Trail tạo trong Console là đa Region. Hoàn thành và xem mục trail..." Mật độ thuật ngữ ở §2.1–2.2 cao: hơn 12 khái niệm mới (permission set, organization/account instance, alternate contacts, actual/forecast, monitor/subscription, trail...). Câu "Account instance phục vụ ứng dụng được hỗ trợ trong phạm vi của nó." khó hiểu. Đề xuất: gom instance type, monitor và subscription vào một bảng nhỏ.
- Verdict: **SỬA NẶNG**

**Bài 3 — hub-03-cli-sdk-credential**
- Về kỹ thuật: đúng. Thứ tự chain của CLI đúng, `--profile` bỏ nguồn credential env còn `AWS_PROFILE` thì không, chuyện query áp theo từng trang khi dùng `--output text` đúng, `max_attempts` bằng 3 đúng, và chi tiết `defaultProvider` của Node v3 cũng đúng.
- [nhỏ] §2.2 — Câu "Endpoint là địa chỉ mà client gửi request đến" định nghĩa lại khái niệm Bài 1 đã dạy. Đề xuất: viết "như Bài 1" rồi đi thẳng vào phần override.
- [nhỏ] §1 — Mốc giờ 09:12 trùng y hệt với Bài 1 (xem thêm mục chung bên dưới).
- [nhỏ — giọng] §4.1: "Mở một shell Bash dành cho lab. Thư mục tạm làm home riêng... Dùng Linux hoặc macOS..." là chuỗi câu cụt.
- Verdict: **OK** (chỉ cần chỉnh nhẹ)

**Bài 4 — hub-04-mo-hinh-chi-phi**
- Về giá: khớp bảng nguồn 04.01–04.24 (NAT Ohio 0,045 USD/giờ và 0,045 USD/GB, IPv4 0,005 USD, egress 0,09 USD, S3 0,023 USD và 0,0004 USD).
- [nên sửa] §4.1/4.2 — Bài không đưa lệnh nào để tạo `estimate.py` và `broken.py`. Đề xuất: dùng `cat > estimate.py <<'EOF'` và `sed 's/(s3_traffic + .*\* D("0.045")/D("0")/' estimate.py > broken.py`.
- [nên sửa] §4.2 — Bài bảo "chọn dòng bất kỳ" rồi ngay sau lại bảo "chọn dòng xử lý NAT", trong khi lời giải mặc định là dòng NAT. Câu cuối "nhập thêm kịch bản `s3_traffic = 0` trong bản đối chứng đã đưa `remaining_free_out` về 100" không rõ đang sửa file nào. Đề xuất: bắt buộc chọn dòng NAT, và chỉ rõ bước cuối sửa `estimate.py`.
- [nhỏ] §2.2 — Hộp đoán trước về gateway endpoint (tiết kiệm 5,40 USD) lấn sang phần "tiết kiệm NAT bằng endpoint" mà OUTLINE giao cho Bài 10. Có thể chấp nhận vì bài đã trỏ sang Bài 10, nhưng nên giữ ngắn.
- [nhỏ — giọng] §2.3 trừu tượng và rào đón nhiều: "Dự toán lượt duyệt kỹ thuật cần biết lúc hoạt động thì đơn vị nào tăng."
- Verdict: **SỬA NHẸ**

**Bài 5 — hub-05-iam-danh-gia-policy**
- Về kỹ thuật: đúng. Phần cấp quyền cho ARN role so với ARN session khi có boundary, thứ tự Deny → RCP → SCP → resource → identity, ngữ nghĩa `IfExists` và toán tử phủ định khi thiếu key, và giới hạn 2.048 ký tự đều đúng. Bài này không mâu thuẫn với Bài 7 (Bài 7 trỏ về đây).
- [nên sửa] §4.1 — `OPERATOR_ARN` là giá trị phải điền tay, và với role Identity Center thì đường dẫn `/aws-reserved/sso.amazonaws.com/...` rất dễ bị điền sai. Khi đó `create-role` lỗi Invalid principal. Đề xuất tự suy ra: `RN=$(aws_admin sts get-caller-identity --query Arn --output text | cut -d/ -f2); OPERATOR_ARN=$(aws_admin iam get-role --role-name "$RN" --query Role.Arn --output text)`. Bài 6 có cùng vấn đề.
- [nhỏ] §4 — Lab không thực hành ý lõi của bài (đường cấp qua resource policy cho ARN session hay ARN role); lab chỉ thực hành boundary cộng Deny có điều kiện. Đề xuất: nói rõ phạm vi của lab trong một câu. Ngoài ra `WORK=$(mktemp -d)` thiếu tiền tố `hub05-`.
- [nên sửa — giọng] §2.1 định nghĩa sáu khái niệm trong hai đoạn: principal, request context, policy, statement, identity policy, resource policy. Đề xuất: bỏ principal (Bài 7 đã có) và gom phần còn lại vào một bảng nhỏ. §2.2 mở bằng chuỗi câu cụt: "Đó là **implicit deny**. ... Một Deny khớp đủ để quyết định từ chối."
- Verdict: **SỬA NHẸ**

**Bài 6 — hub-06-role-sts**
- Về kỹ thuật: đúng. Thời lượng phiên 900/3.600 giây, khoảng 1–12 giờ, role chaining tối đa 1 giờ, subject theo environment, `aud` là `sts.amazonaws.com`, và việc bắt buộc có `sub` đều có nguồn.
- [nên sửa] §4 — Khung lab gần như chép lại Bài 5: hàm `aws_source`/`aws_admin`, `read -r LAB_KEY...`, và cặp đối chứng `GetRole` thành công / `ListRoleTags` bị từ chối. Đề xuất: đổi phép đối chứng của Bài 6 thành `--duration-seconds 7200`, sẽ lỗi vì role mặc định có trần 1 giờ. Cách này vẫn 0 USD và gắn với §3.
- [nên sửa] §4.1 — Cùng lỗi `OPERATOR_ARN` như Bài 5, áp dụng cùng cách sửa.
- [nhỏ — giọng] §2.3: "Dòng đó cấp quyền đối với token ở GitHub. Nó không cấp quyền sửa tài nguyên AWS. Giá trị `sts.amazonaws.com`..." là chuỗi câu cụt.
- Verdict: **SỬA NHẸ**

**Bài 8 — hub-08-nhieu-account**
- Về kỹ thuật: đúng. Giới hạn 5 cấp OU, SCP áp cả root user của member và delegated admin, service-linked role được miễn, `RCPFullAWSAccess` không gỡ được, và SCP dạng allow-list phải có Allow ở mọi cấp.
- [nên sửa] §4.3 — `detach-policy` chỉ nằm trong `<details>` lời giải. Ai không mở lời giải thì `delete-policy` ở khối dọn sẽ lỗi, vì policy vẫn đang được gắn, và SCP Deny vẫn bám trên member. Đề xuất: lặp lại `detach-policy` ở đầu khối dọn.
- [nên sửa] Đoạn đoán trước ở đầu bài — Vế sau của đáp án B ("đặt giới hạn cho principal của prod ở cấp Organizations") không chặn được job dev; thứ bảo vệ là ranh giới account cộng trust policy ở prod. Đề xuất: sửa thành "...và thêm SCP ở OU Prod chặn `ec2:DeleteSnapshot` trừ role backup", để SCP có vai trò rõ trong câu chuyện.
- [nhỏ] §4.2 — Lệnh `create-policy   --name ...   --description` có những khoảng ba dấu cách, dấu hiệu đã mất dấu `\` xuống dòng. Đề xuất: tách lại thành nhiều dòng. Lab còn dùng `jq` mà không ghi vào phần chuẩn bị.
- [nhỏ] §3 — Phép đếm "4 hay 6 vị trí" khá gượng.
- Verdict: **SỬA NHẸ**

**Bài 9 — hub-09-vpc-tu-so-0**
- Về giá (us-east-1): t3.micro 0,0104 USD/giờ, gp3 0,08 USD/GB-tháng, mỗi lần Reachability Analyzer 0,10 USD, CloudWatch Logs 0,50 + 0,03 USD đều đúng (tôi kiểm bằng hiểu biết của mình, mức chắc chắn cao). Các ý về SG stateful, NACL stateless, `NODATA`/`SKIPDATA` và return path của Reachability Analyzer đều đúng.
- [nên sửa] §4.2 — Câu chuyện và hai câu Tự kiểm xoay quanh NACL chặn chiều trả lời, nhưng lab lại làm hỏng SG server. Bài cũng tự thừa nhận "Ca mở bài dùng NACL". Đề xuất: gắn một custom NACL vào subnet client, cho outbound TCP 8080 nhưng inbound chỉ cho 8080, thiếu dải 1024–65535. Cách này 0 USD, flow log ghi được REJECT cho chiều về, và sửa bằng cách thêm rule cho dải cổng tạm. Bản lab SG hiện tại có thể giữ làm biến thể phụ.
- [nhỏ] §4.1 — Subnet `10.40.0.0/24` đã được gọi là "public AZ A" trong kế hoạch ở §2.1, sang lab lại thành subnet client cô lập. Đề xuất: đổi sang `10.40.18.0/24` hoặc nói rõ đây là dải khác. Khối dọn là lời văn, thứ tự đúng nhưng nên kèm CLI. §2.1 còn định nghĩa lại AZ, Bài 1 đã có.
- Verdict: **SỬA NHẸ**

**Chung cho cả 8 bài**
- [nên sửa] Cả 8 bài đều mở bằng giờ: 7 bài viết "Lúc HH:MM," (Bài 2 viết "18:40 thứ Sáu"), và Bài 1 với Bài 3 cùng là 09:12. Đây là khuôn lặp cứng mà brief cấm. Đề xuất: đổi cách mở của ít nhất bốn bài, chẳng hạn bắt đầu bằng thông điệp lỗi, bằng hóa đơn, hoặc bằng lời một đồng nghiệp.

| Bài | Verdict |
|---|---|
| 01 | SỬA NHẸ |
| 02 | SỬA NẶNG |
| 03 | OK |
| 04 | SỬA NHẸ |
| 05 | SỬA NHẸ |
| 06 | SỬA NHẸ |
| 08 | SỬA NHẸ |
| 09 | SỬA NHẸ |

Brief này yêu cầu soát nội dung, không phải điều tra app Avada, nên tôi không tra brain. Brain: không áp dụng.