# Bài 32 — Kiến trúc multi-tenant

## 1. Tình huống

Một chuỗi quán cà phê muốn mua quyền dùng phần mềm giao định kỳ, gửi kèm bảng câu hỏi bảo mật. Đến ô “dữ liệu của chúng tôi nằm chung bảng với ai?”, người phụ trách bán hàng chuyển cả bảng cho bạn. Chuỗi muốn giữ cách đánh số gói từ 1 như trong sổ của họ, trong khi khách hàng đầu tiên của bạn đã dùng đến số 7. Họ còn hỏi nếu rút khỏi dịch vụ thì mất bao lâu để lấy bản sao cuối cùng và xoá phần còn lại. Bạn cần mở những gì ngoài sơ đồ database để trả lời được cả hai câu?

## ⏸ Dừng lại — đoán trước

Hai chuỗi A và B đều có gói số 7. Nhân viên A đã đăng nhập, muốn xem số túi trong gói của mình. Dấu hiệu nào thuyết phục nhất khi xem code xử lý yêu cầu này?

- A. Màn hình chỉ hiện số gói của A trong danh sách chọn.
- B. Bảng gói đã có khoá chính gồm mã chuỗi và số gói.
- C. Nơi xử lý nhận một kho gói đã giới hạn theo chuỗi của phiên đăng nhập, chỉ cần gọi `find(7)`.

## 2. Cơ chế

### 2.1 Tách thứ gì, cho ai?

Chọn C. Muốn kiểm tra tiếp, mở chỗ tạo kho và câu truy vấn bên trong nó. Danh sách chọn chỉ cho biết màn hình vừa hiển thị gì. Khoá chính ở B cho phép hai dòng cùng số 7 tồn tại hợp lệ, nhưng khi chỉ tìm theo số 7 thì cả hai đều thoả.

Một tenant là một khách hàng dùng chung phần mềm với những khách hàng khác, có dữ liệu và cấu hình cần giữ riêng. Trong hợp đồng này mỗi chuỗi là một tenant. Hai mươi quán của A cùng dùng một giờ chốt đơn do trụ sở A đặt. Đổi giờ chốt từ 9 sang 10 phải có hiệu lực ở cả hai mươi quán và không đổi giờ chốt của B. Nếu lấy mỗi tài khoản nhân viên làm một tenant thì ngay cả hai người làm hai ca ở cùng quán cũng không thấy cùng một lịch.

**Hãy chọn phần dùng chung và phần dành riêng theo từng tài nguyên, rồi chỉ ra cơ chế giữ đúng phạm vi tenant ở mọi đường đọc và ghi tài nguyên đó.**

Silo là cách dành riêng một tập tài nguyên cho từng tenant. Pool là cách cho nhiều tenant dùng chung tài nguyên và phân biệt phần của từng bên ngay trong đó. Bridge là cách kết hợp hai cách trên trong một hệ thống.

Thử điền bảng câu hỏi cho phương án sau. Cùng một nhóm tiến trình nhận yêu cầu HTTP của cả hai chuỗi. Bảng gói cũng chung, còn việc in nhãn giao hàng được đưa vào hai hàng đợi riêng. Nhìn chỗ hai đường nhập lại và tách ra trong hình để xác định lời hứa nào có thể kiểm tra bằng cách đếm tài nguyên.

<svg viewBox="0 0 480 240" role="img" aria-labelledby="arch32-map-t arch32-map-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch32-map-t">Hai chuỗi dùng chung API và dữ liệu, tách hàng đợi</title><desc id="arch32-map-d">Hai nhánh A và B nhập vào API rồi tách riêng khi xếp việc. Bảng gói chứa cả hai dòng số 7.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="30" y="6" width="120" height="36" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="90" y="29">Chuỗi A</text>
<path d="M90 42 V58 H240 V74" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="330" y="6" width="120" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="390" y="29">Chuỗi B</text>
<path d="M390 42 V58 H240 V74" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="120" y="74" width="240" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="97">API chung</text>
<path d="M240 110 V130 H80 V163 M240 130 H325 V150 M80 130 H190 V163" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="30" y="163" width="100" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="80" y="191">Hàng A</text>
<rect x="265" y="155" width="185" height="30" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="357" y="175">A · 7 · 2 túi</text>
<rect x="140" y="163" width="100" height="46" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="190" y="191">Hàng B</text>
<rect x="265" y="189" width="185" height="30" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="357" y="209">B · 7 · 5 túi</text>
<path d="M255 150 H460 V224 H255 Z" stroke="currentColor" fill="none" stroke-width="1.5"/>
</g>
</svg>

Ta có thể trả lời rằng các gói nằm cùng bảng với gói của chuỗi khác thuộc cùng nhóm phục vụ. Khi A muốn biết cụ thể có ai đọc được dữ liệu của họ, cần mô tả quyền của ứng dụng và của người vận hành. Chỉ đưa tên các bên cùng bảng vừa để lộ danh sách khách hàng vừa chưa trả lời được câu hỏi về quyền.

Giả sử A yêu cầu lưu bản sao riêng để tự khôi phục. Có thể đổi riêng nơi lưu gói và lịch giao của A, vẫn giữ nhóm tiến trình chung. Lúc ấy phải kiểm tra chỗ chọn kết nối. Nếu mỗi chuỗi có một file database riêng, một câu SQL chạy trên file của A sẽ không đọc nhầm dòng của B, với điều kiện chương trình đã mở đúng file. Chuyển sang silo dời một phần trách nhiệm sang nơi chọn tài nguyên.

> **Nguồn.** AWS mô tả silo, pool và bridge trong [SaaS Tenant Isolation Strategies, trang 4–12](https://docs.aws.amazon.com/pdfs/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.pdf). Ngay cả khi cấp riêng cả cụm cho từng khách, nhà cung cấp vẫn có thể dùng chung quy trình tiếp nhận khách, triển khai và vận hành. Cách tách riêng hàng in trong hình là lựa chọn của ví dụ.

### 2.2 Từ phiên đăng nhập tới dòng số 7

Lần ngược từ `find(7)`. Số 7 do người dùng chọn. Mã A phải đến từ phiên mà máy chủ đã xác thực và đã kiểm tra người này được làm việc cho A. Một kế toán làm cho cả hai chuỗi có thể chọn chuỗi trên giao diện. Khi đổi chuỗi, máy chủ cần kiểm tra lại tư cách thành viên trước khi lập ngữ cảnh mới. Nếu không xác định được chuỗi thì dừng yêu cầu. Đừng để “thiếu mã” có nghĩa là “xem hết”.

Mỗi yêu cầu nhận một kho riêng. Trong `kho.ts`, giá trị `tenant` được giữ trong phạm vi của lần gọi hàm tạo kho. Hai phương thức dùng lại cùng điều kiện `scope`. Khi A và B gọi xen kẽ, việc tạo kho B không thể thay giá trị mà kho A đã giữ như khi dùng một biến toàn cục.

```ts
  const tenant = session.tenant;
  if (!tenant) throw new Error("Thiếu tenant");
  const scope = "WHERE tenant = ? AND id = ?";
  return {
    find(id: number) {
      return db.prepare(`SELECT * FROM plans ${scope}`).all(tenant, id);
    },
    resize(id: number, bags: number) {
      return db.prepare(`UPDATE plans SET bags = ? ${scope}`).run(bags, tenant, id).changes;
    },
  };
```

Chuyển giữa hai thẻ và nhìn số đường đi tới kết quả. Nếu đổi từ lấy tất cả dòng sang lấy dòng đầu tiên, màn hình có thể hiện đúng 2 túi cho A dù câu truy vấn vẫn sai. Lặp lại với B mới thấy vì sao không thể lấy số dòng hiển thị làm bằng chứng.

<ab-toggle data-labels="Chỉ mã gói|Cả chuỗi và gói">
<svg viewBox="0 0 480 162" role="img" aria-labelledby="arch32-q0-t arch32-q0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch32-q0-t">Phạm vi tìm gói</title><desc id="arch32-q0-d">Hai gói trùng mã 7. Cả hai dòng khớp.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="110" y="22">id = 7</text>
<text x="385" y="22">Kết quả của A</text>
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
<title id="arch32-q1-t">Phạm vi tìm gói</title><desc id="arch32-q1-d">Hai gói trùng mã 7. Chỉ dòng A khớp.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="110" y="22">tenant = A và id = 7</text>
<text x="385" y="22">Kết quả của A</text>
<rect x="10" y="40" width="200" height="42" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="66">A    ·    7    ·    2 túi</text>
<path d="M210 61 h90 l-7 -5 m7 5 l-7 5" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="305" y="40" width="160" height="42" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="66">A · 2 túi</text>
<rect x="10" y="100" width="200" height="42" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="126">B    ·    7    ·    5 túi</text>
</g>
</svg>
<ab-note>Cùng số 7 nên cả hai dòng đi qua phép lọc. Thứ tự chỉ quyết định dòng nào đứng đầu.</ab-note>
<ab-note>Thêm mã chuỗi lấy từ phiên loại dòng của B trước khi trả kết quả cho nơi gọi.</ab-note>
</ab-toggle>

Đưa kho vào hàm xử lý thay cho kết nối thô thì người viết màn mới không phải nhớ thêm điều kiện vào từng lần gọi. Người sửa chính kho vẫn viết được câu SQL mới bỏ qua `scope`. Vì thế lab còn kiểm tra danh sách thao tác và kết quả của từng thao tác. Với truy vấn nối gói với kỳ, hãy kiểm tra cả cặp mã chuỗi và mã gói ở điều kiện nối. Lọc đúng gói phía trái rồi nối chỉ bằng số 7 vẫn ghép được sáu kỳ của B vào gói A.

Ở PostgreSQL có thể thêm một lớp ngay tại bảng. Row-level security (RLS) cho phép đặt chính sách giới hạn những dòng một vai trò được nhìn thấy hoặc được ghi. Khi đã bật RLS mà chưa có chính sách cho phép thì mặc định chặn truy cập dòng thông thường. Nếu chính sách dựa trên tenant của phiên kết nối, cần đặt đúng ngữ cảnh cho giao dịch đang chạy và kiểm tra việc dùng lại kết nối giữa hai yêu cầu. Chính sách nhận nhầm B vẫn sẽ lọc rất chính xác ra dữ liệu của B.

> **Nguồn.** [PostgreSQL — Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) nêu chủ bảng thường bỏ qua RLS, trừ khi áp dụng `FORCE ROW LEVEL SECURITY` cho chủ bảng. Superuser và vai trò có `BYPASSRLS` luôn bỏ qua. Hãy thử bằng đúng vai trò chạy ứng dụng. Lab dùng SQLite, không có cơ chế RLS này.

#### ⏸ Dừng lại — đoán trước

A gửi 600 việc in trước khi B gửi một việc. Hai chuỗi có hai hàng riêng nhưng cùng dùng một tiến trình in, mỗi lần lấy một việc và luôn vét hết hàng A trước khi nhìn sang B. Mỗi việc mất đúng một giây. B bắt đầu được in sau bao lâu nếu chưa việc nào bắt đầu và không có việc mới?

- A. Ngay lập tức vì hai hàng đã tách.
- B. Sau một giây vì chỉ có một tiến trình.
- C. Sau 600 giây vì thứ tự lấy việc vẫn cho A dùng hết lượt.

### 2.3 Những việc phải làm được cho đúng một khách hàng

Chọn C. Suốt 600 giây, tiến trình vẫn làm việc đúng tốc độ. Nhìn tổng số nhãn in mỗi phút sẽ không thấy B phải chờ mười phút. Đây là noisy neighbor, tình trạng một khách dùng tài nguyên chung khiến khách khác bị chậm. Ghi thời gian từ lúc vào hàng đến lúc bắt đầu in theo từng chuỗi sẽ thấy chỗ cần sửa. Nếu chỉ cần cho B một lượt sau mỗi lượt A khi cả hai có việc, hãy thử đổi cách lấy việc trước khi mua máy in thứ hai.

Quay lại yêu cầu lấy bản sao. Sao lưu cả database chung bảo vệ trước sự cố mất cả cụm. Để đưa riêng A về 9 giờ sáng mà giữ các đơn B vừa tạo lúc 10 giờ, hãy phục hồi bản sao sang nơi tạm, trích đúng các dòng của A, kiểm quan hệ giữa chúng rồi thay phần A trong lúc đã chặn ghi của A. Phải quyết định xử lý các kỳ A đã giao sau 9 giờ ra sao trước khi mở lại. Phục hồi nguyên cụm tại chỗ sẽ kéo cả B lùi một giờ.

Với file riêng, có thể phục hồi một file đã sao lưu nhất quán, kiểm tra rồi chuyển kết nối A sang bản phục hồi. Vẫn phải đối soát hàng đã giao. Với bridge, nếu gói nằm riêng mà việc in nằm chung, cần kiểm cả những việc đang chờ mang mã A. Một việc cũ chạy sau khi xoá có thể tạo lại nhãn chứa địa chỉ khách.

Khi thay cấu trúc bảng, hay schema, chiều thuận lợi lại đổi. Thêm cột vào bảng chung chỉ chạy một lần nhưng mọi chuỗi cùng chịu tác động nếu thao tác giữ khoá lâu. Khi mỗi chuỗi có một file riêng, có thể thử trên một file trước, đổi lại phải biết file nào đã lên phiên bản mới và code hiện hành còn đọc được file cũ hay không. Bridge có cả hai lịch nâng cấp. Khi chuyển A giữa hai nơi lưu, kiểm phiên bản đích trước khi chép.

## 3. Con số và một phép tính thử

Giả sử một tháng nhóm tiến trình chung tốn 120 đơn vị, trong đó 40 là chi phí duy trì tối thiểu chia đều cho A và B. Nhóm quy ước phân bổ 80 còn lại theo giây CPU đã ghi nhận. A dùng 900 giây, B dùng 100 giây. Hai hàng in riêng tốn thêm 6 và 4 đơn vị. Tính cho A được 40 / 2 + 80 × 900 / 1.000 + 6 = 98. B chịu 20 + 8 + 4 = 32. Cộng lại được 130, khớp hoá đơn giả định.

Nếu chia đều cả 130 thì mỗi bên chịu 65. Báo giá 80 cho A có vẻ dư 15 theo cách chia đều, nhưng lại thiếu 18 theo cách vừa tính. Trước khi kết luận A đang lỗ, kiểm tra xem giây CPU có thật sự giải thích phần chi biến đổi hay hoá đơn chủ yếu do lưu bản sao. Hãy thử giảm một nửa việc in của A và hỏi khoản nào trên hoá đơn thực sự giảm.

> **Suy luận.** Đây là quy ước phân bổ để so giá phục vụ từng khách. Khi A rời đi, 40 đơn vị duy trì có thể vẫn còn nguyên. Không thể lấy 98 làm số tiền chắc chắn tiết kiệm được.

Giờ đếm một việc cụ thể trên lab. Mỗi chuỗi có một gói, sáu kỳ và một cấu hình. Bản pool phải xoá kỳ trước gói vì khoá ngoại, rồi xoá cấu hình. Bản silo đóng kết nối trước khi bỏ file. Chỉ đếm lệnh loại dữ liệu đang dùng, tách khỏi bước chuẩn bị và kiểm tra.

| Việc cho một chuỗi | Pool | Silo theo file |
|---|---|---|
| Loại dữ liệu đang dùng | 3 câu xoá trong 1 giao dịch | 1 lần bỏ file |
| Số dòng phải biến mất | 6 + 1 + 1 = 8 | Cả 8 dòng theo file |
| Số dòng B phải giữ nguyên | 8 | 8 |

Nếu có thêm bảng địa chỉ độc lập, số câu xoá riêng từng bảng tăng lên bốn, còn số file A vẫn là một. Nếu thiết kế xoá dây chuyền qua khoá ngoại thì số câu gọi từ ứng dụng có thể giảm. Vẫn phải kiểm đủ bốn bảng. Ba câu SQL và một lần bỏ file không cho biết cách nào nhanh hơn.

## 4. Thực hành

Dùng Node.js từ 22.18, không cần cài package. Dữ liệu dưới đây do `db.ts` tạo lại mỗi lần chạy. Bắt đầu từ gốc repo.

```bash
cd labs/architecture/arch-32-tenant
npm run -s truoc
```

```text
A / 7 [{"tenant":"A","id":7,"bags":2},{"tenant":"B","id":7,"bags":5}]
```

Mở `truoc.ts`. Chỉ có một truy vấn lấy gói. Tham số đã được truyền qua dấu hỏi, nhưng điều kiện chưa đủ để chọn đúng dòng.

```ts
const rows = db.prepare("SELECT * FROM plans WHERE id = ? ORDER BY tenant").all(7);
```

Đọc `sau.ts` trước khi chạy. Lab dựng sẵn đối tượng phiên thay cho bước đăng nhập, không triển khai máy chủ xác thực. Trên cùng yêu cầu, tham số do bên gọi gửi ghi B, còn phiên ghi A. Theo dõi giá trị nào đi vào `scope` trong `kho.ts`.

```ts
const request = { id: 7, tenant: "B" };
const plans = bind(db, { tenant: "A" }, request);
console.log("A / 7", JSON.stringify(plans.find(request.id)));
```

```bash
npm run -s sau
npm run -s test
npm run -s xoa
```

```text
A / 7 [{"tenant":"A","id":7,"bags":2}]
A find OK
A resize OK
B find OK
B resize OK
pool: 3 DELETE, 6+1+1 dòng, B còn 8
silo: 1 unlink, B còn 8
```

Trong `test.ts`, mỗi cặp chuỗi và thao tác bắt đầu với dữ liệu mới. Test thử cả mã 8 chưa tồn tại. Khi sửa số túi, test đọc lại toàn bảng bằng một truy vấn không đi qua `scope`. Nếu chỉ gọi lại `find` của A, bạn không biết số túi của B có bị sửa theo không. Trong `xoa.ts`, tìm hai chỗ so dữ liệu còn lại với `expected`. B còn đủ tám dòng nhưng bị đổi giờ chốt cũng phải trượt.

**Cố ý làm hỏng.** Tạo bản sao tạm, kiểm tra đường dẫn in ra kết thúc bằng `/copy`. Từ đây chỉ sửa file trong bản sao.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Trong `kho.ts` đổi vế phải của `const tenant` từ `session.tenant` thành `request.tenant ?? session.tenant`. Giữ nguyên SQL. Chạy `npm run -s sau`, rồi `npm run -s test`. Đây là dòng của chương trình và dòng báo lỗi đầu tiên của phần kiểm tra.

```text
A / 7 [{"tenant":"B","id":7,"bags":5}]
```

```text
AssertionError [ERR_ASSERTION]: Missing expected exception.
```

**Tự tìm.** Vì sao test dừng trước cả khi so 2 túi với 5 túi? Nếu ngày mai có thêm thao tác đếm gói, làm sao biết người viết đã nhớ thử nó với cả hai chuỗi?

<details>
<summary>Đối chiếu và thử thêm thao tác thứ ba</summary>

Test đầu tiên đòi từ chối phiên có mã chuỗi rỗng. Khi tham số B được ưu tiên, kho vẫn được tạo nên thiếu ngoại lệ. Khôi phục bằng `cp "$LAB/kho.ts" .`. Trong đối tượng sau `return {` của kho, thêm phương thức này.

```ts
    count() { return db.prepare("SELECT count(*) AS n FROM plans").get()!.n; },
```

Chạy `npm run -s test`. Phép so tên phương thức với tên ca kiểm tra báo `Thiếu ca kiểm tra` và chỉ ra `'count'`. Thêm dòng sau ngay trước `find:` trong `cases` ở `test.ts` rồi chạy lại.

```ts
  count: (store) => { assert.equal(store.count(), 1); },
```

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

2 !== 1
```

Kiểm tên chỉ bắt thiếu ca. Kỳ vọng mỗi chuỗi có đúng một gói mới bắt được câu đếm quên điều kiện. Nếu cả hai chuỗi đều có một gói, đếm nhầm riêng B cho A vẫn được 1. Muốn phân biệt cả trường hợp ấy hãy thêm một gói chỉ cho B và đổi kỳ vọng tương ứng.

</details>

**Khôi phục.** Chép lại cả hai file vào bản sao. Kiểm tra kết quả trở về 2 túi của A và đủ bốn dòng OK rồi quay lại bản gốc.

```bash
cp "$LAB/kho.ts" "$LAB/test.ts" .
npm run -s sau
npm run -s test
cd "$LAB"
```

## 5. Khi nào không dùng

Trước khi chọn, lấy một tài nguyên cụ thể như bảng gói, điền từng hàng dưới đây rồi làm lại cho hàng đợi. Hai cột có thể thắng ở hai tài nguyên khác nhau.

| Câu hỏi | Nghiêng về dùng chung | Nghiêng về dành riêng |
|---|---|---|
| Khách yêu cầu tách tới đâu? | Cho phép chung bảng nếu kiểm soát truy cập | Hợp đồng đòi kho dữ liệu riêng |
| Thử khôi phục một khách mất bao lâu? | Trích và đối soát kịp hạn | Chỉ phục hồi riêng mới kịp hạn |
| Khi tải một bên tăng, bên khác chờ bao lâu? | Chia lượt đã đạt mức cam kết | Chia lượt vẫn trễ vì hết năng lực xử lý |
| Ai theo dõi nâng cấp? | Chỉ quản được một phiên bản | Đã kiểm được phiên bản và lỗi từng nơi |

Nếu ứng dụng nội bộ chỉ phục vụ một công ty, các chi nhánh cùng xem sổ và cùng cấu hình, dùng quyền theo vai trò và bộ lọc chi nhánh cho báo cáo là đủ. Tách mỗi chi nhánh thành tenant sẽ buộc báo cáo chung đi gom lại dữ liệu vốn được phép xem cùng nhau.

Nếu chỉ hàng in gây chậm, đo lại sau khi chia lượt. Khi B đã được in đúng hạn, giữ bảng gói chung giúp tránh phải nâng cấp từng file. Tách file không tạo thêm một giây nào cho tiến trình in.

Nếu hợp đồng cấm để chung bảng, bỏ phương án pool cho bảng đó ngay cả khi bộ test qua hết. Một kho riêng cho khách này và cùng một bản ứng dụng cho mọi người đáp ứng đúng phạm vi cam kết, tránh phải duy trì thêm một bản phát hành.

Ngay cả khi đã chọn đúng, dữ liệu cũ vẫn có thể chỉ mang số 7. Phải tìm chứng từ gốc để gán lại chuỗi, cách ly các dòng chưa rõ chủ rồi mới đổi khoá và mở đọc. Kiểm cả bản xuất, bộ nhớ đệm và bản sao lưu. Xoá file đang dùng không xoá các bản sao ấy. Muốn hứa ngày xoá sạch, cần biết hạn lưu từng loại và cách ngăn bản phục hồi đưa dữ liệu đã xoá trở lại.

## 6. Tự kiểm

**1. Vì sao kho trả đúng gói mà màn chi tiết vẫn có thể hiện mười hai kỳ?**

<details>
<summary>Đáp án</summary>

Phép nối chỉ theo số 7 ghép sáu kỳ mỗi bên vào cùng gói. Kiểm tra cả mã chuỗi trong điều kiện nối và thử với hai lịch khác nhau.

</details>

**2. Vì sao tách hàng chưa chắc giúp B in sớm hơn?**

<details>
<summary>Đáp án</summary>

Hai hàng vẫn đợi cùng một tiến trình. Nếu nó luôn vét A trước thì thời gian B chờ phụ thuộc vào lượng việc A còn gửi tới.

</details>

**3. Vì sao phục hồi thử cả cụm thành công vẫn chưa trả lời được yêu cầu của A?**

<details>
<summary>Đáp án</summary>

Phải chứng minh lấy riêng được A ở thời điểm đã hẹn, còn các thay đổi mới hơn của B vẫn nguyên vẹn. Đo cả thời gian trích, đối soát và chuyển lại nơi đọc.

</details>

**Ôn lại — Bài 15. Hai nhân viên A cùng đọc gói 7 ở phiên bản 3. Sau khi người thứ nhất lưu lên 4, điều kiện mã chuỗi và mã gói có chặn lần lưu trên bản cũ không?**

<details>
<summary>Đáp án</summary>

Không. Cả hai vẫn tìm đúng dòng. Với optimistic lock, câu ghi còn so phiên bản đã đọc và tăng phiên bản khi thành công. Lần thứ hai không khớp dòng nào. Kho thu nhỏ của bài này chỉ kiểm phạm vi tenant.

</details>

## 7. Đi sâu

- [[kc-30-saas-multitenant-chon-idp]] — Đọc mục 3.2 khi từng chuỗi muốn dùng hệ thống đăng nhập riêng.
- [[dst-24-hotspot-noisy-neighbor]] — Đọc mục 8 khi cần chia lượt và giới hạn tài nguyên cho từng khách.
- [[dst-19-migrations-online-schema]] — Đọc khi phải đổi khoá trên bảng lớn trong lúc vẫn nhận đơn.

→ **Bài 33 — Các style còn lại** — Khi việc in nhãn làm chậm cả màn xem gói, ngoài chia lượt giữa các chuỗi còn có thể đổi cách tổ chức phần nhận yêu cầu và phần làm việc ra sao?
