# Bài 4 — Vẽ và ghi quyết định

## 1. Bắt đầu từ ví dụ

### 1.1 App và cách nó đang chạy

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê theo từng **kỳ**. Khách đặt gói và bỏ kỳ trên app, nhân viên có thể bỏ kỳ hộ khách. Mỗi sáng, **phần thu tiền** tìm các kỳ đến hạn, nhờ **cổng thanh toán** (dịch vụ bên ngoài trừ tiền thẻ của khách) thu tiền, rồi gửi mail báo kết quả. Tiệm có một luật:

> Mỗi kỳ đến hạn phải được thu tiền ngay trong sáng hôm đó.

Toàn bộ app chạy trong một chương trình Node.js nhận yêu cầu HTTP, gọi là **chương trình API**. Phần thu tiền không tự chạy theo giờ: ai đó gửi `POST /jobs/charge` thì chương trình API chạy phần thu tiền và chờ xong mới trả lời.

Dữ liệu nằm trong một file SQLite. File `db.ts` đọc biến môi trường `DB_FILE` để biết mở database ở file nào. Biến này được ghi trong file `.env`, và chỉ chương trình API nạp `.env` lúc khởi động. Chương trình nào chạy mà không có `DB_FILE` thì `db.ts` để SQLite giữ database **trong bộ nhớ** của chính chương trình đó: chương trình khác không thấy, tắt là mất. Mỗi khi mở một database trống, `db.ts` chèn sẵn hai gói mẫu `weekly` và `monthly`.

### 1.2 Tách phần thu tiền, sáng hôm đó không thu được kỳ nào

Tuần tới tiệm muốn tắt chương trình API để bảo trì, đúng vào giờ thu tiền. Bạn mới vào team và nhận việc này. Người viết phần thu tiền đã nghỉ việc.

1. Bạn chép phần thu tiền ra thành một chương trình Node.js thứ hai, chạy theo giờ hẹn. Từ đây gọi nó là **chương trình thu tiền**, để phân biệt với **phần thu tiền** là đoạn code. Chương trình này import cùng file `db.ts`, nhưng không nạp `.env`, nên không có `DB_FILE`.
2. Chạy thử: khách tạo một gói qua chương trình API. Chương trình thu tiền thấy hai gói mẫu, nhưng không thấy kỳ nào của khách vừa tạo.
3. Lý do: chương trình API mở file database, còn chương trình thu tiền mở một database trong bộ nhớ của riêng nó, trống, nên `db.ts` chèn gói mẫu vào. Hai database giống nhau ở gói mẫu, nhưng không chung một dòng nào khác.

Nếu đưa bản này lên chạy thật, sáng hôm đó không kỳ nào được thu. Bạn thiếu hai thứ: một hình cho biết chương trình nào đọc dữ liệu ở đâu, và một ghi chép cho biết vì sao ngày trước phần thu tiền chạy chung với chương trình API.

### 1.3 C4 và ADR là gì

**C4 là cách vẽ hệ thống theo nhiều mức phóng to dần, mỗi mức mở một ô của mức trên ra để xem bên trong.** Giống bản đồ: cả thành phố, rồi một khu, rồi một toà nhà. C4 do Simon Brown đề xuất, có ba mức hay vẽ:

1. **Mức 1, system context**: hệ thống phục vụ ai và nhờ hệ thống bên ngoài nào làm gì.
2. **Mức 2, container**: những chương trình và kho dữ liệu hợp thành hệ thống, chạy bằng công nghệ gì, liên lạc với nhau ra sao.
3. **Mức 3, component**: các phần code bên trong một container, mỗi phần lo một việc.

**ADR (Architecture Decision Record) là một file ngắn ghi lại một quyết định kiến trúc: lúc ấy bị ràng buộc gì, nhóm chọn gì, quyết định còn hiệu lực không, và quyết định kéo theo hệ quả gì.** Giống sổ giao ca của tiệm: "đóng cửa sau vì kho đang sửa, sửa xong thì mở lại". Hình C4 cho biết hệ thống đang ra sao, còn ADR cho biết vì sao.

### 1.4 Container trong C4 khác Docker container thế nào

| Container trong C4 | Docker container |
|---|---|
| Một chương trình, hoặc một kho dữ liệu, mà hệ thống cần để hoạt động | Một cách đóng gói và chạy phần mềm trong môi trường tách biệt |
| Chương trình API và SQLite là hai container | App này không dùng Docker |

SQLite chạy ngay bên trong chương trình API như một thư viện, không có máy chủ database riêng. Dù vậy, ở mức 2 kho dữ liệu nào cũng tính là một container và vẽ thành ô riêng, vì người đọc cần biết dữ liệu nằm ở đâu.

### 1.5 Câu hỏi của bài này

Phải vẽ gì để trả lời "tắt chương trình API thì cái gì còn chạy, dữ liệu nằm đâu"? Phải ghi gì để người sau biết vì sao phần thu tiền chạy chung, và khi nào thì nên đổi?

## 2. Ý chính

**Mỗi hình vẽ trả lời một câu hỏi cụ thể, còn lý do của một quyết định khó đổi phải được ghi vào ADR, vì code chỉ cho thấy hệ thống làm gì chứ không cho biết vì sao.**

### 2.1 Mỗi mức trả lời một câu hỏi

Mức 1 trả lời "hệ thống phục vụ ai, nhờ ai làm gì". Ở giữa là app ta chịu trách nhiệm, phía trên là người dùng, phía dưới là hai dịch vụ bên ngoài.

<svg viewBox="0 0 500 330" role="img" aria-labelledby="arch04-1-t arch04-1-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch04-1-t">C4 mức 1: bối cảnh hệ thống</title>
<desc id="arch04-1-d">Người mua và nhân viên dùng hệ thống đặt cà phê. Hệ thống nhờ cổng thanh toán trừ tiền và nhờ dịch vụ mail gửi mail.</desc>
<defs><marker id="arch04-1-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="14">
<text x="250" y="20" font-weight="bold">C4 · Mức 1 · Bối cảnh hệ thống</text>
<rect x="16" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="116" y="58" font-weight="bold">Người mua</text>
<rect x="284" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="384" y="58" font-weight="bold">Nhân viên</text>
<path d="M65 71V143" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="155" y="98">Đặt gói, bỏ kỳ</text>
<path d="M435 71V143" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="345" y="98">Bỏ kỳ hộ khách</text>
<rect x="50" y="145" width="400" height="57" rx="10" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/>
<text x="250" y="167" font-weight="bold">Hệ thống đặt cà phê</text>
<text x="250" y="187">Quản lý gói, kỳ và thu tiền</text>
<path d="M65 202V259" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="147" y="235">Nhờ trừ tiền thẻ</text>
<path d="M435 202V259" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="360" y="235">Nhờ gửi mail</text>
<rect x="6" y="261" width="220" height="58" rx="10" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/>
<text x="116" y="283" font-weight="bold">Cổng thanh toán</text>
<text x="116" y="303">Bên ngoài</text>
<rect x="274" y="261" width="220" height="58" rx="10" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/>
<text x="384" y="283" font-weight="bold">Dịch vụ mail</text>
<text x="384" y="303">Bên ngoài</text>
</g>
</svg>

Đọc mỗi mũi tên từ đuôi tới đầu thành một câu: "Nhân viên bỏ kỳ hộ khách qua hệ thống đặt cà phê". Nhãn cụ thể như vậy nói được nhiều hơn nhãn "sử dụng".

Câu hỏi "tắt chương trình API thì cái gì còn chạy" cần mở ô giữa ra ở mức 2. Hình mức 2 dưới đây chỉ vẽ phần trả lời câu hỏi đó, nên không vẽ lại hai dịch vụ bên ngoài. Bấm qua lại để so bản đang chạy với bản định tách ở mục 1.2.

<ab-toggle data-labels="Chạy chung|Tách, thu tiền thiếu DB_FILE">
<svg viewBox="0 0 500 330" role="img" aria-labelledby="arch04-2a-t arch04-2a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch04-2a-t">C4 mức 2: phần thu tiền chạy chung với API</title>
<desc id="arch04-2a-d">Người mua và nhân viên gọi HTTP vào chương trình API. Chương trình API chạy cả phần thu tiền và đọc ghi file SQLite ghi trong DB_FILE.</desc>
<defs><marker id="arch04-2a-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="14">
<text x="250" y="20" font-weight="bold">C4 · Mức 2 · Chạy chung</text>
<rect x="16" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="116" y="58" font-weight="bold">Người mua</text>
<rect x="284" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="384" y="58" font-weight="bold">Nhân viên</text>
<path d="M65 71V146" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2a-a)"/>
<text x="125" y="112">Đặt gói, bỏ kỳ</text>
<path d="M384 71V92H215V146" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2a-a)"/>
<text x="310" y="86">Bỏ kỳ hộ khách</text>
<rect x="9" y="122" width="482" height="198" rx="14" fill="none" stroke="currentColor" stroke-dasharray="5 4"/>
<text x="360" y="140">Hệ thống đặt cà phê</text>
<rect x="28" y="148" width="444" height="58" rx="10" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/>
<text x="250" y="170" font-weight="bold">Chương trình API · Node.js</text>
<text x="250" y="192">Nhận yêu cầu HTTP, chạy cả phần thu tiền</text>
<path d="M250 206V246" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2a-a)"/>
<text x="320" y="231">Đọc và ghi · SQL</text>
<rect x="100" y="248" width="300" height="58" rx="10" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/>
<text x="250" y="270" font-weight="bold">File SQLite</text>
<text x="250" y="292">theo DB_FILE trong .env</text>
</g>
</svg>
<svg viewBox="0 0 500 330" role="img" aria-labelledby="arch04-2b-t arch04-2b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch04-2b-t">C4 mức 2: tách chương trình thu tiền, chương trình này thiếu DB_FILE</title>
<desc id="arch04-2b-d">Chương trình API mở file SQLite theo DB_FILE. Chương trình thu tiền không nạp .env nên mở database trong bộ nhớ riêng, chỉ có gói mẫu.</desc>
<defs><marker id="arch04-2b-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="14">
<text x="250" y="20" font-weight="bold">C4 · Mức 2 · Tách, thu tiền thiếu DB_FILE</text>
<rect x="16" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="116" y="58" font-weight="bold">Người mua</text>
<rect x="284" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="384" y="58" font-weight="bold">Nhân viên</text>
<path d="M65 71V146" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2b-a)"/>
<text x="125" y="112">Đặt gói, bỏ kỳ</text>
<path d="M384 71V92H215V146" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2b-a)"/>
<text x="310" y="86">Bỏ kỳ hộ khách</text>
<rect x="9" y="122" width="482" height="198" rx="14" fill="none" stroke="currentColor" stroke-dasharray="5 4"/>
<text x="360" y="140">Hệ thống đặt cà phê</text>
<rect x="28" y="148" width="210" height="58" rx="10" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/>
<text x="133" y="170" font-weight="bold">Chương trình API</text>
<text x="133" y="192">Node.js · nhận yêu cầu HTTP</text>
<rect x="262" y="148" width="210" height="58" rx="10" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/>
<text x="367" y="170" font-weight="bold">Chương trình thu tiền</text>
<text x="367" y="192">Node.js · chạy theo giờ hẹn</text>
<path d="M133 206V246" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2b-a)"/>
<path d="M367 206V246" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2b-a)"/>
<rect x="28" y="248" width="210" height="58" rx="10" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/>
<text x="133" y="270" font-weight="bold">File SQLite</text>
<text x="133" y="292">có kỳ của khách</text>
<rect x="262" y="248" width="210" height="58" rx="10" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/>
<text x="367" y="270" font-weight="bold">SQLite trong bộ nhớ</text>
<text x="367" y="292">chỉ có gói mẫu</text>
</g>
</svg>
<ab-note>Một chương trình, một file database. Tắt chương trình API thì phần thu tiền cũng dừng.</ab-note>
<ab-note>Chương trình thu tiền không nạp <code>.env</code>, nên mở database trong bộ nhớ riêng và không thấy kỳ nào để thu.</ab-note>
</ab-toggle>

Nét đứt bao quanh phần tiệm tự quản lý. Ở bản thứ hai, hai ô database tách rời hiện ra ngay trên giấy, trước khi phải chạy thử hỏng một lần như ở mục 1.2.

Mức 3 mở riêng chương trình API: bộ định tuyến HTTP chuyển yêu cầu tới phần của khách, phần của nhân viên, hoặc phần thu tiền. Câu hỏi tách chương trình không cần nhìn vào bên trong đó, nên bài này dừng ở mức 2.

> **Nguồn.** Simon Brown mô tả phạm vi của [system context](https://c4model.com/diagrams/system-context), [container](https://c4model.com/diagrams/container) và [component](https://c4model.com/diagrams/component), phân biệt [container với Docker](https://c4model.com/abstractions/container), và khuyên ghi rõ hướng, ý nghĩa và công nghệ trên mỗi mũi tên trong [hướng dẫn ký hiệu](https://c4model.com/diagrams/notation).

### 2.2 ADR giữ lại lý do

Hình mức 2 cho thấy phần thu tiền chạy chung, nhưng không nói vì sao. Hai lý do khác nhau đều dẫn tới đúng code đó: "cần khởi động cả app bằng một lệnh", hoặc "đã thử chạy riêng nhưng quá chậm". Nếu là lý do đầu thì khi muốn tách, bạn chỉ phải lo cấu hình database. Nếu là lý do sau thì khi muốn tách, bạn phải đi tìm kết quả đo tốc độ trước.

Một ADR có bốn mục, mỗi mục trả lời một câu hỏi. Bảng dưới so hai bản của ADR 001: bản viết vội và bản viết cho người có thể phải đảo ngược nó.

| Mục | Câu hỏi | Bản viết vội | Bản viết cho người sau |
|---|---|---|---|
| Context | Lúc ấy bị ràng buộc gì? | Cần thu tiền định kỳ | Cần khởi động cả app bằng một lệnh; `DB_FILE` chỉ nằm trong `.env` mà chương trình API nạp, chương trình nào không nạp sẽ mở database trong bộ nhớ riêng |
| Decision | Nhóm chốt làm gì? | Chạy phần thu tiền trong API cho đơn giản | `POST /jobs/charge` gọi và chờ phần thu tiền ngay trong chương trình API |
| Status | Còn dựa vào được không? | accepted | accepted |
| Consequences | Quyết định kéo theo hệ quả gì? | Dễ vận hành | Phần thu tiền thấy ngay dữ liệu chương trình API vừa ghi; tắt chương trình API thì không thu được tiền; người gọi phải chờ thu xong. Xét lại khi tiệm cần thu tiền lúc chương trình API nghỉ |

**Status** hay dùng bốn giá trị: `proposed` (chờ duyệt), `accepted` (đã chốt), `deprecated` (thôi dùng), `superseded` (có ADR mới thay thế, phải trỏ tới bản mới). Mục **Consequences** nên ghi cả mặt bất lợi: câu "tắt chương trình API thì không thu được tiền" chính là bối cảnh của quyết định mới khi tiệm cần bảo trì.

> **Nguồn.** Michael Nygard, [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions): mỗi bản ghi một quyết định, ghi cả hệ quả bất lợi, và giữ bản cũ khi quyết định bị đảo.

### 2.3 Quyết định nào đáng một ADR

Bài 1 gọi kiến trúc là những quyết định tốn công khi đổi. Phép thử: giả sử sáng mai phải chọn ngược lại, hãy kể tên **người phải phối hợp, dữ liệu phải giữ, và lời hứa với bên gọi phải đổi**. Tách phần thu tiền phải hỏi tiệm giờ nào được dừng thu, chuyển dữ liệu sang chỗ chương trình mới đọc được, và tìm ai còn gọi `POST /jobs/charge`, nên lý do đáng ghi. Đổi tên biến `rows` trong một hàm thì diff và test đã đủ giải thích.

## 3. Con số và một phép tính thử

Đếm số file import `db.ts`: 2 file nhận yêu cầu HTTP (phần của khách và phần của nhân viên, đều đọc ghi gói và kỳ) cộng 1 file của phần thu tiền, tức 2 + 1 = 3.

| Cách chạy | File import `db.ts` | Số database thật sự |
|---|---:|---:|
| Chạy chung trong chương trình API | 3 | 1 |
| Tách, chương trình thu tiền không nạp `.env` | 3 | 1 + 1 = 2 |
| Tách, cả hai chương trình có `DB_FILE` trỏ cùng một file | 3 | 1 |

Số dòng import giống nhau ở cả ba cách. Đếm import giúp tìm nơi cần đọc, nhưng không cho biết tách có an toàn hay không. Câu trả lời nằm ở hình mức 2 và ở Context của ADR.

Với ba câu hỏi bàn giao (phần thu tiền chạy ở đâu, vì sao tách ra có thể không thấy dữ liệu, khi nào cần xét lại), ADR 001 bản viết vội ở mục 2.2 trả lời được 1/3, bản viết cho người sau trả lời được 3/3.

> **Chưa đo.** Đây là đếm câu trả lời có trong file, chưa đo thời gian bàn giao thật.

## 4. Mô hình hoá từng bước

Theo dõi ADR qua từng lượt, từ lúc chọn chạy chung tới lúc tiệm cần bảo trì.

| Lượt | Chuyện xảy ra | ADR 001 | ADR 002 |
|---:|---|---|---|
| 1 | Nhóm chọn chạy phần thu tiền trong chương trình API | `accepted` | chưa có |
| 2 | Tiệm cần thu tiền lúc chương trình API bảo trì. Bạn đề xuất tách chương trình thu tiền và cho nó nạp cùng `DB_FILE` | `accepted` | `proposed` |
| 3 | Nhóm duyệt | `superseded`, thêm dòng trỏ tới 002 | `accepted`, ghi rõ thay thế 001 |

Ở lượt 3, nội dung 001 giữ nguyên, chỉ đổi Status và thêm một dòng trỏ đường. Người mới đọc 001 biết vì sao trước kia chạy chung và hôm nay theo bản nào; đọc 002 biết vì sao phải đổi.

**Đổi một chi tiết.** Ở lượt 3, thay vì viết 002, người sửa ghi đè nội dung mới vào chính file 001. Một script chỉ kiểm hình thức (đủ bốn mục, Status hợp lệ) vẫn báo đạt. Nhưng người đọc giờ tưởng rằng từ đầu phần thu tiền đã chạy riêng.

<details>
<summary>Ghi đè 001 làm mất những gì?</summary>

Mất ba điều: ràng buộc khởi động bằng một lệnh, việc `DB_FILE` chỉ nằm trong `.env` mà chương trình API nạp, và cam kết người gọi `POST /jobs/charge` phải chờ thu xong. Người sau thêm một chương trình thứ ba, ví dụ chương trình gửi mail nhắc, sẽ không được cảnh báo về `.env` và lặp lại đúng lỗi hai database. Git vẫn giữ bản cũ, nhưng người đọc phải biết có một lần đảo quyết định mới đi tìm.

</details>

## 5. Khi nào không dùng

**Chỉ cần tìm một hàm.** Nếu câu hỏi là "ai gọi cổng thanh toán?" và tìm trong code ra ngay, đưa đường dẫn tới hàm là đủ. Vẽ mức 3 cho từng thư mục thì mỗi lần đổi tên file lại phải sửa hình.

**Chỉ cần biết thứ tự.** Cùng một mũi tên "đọc và ghi" có thể là ghi trước rồi thu tiền, hoặc thu tiền rồi mới ghi. Muốn biết chuyện gì xảy ra nếu chương trình dừng giữa hai bước, hãy ghi thứ tự các bước. Hình container không thể hiện thời điểm.

**Chỉ đổi chi tiết cục bộ.** Đổi tên biến trong vòng lặp mà bên gọi, dữ liệu lưu và cách chạy đều giữ nguyên thì để diff và test giải thích. Viết ADR cho lần đổi tên chỉ làm danh sách quyết định dài thêm một tiêu đề vô ích.

## 6. Tự kiểm

**1. Thay việc gọi `POST /jobs/charge` bằng tay bằng một bộ hẹn giờ tự gọi mỗi sáng. Vì sao vẫn chưa thu được tiền lúc chương trình API bảo trì?**

<details>
<summary>Đáp án</summary>

Bộ hẹn giờ chỉ thay người gửi yêu cầu. Hàm thu tiền vẫn chạy bên trong chương trình API và dùng database mà chương trình API mở. Tắt chương trình API thì yêu cầu không có nơi nhận.

</details>

**2. Vì sao thấy gói `weekly` ở cả hai chương trình chưa chứng minh chúng dùng chung dữ liệu?**

<details>
<summary>Đáp án</summary>

Database trống nào cũng được `db.ts` chèn sẵn gói mẫu. Phải tạo một gói ở chương trình này rồi tìm đúng mã gói vừa sinh ở chương trình kia.

</details>

**3. Vì sao hình mức 2 ở mục 2.1 không vẽ cổng thanh toán và dịch vụ mail?**

<details>
<summary>Đáp án</summary>

Hình đó trả lời câu "tắt chương trình API thì cái gì còn chạy, dữ liệu nằm đâu". Hai dịch vụ bên ngoài không đổi câu trả lời, và đã có ở mức 1.

</details>

**Ôn lại — Bài 3. Coupling là mức độ đổi phần này buộc phải đổi phần kia. Phần của khách và phần của nhân viên đều cho bỏ kỳ nhưng không import nhau. Với luật "không bỏ quá 2 kỳ liền nhau", chúng có coupling ở đâu?**

<details>
<summary>Đáp án</summary>

Cả hai cùng quyết định khi nào một kỳ được chuyển sang đã bỏ, nên cả hai phải giữ cùng luật. Nếu tiệm đổi giới hạn từ 2 thành 3 kỳ liền nhau, phải sửa phép kiểm ở cả hai phần. Đếm import giữa hai file sẽ không thấy phụ thuộc vào cùng một luật này.

</details>

## 7. Đi sâu

- [[be-05-testing]] — chọn phép thử chứng minh hai chương trình thấy cùng một gói.
- [[sd-28-payment-system]] — vẽ lại ranh giới thanh toán khi cổng thanh toán là một hệ thống thật.
- [[sd-22-email-service]] — phân biệt việc nhận yêu cầu gửi mail với việc đưa mail tới người nhận.

→ **Bài 5 — Clean Code và code smell** — khi đã khoanh được phần code cần đọc, chọn chỗ nào đáng sửa trước giữa một hàm dài và một phép tính bị viết ở nhiều nơi?
