# Bài 3 — Coupling và cohesion

## 1. Bắt đầu từ ví dụ

### 1.1 App và luật cần giữ

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê theo từng **kỳ** và thu tiền mỗi kỳ. Một túi cà phê giá 1.890 cent, tức 18,90 USD. Thỉnh thoảng tiệm chạy một đợt giảm giá, mọi gói được giảm một tỉ lệ gọi là **mức giảm**, ví dụ 25%. Tiệm giữ một luật:

> Số tiền khách thấy trên màn xem giá phải bằng số tiền tiệm thu ở kỳ đó.

Hai phần code liên quan tới luật này. **Màn xem giá** (`preview.ts`) chạy khi khách mở app. **Phần thu tiền** (`charge.ts`) chạy khi kỳ đến hạn, có khi cách nhau cả tuần. Cả hai lấy giá túi từ file `plan.ts`.

### 1.2 Sửa một nơi, suýt quên nơi kia

Trong ba tháng, tiệm đổi mức giảm năm lần. Lần thứ năm là đợt giảm 25% mùa xuân, do một dev mới vào team làm.

1. Dev mở `preview.ts`, thay mức giảm 0 bằng 25. Màn xem giá tính 1.890 × 75 / 100 = 1.417,5 cent, làm tròn thành 1.418 và hiện 14,18.
2. Dev tìm nơi dùng `preview.ts`, không thấy file nào, nên chuẩn bị phát hành.
3. Người review hỏi: "`charge.ts` đâu?". Phần thu tiền tự viết lại cùng phép tính, có mức giảm riêng, và không import `preview.ts`.

```ts
// preview.ts
import { cents } from "./plan.ts";
const total = (q: number) => Math.round(cents * q * (100 - 25) / 100);

// charge.ts: cùng phép tính, chưa ai sửa
import { cents } from "./plan.ts";
const total = (q: number) => Math.round(cents * q * (100 - 0) / 100);
```

Nếu phát hành lúc đó, khách thấy 14,18 nhưng bị thu 18,90. Cả hai hàm vẫn chạy không lỗi, nên chỉ ai so giá đã hứa với số tiền đã thu mới thấy. Dev sửa nốt `charge.ts` trong cùng commit. Lịch sử Git cho thấy cả năm lần đổi mức giảm đều phải sửa cả hai file.

### 1.3 Coupling là gì

**Coupling giữa hai phần code là mức độ mà đổi phần này buộc phải đổi phần kia để app vẫn đúng.** Coupling cao nghĩa là nhiều loại thay đổi kéo theo nhau.

Hình dung tiệm có quầy báo giá và quầy thu ngân, mỗi quầy dán một tờ bảng giá riêng. Hai quầy không cần nói chuyện với nhau, nhưng đổi giá thì phải dán lại cả hai tờ, quên một tờ là khách bị tính sai.

Muốn biết hai phần có coupling hay không, hỏi theo từng loại thay đổi:

1. Đổi cách hiện dấu thập phân trên màn xem giá thì phần thu tiền có phải đổi không? Không, vì phần thu tiền chỉ cần số cent để thu, không in chuỗi.
2. Đổi giá túi trong `plan.ts` thì sao? Cả hai tự nhận giá mới qua `import`, người sửa không phải mở hai file kia.
3. Đổi mức giảm thì sao? Phải sửa cả hai, vì mỗi file tự quyết định mức giảm.

Vì vậy câu "hai file này coupling cao" chỉ có nghĩa khi nói kèm loại thay đổi nào.

### 1.4 Coupling khác cohesion thế nào

**Module** ở bài này là một file hoặc một thư mục code phụ trách một việc. **Cohesion** là mức độ những thứ nằm chung trong một module cùng phục vụ một việc, tức là thường đổi vì cùng một lý do.

| | Coupling | Cohesion |
|---|---|---|
| Nhìn vào đâu | Giữa hai module | Bên trong một module |
| Câu hỏi | Đổi module A có kéo theo module B không? | Những thứ trong module này có đổi cùng nhau không? |
| Ví dụ trong app | Đổi mức giảm kéo theo cả `preview.ts` và `charge.ts` | Phép tính sau giảm nằm lẫn trong hai file làm việc khác nhau |

Hai khái niệm đi cùng nhau. Ở mục 1.2, mỗi file vừa làm việc chính của nó (hiện giá hoặc thu tiền), vừa giữ một bản sao luật giảm giá. Vì bản sao đó, coupling giữa hai file tăng, còn cohesion của từng file giảm vì nó chứa một việc không phải của riêng nó.

### 1.5 Câu hỏi của bài này

Hai file không import nhau, vì sao vẫn phải sửa cùng? Gộp hai file làm một có giải quyết được không? Làm sao đếm được chỗ dễ sửa sót?

## 2. Ý chính

**Gom những đoạn code phải đổi cùng nhau vì cùng một quyết định vào một chỗ, và để riêng những đoạn được phép đổi độc lập.** Mục tiêu không phải là xoá hết phụ thuộc, mà là để mỗi quyết định nằm ở đúng một nơi.

### 2.1 Coupling không chỉ là import

Tìm import chỉ thấy loại phụ thuộc đầu tiên trong bảng dưới.

| Loại | Nghĩa là | Ví dụ | Tìm bằng cách nào |
|---|---|---|---|
| Phụ thuộc tĩnh | File này import tên từ file kia, đọc code là thấy | Đổi tên `cents` trong `plan.ts` làm hỏng hai dòng import | Tìm import |
| Cùng một luật | Hai nơi tự viết cùng một quyết định | Mức giảm 25 viết ở hai file | Đọc các commit hay sửa cùng nhau |
| Cùng dữ liệu | Hai nơi đọc cùng một cột, phải hiểu nó theo cùng một nghĩa | Nếu cả hai đọc cột `amount`, đổi cột từ cent sang đơn vị tiền buộc cả hai đổi phép quy đổi | Tìm mọi nơi đọc cột đó |
| Thứ tự (temporal coupling) | Một bước chỉ đúng nếu bước khác đã chạy xong trước | Nếu phần thu tiền đọc giá do bước khác lưu sẵn, chạy nó trước bước đó sẽ lấy giá cũ | Thử đảo thứ tự hai bước |

Ba loại sau không để lại dòng import nào. Ở mục 1.2, tìm nơi dùng `total` của màn xem giá sẽ bỏ qua hàm cùng tên trong phần thu tiền.

Giả sử app có một bước riêng tính giá rồi lưu vào database. Có người đề xuất cho bước đó gửi một **thông báo** "giá của kỳ này đã tính xong" để phần thu tiền tự nhận, thay cho gọi hàm trực tiếp. Lời gọi hàm mất đi, nhưng coupling vẫn còn: phần thu tiền vẫn phải hiểu đúng đơn vị số tiền, và vẫn đọc phải giá cũ nếu thông báo tới trước khi giá mới lưu xong.

> **Nguồn.** [iSAQB, LG 03-04 và 03-06](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) lưu ý rằng thay phụ thuộc tĩnh bằng phụ thuộc lúc chạy chưa chắc giảm coupling bên dưới.

### 2.2 Gộp file không làm tăng cohesion

Cách nhanh nhất là chép màn xem giá và phần thu tiền vào một file. Số file phải mở giảm còn một, nhưng trong file vẫn có hai số 25 phải nhớ đổi cùng lúc. Người chỉ muốn đổi cách in giá còn phải đọc qua code thu tiền.

Thước đo hợp hơn là **change locality**: những đoạn code đổi vì cùng một lý do nằm gần nhau đến đâu. Ở đây lý do "đổi mức giảm" đang có code nằm ở hai nơi.

Cách sửa là tạo `pricing.ts` chứa phép tính sau giảm, rồi cho cả hai file dùng chung. Bấm qua lại để xem chỗ phải sửa khi đổi mức giảm. Mũi tên đi từ file có dòng import tới file được import.

<ab-toggle data-labels="Tự tính|Dùng chung">
<svg viewBox="0 0 460 262" role="img" aria-labelledby="arch03-0-t arch03-0-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch03-0-t">Mỗi file tự tính mức giảm</title>
<desc id="arch03-0-d">Màn xem giá và phần thu tiền đều import plan.ts và đều phải sửa khi đổi mức giảm.</desc>
<defs><marker id="arch03-arrow0" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-size="16">
<rect x="25" y="10" width="172" height="58" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="111" y="34">preview.ts</text><text x="111" y="56">sửa mức giảm</text>
<rect x="263" y="10" width="172" height="58" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="349" y="34">charge.ts</text><text x="349" y="56">sửa mức giảm</text>
<rect x="144" y="211" width="172" height="38" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="230" y="235">plan.ts</text>
<g stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch03-arrow0)">
<path d="M111 68L190 210"/><path d="M349 68L270 210"/>
</g>
</g>
</svg>
<svg viewBox="0 0 460 262" role="img" aria-labelledby="arch03-1-t arch03-1-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch03-1-t">Dùng chung phép tính</title>
<desc id="arch03-1-d">Màn xem giá và phần thu tiền cùng import pricing.ts, file duy nhất phải sửa khi đổi mức giảm. pricing.ts import plan.ts.</desc>
<defs><marker id="arch03-arrow1" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-size="16">
<rect x="25" y="10" width="172" height="38" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="111" y="34">preview.ts</text>
<rect x="263" y="10" width="172" height="38" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="349" y="34">charge.ts</text>
<rect x="144" y="101" width="172" height="58" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="230" y="125">pricing.ts</text><text x="230" y="147">sửa mức giảm</text>
<rect x="144" y="211" width="172" height="38" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="230" y="235">plan.ts</text>
<g stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch03-arrow1)">
<path d="M111 48L181 100"/><path d="M349 48L279 100"/><path d="M230 159V210"/>
</g>
</g>
</svg>
<ab-note>Đổi mức giảm phải sửa cả hai file phía trên.</ab-note>
<ab-note>Đổi mức giảm chỉ sửa <code>pricing.ts</code>.</ab-note>
</ab-toggle>

Bản sau có thêm một đường import, nhưng đó là phụ thuộc ta chủ động tạo ra: hai bên phải ra cùng một số tiền, nên chúng dựa vào cùng một phép tính. Mục 5 nêu ba trường hợp nên để riêng.

> **Nguồn.** [Shopify Engineering, Balance Loose Coupling With High Cohesion](https://shopify.engineering/shopify-monolith) đo change locality bằng số phần code bị chạm trong từng pull request. Bài này đếm theo file.

## 3. Con số và một phép tính thử

Có hai con số đếm được ngay từ các dòng import. **Afferent coupling (Ca)** là số file khác import file đang xét, tức số đường đi vào. **Efferent coupling (Ce)** là số file mà file đang xét import, tức số đường đi ra. Lấy ba tên từ cùng một file vẫn chỉ tính một đường.

Từ hai số đó tính **độ bất ổn (instability, I)**: phần đường đi ra trong tổng số đường. Gọi là "bất ổn" vì mỗi file mình import là một nơi có thể đổi và kéo mình đổi theo: càng nhiều đường ra, file càng dễ bị lay động từ bên ngoài.

**I = Ce / (Ca + Ce)**

Ở bản dùng chung, `pricing.ts` có hai file import nó và nó import một file, nên Ca = 2, Ce = 1 và I = 1 / (2 + 1) ≈ 0,33. File `plan.ts` giờ chỉ được `pricing.ts` import, nên Ca = 1, Ce = 0 và I = 0.

I gần 1 nghĩa là file dựa vào nhiều nơi khác, nên dễ bị buộc đổi theo. I gần 0 nghĩa là nhiều nơi dựa vào file này, nên đổi cách gọi nó phải kiểm nhiều nơi. Con số chỉ giúp đặt câu hỏi: một file 1 vào, 1 ra và một file 20 vào, 20 ra cùng có I = 0,5, dù số nơi phải kiểm khác hẳn nhau.

> **Nguồn.** [JDepend, Package Metrics](https://github.com/clarkware/jdepend/blob/master/docs/JDepend.html) định nghĩa Ca, Ce và I theo package Java. Bài này dùng cùng công thức ở mức file.

Giờ đếm cái giá của năm lần đổi mức giảm trong quý:

| Đếm trên mô hình | Mỗi bên tự tính | Dùng chung `pricing.ts` |
|---|---:|---:|
| Số chỗ viết mức giảm | 2 | 1 |
| Lượt sửa file cho 5 lần đổi | 5 × 2 = 10 | 5 × 1 = 5 |
| Số lần phải nhớ sửa cả màn xem giá lẫn phần thu tiền | 5 | 0 |
| Đường import trong phần tính tiền | 2 | 3 |

> **Chưa đo.** Đây là phép đếm trên lịch sử giả định của ví dụ, chưa tính công chuyển code cũ hay thời gian chạy test.

## 4. Mô hình hoá từng bước

Câu hỏi "file nào hay đổi cùng nhau" trả lời được bằng lịch sử Git. App có sáu file: `plan.ts` (giá túi), `preview.ts`, `charge.ts`, `calendar.ts` (lịch giao), `label.ts` (in nhãn thùng hàng) và `label.test.ts` (test của phần in nhãn). Trong quý có 11 commit, không tính commit tạo repo.

Cách đếm: mỗi commit sửa k file tạo ra k × (k − 1) / 2 **cặp cùng sửa**. Cộng các cặp qua mọi commit.

| Loại commit | Số commit | File sửa mỗi commit | Cặp mỗi commit |
|---|---:|---|---:|
| Đổi mức giảm | 5 | `charge.ts`, `preview.ts` | 1 |
| Đổi chữ trên nhãn | 3 | `label.ts`, `label.test.ts` | 1 |
| Đổi lịch giao | 2 | `calendar.ts` | 0 |
| Đổi giá túi | 1 | `plan.ts` | 0 |

Kết quả: cặp charge + preview 5 lần, cặp label + label.test 3 lần. Cặp thứ hai dễ hiểu, vì đổi chữ trên nhãn thì test phải đổi chuỗi mong đợi. Cặp thứ nhất đáng mở ra xem: hai file không import nhau, nhưng cả năm commit đều ghi cùng một mức giảm ở hai nơi. Đó là coupling qua cùng một luật ở mục 2.1.

**Đổi một chi tiết.** Thêm một commit thứ 12: "định dạng lại code", chạm cả sáu file chỉ để sửa khoảng trắng. Commit này tạo 6 × 5 / 2 = 15 cặp.

<svg viewBox="0 0 460 300" role="img" aria-labelledby="arch03-pairs-t arch03-pairs-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch03-pairs-t">Một commit sáu file tạo 15 cặp</title>
<desc id="arch03-pairs-d">Mỗi hàng chỉ ghép với các cột phía sau. Hai ô có dấu cộng là cặp đã có từ trước, 13 ô còn lại là cặp mới.</desc>
<g fill="currentColor" font-size="15" text-anchor="middle">
<text x="85" y="58">1   calendar.ts</text><text x="181" y="22">1</text>
<rect x="210" y="38" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="256" y="38" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="302" y="38" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="348" y="38" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="394" y="38" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="85" y="94">2   charge.ts</text><text x="227" y="22">2</text>
<rect x="256" y="74" width="34" height="29" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="273" y="94">+</text>
<rect x="302" y="74" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="348" y="74" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="394" y="74" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="85" y="130">3   preview.ts</text><text x="273" y="22">3</text>
<rect x="302" y="110" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="348" y="110" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="394" y="110" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="85" y="166">4   label.ts</text><text x="319" y="22">4</text>
<rect x="348" y="146" width="34" height="29" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="365" y="166">+</text>
<rect x="394" y="146" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="85" y="202">5   label.test.ts</text><text x="365" y="22">5</text>
<rect x="394" y="182" width="34" height="29" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="85" y="238">6   plan.ts</text><text x="411" y="22">6</text>
<text x="230" y="279">Ô không dấu là cặp mới  ·  Dấu + là cặp đã có</text>
</g>
</svg>

File đầu ghép với 5 file, file kế tiếp còn 4, rồi 3, 2 và 1, tổng 15 cặp. Mười ba cặp mới xuất hiện dù không có quyết định nào nối chúng, và hai cặp cũ tăng thêm một: charge + preview thành 6, label + label.test thành 4.

<details>
<summary>Chỉ giữ những cặp xuất hiện ít nhất 2 lần có sửa được kết quả không?</summary>

Chỉ sửa được một nửa. Bộ lọc bỏ được 13 cặp mới, nhưng hai cặp cũ vẫn báo 6 và 4 thay vì 5 và 3. Cách đúng là mở commit đó, xác nhận nó chỉ đổi khoảng trắng (so sánh bỏ qua khoảng trắng không còn dòng nào khác nhau), rồi loại đúng commit đó khỏi phép đếm. Lịch sử Git vẫn giữ nguyên, chỉ phép đếm bỏ qua nó.

</details>

## 5. Khi nào không dùng

**Lịch sử gộp nhiều việc.** Nếu mỗi lần phát hành chỉ có một commit chứa cả sửa giá lẫn đổi lịch giao, mọi file trong đó đều thành cặp. Khi ấy hãy đọc từng yêu cầu thay vì tin số cặp, hoặc lấy một yêu cầu mới, làm tới khi test qua và ghi lại những file phải chạm.

**Một bên là bằng chứng kiểm tra bên kia.** Cặp label + label.test luôn sửa cùng nhau, nhưng không nên gom. Test không được lấy chuỗi mong đợi từ chính hàm in nhãn, vì khi hàm in sai thì chuỗi mong đợi cũng sai theo và test vẫn qua. Test phải tự viết sẵn chuỗi đúng. Đặt hai file cạnh nhau để dễ tìm là đủ.

**Hai nơi trùng phép tính hôm nay nhưng được phép đổi riêng.** Giả sử báo giá cho khách mới theo giá hôm nay, còn khách cũ giữ giá đã ký. Nếu gom luôn bước chọn giá, một lần tăng giá cho khách mới sẽ đổi luôn số tiền đã cam kết với khách cũ. Hãy để mỗi bên tự chọn giá, rồi mới dùng chung phép nhân phía sau.

## 6. Tự kiểm

**1. Phần thu tiền dùng giá túi. Vì sao đổi giá túi trong `plan.ts` không tạo ra cặp cùng sửa với `charge.ts`?**

<details>
<summary>Đáp án</summary>

Phần thu tiền đọc giá qua tên `cents` được import. Đổi giá trị mà giữ nguyên tên và đơn vị thì chỉ `plan.ts` bị sửa. Giá mới vẫn chảy sang `charge.ts` lúc chạy, nhưng file đó không bị sửa nên không thành cặp.

</details>

**2. Sau khi có `pricing.ts`, năm lần đổi mức giảm không còn phải sửa `charge.ts`. Vì sao I của `charge.ts` vẫn bằng 1?**

<details>
<summary>Đáp án</summary>

`charge.ts` vẫn có một đường đi ra và không có đường đi vào, chỉ là đích đổi từ `plan.ts` sang `pricing.ts`. Công thức I chỉ đếm đường import, không ghi nhận việc quyết định mức giảm đã chuyển sang file khác.

</details>

**3. Commit định dạng lại code làm sai phép đếm. Vì sao không tự động bỏ mọi commit chạm từ sáu file trở lên?**

<details>
<summary>Đáp án</summary>

Một lần đổi đơn vị tiền có thể thật sự buộc cả sáu file phải sửa. Bỏ theo kích thước sẽ che đúng loại thay đổi đang cần tìm, nên phải mở từng commit lớn và xác nhận lý do trước khi loại.

</details>

**Ôn lại — Bài 2. Viết một kịch bản chất lượng (ai làm gì, trong điều kiện nào, thế nào là đạt) cho yêu cầu "dễ đổi mức giảm".**

<details>
<summary>Đáp án</summary>

Khi tiệm yêu cầu đổi mức giảm cho các kỳ chưa thu, trong một đợt phát hành bình thường, dev sửa phần tính tiền rồi chạy test. Đạt khi chỉ phải sửa một file nghiệp vụ, màn xem giá và phần thu tiền cùng khớp đáp số tính tay, và số tiền của kỳ đã thu không đổi.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — thay đổi API nào buộc phía gọi phải sửa theo.
- [[msg-14-event-driven]] — gửi thông báo giữa các phần thay cho gọi trực tiếp, và nên gửi mã kỳ hay gửi cả số tiền.
- [[msg-12-schema-registry]] — bên nhận cũ còn đọc được thông báo mới không, một dạng coupling qua dữ liệu.

→ **Bài 4 — Vẽ và ghi quyết định** — khi muốn giải thích cho người mới vì sao thêm một import lại bớt việc sửa, ta vẽ những phần nào và ghi lý do ở đâu?
