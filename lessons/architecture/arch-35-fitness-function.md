# Bài 35 — Fitness function

## 1. Tình huống

Mười tháng trước, nhóm duyệt một bản ghi quyết định kiến trúc (ADR) có câu “nghiệp vụ không được import database”. Hôm nay có bảy file vi phạm. Mở lịch sử từng file, bạn thấy lần review nào cũng có người bấm đồng ý. Một bản sửa chỉ thêm một dòng import để lấy kiểu dữ liệu, một bản khác mượn luôn kết nối để đọc giá cà phê. Ngày mai có thêm file thứ tám, làm sao chặn nó mà vẫn cho phép nhóm sửa lỗi trong bảy file cũ?

## ⏸ Dừng lại — đoán trước

Một bản sửa gỡ được import database trong hai file cũ, đồng thời đưa nó vào một file mới. Bạn cho phép gộp theo điều kiện nào?

- A. Tổng số file vi phạm sau khi sửa nhỏ hơn bảy.
- B. Mọi đường import vi phạm còn lại đều thuộc danh sách đã duyệt trước khi sửa.
- C. Các test tính giá và lập lịch giao đều trả kết quả như cũ.

## 2. Cơ chế

### 2.1 Đang bảo vệ điều gì?

Chọn B. Theo A, nhóm đi từ bảy xuống sáu và được phép gộp. Đến khi mở file mới, bạn lại phải giải thích vì sao việc lấy giá từ database ở đó được chấp nhận. Theo C, cùng một giá 18,90 có thể đến từ tham số truyền vào hoặc từ câu SQL viết ngay trong hàm tính tiền. Cả hai đều qua được test tính giá.

Fitness function là phép kiểm khách quan cho biết hệ thống còn giữ được một hay nhiều đặc tính kiến trúc hay không. **Muốn giữ một quyết định kiến trúc qua nhiều lần sửa code, hãy chỉ rõ điều quan sát được, điều kiện để kết luận vi phạm và việc phải làm khi phép kiểm báo lỗi.**

> **Nguồn.** Neal Ford, Rebecca Parsons và Patrick Kua viết “An architectural fitness function provides an objective integrity assessment of some architectural characteristic(s).” Trang giới thiệu công khai cũng nêu hai cặp phân loại dùng dưới đây. [Building Evolutionary Architectures](https://nealford.com/books/buildingevolutionaryarchitectures.html)

Cùng mở một bản sửa hàm tính giá. Test hành vi hỏi với hai túi và mức giảm đã cho, khách phải trả bao nhiêu. Lint phong cách hỏi tên hàm và cách xuống dòng có theo quy ước không. Phép kiểm kiến trúc hỏi từ hàm tính tiền có đường import nào đi thẳng tới bộ lưu SQLite không. Ba câu có thể chạy trong cùng một lệnh. Nếu dùng công cụ lint để cấm đường import ấy, chính luật lint đó đang thực hiện một fitness function. Tên công cụ không cho biết nó bảo vệ điều gì.

Có hai câu hỏi độc lập để chọn cách kiểm. Câu thứ nhất là lúc nào bằng chứng có thể thay đổi. Đồ thị import đổi khi code đổi, nên chạy theo thay đổi (triggered), chẳng hạn mỗi lần đề nghị gộp code, đã cho phản hồi đúng lúc. Độ trễ của màn danh sách lại có thể tăng trong đêm chỉ vì thêm dữ liệu. Theo dõi liên tục (continual) bằng cách tính lại trên các cửa sổ thời gian liên tiếp mới thấy đợt tăng ấy dù cả đêm không ai phát hành.

Câu thứ hai là có được phép cải thiện một mặt mà làm hỏng mặt kia không. Phép kiểm đơn (atomic) xét riêng một đặc tính, chẳng hạn chiều phụ thuộc. Phép kiểm phối hợp (holistic) xét nhiều đặc tính trong cùng một quyết định. Giả sử nhóm muốn dùng bộ nhớ đệm để giảm độ trễ nhưng nhân viên cần thấy trạng thái huỷ trong vòng một phút. Chỉ nhận bản thử khi vừa đạt mục tiêu độ trễ, vừa không có kết quả quá hạn trong tập đo. Trả ngay dữ liệu của hôm qua sẽ trượt dù chỉ số tốc độ rất đẹp.

<svg viewBox="0 0 480 218" role="img" aria-labelledby="arch35-matrix-t arch35-matrix-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch35-matrix-t">Hai trục phân loại phép kiểm</title><desc id="arch35-matrix-d">Theo cột là lúc kiểm, theo hàng là số thuộc tính được xét trong cùng một quyết định.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="187" y="23">Theo thay đổi</text><text x="373" y="23">Liên tục</text><text x="48" y="79">Một</text><text x="48" y="99">đặc tính</text><text x="48" y="162">Nhiều</text><text x="48" y="182">đặc tính</text><rect x="99" y="36" width="177" height="78" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="68">Import sai</text><text x="187" y="90">trong bản sửa</text><rect x="285" y="36" width="177" height="78" rx="5" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="373" y="68">Độ trễ p95</text><text x="373" y="90">mỗi cửa sổ đo</text><rect x="99" y="123" width="177" height="78" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="155">Đọc ít hơn</text><text x="187" y="177">vẫn đủ dữ liệu</text><rect x="285" y="123" width="177" height="78" rx="5" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="373" y="155">Đáp ứng nhanh</text><text x="373" y="177">vẫn đủ độ mới</text>
</g>
</svg>

Chẳng hạn, ở ô dưới bên trái, đo lại cùng một màn danh sách trước và sau khi gộp truy vấn. Dùng cùng dữ liệu, đòi số lần đọc giảm và so từng dòng trả về với bản gốc. Nếu chỉ đếm truy vấn, người viết có thể bỏ luôn cột kỳ giao kế tiếp để đạt chỉ tiêu. Ô trên bên phải dùng p95, tức mốc mà khoảng 95% số lần đo không vượt quá. Khi không có yêu cầu nào trong cửa sổ đo, hãy ghi thiếu dữ liệu thay vì tự điền độ trễ bằng không.

### 2.2 Từ một câu trong ADR đến điều kiện có thể bác bỏ

Khoanh ba chữ “nghiệp vụ”, “import” và “database”. Ở bản `s2-hexagonal`, code làm nghiệp vụ nằm trong `src/app`. Phần mở SQLite ở `src/adapters/sqlite.ts`. Nếu chỉ cấm tên file đó thì người viết vẫn có thể gọi thẳng `node:sqlite`. Nếu cấm mọi nơi import SQLite thì cả bộ chuyển đổi được giao việc mở database cũng bị chặn. Cần mô tả cả nơi xuất phát và nơi đến.

Nhóm trong lab chọn giữ `app` độc lập với mọi adapter, kể cả HTTP và gửi thư, nên cấm từ `app/` tới `adapters/` và cấm cả thư viện SQLite của Node. Đây là quyết định rộng hơn câu ban đầu. Ta tính cả import kiểu vì muốn chuyển code nghiệp vụ sang dự án khác mà không phải mang theo định nghĩa kiểu của adapter. Nếu ADR chỉ đòi khi chạy test không mở kết nối, một import kiểu bị xoá khi chạy lại là bằng chứng quá yếu để kết tội.

Đọc chiều ngược lại trong `s2/src/adapters/sqlite.ts`. Adapter lấy kiểu từ `app/ports.ts`, `app/types.ts` và các hằng trạng thái từ `app/status.ts`. Đây là chiều được phép. Nếu một file mới trong `app` lấy ngược lại adapter, ta có thêm một vấn đề. Gom mỗi thư mục thành một đỉnh, vẽ cạnh khi có file bên này import file bên kia, bạn đi từ `adapters` tới `app` rồi về được điểm đầu. Hai thư mục tạo vòng dù chưa chắc có hai file nào import lẫn nhau.

Một luật khác trong ADR có thể là “tên gọi phải phản ánh đúng việc nhân viên làm”. Có thể kiểm file có hậu tố quy định, nhưng hậu tố đó không trả lời được người ở kho có hiểu “kỳ đã thu” và “đơn đã giao” là hai việc khác nhau không. Giữ câu hỏi ấy trong buổi review với người ở kho. Khi có một ví dụ cụ thể về hai trạng thái, ta còn có thể viết test hành vi cho ví dụ đó.

#### ⏸ Dừng lại — đoán trước

Một dự án vừa chuyển toàn bộ SQL ra khỏi `app`. Danh sách vẫn đọc database một lần để lấy các gói rồi đọc thêm hai lần cho từng gói. Kết luận nào có đủ bằng chứng?

- A. Luật chiều import đạt nên số truy vấn không còn tăng theo số gói.
- B. Số truy vấn tăng chứng tỏ có import ngược.
- C. Phải đếm lượt đọc khi chạy màn danh sách, độc lập với việc quét import.

Chọn C. Vòng lặp có thể gọi đúng một interface của nghiệp vụ, còn phía sau interface lại đọc SQLite hai lần. Ngược lại, một file import sai vẫn có thể lấy đủ dữ liệu bằng một câu SQL. Đây là lý do lab có ba phép kiểm riêng, dù hai phép đầu cùng lấy dữ liệu từ danh sách import.

### 2.3 Đặt mốc cho hệ thống đã chạy mười tháng

Baseline là danh sách những vi phạm cụ thể được ghi nhận ở mốc bắt đầu áp luật. Với import, ghi tên dự án, file nguồn và đích đã quy về đường dẫn trong dự án. Đừng lấy số dòng làm định danh vì thêm một dòng trống sẽ khiến nợ cũ trông như nợ mới. Cũng đừng miễn cả thư mục, vì file thứ tám thường được tạo ngay cạnh bảy file đầu.

Trong lab, bản `s1-clean` có ba đường từ `jobs` và `routes` tới `db.ts`. Ta lấy hai thư mục này làm phạm vi chuyển đổi vì chúng đang chứa cả xử lý nghiệp vụ. Bảy file ở đầu bài là tình huống giả định. Hình dưới lấy đúng ba đường của lab, lược đuôi `.ts` và đích chung `db.ts`. Giả sử đổi tên `charge` thành `retry` mà giữ nguyên import.

<svg viewBox="0 0 480 204" role="img" aria-labelledby="arch35-sets-t arch35-sets-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch35-sets-t">Hai tập có cùng kích thước</title><desc id="arch35-sets-d">Hai đường từ routes nằm trong phần chung. Đường từ charge chỉ có ở bản cũ, từ retry chỉ có ở bản mới.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<ellipse cx="162" cy="108" rx="154" ry="86" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><ellipse cx="318" cy="108" rx="154" ry="86" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="104" y="61">Đã duyệt</text><text x="376" y="61">Hiện tại</text><text x="95" y="111">jobs/charge</text><text x="385" y="111">jobs/retry</text><text x="240" y="92">routes/admin</text><text x="240" y="115">routes/</text><text x="240" y="135">subscriptions</text><text x="105" y="153">Đã gỡ</text><text x="375" y="153">Mới thêm</text>
</g>
</svg>

Phần chỉ có bên phải phải bị chặn. Phần chỉ có bên trái phải được xoá khỏi danh sách cùng bản sửa, nếu không lần sau đưa `charge` trở lại sẽ lọt qua. Đổi tên thuần tuý cũng bị báo vì ta chọn đường dẫn làm định danh. Người review cần xem diff để biết đó là chuyển tên hay thêm khoản nợ. Nếu thực sự cần chuyển tên, xét riêng thay đổi định danh với bằng chứng đường cũ đã mất, đừng cấp quyền tự ghi lại toàn bộ danh sách mỗi lần chạy.

Khi kiểm trong CI, tức quy trình tự chạy lúc tích hợp thay đổi, lấy danh sách đã duyệt từ phiên bản đích đáng tin cậy. Danh sách gửi kèm bản sửa chỉ được bớt dòng. Nếu lấy cả hai bản từ cùng nhánh đang xét, tác giả chỉ cần thêm đường vừa vi phạm vào danh sách là qua. Bảo vệ cả nơi định nghĩa luật và lệnh chạy nó bằng quyền review tương ứng.

Nợ đã có và ngoại lệ mới cần hai cách xử lý. Ví dụ một đợt chuyển đổi buộc phải đọc cả hai nguồn đến hết ngày 30/06/2027. Ghi rõ đường được miễn, lý do, nhóm Dữ liệu chịu trách nhiệm, ngày hết hạn và việc cần gỡ sau đối soát. Từ ngày 01/07 theo múi giờ đã thoả thuận, báo lỗi nếu còn dùng ngoại lệ. Chạy thêm theo lịch để phát hiện hết hạn ngay cả khi không ai sửa code. Lab không cấp ngoại lệ mới.

Một thông báo chỉ có chữ “sai kiến trúc” bắt người sửa phải tìm lại ADR. Hãy in đường vi phạm, lý do cần thử nghiệp vụ trong bộ nhớ và cách truyền một port, tức hợp đồng để bên ngoài cung cấp thao tác đọc. Nếu luật bắt nhầm một kiểu được phép dùng, thêm mẫu phải qua và mẫu phải trượt, sửa điều kiện rồi xem lại các vi phạm thay đổi. Khi chính quyết định đã đổi, ghi ADR thay thế và nối hai bản với nhau trước khi đổi luật.

## 3. Con số và một phép tính thử

Mở `s2/src/app/admin.ts` và đếm số lần hỏi kho dữ liệu cho một lượt xem danh sách. Đây là đoạn cần đọc trước khi đặt ngưỡng.

```ts
    return store.all().map((sub) => {
      const plan = store.plan(sub.plan_id)!;
      const nextDue = store.nextDue(sub.id);
      // …
```

Với adapter SQLite trong lab, `all` chạy một truy vấn. Mỗi lần qua thân vòng lặp, `plan` và `nextDue` mỗi hàm chạy một truy vấn, kể cả khi chưa có kỳ tới. Với 10 gói, số lượt đọc là 1 + 2 × 10 = 21. Đặt trần 21 cho đúng bộ 10 gói để ngăn số lượt đọc tăng thêm trong khi chờ cải tiến. Nếu lỡ gọi lại `nextDue` cho từng gói, ta có 1 + 3 × 10 = 31. Tăng 10 / 21, xấp xỉ 47,6%.

| Cùng yêu cầu trả 10 gói | Bản đang chạy | Bản gọi thừa |
|---|---:|---:|
| Lấy danh sách | 1 | 1 |
| Đọc gói giá và kỳ tiếp theo | 20 | 30 |
| Tổng so với trần 21 | 21, đạt | 31, trượt |

> **Suy luận.** Trần 21 lấy từ hiện trạng có thể lặp lại. Nó giữ nguyên cả nhược điểm số truy vấn tăng theo số gói. Nếu đã áp dụng cách đọc gộp của Bài 17 và đo được một lượt trên cùng dữ liệu, hạ trần xuống một ngay trong thay đổi ấy. Đừng lấy 21 làm mục tiêu chung cho mọi màn danh sách.

> **Chưa đo.** Số lần đọc không cho biết một câu SQL phải quét bao nhiêu dòng hay nhân viên chờ bao lâu. Muốn đặt ngưỡng thời gian, cần yêu cầu của người dùng, tập dữ liệu đại diện và môi trường đo đủ ổn định để phân biệt nhiễu với thay đổi thật.

## 4. Thực hành

Dùng Node từ 22.18 và một terminal chạy bash hoặc zsh. Chạy từ gốc repo, giữ nguyên terminal qua các bước. Hai bản gốc chỉ được dùng để sao chép. Hàm `check` in mã thoát ngay sau khi chạy để bạn thấy CI sẽ quyết định thế nào.

```bash
work=$(mktemp -d)
cp -R labs/architecture/arch-35-fitness/. "$work/"
cp -R labs/architecture/s1-clean "$work/s1"
cp -R labs/architecture/s2-hexagonal "$work/s2"
cd "$work"
cp baseline.json approved.json
check() { node --disable-warning=ExperimentalWarning ci.ts approved.json; echo "code=$?"; }
check
```

```text
import=3 cũ=3 gói=10 đọc=21/21
PASS
code=0
```

Đọc `ci.ts` trong thư mục tạm. `current` giữ từng đường vi phạm tìm thấy, `old` đọc danh sách đi cùng bản sửa, `approved` đọc bản đã chốt. Hàm `visit` giữ chồng thư mục trên đường đang đi. Gặp lại một thư mục vẫn còn trên đường ấy thì có vòng. Gặp lại thư mục đã xét xong ở một nhánh khác thì chưa đủ để báo vòng.

Phần cuối mở SQLite trong bộ nhớ và thêm 10 gói trước khi bắt đầu đếm. Script bọc hai phương thức thực thi `all` và `get` trên câu lệnh được chuẩn bị trong lúc đo, theo cách ở Bài 17. Nó kiểm có đủ 10 dòng, chưa so giá trị từng cột. Một cách đọc mới qua phương thức khác phải bổ sung bộ đếm tương ứng.

Thêm một file trong `app`, chưa cần gọi nó. Sau khi xem kết quả, xoá file rồi thử đổi tên ở bản cũ. Lượt đổi tên chỉ để thử bộ quét đường dẫn, không chạy server của `s1` khi tên file đang thay đổi.

```bash
printf '%s\n' 'import { openStore } from "../adapters/sqlite.ts";' > s2/src/app/probe.ts
check
rm s2/src/app/probe.ts
mv s1/src/jobs/charge.ts s1/src/jobs/retry.ts
check
mv s1/src/jobs/retry.ts s1/src/jobs/charge.ts
```

```text
import=4 cũ=3 gói=10 đọc=21/21
s2 vòng adapters -> app -> adapters. Để tách được thư mục, chuyển hợp đồng vào phía gọi.
Mới: s2/app/probe.ts -> adapters/sqlite.ts. Để thử nghiệp vụ trong bộ nhớ, truyền port thay vì import.
FAIL
code=1
import=3 cũ=3 gói=10 đọc=21/21
Đã gỡ: s1/jobs/charge.ts -> db.ts. Xoá khỏi baseline để tránh tái phạm.
Mới: s1/jobs/retry.ts -> db.ts. Để thử nghiệp vụ trong bộ nhớ, truyền port thay vì import.
FAIL
code=1
```

Lượt đầu làm hỏng hai luật cùng lúc. Lượt sau cho thấy vì sao cùng là ba mà CI vẫn đỏ. Bây giờ giữ nguyên mọi import, thêm đúng một lần đọc trong vòng lặp rồi khôi phục file từ bản lưu.

```bash
cp s2/src/app/admin.ts admin.save
sed '/const nextDue =/a\
      store.nextDue(sub.id);
' admin.save > s2/src/app/admin.ts
check
mv admin.save s2/src/app/admin.ts
```

```text
import=3 cũ=3 gói=10 đọc=31/21
Vượt ngân sách đọc danh sách. Gộp truy vấn trong vòng lặp để tránh tăng chi phí mỗi gói.
FAIL
code=1
```

Cuối cùng, cố ý làm hỏng chính phép kiểm. Đưa việc tải adapter vào một hàm gọi `import()`. Trước khi xem lời giải, tìm biểu thức `imports` trong `ci.ts` và chỉ ra ký tự đầu tiên khiến dòng này lọt qua.

```bash
printf '%s\n' 'export const load = () => import("../adapters/sqlite.ts");' > s2/src/app/probe.ts
check
```

```text
import=3 cũ=3 gói=10 đọc=21/21
PASS
code=0
```

<details>
<summary>Vì sao CI xanh và làm sao kiểm chéo?</summary>

Biểu thức bắt đầu bằng `^import`, còn dòng mới bắt đầu bằng chữ `e` của `export`. Kể cả đưa `import()` ra đầu dòng, dấu ngoặc ngay sau tên cũng không khớp yêu cầu có khoảng trắng. Bộ quét còn không lần theo một file trung gian ở ngoài hai thư mục. Ở `s1`, cho `jobs/charge.ts` gọi database qua `src/helper.ts` thì CI chỉ báo đã gỡ một vi phạm và đề nghị xoá khỏi danh sách nợ: làm theo là CI xanh mà phụ thuộc vẫn còn. Ở `s2`, cùng mẹo ấy vẫn bị chặn, nhưng là nhờ luật vòng phụ thuộc chứ không nhờ luật import. Nếu ý định là cấm mọi đường đi gián tiếp, cần kiểm khả năng đi tới đích trên đồ thị đầy đủ.

Bước tuỳ chọn sau cài công cụ phân tích phụ thuộc vào chính thư mục tạm. Cấu hình `.dependency-cruiser.cjs` chỉ đối chiếu chiều từ `app` sang adapter hoặc SQLite. Giữ nguyên file vừa làm lọt để chạy.

```bash
npm install --ignore-scripts --no-audit --no-fund dependency-cruiser@18.9.1 typescript@5.9.3
./node_modules/.bin/depcruise --version
./node_modules/.bin/depcruise --config .dependency-cruiser.cjs s2/src
echo "code=$?"
```

```text
18.9.1

  error app-independent-of-storage: s2/src/app/probe.ts → s2/src/adapters/sqlite.ts

x 1 dependency violations (1 errors, 0 warnings). 16 modules, 27 dependencies cruised.

code=1
```

Công cụ nhận ra đích viết bằng chuỗi cố định dù hàm chưa chạy. Chưa có bằng chứng nó tìm được đích tính từ dữ liệu lúc chạy. Cấu hình này cũng chưa kiểm vòng theo thư mục, danh sách nợ hay số truy vấn.

</details>

Dù có cài công cụ hay không, xoá file thử và chạy lại phép kiểm chính.

```bash
rm s2/src/app/probe.ts
check
```

```text
import=3 cũ=3 gói=10 đọc=21/21
PASS
code=0
```

## 5. Khi nào không dùng

Trước khi biến một câu trong ADR thành điều kiện chặn gộp, thử trả lời ba câu sau với một thay đổi thật từng bị tranh luận.

| Câu hỏi | Đưa vào CI | Cần cách khác trước |
|---|---|---|
| Hai người có xác định cùng một vi phạm? | Cùng chỉ được một cạnh sai | Chưa thống nhất từ “nghiệp vụ” gồm thư mục nào |
| Chạy lại có cho cùng kết luận? | Cùng dữ liệu, cùng 21 lượt đọc | Độ trễ dao động quanh ngưỡng trên máy dùng chung |
| Khi báo lỗi, tác giả có tự sửa được? | Có thể truyền port đã có | Cần quyết định bên nào sở hữu giá |

Khi hai người khoanh hai phạm vi khác nhau, lấy một file nằm ở phần bất đồng và review thủ công. Ghi ví dụ được phép và bị cấm vào ADR. Viết regex ngay lúc này chỉ biến cách hiểu của người viết script thành luật của cả nhóm.

Khi cùng một commit lúc đạt lúc trượt vì máy đo bận, tạm dùng báo cáo xu hướng thời gian và chặn bằng số lượt đọc có thể tái hiện. Nhóm vẫn nhìn thấy tốc độ đi xuống mà không phải chạy lại CI cho đến lúc gặp máy rảnh.

Khi hai nhóm còn tranh luận nơi quyết định giá, dùng một ca đổi giá giữa hai kỳ để chốt bên có quyền quyết định. Một luật cấm import có thể khiến người viết chép công thức sang bên kia chỉ để qua CI. Lúc ấy đồ thị đẹp hơn nhưng giá lại có hai nguồn.

Ngay cả luật đáng giữ cũng cần người chăm sóc. Đổi cấu trúc thư mục có thể làm phạm vi quét rỗng. Giữ một mẫu cố ý sai để thử bộ kiểm, kiểm lại danh sách nợ khi chuyển tên và chạy cả dữ liệu cũ, chẳng hạn gói chưa có kỳ tới. Lab này chỉ có loại gói ấy: nó không tạo kỳ nào nên `nextDue` luôn trả rỗng, vì vậy con số 21 lượt đọc chưa nói gì về gói đủ dữ liệu. Nếu chỉ thử gói mới đủ dữ liệu, một tối ưu bỏ mất gói cũ vẫn có thể đạt ngưỡng đọc.

## 6. Tự kiểm

**1. Vì sao gỡ hai đường sai rồi thêm một đường sai vẫn phải bị chặn?**

<details>
<summary>Đáp án</summary>

Tổng giảm nhưng đã có nơi mới phụ thuộc database. So từng cặp nguồn và đích với danh sách đã duyệt mới thấy nó. Đồng thời xoá hai đường đã gỡ khỏi danh sách để chúng không được tự do quay lại.

</details>

**2. Vì sao có vòng giữa hai thư mục mà chưa chắc có vòng giữa các file?**

<details>
<summary>Đáp án</summary>

Adapter đọc hằng trong `app/status.ts`, còn `app/probe.ts` đọc adapter. File hằng không cần import lại file thử. Khi gom theo thư mục, hai file ấy trở thành cùng một đỉnh nên đã có đường quay về.

</details>

**3. Vì sao không thể lấy một lượt đọc làm bằng chứng màn danh sách đã đúng?**

<details>
<summary>Đáp án</summary>

Một truy vấn có thể bỏ sót gói chưa có kỳ tới hoặc trả sai giá. Cần đối chiếu kết quả trên cùng dữ liệu, kể cả những dòng thiếu quan hệ, rồi mới xét chi phí đọc.

</details>

**Ôn lại — Bài 4. Khi nhóm chấp nhận một ADR mới thay đổi chiều phụ thuộc, xử lý bản đã duyệt trước đây thế nào?**

<details>
<summary>Đáp án</summary>

Đánh dấu bản cũ là `superseded` và trỏ tới bản thay thế. Giữ lại bối cảnh cũ để người đọc hiểu vì sao luật trước từng tồn tại và kiểm tra riêng phiên bản nào đã triển khai quyết định mới.

</details>

## 7. Đi sâu

- [[devops-01-cicd]] — Đọc khi muốn đặt lệnh trả mã lỗi vào quy trình gộp code thật.
- [[be-05-testing]] — Đọc khi cần chọn mức test để đối chiếu kết quả danh sách trước và sau tối ưu.
- [[sre-01-principles-slo]] — Đọc khi cần lấy mục tiêu dịch vụ làm căn cứ cho ngưỡng theo dõi liên tục.

→ **Bài 36 — Strangler fig** — Khi đã chặn được đường phụ thuộc mới, ta chuyển từng luồng đang chạy sang bản thay thế thế nào để vẫn có đường quay lại?
