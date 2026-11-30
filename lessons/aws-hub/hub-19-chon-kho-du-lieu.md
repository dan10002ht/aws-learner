# Bài 19 — Chọn kho dữ liệu và cache

## 1. Tình huống

Cùng tuyến xe buýt `north`, trang quản lý chỉ hành khách ra cổng C còn bảng xem trước của nhà ga vẫn chỉ cổng A. Nhân viên vừa lưu thay đổi vì cổng A đóng để sửa đường. Lượt đọc trực tiếp bản quy tắc của tuyến trả C. Trang xem trước đã lưu A trong cache với TTL 5 phút. Luồng cập nhật cần làm gì để lượt xem trước sau đó dùng dữ liệu vừa lưu?

## ⏸ Dừng lại — đoán trước

Bạn sẽ sửa ở đâu nếu bản quy tắc ở nguồn đã là C, còn cache vẫn giữ A?

- A. Sau khi ghi thành công vào nguồn, xóa khóa cache của bản xem trước để lượt đọc sau lấy lại dữ liệu.
- B. Đổi kho chứa lịch PDF từ S3 sang một filesystem dùng chung.
- C. Tăng TTL để lượt xem trước ít phải đọc nguồn hơn.

## 2. Cơ chế

### 2.1 Chọn kho từ thao tác mà ứng dụng cần

Chọn **A**. Trang quản lý đã lưu C nhưng đường ghi chưa bỏ bản sao A. Để quyết định phần nào có thể lưu cache, trước tiên xác định kho nào giữ bản chính và mỗi bên truy cập dữ liệu theo cách nào.

Nếu ứng dụng tải đối tượng qua API theo key, như lịch chạy PDF đã công bố, chọn S3. Mỗi bản lịch có key riêng để đường dẫn đã phát vẫn trỏ về đúng bản. Xem **Bài 16 — S3 thực chiến** để chọn cách giữ các phiên bản.

Nếu công cụ dựng lịch cần filesystem, xem ai mở file. EBS cung cấp thiết bị khối cho worker EC2 cùng AZ để đặt filesystem và ghi file tạm. Chọn EFS khi các worker Linux phải mở chung một cây thư mục qua NFS.

Với bản ghi nghiệp vụ, xem các dữ liệu nào phải được kiểm và sửa cùng nhau. Ví dụ điều phối cần kiểm xe, sức chứa và lịch của tài xế, rồi lưu phân công trong một giao dịch SQL. RDS phù hợp khi mô hình quan hệ, ràng buộc và truy vấn theo nhiều chiều là phần chính của bài toán. Xem **Bài 17 — Vận hành RDS/Aurora** để lập kế hoạch vận hành kho này.

Với bản quy tắc chỉ tra theo mã tuyến, DynamoDB có thể gom các trường luôn được đọc cùng nhau vào một item. Ghi lại các đường đọc ngay khi chọn schema theo **Bài 18 — DynamoDB theo access pattern**. DynamoDB cũng hỗ trợ giao dịch nhiều item, còn ca điều phối ở đây cần cả truy vấn quan hệ lẫn giao dịch SQL.

| Thứ ứng dụng chạm | Câu hỏi phân nhánh | Kho trong ví dụ |
|---|---|---|
| lịch PDF đã công bố | Đã có key để tải qua API đối tượng? | S3 |
| File mà phần mềm render mở | Một worker cần thiết bị khối, hay một đội worker cần chung cây thư mục? | EBS hoặc EFS |
| Bản ghi nghiệp vụ | Cần truy vấn và ràng buộc quan hệ, hay đã biết khóa của các đường đọc chính? | RDS hoặc DynamoDB |

> **Nguồn.** S3 cung cấp bucket và object. EBS cung cấp volume dạng block, EFS cung cấp filesystem qua NFS. Các lựa chọn ở đây dựa vào kiểu truy cập trong ví dụ. [S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) · [EBS](https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html) · [EFS](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html) · [RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html)

<svg viewBox="0 0 480 346" role="img" aria-labelledby="hub19-a-t hub19-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub19-a-t">Chọn kho theo giao diện và truy vấn</title>
<desc id="hub19-a-d">Đối tượng có key đi tới S3. Nhánh filesystem rẽ thành EBS với thiết bị khối và EFS với cây thư mục chung. Nhánh bản ghi rẽ thành RDS với mô hình quan hệ và DynamoDB với đường đọc đã biết.</desc>
<defs><marker id="hub19-a-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<rect x="122" y="15" width="236" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="41" text-anchor="middle">Ứng dụng truy cập gì?</text>
<path d="M240 57 V84 H65 V105" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<path d="M240 57 V105" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<path d="M240 84 H385 V105" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<rect x="10" y="108" width="110" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="65" y="134" text-anchor="middle">Đối tượng</text>
<rect x="170" y="108" width="140" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="134" text-anchor="middle">Filesystem</text>
<rect x="324" y="108" width="132" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="390" y="134" text-anchor="middle">Bản ghi</text>
<path d="M65 150 V190" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<path d="M240 150 V178 H155 V230" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<path d="M240 150 V230" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<path d="M385 150 V178 H339 V230" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<path d="M385 178 H436 V230" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-a-arrow)"/>
<rect x="21" y="193" width="88" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="65" y="219" text-anchor="middle">S3</text>
<rect x="115" y="233" width="80" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="155" y="259" text-anchor="middle">EBS</text>
<rect x="200" y="233" width="80" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="259" text-anchor="middle">EFS</text>
<rect x="299" y="233" width="80" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="339" y="259" text-anchor="middle">RDS</text>
<rect x="385" y="233" width="93" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="431.5" y="259" text-anchor="middle">DynamoDB</text>
<text x="65" y="255" text-anchor="middle">Theo key</text>
<text x="155" y="302" text-anchor="middle">Thiết bị</text>
<text x="155" y="324" text-anchor="middle">khối</text>
<text x="240" y="302" text-anchor="middle">Cây file</text>
<text x="240" y="324" text-anchor="middle">dùng chung</text>
<text x="339" y="302" text-anchor="middle">Truy vấn</text>
<text x="339" y="324" text-anchor="middle">quan hệ</text>
<text x="432" y="302" text-anchor="middle">Đường đọc</text>
<text x="432" y="324" text-anchor="middle">biết trước</text>
</svg>

### 2.2 Đặt cache ở đường đọc đã có nguồn chính

Với **cache-aside**, ứng dụng hỏi cache trước. Nếu có giá trị thì dùng ngay, gọi là **hit**. Nếu thiếu giá trị, gọi là **miss**, ứng dụng đọc nguồn rồi lưu lại với thời gian sống (**TTL**). Đặt key theo đầu vào quyết định nội dung, như `preview:north`, và thêm mã nhà ga nếu nhiều ga dùng chung cache nhưng hiển thị quy tắc khác nhau.

Với ElastiCache chạy theo node, ứng dụng kết nối endpoint riêng qua VPC của cache hoặc qua mạng có đường riêng tới VPC đó. Trong cùng VPC, cho security group của cache nhận TCP 6379 mặc định của Valkey từ security group ứng dụng. [ElastiCache — truy cập từ VPC](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/elasticache-vpc-accessing.html)

Chọn cách đọc theo hậu quả của dữ liệu cũ. Route xem trước có thể chấp nhận một khoảng lệch đã thỏa thuận để giảm tải. Bước công bố lịch hoặc đổi cổng lên xe phải dùng phiên bản quy tắc hiện hành đã kiểm ở nguồn, hoặc một phiên bản cụ thể được chốt trong hồ sơ phát hành. Đặt mốc bắt đầu đo lệch từ lúc ghi nguồn thành công, kèm phiên bản trả ra trên hai đường đọc. Nếu đường xem trước trễ quá mốc, người trực cần phân biệt cache hit, miss đọc bản chính và lỗi xóa cache.

> **Nguồn.** Trong cache-aside, code ứng dụng chịu trách nhiệm đi lấy dữ liệu khi không có trong cache. AWS Well-Architected đề xuất chọn TTL, invalidation theo sự kiện hoặc theo phiên bản tùy yêu cầu về độ mới và tải vào nguồn. [Caching patterns](https://docs.aws.amazon.com/whitepapers/latest/database-caching-strategies-using-redis/caching-patterns.html) · [AWS Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf03-bp05.html) · [ElastiCache](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html)

#### ⏸ Dừng lại — đoán trước

Reader vừa miss và đã đọc A. Trước khi reader kịp lưu A vào cache, writer ghi C rồi xóa khóa. Reader chạy tiếp và lưu A với TTL mới. Lượt xem trước sau đó thấy gì?

- A. Thấy C vì lệnh xóa sau khi ghi tự hủy lượt fill đang chạy.
- B. Có thể thấy A vì reader đã giữ A và ghi nó vào cache sau lệnh xóa.
- C. Thấy C vì lần đọc nguồn dùng nhất quán mạnh và giá trị A được kiểm lại khi lưu vào cache.

### 2.3 Xóa đúng khóa, rồi xét lượt đọc chạy chồng

Chọn **B**. Hai lệnh `DEL` và `SET` chạy ở cache theo thứ tự tới cache. Lượt đọc nguồn đã hoàn thành trước lần cập nhật, nên đến khi nó `SET`, dữ liệu A vẫn còn trong tay reader. Đây là lý do một lần `DEL` sau khi ghi giải quyết lỗi ở ca mở bài khi các lượt tuần tự, còn đường đọc đòi độ mới cao phải xử lý thêm trường hợp chạy chồng.

<step-flow>
<svg viewBox="0 0 480 327" role="img" aria-labelledby="hub19-b-t hub19-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub19-b-t">Reader cũ có thể lấp lại cache</title>
<desc id="hub19-b-d">Theo thời gian từ trên xuống, reader lấy A từ nguồn, writer lưu C và xóa cache, reader ghi A trở lại.</desc>
<defs><marker id="hub19-b-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<text x="69" y="25" text-anchor="middle">Reader</text>
<text x="183" y="25" text-anchor="middle">Writer</text>
<text x="300" y="25" text-anchor="middle">Nguồn</text>
<text x="413" y="25" text-anchor="middle">Cache</text>
<path d="M69 37V310 M183 37V310 M300 37V310 M413 37V310" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="4 5"/>
<g data-step="1"><path d="M69 84 H298" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-b-arrow)"/><text x="183" y="73" text-anchor="middle">Đọc do cache miss</text><path d="M300 113 H71" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-b-arrow)"/><text x="183" y="103" text-anchor="middle">A</text></g>
<g data-step="2"><path d="M183 163 H298" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-b-arrow)"/><text x="240" y="151" text-anchor="middle">Ghi C</text><path d="M183 212 H411" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-b-arrow)"/><text x="298" y="199" text-anchor="middle">DEL</text></g>
<g data-step="3"><path d="M69 271 H411" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub19-b-arrow)"/><text x="240" y="259" text-anchor="middle">SET A với TTL mới</text><rect x="382" y="281" width="62" height="34" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="413" y="304" text-anchor="middle">A</text></g>
</svg>
<step-note data-step="1">Reader giữ A trong bộ nhớ trước khi ghi cache.</step-note>
<step-note data-step="2">Writer bỏ bản sao sau khi nguồn đã lưu C.</step-note>
<step-note data-step="3">Cache nhận bản cũ vì lệnh lưu đến sau lệnh xóa.</step-note>
</step-flow>

Nếu xóa khóa trước khi ghi nguồn, ngay cả reader bắt đầu sau lệnh xóa cũng có thể miss, lấy A, rồi fill A. Vì vậy thứ tự cho lỗi đang xét là ghi nguồn, xác nhận ghi thành công, rồi xóa khóa cache bị ảnh hưởng. Với hai nơi lưu, cũng có tình huống ghi nguồn xong nhưng lời gọi `DEL` timeout. Log cả mã tuyến, phiên bản mới và kết quả invalidation. Retry theo khóa và theo dõi TTL để thấy cache tự hết hạn khi đường xóa bị gián đoạn. Với nhóm dữ liệu cần đảm bảo gửi lại, lưu yêu cầu invalidation bền cùng thay đổi nghiệp vụ hoặc lấy từ một luồng thay đổi phù hợp.

Một cách tránh reader cũ lấp lại **khóa hiện hành** là dùng khóa theo phiên bản, chẳng hạn `preview:north:v42`. Consumer phải lấy phiên bản hiện hành từ đường có cam kết độ mới phù hợp. Reader đã mang v41 chỉ fill được key v41. Cách này phù hợp nếu phép dựng bản xem trước tốn tài nguyên và ta đã có phiên bản từ request, hoặc việc hỏi phiên bản nhẹ hơn dựng bản xem trước. Nếu phải hỏi nguồn cho mỗi request chỉ để tìm phiên bản, tính lại tải đã tiết kiệm. TTL vẫn cần để các khóa phiên bản cũ tự hết hạn.

> **Suy luận.** Với màn xem trước, xóa sau khi ghi và TTL ngắn có thể đủ nếu sản phẩm chấp nhận lệch tạm thời. Phép đo hữu ích là số giây từ lúc nguồn xác nhận phiên bản mới tới lúc hai đường đọc cùng trả phiên bản đó. Với tác vụ chốt cổng lên xe, xác minh lại ở nguồn ngay cả khi cache theo phiên bản. [Khuyến nghị invalidation của AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf03-bp05.html)

## 3. Con số và một phép tính thử

Giá tra ngày 30/11/2026 tại `us-east-1`. DynamoDB Standard on-demand tính 0,125 USD mỗi triệu đơn vị đọc. Một lượt `GetItem` nhất quán mạnh cho item đến 4 KB dùng một đơn vị. Với một triệu lượt xem trước và hit rate 95%, giả sử mỗi miss đọc nguồn một lần. So tiền đọc tiết kiệm với tiền một node `cache.t4g.micro` chạy Valkey on-demand, mức 0,0128 USD/giờ và là node Valkey có đơn giá thấp nhất trong bảng giá Region này. [Giá DynamoDB](https://aws.amazon.com/dynamodb/pricing/) · [Đơn vị đọc DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/read-write-operations.html) · [Giá ElastiCache](https://aws.amazon.com/elasticache/pricing/) · [AWS Price List, us-east-1](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonElastiCache/current/us-east-1/index.json)

```text
Số lần đọc nguồn khi có cache = 1.000.000 × (1 − 0,95) = 50.000
Phí đọc trước và sau          = 0,125 USD và 0,00625 USD
Tiền đọc giảm                 = 0,11875 USD/tháng
Tiền một node chạy 730 giờ    = 730 × 0,0128 = 9,344 USD/tháng
Tổng phí tăng thêm            = 9,344 − 0,11875 ≈ 9,23 USD/tháng
```

> **Suy luận.** Trong cấu hình một node, tiền đọc giảm chỉ bù được một phần nhỏ tiền node, trước chi phí truyền dữ liệu hoặc node dự phòng. Ở mức tải này, chỉ cân nhắc cache nếu cần giảm độ trễ hoặc tải đỉnh vào nguồn. Hit rate 95% là giả định. Khi đo, lấy p95 của hit và miss cùng tải nguồn lúc cache lạnh.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dùng Bash, AWS CLI v2 và Docker. Tạo bảng DynamoDB Standard on-demand thật ở `us-east-1` làm nguồn, rồi chạy Valkey cục bộ để thực hành thao tác dữ liệu giống ứng dụng gọi ElastiCache cho ca cache-aside. Valkey chạy trong container không mở port, để thực hành invalidation mà không cần dựng EC2 trong VPC hoặc trả phí node ElastiCache theo giờ. Theo giá 30/11/2026, dự trù 10 đơn vị ghi, 20 đơn vị đọc và dưới 0,001 GB trong một giờ. Tổng `(10 × 0,625 + 20 × 0,125) / 1.000.000 + 0,001 × 0,25 / 730 ≈ 0,000009 USD` trước tín dụng. Dành 20–30 phút, tính cả thời gian tải image lần đầu. [Giá DynamoDB](https://aws.amazon.com/dynamodb/pricing/)

### 4.1 Làm nóng cache từ nguồn

Thay `sandbox` bằng profile của bạn. Profile cần quyền tạo, đọc, sửa, xóa bảng lab và kiểm danh tính. Chỉ tạo sau khi đã nhận ra account và ARN dành cho thực hành.

```bash
export AWS_PROFILE=sandbox AWS_DEFAULT_REGION=us-east-1 AWS_REGION=us-east-1
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
aws sts get-caller-identity
```

```bash
LAB="hub19-preview-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
docker run -d --name "$LAB" --network none valkey/valkey:8-alpine &&
aws dynamodb create-table --table-name "$LAB" --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=route,AttributeType=S \
  --key-schema AttributeName=route,KeyType=HASH --query TableDescription.TableStatus &&
aws dynamodb wait table-exists --table-name "$LAB"
```

Dùng cùng bảng làm nguồn cho cả đường xem trước lẫn đường quản lý. `read_source` đọc mạnh, vì lab cần phân biệt chính xác bản đã lưu với bản ở cache. `preview` in đường đi cạnh giá trị để bạn quan sát giá trị đến từ đâu. Cache dùng chuỗi vùng không rỗng, nên chuỗi rỗng dành cho miss. Trong ứng dụng, lỗi gọi cache cần đường xử lý riêng với một miss.

```bash
KEY='{"route":{"S":"north"}}'
CACHE_KEY=preview:north
aws dynamodb put-item --table-name "$LAB" \
  --item '{"route":{"S":"north"},"zone":{"S":"A"}}'

cache() {
  docker exec "$LAB" valkey-cli -e "$@"
}
read_source() {
  aws dynamodb get-item --table-name "$LAB" --key "$KEY" \
    --consistent-read --query 'Item.zone.S' --output text
}
preview() {
  local zone
  zone=$(cache --raw GET "$CACHE_KEY") || return
  if [ -n "$zone" ]; then
    printf 'cache hit: %s\n' "$zone"
    return
  fi
  zone=$(read_source) || return
  cache SET "$CACHE_KEY" "$zone" EX 300 && printf 'source: %s\n' "$zone"
}
cache PING &&
preview &&
preview
```

Lần đầu đọc từ nguồn rồi lưu A với TTL 300 giây. Lần hai lấy A từ cache. Tiếp tục ngay để phép thử nằm trong khoảng TTL. Nếu đã để cache hết hạn, chạy lại hàm `preview` trước khi đổi cổng để khởi tạo lại cùng trạng thái.

### 4.2 Đổi cổng trong nguồn và giữ nguyên cache

Mô phỏng hai đường API. Đường quản lý cập nhật cổng của tuyến. Đường xem trước không nhận thông tin về lượt cập nhật vừa xong.

```bash
set_zone() {
  aws dynamodb update-item --table-name "$LAB" --key "$KEY" \
    --update-expression 'SET #z = :zone' \
    --expression-attribute-names '{"#z":"zone"}' \
    --expression-attribute-values "{\":zone\":{\"S\":\"$1\"}}" \
    --return-values UPDATED_NEW --query 'Attributes.zone.S' --output text
}
set_zone C &&
read_source &&
preview &&
cache TTL "$CACHE_KEY"
```

Chỉ chạy `set_zone` với các mã cổng A, C và D của lab. Bạn cần thấy nguồn trả C và đường xem trước vẫn hit A khi TTL còn dương. Khoanh đúng tên key gặp lỗi. Nếu chỉ nhìn bảng xem trước, bạn có đủ bằng chứng cho rằng update ở DynamoDB bị ghi đè không?

### 4.3 Xóa khóa sau khi ghi, rồi thử một lượt lấp lại

<details>
<summary>Mở sau khi đã so giá trị từ nguồn và từ cache</summary>

Gỡ bản xem trước đang cũ bằng `DEL`. Hai lượt xem sau cho thấy lần load lại C và lần hit C. Sau đó thực hiện thêm một lần cập nhật, nối invalidation vào đường ghi sau khi nguồn xác nhận thành công.

```bash
cache DEL "$CACHE_KEY" &&
preview &&
preview

set_zone D &&
cache DEL "$CACHE_KEY" &&
preview
```

Để thấy trường hợp chạy chồng ở mục 2.3, làm từng bước theo đúng thứ tự. Biến `old_preview` giữ kết quả của reader trong thời gian writer làm việc. Lệnh `SET` cuối mô phỏng reader cũ tiếp tục fill.

```bash
cache DEL "$CACHE_KEY" &&
old_preview=$(read_source) &&
set_zone C &&
cache DEL "$CACHE_KEY" &&
cache SET "$CACHE_KEY" "$old_preview" EX 300 &&
preview &&
read_source
```

Bạn sẽ thấy D trên đường xem trước và C ở nguồn. Thử nghĩ xem nếu caller đã có phiên bản mới, khóa nào còn cho phép reader cũ ghi mà không làm hỏng lượt xem mới.

</details>

### 4.4 Dọn tài nguyên

Xóa container cùng volume ẩn danh, rồi xóa bảng và chờ xác nhận. Image Docker dùng lại được cho các lab khác.

```bash
printf 'Tài nguyên lab: %s\n' "$LAB"
docker rm -fv "${LAB:?}"
aws dynamodb delete-table --table-name "$LAB" --query TableDescription.TableStatus &&
aws dynamodb wait table-not-exists --table-name "$LAB"
```

## 5. Tự kiểm

**1. Vì sao hai worker cùng cần mở chung thư mục mẫu lịch dẫn tới EFS, còn lịch PDF đã công bố lại hợp với S3?**

<details>
<summary>Đáp án</summary>

Hai worker cần cùng ngữ nghĩa cây thư mục mà phần mềm hiểu qua filesystem. Bên tải PDF đã có key và chỉ cần file đã phát hành qua API đối tượng. Xem thao tác của từng bên để xác định kho.

</details>

**2. Vì sao đặt TTL 300 giây vẫn có thể thấy A sau khi nguồn đã trả C?**

<details>
<summary>Đáp án</summary>

TTL đếm từ lúc lưu bản sao và không tự phản ứng với lần ghi nguồn. Khi còn hạn và không có invalidation, `GET` tiếp tục trả A.

</details>

**3. Vì sao xóa sau khi commit vẫn chưa chặn được reader cũ lấp lại?**

<details>
<summary>Đáp án</summary>

Reader có thể đã đọc trước commit và chỉ gọi `SET` sau `DEL`. Dùng khóa có phiên bản với một đường xác nhận phiên bản hiện hành, hoặc khi cần chốt nghiệp vụ thì đọc và kiểm ngay ở nguồn.

</details>

**Ôn lại — Bài 18. Vì sao có thể thấy một cảnh báo đã xử lý trong kết quả GSI mà lượt đọc mạnh từ bảng biết cảnh báo đã xử lý?**

<details>
<summary>Đáp án</summary>

GSI đổi bản sao sau lượt ghi bảng. Màn hình dùng GSI để tìm ứng viên. Khi cần sửa một cảnh báo, kiểm phiên bản bằng điều kiện trên thao tác ghi vào bản chính.

</details>

## 6. Đi sâu

- [[14-storage-design]] — Đọc khi cần cân hiệu năng, khôi phục và vòng đời dữ liệu cho lựa chọn giữa object, block và file.
- [[dst-18-polyglot-persistence]] — Đọc khi một thay đổi cần phát ra nhiều nơi để xét cách chuyển thay đổi khỏi giao dịch chính.
- [[dst-07-cache-strategies]] — Đọc khi muốn so cache-aside với các cách mà cache đứng trực tiếp trên đường đọc hoặc ghi.
- [[dst-08-cache-pitfalls]] — Đọc khi lượt hết hạn hoặc key nóng dồn tải vào nguồn và cần thiết kế bảo vệ lúc miss.

→ **Bài 20 — SQS và SNS** — Khi đã biết dữ liệu nào là bản chính, chọn cách chuyển việc hậu xử lý cho consumer và xác định lúc nào một thông điệp được xem là đã xử lý.
