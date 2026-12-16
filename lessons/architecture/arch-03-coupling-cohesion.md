# Bài 3 — Coupling và cohesion

## 1. Tình huống

Đây là tất cả các cặp file từng được sửa cùng nhau trong ba tháng đầu năm của app cà phê thu nhỏ, sau khi bỏ lần tạo repo.

| File thứ nhất | File thứ hai | Số lần cùng sửa | Số lần chỉ sửa một trong hai |
|---|---|---:|---:|
| `charge.ts` | `preview.ts` | 5 | 0 |
| `label.test.ts` | `label.ts` | 3 | 0 |

Đổi chữ in trên nhãn thùng hàng thì phải sửa cả dòng chữ mà test mong đợi, nên hàng dưới khá dễ hiểu. Hàng trên lạ hơn vì một file chạy khi khách mở màn xem giá, file kia chạy lúc đến hạn thu tiền, có khi cách nhau cả tuần. Tìm trong hai file cũng chẳng thấy bên nào import bên kia. Vì sao suốt ba tháng, cứ sửa bên này là người viết lại phải mở bên kia?

## ⏸ Dừng lại — đoán trước

Trước đợt khuyến mãi tới, bạn tìm chỗ dễ sửa sót bằng cách nào?

- A. Đưa hai file ở hàng đầu vào cùng thư mục vì chúng có số lần cùng sửa cao nhất.
- B. Mở các bản sửa ở hàng đầu, tìm quyết định nào được viết hai lần rồi thử chỉ đổi một bên.
- C. Bỏ qua hàng đầu vì không thấy import trực tiếp, tách test khỏi phần in nhãn.

## 2. Cơ chế

### 2.1 Nếu quên sửa một bên thì sao?

Chọn **B**. Mở lần sửa cuối tháng ba, bạn thấy hai dòng giống hệt nhau. Ở cả hai file, người viết thay số 0 bằng 25 trong phép tính tiền. Đây là phần đầu của `preview.ts` sau lần sửa ấy.

```ts
import { cents } from "./plan.ts";
export function total(quantity: number) {
  return Math.round(cents * quantity * (100 - 25) / 100);
}
export const preview = (quantity: number) => (total(quantity) / 100).toFixed(2);
```

Mở `charge.ts` ở cùng lần sửa. Bốn dòng đầu trùng nhau, còn dòng cuối giữ nguyên số cent để gửi đi thu.

```ts
export const charge = (quantity: number) => total(quantity);
```

Một túi giá 1.890 cent. Khách thấy giá giảm 25% vì màn xem trước tính 1.890 × 75 / 100 = 1.417,5 cent, làm tròn thành 1.418 cent rồi hiện 14,18. Nếu quên sửa bên thu, khách bị tính đủ 1.890 cent. Cả hai hàm vẫn nhận một số và chạy đến cuối. Chỗ sai chỉ lộ ra khi đem giá đã hứa so với số tiền định thu cho cùng một túi, cùng kỳ và cùng chương trình giảm giá.

**Coupling** là mức độ phụ thuộc giữa hai phần của hệ thống. Một cách tìm ra nó là hỏi “đổi gì ở A thì buộc phải đổi gì ở B để ứng dụng vẫn đúng?”. Ở đây nếu sửa cách hiện dấu thập phân, bạn có thể để yên bên thu. Nếu sửa mức giảm áp dụng cho kỳ ấy, bạn phải sửa cả hai. Cần nói rõ loại thay đổi ngay cả khi đang xét đúng một cặp file.

Có những phụ thuộc ta nhìn thấy khi đọc code. Chẳng hạn, đổi tên biến xuất ra từ `plan.ts` mà bỏ tên `cents` thì cả hai dòng import mất tên cần lấy. Đây là **phụ thuộc tĩnh**, có thể lần theo trước khi chạy. Nếu chỉ đổi giá túi từ 1.800 thành 1.890 cent, vẫn dùng tên cũ và đơn vị cũ, cả hai bên tự nhận giá mới. Cùng một import có thể truyền thay đổi đến đúng nơi mà người viết chẳng phải sửa nơi nhận.

Còn luật giảm giá nằm riêng trong đầu mỗi hàm. Thử tìm nơi dùng `total` của màn xem trước, bạn sẽ bỏ qua hàm trùng tên ở bên thu. Hãy lần ngược từ hai đầu ra của cùng một kỳ để tìm xem hai bên cùng quyết định việc gì.

Trong bản đầy đủ `labs/architecture/s0-crud/src`, hãy lần từ `getSubscription` đến dòng `toFixed(2)`, từ màn admin đến `Math.round` và từ `jobs/charge.ts` đến `Math.floor`. Cả ba nơi đều quyết định xử lý phần lẻ. Lab riêng dưới đây giữ hai nơi và cố tình cho chúng tính đúng giống nhau ngay từ đầu. Nhờ vậy ta vẫn phát hiện được chỗ dễ sửa sót ngay cả khi chưa có khách nào thấy giá lệch.

### 2.2 Những điều người gọi phải biết

Thử chuyển sang một phiên bản mà màn xem giá chỉ đọc số tiền đã lưu. Câu hỏi tiếp theo là ai ghi nó và ghi theo đơn vị nào. Nếu tác vụ thu và màn xem cùng đọc cột `amount` trong một bảng database, đổi nghĩa cột từ cent sang đơn vị tiền chính buộc cả hai kiểm lại phép quy đổi. Tên cột và kiểu số có thể giữ nguyên. Phụ thuộc vào **dữ liệu** như vậy dễ lọt qua một lần tìm import, kể cả khi hai chương trình viết bằng hai ngôn ngữ khác nhau.

Ngay cả khi đã thống nhất đơn vị, người gọi có thể phải biết **thứ tự**. Giả sử hàm tính tiền ghi mức giảm vào kỳ giao rồi hàm thu mới đọc kỳ đó. Ai chạy lại riêng bước thu sau khi chương trình giảm giá có hiệu lực sẽ lấy mức cũ nếu kỳ chưa được tính lại. Khi tính đúng đòi hỏi một bước khác phải hoàn tất trước, ta có **temporal coupling**, tức phụ thuộc về thời điểm hoặc thứ tự thực hiện. Hãy thử đảo hai bước với một kỳ đã lưu giá cũ. Dữ liệu khởi đầu toàn giá mới sẽ che mất lỗi.

#### ⏸ Dừng lại — đoán trước

Đội quyết định bỏ lời gọi trực tiếp sang bên thu. Sau khi tính, chương trình phát một event, tức thông báo rằng kỳ đã có giá. Bên thu nhận mã kỳ rồi đọc cột `amount`. Điều gì đã được giải quyết chắc chắn?

- A. Bên thu có thể đọc trước khi giao dịch ghi giá hoàn tất.
- B. Đổi đơn vị của `amount` chỉ còn phải sửa bên tính.
- C. Bên tính không còn phải gọi trực tiếp hàm thu.

Chọn **C**. Nếu thông báo đến nơi trong khi giá mới chưa hiện ra cho bên đọc, bên thu vẫn có thể lấy giá cũ. Kể cả khi luôn đọc được bản mới, nó vẫn phải hiểu một đơn vị trong cột đáng giá bao nhiêu. Phần phối hợp diễn ra lúc chương trình chạy là **phụ thuộc động**. Đưa cả số tiền vào thông báo có thể bỏ lần đọc bảng, nhưng lúc ấy hai bên phải thống nhất đơn vị ngay trên thông báo. Bài 26 sẽ xét việc phát thông báo sau một thay đổi nghiệp vụ.

> **Nguồn.** [iSAQB, LG 03-04 và 03-06](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) yêu cầu giữ đủ liên kết để làm được việc và lưu ý rằng thay phụ thuộc tĩnh bằng phụ thuộc động chưa chắc giảm coupling bên dưới. Ví dụ về thời điểm đọc giá ở đây giả định bên đọc có thể nhận thông báo trước khi thấy lần ghi.

### 2.3 Phần nào đáng đặt cùng nhau?

**Cohesion** là mức gắn kết giữa những việc bên trong một đơn vị code, chẳng hạn một module. Để đánh giá cách chia hiện tại, có thể đo gần đúng bằng **change locality**. Lấy những đoạn thường phải thay đổi vì cùng một lý do và xem chúng đã nằm cùng chỗ đến đâu.

Nếu chuyển cả màn xem lẫn tác vụ thu vào một file dài, số file chạm tới giảm ngay. Nhưng lần đổi tiếp theo bạn vẫn phải tìm hai số 25, và người đổi cách in giá lại phải đọc qua code thu tiền. Thử đếm thêm số nơi tự quyết định mức giảm sẽ phát hiện ra cách gom ấy.

Thay vào đó, cho hai bên cùng lấy `total` từ `pricing.ts`. Bấm qua lại để xem chỗ phải sửa khi đổi mức giảm. Mũi tên đi từ file viết import tới file cung cấp tên được dùng.

<ab-toggle data-labels="Tự tính|Dùng chung">
<svg viewBox="0 0 460 262" role="img" aria-labelledby="arch03-0-t arch03-0-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch03-0-t">Hai bản của công thức</title>
<desc id="arch03-0-d">Màn xem và bên thu đều dùng plan.ts và đều cần sửa mức giảm.</desc>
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
<desc id="arch03-1-d">Màn xem và bên thu cùng dùng pricing.ts, file duy nhất cần sửa. Từ đây có một đường ra tới plan.ts.</desc>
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
<ab-note>Đổi giá túi chỉ sửa <code>plan.ts</code>, còn đổi mức giảm phải sửa cả hai file phía trên.</ab-note>
<ab-note>Hai đường vào <code>pricing.ts</code> cùng nhận tác dụng của một lần sửa.</ab-note>
</ab-toggle>

Bản sau thêm một đường import nhưng khi đợt giảm giá kết thúc, ta chỉ sửa một công thức. Coupling bằng 0 không phải mục tiêu. Hai bên cần cùng một kết quả nên ta chủ động cho chúng phụ thuộc vào cùng một phép tính.

> **Nguồn.** [Shopify Engineering, Balance Loose Coupling With High Cohesion](https://shopify.engineering/shopify-monolith) dùng change locality để xem các phần cần thay đổi cùng nhau có ở cùng chỗ hay không. Họ mô tả việc đếm component bị chạm trong từng pull request. Ở đây một commit mô phỏng một yêu cầu, còn đơn vị đếm nhỏ hơn là file.

**Gom những đoạn code buộc phải đổi cùng nhau vì cùng một quyết định, giữ riêng những đoạn được phép thay đổi độc lập.**

Với mỗi cặp tìm được trong lịch sử Git, mở vài bản sửa cùng loại rồi đối chiếu với yêu cầu để biết vì sao cả hai file đều đổi.

| Hỏi | Nghiêng về gom lại | Nghiêng về để riêng |
|---|---|---|
| Hai bên sửa gì trong mỗi lần? | Cùng một luật được viết hai lần | Một bên thực hiện, bên kia kiểm tra |
| Nếu chỉ sửa A thì sao? | B cho kết quả sai với cùng đầu vào | B vẫn đáp ứng yêu cầu riêng |
| Khi nào hai bên được phép khác nhau? | Cả hai phải theo cùng cam kết | Mỗi bên có ngày hiệu lực riêng |

## 3. Con số và một phép tính thử

Đứng tại `pricing.ts` ở bản sau. Có hai file dùng nó, nên **afferent coupling** (Ca), số phụ thuộc đi vào, bằng 2. Bản thân nó chỉ dùng `plan.ts`, nên **efferent coupling** (Ce), số phụ thuộc đi ra, bằng 1. Ta đếm file khác nhau ở mỗi chiều. Lấy ba tên từ cùng một file vẫn chỉ tạo một đường theo chiều ấy.

**Độ bất ổn** (instability, I) là phần đường đi ra trong tổng số đường vào và ra. Với `pricing.ts`, ta có **I = Ce / (Ca + Ce) = 1 / (2 + 1) ≈ 0,33**. Thử tự tính cho `plan.ts`. Dù hai nơi dùng giá gián tiếp qua `pricing.ts`, chỉ một nơi import trực tiếp nên Ca = 1, Ce = 0 và I = 0.

> **Nguồn.** [JDepend, Package Metrics](https://github.com/clarkware/jdepend/blob/master/docs/JDepend.html) đếm theo package Java. Lab dùng lại công thức ở mức file TypeScript. Khi cả hai số đều bằng 0, [JDepend trả 0](https://github.com/clarkware/jdepend/blob/master/src/jdepend/framework/JavaPackage.java), còn lab in dấu `—` để phân biệt phép chia 0/0 với trường hợp có người dùng nhưng không có đường ra.

Một file có nhiều nơi dùng thì khi đổi cách gọi, bạn phải tính đến nhiều nơi hơn. Một file dùng nhiều nơi khác thì có nhiều nguồn có thể buộc nó thích nghi. Tỷ lệ I giúp đặt câu hỏi theo hai hướng đó. Nó không cho biết xác suất phải sửa file. Chẳng hạn `calendar.ts` đứng riêng vẫn đổi hai lần trong quý, còn `plan.ts` có I bằng 0 vẫn đổi giá một lần. Hai file có 1 vào, 1 ra và 20 vào, 20 ra cùng được 0,5 dù số nơi cần kiểm khi đổi tên khác hẳn nhau.

Đối chiếu với lịch sử của **cùng năm lần đổi mức giảm**. Mỗi lần đếm file một lượt, kể cả file đã xuất hiện ở lần trước. Chỉ tính đường import nội bộ của phần tính tiền trong dòng cuối.

| Đếm từ hai bản lab | Mỗi bên tự tính | Dùng chung `pricing.ts` |
|---|---:|---:|
| Số công thức cần sửa mỗi lần | 2 | 1 |
| Lượt sửa file cho 5 lần | 5 × 2 = 10 | 5 × 1 = 5 |
| Lần phải sửa cả màn xem lẫn bên thu | 5 | 0 |
| Đường import trong phần tính tiền | 2 | 3 |

> **Suy luận.** Lịch sử dựng lại cho biết ta tiết kiệm được năm lượt sửa file nếu dùng chung ngay từ đầu. Nó chưa tính công chuyển code cũ hay thời gian chạy test. Không thể từ đó suy ra thời gian làm việc giảm một nửa.

## 4. Thực hành

Dùng Git, `mktemp` và Node.js từ 22.18 trên macOS hoặc Linux. Chạy từ gốc repo, giữ nguyên cửa sổ terminal. Mỗi lần chạy `create.ts` sẽ tạo một thư mục tạm mới, đặt tên và email chỉ trong repo đó rồi in đường dẫn để bạn giữ trong biến.

```bash
cd labs/architecture/arch-03-coupling
A=$(node create.ts)
node pairs.ts "$A"
git -C "$A" log --format=%s --no-merges --min-parents=1 -- charge.ts
```

```text
11 commits, 2 pairs
5 charge.ts + preview.ts
3 label.test.ts + label.ts
Apply the 25% spring discount
End the holiday promotion
Run the 20% holiday promotion
Raise the winter discount to 10%
Offer 5% off the subscription
```

Trong `pairs.ts`, `git log` in mã commit rồi đến tên các file TypeScript. Script bỏ commit khởi tạo vì hôm đó mọi file đều mới, và bỏ commit hợp nhất nhiều nhánh. Với từng danh sách đã xếp theo tên, mỗi file chỉ ghép với những file đứng sau nó, nên một cặp chỉ được tính một lần. Ba commit còn lại của 11 commit chỉ sửa từng file lẻ. Chúng vẫn được tính vào số commit.

**Đọc bản trước.** Kiểm tra hai thay đổi ở lần cuối, rồi tìm xem có đường import nào giữa hai file không.

```bash
git -C "$A" diff HEAD^ HEAD
node imports.ts "$A"
```

```text
file Ca Ce I
calendar.ts 0 0 —
charge.ts 0 1 1.00
label.test.ts 0 1 1.00
label.ts 1 0 0.00
plan.ts 2 0 0.00
preview.ts 0 1 1.00
```

Cả `charge.ts` lẫn `preview.ts` đều có Ca bằng 0. Xem dòng đầu mỗi file để biết Ce bằng 1 đi đâu. Script chỉ nhận dạng kiểu import một dòng với đường dẫn cục bộ như `"./plan.ts"` trong các file nằm ngay ở gốc lab. Nó tính cả test, bỏ thư viện Node và không lần theo lời gọi lúc chạy. Trên repo dùng bí danh đường dẫn hoặc import nhiều dòng, cần đọc đồ thị từ trình biên dịch trước khi tin con số.

**Chạy bản sau.** Cờ `--shared` dựng lại cùng lịch thay đổi từ tháng một. Xem riêng lần giảm 25% rồi so kết quả cho một túi ở hai bản.

```bash
B=$(node create.ts --shared)
git -C "$B" diff --name-only HEAD^ HEAD
node pairs.ts "$B"
node imports.ts "$B"
for repo in "$A" "$B"; do
  (cd "$repo" && node --input-type=module -e 'import {preview} from "./preview.ts"; import {charge} from "./charge.ts"; console.log(preview(1), charge(1))')
done
```

```text
pricing.ts
11 commits, 1 pair
3 label.test.ts + label.ts
file Ca Ce I
calendar.ts 0 0 —
charge.ts 0 1 1.00
label.test.ts 0 1 1.00
label.ts 1 0 0.00
plan.ts 1 0 0.00
preview.ts 0 1 1.00
pricing.ts 2 1 0.33
14.18 1418
14.18 1418
```

Mở `"$B/charge.ts"`. Từ đây bên thu chỉ còn quyết định sẽ dùng kết quả ở dạng nào.

```ts
import { total } from "./pricing.ts";
export const charge = (quantity: number) => total(quantity);
```

Để kiểm lại năm lượt sửa trong bảng, chạy lệnh xem lịch sử của `charge.ts` lúc đầu với `"$B"` và `pricing.ts`. Bạn sẽ thấy lại năm tiêu đề cũ. Bảng cặp không hiện một dòng nào về giá vì từng lần ấy chỉ sửa đúng một file.

**Cố ý làm hỏng phép đo.** Tạo một bản sao của lịch sử A có thêm một commit đổi cách trình bày code. Chỉ đọc ba dòng đầu.

```bash
C=$(node create.ts --format)
node pairs.ts "$C" | head -n 3
```

```text
12 commits, 15 pairs
6 charge.ts + preview.ts
4 label.test.ts + label.ts
```

**Tự tìm.** Vì sao một commit thêm được 13 cặp mới nhưng hai cặp cũ cũng tăng? Thử chỉ ra commit cần bỏ bằng `git -C "$C" log --stat`. Đọc `pairs.ts` để tìm cách loại riêng nó mà vẫn giữ các commit trước. Nếu chỉ giữ những cặp xuất hiện ít nhất hai lần, hàng đầu có về đúng 5 không?

<details>
<summary>Đối chiếu cách lọc và khôi phục phép đo</summary>

```bash
git -C "$C" show --stat --format=%s HEAD
git -C "$C" diff -w HEAD^ HEAD --stat
node pairs.ts "$C" HEAD
```

```text
Format TypeScript files

 calendar.ts   | 2 +-
 charge.ts     | 4 ++--
 label.test.ts | 2 +-
 label.ts      | 2 +-
 plan.ts       | 2 +-
 preview.ts    | 4 ++--
 6 files changed, 8 insertions(+), 8 deletions(-)
11 commits, 2 pairs
5 charge.ts + preview.ts
3 label.test.ts + label.ts
```

Lệnh thứ hai bỏ qua khoảng trắng và không in dòng nào. Đọc cả diff gốc để chắc khoảng trắng không nằm trong chữ cần in trên nhãn. Sau khi kiểm, truyền `HEAD` làm đối số thứ hai cho `pairs.ts`. Script lấy mã đầy đủ của commit rồi bỏ qua đúng mã ấy khi đếm. Nếu đã có commit mới hơn, thay `HEAD` bằng mã vừa tìm trong log.

<svg viewBox="0 0 460 300" role="img" aria-labelledby="arch03-pairs-t arch03-pairs-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch03-pairs-t">Một commit ghép sáu file thành 15 cặp</title>
<desc id="arch03-pairs-d">Mỗi hàng chỉ ghép với các cột phía sau. Hai ô có dấu cộng là cặp đã tồn tại, 13 ô còn lại là cặp mới.</desc>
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
<text x="230" y="279">Ô trống là cặp mới  ·  Dấu + là cặp đã có</text>
</g>
</svg>

File đầu ghép với 5 file, file kế tiếp còn 4, rồi 3, 2 và 1. Tổng là 15 cặp. Hai cặp đã có từ trước nhận thêm một lượt, còn 13 cặp xuất hiện lần đầu. Lọc theo số lần sẽ bỏ được 13 cặp mà vẫn báo sai hai số cũ. Lọc đúng commit thì kết quả trở lại như A và lịch sử Git vẫn nguyên vẹn.

</details>

## 5. Khi nào không dùng

**Lịch sử gộp nhiều việc.** Nếu mỗi lần phát hành chỉ có một commit chứa cả sửa giá lẫn đổi lịch giao, hãy đọc từng yêu cầu và bản sửa trước khi gộp. Nếu không còn bản sửa riêng, thử đi theo một yêu cầu mới từ lúc bắt đầu đến khi test qua rồi ghi lại file cần chạm.

**Một bên là bằng chứng kiểm tra bên kia.** Mở ba lần sửa nhãn và xem test ghi sẵn chuỗi mong đợi. Giữ riêng chuỗi ấy. Nếu cho test dùng luôn hàm tạo nhãn để sinh kết quả mong đợi, in sai chữ vẫn qua test. Đặt hai file cạnh nhau để người sửa dễ tìm là đủ.

**Hai nơi trùng phép tính hôm nay nhưng có quyền đổi riêng.** Nếu báo giá cho khách mới phải theo giá hôm nay còn khách cũ giữ giá đã ký, hãy thử tăng giá cho riêng khách mới. Khi người phụ trách xác nhận hoá đơn cũ phải đứng yên, giữ riêng quyết định chọn giá ở hai luồng. Có thể dùng chung phép nhân sau khi mỗi bên đã chọn đúng giá. Gom luôn bước chọn giá sẽ khiến một thay đổi hợp lệ ở màn xem làm đổi khoản thu đã cam kết.

Ngay cả khi hai bên phải khớp, gom công thức vẫn để lại chi phí. Bản sửa sai trong `pricing.ts` sẽ làm cả hai bên sai giống nhau, nên ngoài phép so hai kết quả còn cần một ca có đáp số tính độc lập, chẳng hạn 1.418 cent. Với kỳ cũ đã chốt giá, phải đọc số đã chốt hoặc tìm lại đúng phiên bản luật. Nếu trước đây chỉ lưu số túi và giá hiện hành, hãy đối chiếu hoá đơn cũ trước khi tính lại. Việc chuyển code không phục hồi được mức giảm chưa từng lưu.

## 6. Tự kiểm

**1. Vì sao đổi giá túi trong `plan.ts` không làm xuất hiện cặp với `charge.ts`, dù bên thu dùng giá đó?**

<details>
<summary>Đáp án</summary>

Bên thu đã đọc giá qua tên `cents`. Đổi giá trị giữ nguyên tên và đơn vị, nên chỉ một file thay đổi. Git ghi nhận nơi sửa code, còn kết quả lúc chạy có thể đổi ở nhiều nơi.

</details>

**2. Vì sao I của `charge.ts` vẫn bằng 1 sau khi cả năm lần đổi mức giảm đều không cần sửa nó nữa?**

<details>
<summary>Đáp án</summary>

Nó vẫn có một đường ra và không có đường vào trong tập file đang đếm. Đích chuyển từ `plan.ts` sang `pricing.ts`. Tỷ lệ không ghi lại việc quyết định mức giảm vừa chuyển sang file khác.

</details>

**3. Vì sao không tự loại mọi commit chạm sáu file trở lên?**

<details>
<summary>Đáp án</summary>

Một lần đổi đơn vị tiền có thể buộc cả sáu nơi sửa thật. Bỏ theo kích thước sẽ che đúng loại thay đổi đang cần tìm. Hãy kiểm từng diff lớn và ghi rõ lý do bỏ từng mã commit.

</details>

**Ôn lại — Bài 2. Viết một quality scenario để kiểm tra yêu cầu “dễ đổi mức giảm” ở lần khuyến mãi kế tiếp.**

<details>
<summary>Đáp án</summary>

Trong một đợt phát hành bình thường, khi bộ phận bán hàng yêu cầu đổi mức giảm cho các kỳ chưa chốt, lập trình viên sửa phần tính tiền rồi chạy test màn xem và bên thu. Chấp nhận khi chỉ phải sửa một file nghiệp vụ, hai kết quả khớp đáp số tính trước và số tiền của kỳ đã chốt giữ nguyên.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — Đọc khi hai bên trao đổi giá qua API và bạn cần tìm những thay đổi buộc phía gọi sửa theo.
- [[msg-14-event-driven]] — Đọc khi đang cân nhắc gửi mã kỳ hay gửi cả số tiền trong thông báo.
- [[msg-12-schema-registry]] — Đọc khi cần kiểm xem bên nhận cũ còn đọc được thông báo mới hay không.

→ **Bài 4 — Vẽ và ghi quyết định** — Khi giải thích vì sao thêm một import lại giúp bớt sửa code, bạn sẽ vẽ những phần nào và ghi lại lý do ở đâu?
