# Bài 32 — Kiến trúc multi-tenant

## 1. Bắt đầu từ ví dụ

### 1.1 Một app, nhiều chuỗi quán cùng dùng

Ở khoá này ta làm app cho tiệm cà phê bán **gói đăng ký**: khách mua một gói, tiệm giao cà phê theo từng **kỳ**, mỗi kỳ một số túi. Giờ app được bán lại cho nhiều chuỗi quán. Chuỗi A và chuỗi B cùng dùng một bản app do mình chạy, và hợp đồng ghi ba luật:

1. Mỗi chuỗi chỉ được xem và sửa gói của chính mình.
2. Mỗi chuỗi tự đánh số gói từ 1. Vì vậy chuỗi A và chuỗi B có thể cùng có một gói số 7.
3. Trụ sở mỗi chuỗi đặt giờ chốt đơn cho mọi quán của chuỗi đó. A đổi giờ chốt từ 9 giờ sang 10 giờ thì hai mươi quán của A đổi theo, còn B giữ nguyên.

### 1.2 Nhân viên A thấy gói của B

Cả hai chuỗi đang lưu gói trong cùng một bảng `plans`, và sáu kỳ của mỗi gói trong **bảng kỳ** `cycles`. Gói 7 của A giao 2 túi mỗi kỳ, gói 7 của B giao 5 túi.

1. Nhân viên A đăng nhập, mở gói số 7.
2. Code tìm gói bằng câu `SELECT * FROM plans WHERE id = 7`. Câu này không nhắc tới chuỗi nào, nên trả về cả hai dòng.
3. Màn hình lấy dòng đầu tiên. Hôm nay dòng của B đứng đầu, nên nhân viên A thấy 5 túi.
4. Nhân viên A sửa thành 3 túi và bấm lưu. Câu `UPDATE plans SET bags = 3 WHERE id = 7` cũng không nhắc tới chuỗi, nên đổi cả gói của B.

Luật 1 bị phá hai lần: đọc nhầm, rồi ghi nhầm. Hôm qua dòng của A đứng đầu nên màn hình hiện đúng 2 túi, và không ai thấy lỗi. Gốc lỗi nằm ở luật 2: số gói một mình không còn chỉ ra được một gói, nên **khoá chính** của bảng (cột dùng để nhận ra một dòng) phải là cặp (chuỗi, số gói), không phải `id`.

### 1.3 Tenant là gì

**Tenant là một khách hàng dùng chung phần mềm với các khách hàng khác, nhưng có dữ liệu và cấu hình phải giữ riêng.** Một app phục vụ nhiều tenant như vậy gọi là app **multi-tenant**. Ở đây mỗi chuỗi là một tenant.

Hình dung một toà văn phòng cho thuê. Các công ty dùng chung thang máy và bảo vệ, nhưng mỗi công ty có phòng riêng và chìa khoá riêng. Bảo vệ không mở cửa phòng theo lời người đứng trước cửa, mà theo thẻ ra vào đã đăng ký.

Trong app, "thẻ ra vào" là **phiên đăng nhập**: thông tin máy chủ tự ghi lại sau khi kiểm mật khẩu, trong đó có người này làm việc cho chuỗi nào. Mỗi yêu cầu đi qua hai bước:

1. Máy chủ đọc phiên và lấy **mã chuỗi**, tức mã tenant, ví dụ A. Số gói 7 do người dùng gửi lên, nhưng mã chuỗi chỉ lấy từ phiên, không bao giờ từ thứ người dùng gửi. Không có mã chuỗi thì dừng yêu cầu, chứ không coi là "xem hết".
2. Mọi câu đọc và ghi đều kèm mã chuỗi đó, lưu ở cột `tenant`, ví dụ `WHERE tenant = 'A' AND id = 7`.

### 1.4 Tenant khác người dùng thế nào

| | Người dùng | Tenant |
|---|---|---|
| Là gì | Một tài khoản đăng nhập | Một khách hàng của mình, gồm nhiều người dùng |
| Chung cái gì | Không chung gì với người khác | Mọi người dùng trong tenant thấy cùng gói, cùng giờ chốt |
| Luật bảo vệ | Ai được bấm nút nào (vai trò) | Dữ liệu của tenant này không lọt sang tenant khác |

### 1.5 Câu hỏi của bài này

Thứ gì nên dùng chung giữa các chuỗi, thứ gì nên tách riêng cho từng chuỗi? Khi đã dùng chung, làm sao chắc mọi đường đọc và ghi đều giữ đúng chuỗi? Và cái giá của mỗi cách là bao nhiêu?

## 2. Ý chính

**Chọn dùng chung hay tách riêng cho từng loại tài nguyên một, rồi bảo đảm mọi đường đọc và ghi tài nguyên đó đều lấy mã chuỗi từ phiên đăng nhập.** Khi tách riêng, chỗ dễ sai là bước chọn database của đúng tenant. Khi dùng chung, chỗ dễ sai là từng câu truy vấn: câu nào quên mã chuỗi cũng có thể lộ dữ liệu. Tài nguyên ở đây là thứ app cần để chạy: máy chạy code, database, danh sách việc chờ in.

### 2.1 Silo, pool và bridge

Có ba cách xếp tài nguyên cho tenant:

- **Silo**: mỗi tenant có tài nguyên riêng, ví dụ mỗi chuỗi một database. Câu truy vấn chạy trên database của A không thể trả dòng của B, với điều kiện app đã mở đúng database.
- **Pool**: các tenant dùng chung tài nguyên, mỗi dòng ghi thêm mã chuỗi để phân biệt. Rẻ hơn và chỉ phải nâng cấp một chỗ, nhưng câu nào quên mã tenant là lộ dữ liệu như mục 1.2.
- **Bridge**: trộn hai cách trên, chọn riêng cho từng tài nguyên.

Hình dưới là một bridge. Phần nhận yêu cầu (code nhận yêu cầu từ màn hình) và bảng gói dùng chung, nên hai gói số 7 nằm cạnh nhau. Việc in nhãn giao hàng thì vào hai **hàng đợi** riêng, tức danh sách việc chờ một chương trình chạy nền lấy ra làm.

<svg viewBox="0 0 480 250" role="img" aria-labelledby="arch32-map-t arch32-map-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch32-map-t">Hai chuỗi dùng chung phần nhận yêu cầu và bảng gói, tách hàng đợi in</title><desc id="arch32-map-d">Hai nhánh A và B nhập vào phần nhận yêu cầu chung rồi tách thành hai hàng đợi in. Bảng gói chứa cả hai dòng số 7.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="30" y="6" width="120" height="36" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="90" y="29">Chuỗi A</text>
<path d="M90 42 V58 H240 V74" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="330" y="6" width="120" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="390" y="29">Chuỗi B</text>
<path d="M390 42 V58 H240 V74" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="100" y="74" width="280" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="97">Phần nhận yêu cầu (chung)</text>
<path d="M240 110 V130 H80 V163 M240 130 H357 V150 M80 130 H190 V163" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="25" y="163" width="110" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="80" y="185">Hàng đợi</text>
<text x="80" y="202">in A</text>
<rect x="140" y="163" width="100" height="46" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="190" y="185">Hàng đợi</text>
<text x="190" y="202">in B</text>
<rect x="265" y="155" width="185" height="30" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="357" y="175">A · 7 · 2 túi</text>
<rect x="265" y="189" width="185" height="30" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="357" y="209">B · 7 · 5 túi</text>
<path d="M255 150 H460 V224 H255 Z" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="357" y="238" font-size="13">Bảng gói (chung)</text>
</g>
</svg>

Chọn theo từng tài nguyên vì mỗi tài nguyên có câu hỏi riêng. Nếu chuỗi A đòi khôi phục gói của mình từ bản sao lưu lúc 9 giờ sáng mà không kéo B lùi theo, bảng gói riêng cho A làm việc đó dễ hơn nhiều. Ví dụ trong hình chưa có yêu cầu khôi phục riêng, nên bảng gói vẫn chung.

> **Nguồn.** AWS mô tả silo, pool và bridge trong [SaaS Tenant Isolation Strategies, trang 4–12](https://docs.aws.amazon.com/pdfs/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.pdf). Cách tách hàng đợi in trong hình là lựa chọn của ví dụ.

### 2.2 Trong pool, đặt mã chuỗi vào một chỗ

Sửa lỗi ở mục 1.2 bằng cách nhớ thêm `tenant = ?` vào từng câu thì sớm muộn có người quên. Cách chắc hơn là mỗi yêu cầu nhận một **kho gói** (repository), tức một đối tượng gom mọi câu đọc và ghi bảng gói, đã gắn sẵn mã chuỗi lấy từ phiên. Code màn hình chỉ gọi `find(7)`. Việc không dùng thẳng kết nối database là quy ước của nhóm; code dưới đây không tự chặn được ai làm khác.

```ts
function plansFor(session: Session, db: Db) {
  const tenant = session.tenant;            // lấy từ phiên, không từ request
  if (!tenant) throw new Error("Thiếu tenant");
  const scope = "WHERE tenant = ? AND id = ?";
  return {
    find: (id: number) => db.get(`SELECT * FROM plans ${scope}`, tenant, id),
    resize: (id: number, bags: number) =>
      db.run(`UPDATE plans SET bags = ? ${scope}`, bags, tenant, id),
  };
}
```

Bấm hai tab để so cùng câu tìm gói số 7, trước và sau khi thêm mã chuỗi.

<ab-toggle data-labels="Chỉ số gói|Cả chuỗi và số gói">
<svg viewBox="0 0 480 162" role="img" aria-labelledby="arch32-q0-t arch32-q0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch32-q0-t">Tìm theo số gói</title><desc id="arch32-q0-d">Hai gói cùng số 7. Cả hai dòng khớp điều kiện.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="110" y="22">id = 7</text>
<text x="385" y="22">Trả cho nhân viên A</text>
<rect x="10" y="40" width="200" height="42" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="66">A    ·    7    ·    2 túi</text>
<path d="M210 61 h90 l-7 -5 m7 5 l-7 5" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="305" y="40" width="160" height="42" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="66">A · 2 túi</text>
<rect x="10" y="100" width="200" height="42" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="126">B    ·    7    ·    5 túi</text>
<path d="M210 121 h90 l-7 -5 m7 5 l-7 5" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="305" y="100" width="160" height="42" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="126">B · 5 túi</text>
</g>
</svg>
<svg viewBox="0 0 480 162" role="img" aria-labelledby="arch32-q1-t arch32-q1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch32-q1-t">Tìm theo chuỗi và số gói</title><desc id="arch32-q1-d">Hai gói cùng số 7. Chỉ dòng của A khớp điều kiện.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="110" y="22">tenant = A và id = 7</text>
<text x="385" y="22">Trả cho nhân viên A</text>
<rect x="10" y="40" width="200" height="42" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="66">A    ·    7    ·    2 túi</text>
<path d="M210 61 h90 l-7 -5 m7 5 l-7 5" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="305" y="40" width="160" height="42" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="66">A · 2 túi</text>
<rect x="10" y="100" width="200" height="42" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="126">B    ·    7    ·    5 túi</text>
</g>
</svg>
<ab-note>Cùng số 7 nên cả hai dòng lọt qua. Thứ tự dòng chỉ quyết định màn hình hiện dòng nào trước.</ab-note>
<ab-note>Mã chuỗi lấy từ phiên loại dòng của B trước khi kết quả về tới màn hình.</ab-note>
</ab-toggle>

Còn hai chỗ hay sót. Thứ nhất, câu ghép bảng gói với bảng kỳ (JOIN) phải so cả mã chuỗi lẫn số gói; ghép chỉ theo số 7 sẽ kéo sáu kỳ của gói 7 bên B vào gói của A. Thứ hai, người sửa chính kho gói vẫn viết được câu mới quên `scope`, nên test phải chạy mỗi thao tác với cả hai chuỗi cùng có gói số 7, rồi đọc lại toàn bảng xem dòng của chuỗi kia có đổi không.

PostgreSQL có thêm một lớp ngay tại bảng gọi là **row-level security** (RLS): chính sách gắn vào bảng quy định một vai trò database (tài khoản app dùng để kết nối) được thấy và ghi những dòng nào. App đặt mã chuỗi vào kết nối, và chính sách lọc theo mã đó. Bẫy nằm ở **connection pool**: app giữ sẵn vài kết nối và cho các yêu cầu dùng lại. Nếu mã chuỗi gắn vào kết nối, yêu cầu của A có thể nhận kết nối còn mang mã B của yêu cầu trước. Cách sửa là đặt mã trong từng transaction (nhóm câu chạy trọn hoặc không chạy gì), ví dụ bằng `SET LOCAL`, để mã tự mất khi transaction kết thúc.

> **Nguồn.** [PostgreSQL — Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): chủ bảng thường bỏ qua RLS, trừ khi bật `FORCE ROW LEVEL SECURITY`; superuser và vai trò có `BYPASSRLS` luôn bỏ qua. Vì vậy phải thử bằng đúng vai trò mà app dùng.

### 2.3 Dùng chung thì một tenant có thể làm chậm tenant khác

Dùng chung còn một rủi ro khác. Giả sử hai hàng đợi in A và B dùng chung một **tiến trình in**, tức một chương trình chạy nền lấy từng việc ra in nhãn. Tiến trình này luôn lấy hết việc của A rồi mới nhìn sang B. A gửi 600 việc ngay trước khi B gửi một việc, nên B phải chờ cả 600 việc của A.

Tình trạng một tenant dùng tài nguyên chung khiến tenant khác bị chậm gọi là **noisy neighbor** (hàng xóm ồn). Đồ thị tổng số nhãn in mỗi phút không cho thấy B đang chờ; phải ghi thời gian chờ theo **từng chuỗi**. Cách sửa rẻ nhất thường là đổi cách lấy việc (mục 4).

## 3. Con số và một phép tính thử

Muốn báo giá cho A, phải biết phục vụ A tốn bao nhiêu khi dùng chung máy với B. Giả sử một tháng:

- Phần nhận yêu cầu chung tốn 120 đơn vị. Trong đó 40 là phí duy trì tối thiểu, có hay không có khách cũng phải trả, chia đều cho hai chuỗi.
- 80 còn lại chia theo thời gian CPU đã dùng: A dùng 900 giây, B dùng 100 giây.
- Hai hàng đợi in riêng tốn thêm 6 đơn vị cho A và 4 cho B.

Phần của A là 40 / 2 + 80 × 900 / 1.000 + 6 = 20 + 72 + 6 = **98**. Phần của B là 20 + 8 + 4 = **32**. Cộng lại 130, khớp tổng hoá đơn.

Nếu chia đều 130 thì mỗi chuỗi chịu 65. Báo giá 80 cho A có vẻ lãi 15 theo cách chia đều, nhưng lỗ 18 theo cách chia theo CPU. Vì lãi hay lỗ phụ thuộc cách chia, trước khi báo giá phải kiểm chi phí thật có tăng theo thời gian CPU không.

> **Chưa đo.** Các con số trên là giả định. Đây là quy ước phân bổ, không phải số tiền tiết kiệm được: nếu A rời đi, 40 đơn vị phí duy trì vẫn còn.

## 4. Mô hình hoá từng bước

Quay lại tiến trình in ở mục 2.3. Để dễ đếm, cho mỗi việc in mất đúng 1 giây và chỉ có một tiến trình in. Lúc 0 giây, hàng đợi A có 600 việc, hàng đợi B có 1 việc, không có việc mới.

| Thứ tự in | Lấy hết A trước | Xen kẽ A, B |
|---:|---|---|
| 1 | A, việc 1 | A, việc 1 |
| 2 | A, việc 2 | B, việc 1 (bắt đầu ở giây 1) |
| 3 | A, việc 3 | A, việc 2 |
| … | … | … |
| 601 | B, việc 1 (bắt đầu ở giây 600) | A, việc 600 |

Cùng một tiến trình, cùng tổng 601 giây. Cách "xen kẽ" (round robin: mỗi hàng đợi đến lượt lấy một việc) đưa thời gian chờ của B từ 600 giây xuống 1 giây, còn A chỉ chậm thêm 1 giây ở việc cuối.

**Đổi một chi tiết.** B gửi 600 việc, A gửi 600 việc, cùng lúc. Xen kẽ vẫn công bằng, nhưng giờ cả hai cùng chờ tới giây 1.200 mới xong. Nếu cả A và B đều được hứa in xong trong 600 giây thì 1.200 việc cần 1.200 giây, vượt sức một tiến trình dù sắp thứ tự thế nào. Lúc đó mới đáng thêm tiến trình in, ví dụ cho B một tiến trình riêng, tức chuyển tài nguyên này sang silo.

<details>
<summary>Vì sao đồ thị tổng số nhãn in mỗi phút không cho thấy lỗi ở cột "Lấy hết A trước"?</summary>

Ở cả hai cột, tiến trình in luôn bận và in 60 nhãn mỗi phút; chỉ thứ tự đổi. Lỗi chỉ hiện khi tách thời gian chờ theo từng chuỗi: B chờ 600 giây ở cột trái, 1 giây ở cột phải.

</details>

## 5. Khi nào không dùng

**Một công ty nhiều chi nhánh không cần multi-tenant.** Dấu hiệu: các chi nhánh cùng một chủ, được phép xem sổ của nhau, dùng chung cấu hình. Cách đơn giản hơn là phân quyền theo vai trò cộng bộ lọc chi nhánh trên báo cáo. Lý do: biến mỗi chi nhánh thành tenant thì báo cáo toàn công ty phải gom lại dữ liệu đã tách vô cớ.

**Đừng tách database chỉ vì một tenant làm chậm tenant khác.** Dấu hiệu: chỉ hàng đợi in chậm, bảng gói vẫn nhanh. Cách đơn giản hơn là xen kẽ như mục 4, đo lại thời gian chờ theo từng chuỗi. Lý do: tách database không thêm được giây nào cho tiến trình in, mà còn bắt mình nâng cấp schema (cấu trúc bảng) trên từng database một.

**Đừng giữ pool khi hợp đồng cấm chung bảng.** Dấu hiệu: khách ghi rõ dữ liệu phải ở database riêng. Cách đơn giản hơn là silo cho đúng tài nguyên đó, còn code app vẫn là một bản cho mọi chuỗi. Lý do: test qua hết không thay được điều khoản hợp đồng.

## 6. Tự kiểm

**1. Kho gói đã trả đúng gói 7 của A. Vì sao màn chi tiết vẫn có thể hiện mười hai kỳ?**

<details>
<summary>Đáp án</summary>

Câu ghép gói với kỳ chỉ so số gói 7, nên kéo cả sáu kỳ của A lẫn sáu kỳ của B. Điều kiện ghép phải so cả mã chuỗi và số gói, và test phải có hai chuỗi cùng gói số 7 với lịch khác nhau.

</details>

**2. Vì sao tách hàng đợi in A và B chưa chắc giúp B in sớm hơn?**

<details>
<summary>Đáp án</summary>

Hai hàng đợi vẫn chờ cùng một tiến trình in. Nếu tiến trình lấy hết A trước thì B vẫn chờ tới khi A hết việc; phải đổi cách lấy việc sang xen kẽ.

</details>

**3. Vì sao lấy mã chuỗi từ tham số yêu cầu gửi lên, rồi đưa vào điều kiện `tenant = ?`, vẫn để lộ dữ liệu?**

<details>
<summary>Đáp án</summary>

Người dùng của A tự sửa tham số thành B là đọc được gói của B. Mã chuỗi phải lấy từ phiên do máy chủ ghi sau khi kiểm đăng nhập.

</details>

**Ôn lại — Bài 15. Hai nhân viên của A cùng đọc gói 7 ở phiên bản 3. Người thứ nhất lưu, gói lên phiên bản 4. Điều kiện mã chuỗi và số gói có chặn lần lưu thứ hai không?**

<details>
<summary>Đáp án</summary>

Không. Cả hai lần lưu đều tìm đúng dòng của A. Muốn chặn phải dùng khoá lạc quan (optimistic lock): câu ghi so thêm số phiên bản đã đọc, và lần thứ hai không khớp vì phiên bản đã lên 4.

</details>

## 7. Đi sâu

- [[kc-30-saas-multitenant-chon-idp]] — khi mỗi chuỗi muốn dùng hệ thống đăng nhập riêng, mã chuỗi trong phiên đến từ đâu.
- [[dst-24-hotspot-noisy-neighbor]] — giới hạn tài nguyên cho từng khách khi tải lớn hơn mục 4.
- [[dst-19-migrations-online-schema]] — đổi khoá chính sang cặp (mã chuỗi, số gói) trên bảng lớn mà vẫn nhận đơn.

→ **Bài 33 — Các style còn lại** — việc in nhãn chạy nền tách khỏi phần nhận yêu cầu là một style riêng; bài sau xem nó cùng vài style khác.
