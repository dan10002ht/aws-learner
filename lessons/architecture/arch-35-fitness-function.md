# Bài 35 — Fitness function

## 1. Bắt đầu từ ví dụ

### 1.1 App và một quyết định kiến trúc

Tiệm cà phê bán gói đăng ký gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Code của app chia làm hai phần. **Phần nghiệp vụ** nằm trong thư mục `app/`: tính tiền một kỳ, kiểm luật một gói không bỏ quá 2 kỳ liền nhau, lập danh sách gói cho nhân viên. **Phần lưu trữ** nằm trong thư mục `db/`: mở database SQLite và chạy câu SQL.

Mười tháng trước, nhóm ghi một quyết định vào **ADR** (architecture decision record), tức một trang ngắn ghi lại quyết định kiến trúc cùng lý do:

> Code nghiệp vụ không được import code database.

Lý do là test nghiệp vụ phải chạy được trong bộ nhớ, không cần mở database. Muốn vậy, phần nghiệp vụ chỉ nhận dữ liệu qua một interface do chính nó khai báo, gọi là **port**, và phần lưu trữ cài đặt interface đó. Lúc chạy thật, app truyền bản cài đặt bằng SQLite vào. Lúc test, app truyền một bản giả giữ dữ liệu trong mảng.

### 1.2 Mười tháng sau, luật chỉ còn trên giấy

Mỗi thay đổi được gửi lên thành một **bản sửa** (merge request) để người khác review rồi gộp vào nhánh chính. Hôm nay có ba file trong `app/` import thẳng `db/sqlite.ts`: `charge.ts`, `admin.ts` và `subscriptions.ts`, dù bản sửa nào cũng đã được review.

1. Một bản sửa chỉ thêm một dòng import để lấy kiểu dữ liệu `Row`. Người review thấy vô hại.
2. Một bản sửa khác cần đọc giá gói gấp, nên mượn luôn kết nối database thay vì thêm hàm vào port.
3. Người review đọc diff vài chục dòng, không nhớ ADR, và không có gì nhắc họ.

Hôm nay có thêm một bản sửa: gỡ được import database trong `admin.ts` và `subscriptions.ts`, nhưng tạo file mới `app/retry.ts` có import database. Số file import database giảm từ ba xuống hai. Có nên cho gộp không?

### 1.3 Fitness function là gì

**Fitness function là một phép kiểm chạy tự động, cho kết quả đạt hoặc không đạt, để biết hệ thống còn giữ một đặc tính kiến trúc hay không.** Đặc tính ở đây có thể là chiều phụ thuộc giữa các phần code, số lần đọc database của một màn hình, hay độ trễ của một API.

Hình dung chiếc cân hành lý ở sân bay: vali quá 23 kg thì không nhận, ai cân cũng ra cùng kết quả. Review bằng mắt thì mỗi người trả lời một kiểu, và lúc mệt thì cho qua.

Với luật ở mục 1.1, phép kiểm làm bốn bước:

1. Quét mọi file trong `app/`, ghi ra từng **đường import**, tức cặp (file nguồn, file đích). Bản đầu của phép kiểm làm việc này bằng cách tìm theo mẫu chữ: dòng nào bắt đầu bằng `import` thì đọc đích ở cuối dòng.
2. Đường import nào có đích nằm trong `db/` hoặc là thư viện SQLite thì gọi là **đường vi phạm**.
3. Chạy trong **CI** (continuous integration), tức quy trình tự chạy kiểm tra mỗi khi ai đó gửi code đề nghị gộp. Nếu có đường vi phạm, CI báo đỏ và chặn gộp.
4. Thông báo lỗi in đúng đường vi phạm và cách sửa: thêm hàm vào port rồi truyền bản cài đặt vào, không import.

> **Nguồn.** Neal Ford, Rebecca Parsons và Patrick Kua viết trong [Building Evolutionary Architectures](https://nealford.com/books/buildingevolutionaryarchitectures.html): "An architectural fitness function provides an objective integrity assessment of some architectural characteristic(s)."

### 1.4 Fitness function khác test thường thế nào

| Test hành vi | Fitness function |
|---|---|
| Hỏi: với đầu vào này, kết quả có đúng không? | Hỏi: cấu trúc hoặc đặc tính của hệ thống có còn giữ không? |
| Ví dụ: gói 2 túi, giảm 25%, khách phải trả bao nhiêu. | Ví dụ: hàm tính tiền có đường import nào đi tới `db/` không. |

Hàm tính tiền lấy giá từ tham số hay tự chạy câu SQL ngay trong hàm thì vẫn ra cùng số tiền, nên cả hai đều qua test hành vi. Chỉ phép kiểm chiều import mới phân biệt được.

### 1.5 Câu hỏi của bài này

Bản sửa ở mục 1.2 làm số file import database giảm, vậy CI nên cho qua hay chặn? Hệ thống đã có sẵn đường vi phạm thì bật luật thế nào để không chặn cả nhóm ngay hôm đầu? Và luật nào trong ADR nên đưa vào CI, luật nào không?

## 2. Ý chính

**Một luật kiến trúc chỉ sống qua nhiều lần sửa code khi được viết thành phép kiểm có điều quan sát được và điều kiện vi phạm rõ ràng, và khi hệ thống đã có sẵn đường vi phạm thì so từng đường với danh sách đã duyệt chứ không so tổng.**

### 2.1 Từ một câu trong ADR đến điều kiện kiểm được

Câu "code nghiệp vụ không được import code database" có ba chữ cần khoanh lại: "nghiệp vụ", "import" và "database". Mỗi chữ phải đổi thành thứ máy đếm được.

- Nếu chỉ cấm import file `db/sqlite.ts`, file trong `app/` vẫn import thẳng được thư viện `node:sqlite`. Luật đạt mà quyết định bị phá.
- Nếu cấm mọi file import SQLite, thì chính `db/sqlite.ts`, nơi được giao việc mở database, cũng bị chặn.
- Vì vậy điều kiện phải nêu cả nơi đi lẫn nơi đến: nguồn trong `app/`, đích trong `db/` hoặc là thư viện SQLite. Import chỉ để lấy kiểu dữ liệu, như bản sửa số 1 ở mục 1.2, cũng tính là đường vi phạm, và điều này phải ghi thêm vào ADR.

### 2.2 Hệ thống đã có đường vi phạm thì đặt mốc

Không thể bật luật rồi bắt sửa hết ba file trong một ngày. Cách làm là lập **baseline**: danh sách các đường vi phạm có mặt lúc bắt đầu áp luật, mỗi đường ghi bằng cặp (file nguồn, file đích). Không dùng số dòng code làm định danh, vì thêm một dòng trống phía trên sẽ khiến đường cũ trông như đường mới. Cũng không miễn cả thư mục, vì file vi phạm tiếp theo thường nằm ngay cạnh file cũ.

Mỗi lần chạy, phép kiểm so hai tập: tập **đã duyệt** (baseline, lấy từ nhánh chính) và tập **hiện tại** (quét được từ code của bản sửa). Hình dưới là bản sửa đổi tên `app/charge.ts` thành `app/retry.ts` mà giữ nguyên import.

<svg viewBox="0 0 480 204" role="img" aria-labelledby="arch35-sets-t arch35-sets-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch35-sets-t">Hai tập có cùng kích thước</title><desc id="arch35-sets-d">Hai đường từ admin và subscriptions nằm trong phần chung. Đường từ charge chỉ có ở tập đã duyệt, từ retry chỉ có ở tập hiện tại.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<ellipse cx="162" cy="108" rx="154" ry="86" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><ellipse cx="318" cy="108" rx="154" ry="86" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="104" y="61">Đã duyệt</text><text x="376" y="61">Hiện tại</text><text x="95" y="111">app/charge</text><text x="385" y="111">app/retry</text><text x="240" y="100">app/admin</text><text x="240" y="128" font-size="13">app/subscriptions</text><text x="105" y="153">Đã gỡ</text><text x="375" y="153">Mới thêm</text>
</g>
</svg>

Hai tập cùng có ba đường nhưng không giống nhau. Mỗi vùng xử lý một cách:

1. **Mới thêm**, tức đường chỉ có ở tập hiện tại: CI chặn gộp.
2. **Đã gỡ**, tức đường chỉ có ở tập đã duyệt: bản sửa phải xoá đường đó khỏi baseline. Đây là luật CI ép, không phải lời dặn: nếu bản sửa gỡ import mà quên xoá, CI chặn và in đường cần xoá. Không có luật này, lần sau ai đó đưa `charge.ts` trở lại thì phép kiểm cho qua.
3. Đổi tên thuần tuý vẫn bị chặn, vì định danh là đường dẫn file.

Baseline phải lấy từ nhánh chính, vì nếu lấy từ nhánh đang xét, tác giả chỉ cần thêm đường mới vào baseline là qua. Bản sửa tự nó chỉ được xoá đường khỏi baseline. Muốn thêm đường vào baseline, ví dụ khi đổi tên thuần tuý, bản sửa phải được người giữ baseline duyệt riêng.

### 2.3 Lúc nào kiểm, và kiểm mấy đặc tính

Sách của Ford, Parsons và Kua phân loại theo hai câu hỏi độc lập. Câu thứ nhất hỏi đặc tính đó có thể đổi vào lúc nào. Đường import chỉ đổi khi code đổi, nên kiểm **theo thay đổi** (triggered), tức chạy mỗi lần gửi code, là đủ. Độ trễ màn danh sách có thể tăng trong đêm vì dữ liệu nhiều thêm, nên phải kiểm **liên tục** (continual), tức tính lại trên từng khoảng thời gian.

Câu thứ hai là xét một hay nhiều đặc tính cùng lúc. Phép kiểm **đơn** (atomic) xét riêng một đặc tính, ví dụ chiều import. Phép kiểm **phối hợp** (holistic) xét nhiều đặc tính trong cùng một kết luận, để không cải thiện mặt này bằng cách làm hỏng mặt kia.

<svg viewBox="0 0 480 218" role="img" aria-labelledby="arch35-matrix-t arch35-matrix-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch35-matrix-t">Hai trục phân loại phép kiểm</title><desc id="arch35-matrix-d">Theo cột là lúc kiểm, theo hàng là số đặc tính được xét trong cùng một kết luận.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="187" y="23">Theo thay đổi</text><text x="373" y="23">Liên tục</text><text x="48" y="79">Một</text><text x="48" y="99">đặc tính</text><text x="48" y="162">Nhiều</text><text x="48" y="182">đặc tính</text><rect x="99" y="36" width="177" height="78" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="68">Import sai</text><text x="187" y="90">trong bản sửa</text><rect x="285" y="36" width="177" height="78" rx="5" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="373" y="68">Độ trễ p95</text><text x="373" y="90">mỗi khoảng đo</text><rect x="99" y="123" width="177" height="78" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="155">Đọc ít hơn</text><text x="187" y="177">vẫn đủ dữ liệu</text><rect x="285" y="123" width="177" height="78" rx="5" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="373" y="155">Nhanh hơn</text><text x="373" y="177">vẫn thấy gói vừa huỷ</text>
</g>
</svg>

Ô trên bên phải dùng **p95**, tức mốc mà 95% số lần đo không vượt quá. Ô dưới bên trái là ví dụ phối hợp: khi gộp truy vấn, đòi số lần đọc giảm **và** từng dòng trả về giống bản cũ. Nếu chỉ đếm lần đọc, người viết có thể bỏ luôn cột kỳ kế tiếp để đạt chỉ tiêu. Ô bên cạnh cũng vậy: thêm bộ nhớ đệm cho nhanh, nhưng nhân viên vẫn phải thấy gói vừa huỷ trong vòng một phút.

## 3. Con số và một phép tính thử

Ở màn danh sách gói cho nhân viên, code lấy danh sách bằng một lần đọc, rồi với mỗi gói đọc thêm hai lần: một lần lấy giá gói, một lần lấy kỳ kế tiếp. Kiểu "một lần lấy danh sách, rồi thêm vài lần cho mỗi dòng" gọi là truy vấn **N+1**.

Đếm trên code mẫu của khoá học với 10 gói: 1 + 2 × 10 = 21 lần đọc. Nhóm đặt **trần**, tức mức tối đa cho phép, là 21 lần đọc cho đúng bộ dữ liệu 10 gói này, để số lần đọc không tăng thêm trong lúc chờ sửa hẳn. Nếu ai đó lỡ gọi lại hàm lấy kỳ kế tiếp trong vòng lặp, con số thành 1 + 3 × 10 = 31, tăng 10 / 21, xấp xỉ 47,6%.

| Cùng yêu cầu trả 10 gói | Bản đang chạy | Bản gọi thừa |
|---|---:|---:|
| Lấy danh sách | 1 | 1 |
| Đọc giá và kỳ kế tiếp | 20 | 30 |
| Tổng so với trần 21 | 21, đạt | 31, không đạt |

Trần 21 lấy từ hiện trạng, nên giữ nguyên cả nhược điểm số lần đọc tăng theo số gói. Khi đã gộp truy vấn thành một lần đọc (Bài 17) và kết quả giống bản cũ, hạ trần xuống 1 ngay trong bản sửa đó.

> **Chưa đo.** Số lần đọc không cho biết một câu SQL quét bao nhiêu dòng hay nhân viên chờ bao lâu.

## 4. Mô hình hoá từng bước

Baseline trên nhánh chính có ba đường vi phạm, từ `app/charge.ts`, `app/admin.ts` và `app/subscriptions.ts` tới `db/sqlite.ts`. Trần là 21 lần đọc. Gửi sáu bản sửa độc lập, bản nào cũng bắt đầu từ cùng code gốc. Cột "Mới thêm" và "Đã gỡ" theo đúng định nghĩa ở mục 2.2.

| Bản sửa | Đường hiện tại | Mới thêm | Đã gỡ | Lần đọc | Kết quả |
|---:|---:|---|---|---:|---|
| 1. Không đổi import | 3 | không | không | 21 | đạt |
| 2. Thêm `app/probe.ts` import `db/sqlite.ts` | 4 | `probe` | không | 21 | chặn |
| 3. Đổi tên `charge` thành `retry` | 3 | `retry` | `charge` | 21 | chặn, trừ khi người giữ baseline duyệt |
| 4. Gỡ import trong `charge`, quên sửa baseline | 2 | không | `charge` | 21 | chặn, in đường cần xoá |
| 5. Gỡ import trong `charge`, xoá đường khỏi baseline | 2 | không | `charge` | 21 | đạt |
| 6. Gọi thừa một lần đọc trong vòng lặp | 3 | không | không | 31 | chặn |

Bản sửa ở mục 1.2 bị chặn giống dòng 2: số file giảm từ ba xuống hai, nhưng `retry.ts` là đường mới thêm. Dòng 6 cho thấy hai phép kiểm độc lập: chiều import vẫn đúng mà số lần đọc tăng.

**Đổi một chi tiết.** Một bản sửa khác thêm vào `app/probe.ts` dòng `export const load = () => import("../db/sqlite.ts");`. Đây là **import động**, tức nạp file lúc hàm chạy thay vì lúc khởi động. Phép kiểm tìm dòng bắt đầu bằng chữ `import` (mục 1.3), nên dòng này lọt qua. CI xanh, mà phần nghiệp vụ đã phụ thuộc database.

<details>
<summary>Vì sao lọt, và làm sao biết chính phép kiểm còn đúng?</summary>

Dòng mới bắt đầu bằng `export`, không phải `import`. Phép kiểm tìm theo mẫu chữ chứ không hiểu cú pháp, nên bỏ qua. Trên code mẫu của khoá học, một công cụ đọc cú pháp import (dependency-cruiser) bắt được dòng này vì đường dẫn đích là một chuỗi cố định trong code, nên công cụ đọc được mà không cần chạy chương trình.

Để biết chính phép kiểm còn làm việc, giữ trong test của nó một mẫu cố ý sai cho mỗi kiểu vi phạm đã biết.

</details>

## 5. Khi nào không dùng

**Nhóm chưa thống nhất phạm vi.** Dấu hiệu: cùng một file, người nói là nghiệp vụ, người nói không. Cách đơn giản hơn: review thủ công file đó, rồi ghi ví dụ được phép và bị cấm vào ADR. Lý do: viết phép kiểm lúc này chỉ biến cách hiểu của người viết script thành luật của cả nhóm.

**Kết quả lúc đạt lúc không trên cùng code.** Dấu hiệu: cùng một commit, độ trễ vượt ngưỡng khi máy CI bận. Cách đơn giản hơn: chỉ báo cáo xu hướng thời gian, và chặn bằng số lần đọc vì số này lặp lại được. Lý do: phép kiểm chặn ngẫu nhiên dạy nhóm bấm chạy lại cho tới khi xanh.

**Chưa rõ ai quyết định.** Dấu hiệu: nhóm làm gói và nhóm làm thanh toán còn tranh luận nhóm nào sở hữu công thức tính giá. Cách đơn giản hơn: hai nhóm cùng đi qua một ca cụ thể, ví dụ đổi giá giữa hai kỳ, để thống nhất nhóm nào quyết định công thức giá, sau đó mới viết luật import. Lý do: nếu cấm trước, người viết có thể chép công thức sang phần kia chỉ để qua CI, và giá có hai nguồn.

## 6. Tự kiểm

**1. Vì sao gỡ hai đường vi phạm rồi thêm một đường vi phạm vẫn phải bị chặn?**

<details>
<summary>Đáp án</summary>

Tổng giảm, nhưng có một nơi mới phụ thuộc database, và chỉ so từng cặp (file nguồn, file đích) với baseline mới thấy nó. Hai đường đã gỡ phải được xoá khỏi baseline trong cùng bản sửa để không được tự do quay lại.

</details>

**2. Vì sao baseline phải lấy từ nhánh chính thay vì từ nhánh đang gửi gộp?**

<details>
<summary>Đáp án</summary>

Nếu lấy từ nhánh đang xét, tác giả chỉ cần thêm đường vi phạm mới vào baseline là CI xanh, không cần ai duyệt.

</details>

**3. Vì sao số lần đọc giảm từ 21 xuống 1 chưa đủ bằng chứng màn danh sách đã đúng?**

<details>
<summary>Đáp án</summary>

Một câu truy vấn gộp có thể bỏ sót gói chưa có kỳ kế tiếp hoặc trả sai giá. Cần so từng dòng trả về với bản cũ trên cùng dữ liệu, tức là phép kiểm phối hợp ở ô "đọc ít hơn vẫn đủ dữ liệu".

</details>

**Ôn lại — Bài 4. Nhóm chấp nhận một ADR mới làm đổi chiều phụ thuộc. Bản ADR cũ xử lý thế nào?**

<details>
<summary>Đáp án</summary>

Giữ bản cũ, đánh dấu nó đã bị thay thế (superseded) và trỏ tới bản mới, để người đọc sau hiểu vì sao luật cũ từng tồn tại. Phép kiểm trong CI được sửa theo bản mới.

</details>

## 7. Đi sâu

- [[devops-01-cicd]] — Đặt phép kiểm trả mã lỗi vào quy trình gộp code thật.
- [[be-05-testing]] — Chọn mức test để so kết quả màn danh sách trước và sau khi gộp truy vấn.
- [[sre-01-principles-slo]] — Lấy mục tiêu dịch vụ làm căn cứ cho ngưỡng kiểm liên tục.

→ **Bài 36 — Strangler fig** — Khi đã chặn được đường phụ thuộc mới, chuyển từng luồng đang chạy sang bản thay thế thế nào để vẫn có đường quay lại?
