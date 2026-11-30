# Bài 4 — Mô hình chi phí

## 1. Tình huống

“Gửi 300 GB báo cáo sang đối tác mỗi tháng thì mình cần duyệt bao nhiêu tiền mạng?” trưởng nhóm hỏi khi xem thiết kế `partner-export`. Worker đã chạy trong private subnet và dùng một NAT Gateway để đi Internet. Bản dự toán ban đầu có 18 USD cho dữ liệu gửi ra và một dòng tiền giờ cho NAT, cùng các khoản IPv4 và S3. Khi rà lại sơ đồ, đội thấy worker còn đọc 120 GB từ S3 cùng Region qua NAT và nhận 20 GB phản hồi từ đối tác. Vì sao chỉ 200 GB chịu đơn giá egress mà phép tính NAT lại cần tới 440 GB?

## ⏸ Dừng lại — đoán trước

Trong kịch bản đó, bạn nhập bao nhiêu GB vào dòng xử lý dữ liệu của NAT?

- A. 200 GB vì đã trừ 100 GB Internet outbound miễn phí.
- B. 300 GB vì chỉ tính lượng file gửi đi.
- C. 440 GB vì NAT xử lý lưu lượng của cả hai luồng, theo cả chiều gửi và nhận.
- D. 320 GB vì lưu lượng cùng Region với S3 luôn được miễn phí qua NAT.

## 2. Cơ chế

### 2.1 Đổi thiết kế thành đơn vị tính tiền

Chọn **C**. NAT Gateway cho worker dùng địa chỉ riêng kết nối tới các đích bên ngoài subnet qua đường định tuyến đã chọn. Phí xử lý NAT đếm dữ liệu đi qua gateway, còn data transfer đo dữ liệu vượt qua ranh giới mà bảng giá quy định. Cùng một GB có thể đi qua gateway rồi ra Internet và xuất hiện trên cả hai dòng. Để tính trước, lấy sơ đồ đường đi và ghi lượng dữ liệu ở từng chặng, sau đó áp đơn giá tương ứng với Region của chặng đó.

Bắt đầu với thời gian. Một NAT Gateway được cấp phát và sẵn sàng suốt kỳ tính tiền vẫn có phí giờ khi job ngủ, vì đồng hồ phí giờ gắn với gateway. Một worker chạy theo lịch và một gateway để nguyên cả tháng sẽ có hai thời lượng khác nhau. Với NAT theo một AZ, ghi số gateway, số giờ từng gateway được cấp phát và quy tắc làm tròn giờ lẻ. Với NAT loại regional, kiểm tiếp số AZ được tính tiền. Một con số ghi đơn giản là “chạy 1 tháng” dễ bỏ sót cả số lượng lẫn vòng đời của tài nguyên. [Giá NAT theo loại](https://aws.amazon.com/vpc/pricing/)

Tiếp đến là thao tác. S3 Standard đếm các nhóm request đọc và ghi theo đơn giá riêng. Hai tháng có cùng 100 GB lưu trung bình vẫn có thể chênh tiền nếu tháng sau job đọc đi đọc lại dữ liệu. Đếm số lời gọi ở dịch vụ thay vì số lượt chạy job. Nếu một lượt job đọc 500 object bằng 500 lời gọi GET thì cần dự toán 500 GET cho lượt đó, rồi cộng các lời gọi thực sự phát sinh thêm. API trả danh sách và API tải nội dung cũng đi vào các nhóm thao tác khác nhau. [Giá lưu trữ và request của S3](https://aws.amazon.com/s3/pricing/)

Cuối cùng là đơn vị dữ liệu. Một cột GB-tháng mô tả dung lượng lưu theo thời gian. Nếu storage tăng dần, ghi dung lượng trung bình trong kỳ theo cách tính của dịch vụ, thay vì lấy dung lượng cuối tháng làm mặc định. Một cột GB lưu chuyển mô tả tổng dữ liệu trên một tuyến trong kỳ. Đọc lại 10 lần một file vẫn giữ nguyên dung lượng lưu của file, nhưng lượng dữ liệu đi qua tuyến tăng theo số lần đọc. Tách thêm GB xử lý khi dịch vụ có giá riêng cho dữ liệu qua nó.

| Dòng cần dự toán | Câu hỏi để lấy số lượng | Đơn vị |
|---|---|---|
| NAT được cấp phát | Có mấy gateway và mỗi cái tồn tại bao lâu? | Gateway-giờ |
| S3 GET | Mỗi lượt job tải bao nhiêu object và chạy bao nhiêu lượt? | 1.000 request |
| Dung lượng S3 Standard | Dung lượng lưu bình quân trong kỳ là bao nhiêu? | GB-tháng |
| NAT xử lý | Bao nhiêu GB đi qua nút NAT ở cả hai chiều? | GB xử lý |
| Internet egress | Bao nhiêu GB rời AWS ra Internet và phần nào vào bậc tính phí? | GB truyền |

> **Suy luận.** Ghi mỗi số lượng kèm nguồn của nó, như metric byte, nhật ký lượt chạy hoặc giả định “gateway tồn tại hết tháng”. Sau khi chạy thật, có thể sửa đúng dòng mà dữ liệu quan sát bác bỏ. Nếu chỉ giữ một tổng USD thì người kế tiếp phải dựng lại cả mô hình để biết giả định nào sai.

### 2.2 Đi theo byte để phân biệt NAT processing và egress

Worker trong ví dụ cùng AZ với NAT và dùng IP riêng trên đoạn giữa hai nút. S3 ở Ohio, cùng Region với worker. Phần đọc S3 chạy qua đường NAT đã giả định trong sơ đồ nên 120 GB vào phí xử lý NAT, gồm tổng request và dữ liệu về trên nhánh này. Đường tới đối tác ở Internet đi qua cùng nút NAT. Nó cộng 300 GB đi và 20 GB về vào phí xử lý. Dòng Internet outbound chỉ xét 300 GB đi. Giả sử còn nguyên 100 GB miễn phí cho tháng, bậc tính tiền đầu tiên áp vào 200 GB. Nếu một workload khác đã dùng hết mức miễn phí, 300 GB đi đều vào dòng trả tiền theo bậc tương ứng.

<svg viewBox="0 0 500 314" role="img" aria-labelledby="hub04-a-t hub04-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub04-a-t">Lượng byte qua NAT và qua biên Internet</title>
<desc id="hub04-a-d">Worker cùng AZ với NAT. Nhánh S3 cùng Region mang tổng 120 GB. Nhánh Internet có 300 GB đi và 20 GB về. Cả 440 GB qua NAT, còn chỉ 300 GB đi qua biên Internet theo chiều outbound.</desc>
<defs><marker id="hub04-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<rect x="14" y="12" width="350" height="284" rx="12" fill="#3b82f6" fill-opacity="0.13" stroke="currentColor" stroke-dasharray="5 4"/>
<text x="28" y="39">Ohio · us-east-2</text>
<g stroke="currentColor"><rect x="27" y="119" width="101" height="62" rx="8" fill="#3b82f6" fill-opacity="0.15"/><rect x="195" y="117" width="129" height="66" rx="8" fill="#f59e0b" fill-opacity="0.15"/><rect x="193" y="234" width="133" height="48" rx="8" fill="#10b981" fill-opacity="0.15"/><rect x="399" y="124" width="92" height="55" rx="8" fill="#8b5cf6" fill-opacity="0.15"/></g>
<g stroke="currentColor" fill="none"><g marker-start="url(#hub04-a-arr)" marker-end="url(#hub04-a-arr)"><path d="M132 151 H191"/><path d="M260 187 V230"/></g><g marker-end="url(#hub04-a-arr)"><path d="M328 136 H395"/><path d="M395 170 H328"/></g></g>
<g text-anchor="middle"><text x="77" y="147">Worker</text><text x="77" y="167">IP riêng</text><text x="259" y="147">NAT Gateway</text><text x="259" y="168">440 GB qua nút</text><text x="259" y="264">S3 Standard</text><text x="445" y="148">Đối tác</text><text x="445" y="167">Internet</text><text x="361" y="113">300 GB đi</text><text x="361" y="195">20 GB về</text></g>
<text x="30" y="208">Cùng AZ với NAT</text><text x="271" y="215">120 GB</text>
</svg>

Khi kiểm một luồng mới, hỏi cả nguồn, đích, chiều và tuyến. “S3 tải 120 GB” chưa cho thấy EC2 đọc cùng Region hay có client bên ngoài tải trực tiếp. Nếu một worker chuyển sang AZ khác mà tiếp tục dùng gateway cũ, riêng đoạn worker đến NAT có thể phát sinh thêm data transfer liên AZ. Nếu nhiều Region tham gia, tách từng cặp nguồn và đích rồi tra bảng của dịch vụ áp dụng. Giữ hai số 300 GB đi và 20 GB về trong dự toán để đổi giả định một chiều mà vẫn tính lại được phần xử lý.

> **Nguồn.** AWS minh hoạ Ohio với phí NAT theo giờ và theo GB. Ví dụ chuyển dữ liệu giữa EC2 và S3 cùng Region, NAT cùng AZ với EC2, không có phí transfer nhưng vẫn có phí xử lý. Ví dụ đi Internet cho thấy transfer outbound là một dòng bổ sung. Mức miễn phí 100 GB Internet outbound của AWS được gộp theo tháng trên các dịch vụ và Region đủ điều kiện, ngoại trừ Trung Quốc và GovCloud. Tra ngày 30/11/2026. [Ví dụ giá Amazon VPC](https://aws.amazon.com/vpc/pricing/) · [EC2 On-Demand — Data Transfer](https://aws.amazon.com/ec2/pricing/on-demand/#Data_Transfer)

#### ⏸ Dừng lại — đoán trước

Đội thêm gateway endpoint cho S3 và xác nhận cả 120 GB đã đi qua đường mới. Đối tác vẫn nhận file qua NAT. Dòng nào chắc chắn giảm trong mô hình này?

- A. Tiền xử lý NAT, do 120 GB thôi đi qua nó.
- B. Tiền giờ NAT, vì đã có endpoint trong VPC.
- C. Tiền egress của 300 GB gửi đối tác.
- D. Tiền GET của S3, vì các lời gọi đi trên mạng riêng.

Chọn **A**. Chỉ 320 GB còn qua NAT. Đối tác vẫn dùng NAT và S3 vẫn nhận số GET cũ. Xem **Bài 10 — Nối riêng tư** để dựng gateway endpoint và kiểm route. [Ví dụ Amazon VPC](https://aws.amazon.com/vpc/pricing/)

### 2.3 Dùng Calculator như bản đối chiếu đầu vào

AWS Pricing Calculator tạo dự toán từ Region và lượng dùng bạn nhập. Để đối chiếu, ghi trước từng dòng trên giấy hoặc trong bảng tính, rồi nhóm dịch vụ theo phạm vi dự toán. Ở đây phạm vi gồm NAT, địa chỉ IPv4 của NAT, Internet outbound và phần storage/GET của S3. Worker EC2 đã được dự toán ở hạng mục khác. Khi gom ngân sách tổng, cộng worker và chi phí đi kèm của nó như EBS, cùng các hạng mục thực tế khác. Nếu một dịch vụ được nhập để lấy giá transfer, kiểm phần tóm tắt để biết bạn có vô tình thêm cả compute lần nữa hay không.

Xem chi tiết từng dịch vụ trong estimate trước khi nhìn tổng. Một cột ghi 2.000.000 request mà biểu mẫu có đơn vị nghìn thì nhập 2.000 theo đơn vị của biểu mẫu. Mốc một tháng trong Calculator thường là 730 giờ với chế độ chạy cả tháng. Nếu ước lượng cho tháng lịch hoặc một tài nguyên chạy theo lịch riêng, hãy ghi số giờ dùng và kiểm đầu ra. Điều này giúp phân biệt sai khác do mô hình hoặc do biểu mẫu. [Cách tạo dự toán](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/create-configure-estimate.html) · [Giả định của AWS Pricing Calculator](https://aws.amazon.com/calculator/calculator-assumptions/)

Ghi phần miễn phí thành một đầu vào riêng. Ví dụ, 100 GB miễn phí còn lại làm giảm dòng egress, còn 440 GB qua NAT vẫn giữ nguyên. Khi tài khoản dùng chung phần miễn phí với job khác, chỉ cần cập nhật số GB còn lại để tính lại. Nếu Calculator trả tổng khác bảng tay, tìm dòng lệch, so Region, đơn vị và lượng dùng, rồi mới quyết định có sửa bảng tay hay tách một điều chỉnh riêng. [Phạm vi và tính năng của AWS Pricing Calculator](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html)

## 3. Con số và một phép tính thử

Dùng giá niêm yết tại Ohio tra ngày **30/11/2026**. Giả định một NAT công khai theo AZ, một IPv4 công khai cho nó, hoạt động 730 giờ. S3 Standard có 100 GB-tháng ở bậc đầu và 2.000.000 GET. Tính phần S3 lưu và đọc trong phạm vi này. Phần ghi báo cáo hoặc dịch vụ của đối tác nằm ở dự toán riêng. Internet outbound nằm trong bậc có giá 0,09 USD/GB sau phần miễn phí và account còn nguyên 100 GB miễn phí trong kỳ. [Amazon VPC pricing](https://aws.amazon.com/vpc/pricing/) · [Amazon S3 — bảng giá Ohio](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-2/index.json) · [Amazon EC2 — Data Transfer](https://aws.amazon.com/ec2/pricing/on-demand/#Data_Transfer)

```text
NAT giờ           730 giờ × 0,045 USD/giờ                = 32,85 USD
IPv4 công khai    730 giờ × 0,005 USD/giờ                =  3,65 USD
NAT xử lý         (120 + 300 + 20) GB × 0,045 USD/GB     = 19,80 USD
Internet outbound (300 − 100) GB × 0,09 USD/GB          = 18,00 USD
S3 Standard lưu   100 GB-tháng × 0,023 USD/GB-tháng      =  2,30 USD
S3 GET            (2.000.000 / 1.000) × 0,0004 USD       =  0,80 USD
                                                        -----------
Tổng các dòng trong phạm vi                             = 77,40 USD
```

Đưa S3 qua gateway endpoint giảm 120 × 0,045 = **5,40 USD** tiền xử lý. Bốn dòng tiền giờ, IPv4, egress và storage giữ nguyên, cùng với phí GET. Tổng mới là **72,00 USD**. Nếu lưu lượng gửi đối tác tăng gấp đôi từ 300 lên 600 GB, giữ tuyến ban đầu và các đầu vào còn lại, 300 GB tăng thêm chịu hai khoản. Phí xử lý tăng 13,50 USD và phí egress tăng 27,00 USD. Dự toán tăng **40,50 USD**, lên **117,90 USD**. Hai phép thay một đầu vào cho phép nhìn ngay dòng nào nhạy với quyết định thiết kế.

<svg viewBox="0 0 500 259" role="img" aria-labelledby="hub04-b-t hub04-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub04-b-t">Dự toán khi đổi đường S3 hoặc tăng outbound</title>
<desc id="hub04-b-d">Thanh chồng biểu diễn bằng độ dài. Phần phí giờ và S3 là 39,60 USD ở cả ba kịch bản. NAT xử lý giảm với endpoint S3, còn NAT xử lý và egress cùng tăng khi gửi gấp đôi.</desc>
<g fill="none" stroke="currentColor" stroke-opacity="0.2"><path d="M37 36 V204 M137 36 V204 M237 36 V204 M337 36 V204 M437 36 V204 M37 204 H437"/></g>
<g stroke="currentColor" stroke-width="0.8"><g fill="#3b82f6" fill-opacity="0.16"><rect x="37" y="47" width="132" height="22"/><rect x="37" y="104" width="132" height="22"/><rect x="37" y="161" width="132" height="22"/></g><g fill="#f59e0b" fill-opacity="0.16"><rect x="169" y="47" width="66" height="22"/><rect x="169" y="104" width="48" height="22"/><rect x="169" y="161" width="111" height="22"/></g><g fill="#8b5cf6" fill-opacity="0.16"><rect x="235" y="47" width="60" height="22"/><rect x="217" y="104" width="60" height="22"/><rect x="280" y="161" width="150" height="22"/></g></g>
<text x="37" y="28">Tuyến ban đầu</text><text x="303" y="64">77,40</text><text x="37" y="91">Có endpoint S3</text><text x="285" y="121">72,00</text><text x="37" y="148">Tuyến ban đầu · gửi 600 GB</text><text x="437" y="178">117,90</text>
<g text-anchor="middle"><text x="37" y="223">0</text><text x="137" y="223">30</text><text x="237" y="223">60</text><text x="337" y="223">90</text><text x="443" y="223">120 USD</text></g>
<g stroke="currentColor" stroke-width="0.8" fill-opacity="0.16"><rect x="37" y="237" width="13" height="13" fill="#3b82f6"/><rect x="174" y="237" width="13" height="13" fill="#f59e0b"/><rect x="310" y="237" width="13" height="13" fill="#8b5cf6"/></g>
<text x="55" y="249">Giờ và S3</text><text x="192" y="249">NAT xử lý</text><text x="329" y="249">Internet outbound</text>
</svg>

> **Chưa đo.** Các lượng dùng đến từ kịch bản dự toán, kể cả giả định 20 GB chiều về. Khi có lượt chạy mẫu, đo GB theo chiều và đối chiếu lượng xử lý tại NAT. Đừng cộng tổng byte tại cả hai phía của gateway, vì đó có thể là hai phép đo cùng một luồng. Ghi luôn account nào cùng dùng mức miễn phí outbound để biết điều chỉnh 100 GB còn hợp lệ đến đâu.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn** trước khi áp dự toán vào account. Lab mất khoảng 20–30 phút và có chi phí AWS **0 USD**. Dùng bản AWS Pricing Calculator công khai miễn phí theo tài liệu tra ngày 30/11/2026 và Python 3 chạy cục bộ, nên `1 bản dự toán × 0 USD + 0 tài nguyên × đơn giá = 0 USD`. [Giá sử dụng AWS Pricing Calculator](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html)

### 4.1 Dựng bản tính tay rồi đối chiếu từng dịch vụ

Mở bản công khai của Calculator, chọn **Create estimate**, rồi thêm Amazon VPC ở Ohio. Dùng dữ kiện một NAT theo AZ chạy 730 giờ, 440 GB xử lý và một public IPv4 dùng suốt kỳ. Thêm Amazon S3 ở Ohio, chọn Standard với 100 GB lưu trong tháng và 2.000.000 GET. Dùng chi tiết ước tính để so phí giờ, phí xử lý và phí S3. Nếu biểu mẫu gộp hoặc tách phí IPv4, ghi lại dòng nào đã mang 3,65 USD. Giữ phần Internet outbound trên bảng tay để biểu diễn chính xác giả định 100 GB miễn phí còn lại. Sau khi tính 18 USD, thử một dòng điều chỉnh khi account đã dùng hết phần miễn phí. [AWS Pricing Calculator](https://calculator.aws/) · [Hướng dẫn thao tác](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/getting-started.html)

Ghi các đầu vào cạnh tổng giá. Chạy khối sau trong Bash để tạo thư mục tạm và ghi `estimate.py`. Python dùng số thập phân để phép tính tiền giữ đúng phần lẻ.

```bash
LAB_DIR=$(mktemp -d "${TMPDIR:-/tmp}/hub04-XXXXXXXX") &&
  cat > "$LAB_DIR/estimate.py" <<'PYTHON' && python3 "$LAB_DIR/estimate.py"
from decimal import Decimal as D

hours, s3_traffic, internet_out, internet_in = 730, 120, 300, 20
remaining_free_out = 100
rows = {
    "nat_hours": hours * D("0.045"),
    "ipv4_hours": hours * D("0.005"),
    "nat_processing": (s3_traffic + internet_out + internet_in) * D("0.045"),
    "internet_out": max(0, internet_out - remaining_free_out) * D("0.09"),
    "s3_storage": 100 * D("0.023"),
    "s3_get": D(2_000_000) / 1_000 * D("0.0004"),
}
for name, usd in rows.items():
    print(f"{name:16} {usd:7.2f} USD")
print(f"total            {sum(rows.values()):7.2f} USD")
PYTHON
```

Đối chiếu tổng 77,40 USD trước khi sang bước sau. Dòng S3 GET giữ phần lẻ nếu số request không chia hết cho 1.000, vì đơn giá trên 1.000 request được quy về từng lời gọi.

### 4.2 Gài một lỗi nhập và lần theo chênh lệch

Tạo `broken.py` từ bản đúng bằng cách đặt riêng dòng phí xử lý NAT về 0, đúng khoản mà dự toán mở bài bỏ sót. Đối chiếu số tiền chênh rồi giải thích bằng số lượng GB và đơn giá. Trong Calculator, nhập 0 GB xử lý và giữ số gateway cùng số giờ để cô lập cùng khoản phí.

```bash
sed 's/(s3_traffic + internet_out + internet_in) \* D("0.045")/D("0")/' \
  "$LAB_DIR/estimate.py" > "$LAB_DIR/broken.py"
python3 "$LAB_DIR/broken.py"
```

Tự khôi phục đầu vào bằng cách đánh dấu các nhánh trên sơ đồ. Mỗi nhánh cần có nhãn giờ hoặc GB và hướng truyền. Với trường hợp NAT, phải giải thích tại sao lượng dùng ở dòng mất đi lại khác lượng outbound được tính phí. So dòng dữ liệu trước và sau khi sửa để xác nhận phần miễn phí của egress không bị dùng nhầm cho NAT.

<details>
<summary>Mở sau khi đã tìm được dòng làm tổng lệch</summary>

Bỏ dòng NAT processing làm tổng giảm từ 77,40 xuống **57,60 USD**. Chênh 19,80 USD tương ứng `19,80 / 0,045 = 440 GB`. Chạy lại `python3 "$LAB_DIR/estimate.py"` và nhập lại 440 GB vào mục xử lý NAT. Tiếp theo, thử `remaining_free_out = 0` trên đầu vào lấy từ chính bản đúng. Khi đó egress là 27,00 USD và tổng đạt 86,40 USD, vì 100 GB mất phần miễn phí cộng thêm 9,00 USD. So báo cáo theo từng dòng để thấy phí NAT giữ nguyên.

```bash
sed 's/^remaining_free_out = 100$/remaining_free_out = 0/' \
  "$LAB_DIR/estimate.py" | python3
```

</details>

Lấy lại `estimate.py` ban đầu với 100 GB miễn phí để thử tuyến S3 mới. Khối lệnh đưa `s3_traffic` về 0 cho lần chạy này. Kết quả **72,00 USD** giữ lại phí storage và GET. Đóng bản dự toán công khai sau khi đối chiếu. Chạy khối dọn để xoá hai file đã tạo và thư mục rỗng.

```bash
sed 's/= 730, 120, 300, 20$/= 730, 0, 300, 20/' \
  "$LAB_DIR/estimate.py" | python3
```

```bash
rm -f "${LAB_DIR:?}/estimate.py" "$LAB_DIR/broken.py"
rmdir "$LAB_DIR"
```

## 5. Tự kiểm

**1. Vì sao tháng không chạy job vẫn có tiền NAT?**

<details>
<summary>Đáp án</summary>

Phí giờ phát sinh vì gateway còn được cấp phát. Lưu lượng bằng 0 làm phí xử lý bằng 0 trong kịch bản đó. Kiểm vòng đời gateway và địa chỉ IPv4 gắn với nó để biết các dòng phí giờ phát sinh bao lâu.

</details>

**2. Vì sao 300 GB gửi ra ngoài có thể xuất hiện trên hai dòng dự toán?**

<details>
<summary>Đáp án</summary>

Byte được NAT xử lý khi đi qua gateway và được tính Internet outbound khi rời AWS theo tuyến đó. Dòng xử lý tính cả 300 GB cùng các luồng qua NAT khác. Dòng outbound áp mức miễn phí và bậc giá của riêng nó.

</details>

**3. Vì sao chi phí GET không giảm khi chuyển đường S3 sang gateway endpoint?**

<details>
<summary>Đáp án</summary>

Dịch vụ S3 vẫn nhận cùng số lời gọi GET cho cùng bộ dữ liệu. Chỉ đường đi đổi. Phí xử lý NAT giảm vì nhánh này rời NAT, còn đơn vị tính request của S3 giữ nguyên.

</details>

**Ôn lại — Bài 3. Vì sao trước khi lấy số liệu từ CLI cho dự toán, bạn kiểm `GetCallerIdentity` với cùng profile và endpoint dự kiến?**

<details>
<summary>Đáp án</summary>

Shell có thể mang credential phiên khác và endpoint cấu hình có thể hướng lệnh đến nơi khác. Phản hồi STS từ endpoint AWS giúp đối chiếu account và ARN thật sự ký request. Chốt thêm Region của luồng số liệu để dự toán dùng đúng bảng giá.

</details>

## 6. Đi sâu

- [[08-billing]] — Đọc khi cần biết hoá đơn, budget và các công cụ nhìn lại lượng dùng sau khi đã lập dự toán.
- [[19-cost-optimization]] — Đọc khi đã có số liệu thực tế và cần đánh giá lựa chọn giảm giá cho compute, lưu trữ và mạng.
- [[ch4-03-db-network-cost]] — Đọc khi mô hình bắt đầu có dữ liệu qua nhiều AZ hoặc Region và cần bóc chi phí theo từng tuyến.

→ **Bài 5 — IAM đánh giá policy thế nào** — Khi sơ đồ đã có đường gọi và dự toán, bước tiếp theo là kiểm danh tính nào được phép sử dụng từng đường gọi đó.
