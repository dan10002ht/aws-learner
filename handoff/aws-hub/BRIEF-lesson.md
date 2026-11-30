# Brief lane Codex: viết bài course AWS-HUB ("AWS thực chiến")

Bạn chạy trong một Orca worktree riêng của repo aws. `tmp/` bị gitignore nên KHÔNG có trong worktree:
mọi brief/tool ở `<repo>/tmp/...` (đọc bằng đường dẫn tuyệt đối).
Mỗi lane được giao 1–2 bài (`lessons/aws-hub/hub-NN-slug.md`, tên file đúng như OUTLINE). Viết LẦN LƯỢT, bài sau đọc bài trước.
Các lane khác chạy song song: file nháp đặt tên theo bài (`.scratch-hubNN/`), xoá trước commit.

## Course là gì

Học AWS để dựng và vận hành, KHÔNG theo cert. Người đọc học hub TRƯỚC, sau đó mới sang course cert (CLF-C02/SAA-C03/DVA-C02)
để ôn thi. Dàn ý chốt + phạm vi từng bài: `handoff/aws-hub/OUTLINE.md` — bám đúng cột "Phạm vi chính"
của bài bạn, không lấn sang phạm vi bài khác (trỏ sang bằng tên bài, kể cả bài chưa viết).

## Người đọc

dantt: dev backend (Shopify apps, Firebase/Redis/BigQuery), đã dùng AWS ở mức làm việc, ghét văn AI rỗng, tự kiểm lại
mọi con số. **Toàn bộ bài tiếng Việt có dấu.** Số thập phân dấu phẩy.

## File phải đọc trước khi viết

1. `handoff/aws-hub/OUTLINE.md`.
2. **BÀI MẪU ĐÃ DUYỆT: `lessons/aws-hub/hub-07-debug-accessdenied.md`** — khuôn, độ dài, giọng văn, cách gắn nhãn nguồn, cách viết lab.
   Bám nhịp của nó, nhưng không chép câu/khuôn câu của nó.
3. Bài hub liền trước trong chương nếu đã có (trong worktree hoặc `<repo>/lessons/aws-hub/`).
4. Bài cert/course khác mà OUTLINE trỏ tới ([→x]) — đọc để KHÔNG lặp, chỉ trỏ sang. Tìm file bằng `ls lessons/*/ | grep`.
5. Hình: `handoff/aws-hub/visuals/BRIEF-draw.md` và mục 7 "Chuẩn chất lượng" của
   `handoff/aws-hub/visuals/BRIEF-codex.md` (bỏ phần manifest). Step-flow `data-until`: mục BỔ SUNG cuối
   `handoff/aws-hub/visuals/BRIEF-dsa.md`.

## Độ dài — YÊU CẦU CỨNG

dantt: "đừng quá dài, đừng quá ngắn kiểu gạch ý". Phần chữ (bỏ SVG) **13.000–18.000 ký tự** (`len(text)` Python).
Vừa một buổi ~45 phút: 20–25 phút đọc + 20–30 phút làm tay. Ngắn bằng cách **cắt phạm vi**, KHÔNG bằng cách nén câu:
dạy 2–3 cơ chế cốt lõi bằng văn xuôi; phần còn lại ghi rõ "bài này không dạy X — xem <bài>".

## Giọng văn — rút từ lượt sửa bài mẫu (dantt đã duyệt)

- Mở bài bằng **một câu chuyện** sự cố/bài toán có chi tiết (giờ, tên job, con số, thông điệp), 4–6 câu, kết bằng câu hỏi
  khiến người đọc muốn biết vì sao. KHÔNG mở bằng "AWS nêu...", không mở bằng định nghĩa.
  **Đổi kiểu mở giữa các bài**: đợt 1 cả 8 bài đều mở "Lúc HH:MM, ..." — bị chê là khuôn lặp. Xoay vòng: thông điệp lỗi, email
  hoá đơn, câu hỏi của đồng nghiệp/lead, dòng log CI, hậu quả đã xảy ra, một con số lạ trên dashboard. Đọc câu mở của các bài hub
  đã có trong `<repo>/lessons/aws-hub/` và không mở giống bài nào. Đợt 2 lại lặp: 3 bài mở bằng chuỗi
  lỗi trong backtick, 2 bài "Dashboard của X hiện…", 3 bài cùng ca "job dọn xoá nhầm". Kiểu mở VÀ loại sự cố đều phải khác.
- Độ dài: nhắm 14.000–16.500; đừng viết cho đầy trần 18.000 — đợt 2 cả 8 bài ~17.900 vì độn.
- Hộp ⏸ thứ hai cũng phải có phương án A/B/C và đáp án mở đầu đoạn sau. Không phương án rơm (sai hiển nhiên).
- Đợt 3 lặp tiếp: 3 bài mở "Phiếu ... ghi", 4 bài cùng bối cảnh kho/đóng gói, 2 bài cùng ca SSM parameter. Trước khi viết câu mở,
  đọc `handoff/aws-hub/OPENINGS.md` (kiểu mở + bối cảnh + loại sự cố của mọi bài đã có), chọn tổ hợp
  CHƯA dùng, và thêm một dòng cho bài của bạn vào file đó.
- Câu mở không được lộ đáp án của hộp ⏸ đầu tiên.
- Khái niệm có "chủ" theo OUTLINE (idempotency -> Bài 20, OIDC claim/sub -> Bài 6, health check/fail-open -> Bài 13...) thì bài khác
  chỉ trỏ sang, không dạy lại, không dựng ca mở bài quanh nó.
- Lab phải thực hành cơ chế CHÍNH của mục 2 (vd bài Step Functions phải có Retry/Catch), không chỉ phần dễ dựng.
- **Câu liền mạch có lý lẽ** ("vì... nên...", "điều này nghĩa là..."), mỗi đoạn một ý dẫn sang ý sau. Giọng một anh senior giải
  thích cho đồng nghiệp bên bàn. Cấm chuỗi câu cụt 8–12 chữ đứng cạnh nhau kiểu ghi chú.
- **Mật độ thuật ngữ thấp**: chỉ giới thiệu khái niệm cần cho bài, giải thích bằng tác dụng của nó, định nghĩa một câu ngay lần
  đầu dùng. Không định nghĩa liệt kê 6–8 khái niệm trong vài đoạn — gom phần phụ thành một bảng nhỏ hoặc trỏ bài khác.
- Bớt câu rào đón dày đặc ("có thể", "nếu có", "phụ thuộc...") — rào đúng chỗ cần rào, một lần.
- Cấm tính từ không mốc ("nhanh", "nhiều", "rẻ"). Nhanh là bao nhiêu ms, rẻ là bao nhiêu USD/tháng.
- Gạch đầu dòng không thay cho lời giải thích. Bảng đứng SAU giải thích, không thay nó.

## Khuôn bài (Markdown thuần, KHÔNG frontmatter) — như bài mẫu

```
# Bài N — <tiêu đề>            (N = số trong tên file, không có số 0 đầu: hub-03 -> "Bài 3")

## 1. Tình huống
## ⏸ Dừng lại — đoán trước          (3–4 phương án, đáp án mở đầu mục 2)
## 2. Cơ chế
### 2.1 ... (tối đa 3 tiểu mục; thêm đúng 1 hộp "#### ⏸ Dừng lại — đoán trước" trước lần tiết lộ lớn thứ hai)
## 3. Con số và một phép tính thử     (số thật có nguồn + một phép tính trong code block, tự tính lại bằng python3)
## 4. Làm tay                          (dựng -> cố ý làm hỏng -> người học tự tìm -> sửa -> dọn; lời giải sửa trong <details>)
## 5. Tự kiểm                          (3 câu "vì sao" có đáp án <details> + 1 câu "Ôn lại — Bài X" lấy từ bài hub trước)
## 6. Đi sâu                           (3–5 wiki link [[slug]] sang bài cert/course khác, mỗi link một câu: đọc khi nào, để được gì)

→ **Bài N+1 — <tên>** — <một câu nối>
```

Bài cuối course (hub-34) thay dòng nối bằng một câu khép course trỏ sang `/aws` lộ trình cert.
Wiki link `[[slug]]` phải là slug có thật trong `web/data/lessons.ts` (grep để chắc). Link bài hub chưa viết: viết tên in đậm,
không wiki link.

## Lab — luật

Emulator chưa chọn (phase sau). Lab viết cho **account AWS thật của người học**, chọn thao tác 0 USD hoặc rẻ nhất có thể.
- Mở mục 4 bằng một dòng nhắc budget alarm (trỏ Bài 2) và **ước tính chi phí lab** có phép tính (vd NAT gateway theo giờ +
  GB, EC2 t4g.micro theo giờ, RDS db.t4g.micro) với nguồn giá trang pricing chính thức + ngày tra. Bài nào lab tốn tiền
  thật (NAT, ALB, RDS, EKS...) thì giữ thời gian chạy ngắn và nói rõ số tiền ước tính.
- Đặt tên tài nguyên có tiền tố `hubNN-` + hậu tố ngẫu nhiên; khối dọn dẹp cuối mục 4 phải xoá hết, đúng thứ tự phụ thuộc.
- Lệnh gọn, đọc trôi một lượt: bỏ nhánh phòng thủ không cần cho người học. Lời dẫn quanh mỗi khối: bạn sẽ thấy gì, vì sao.
- Lab phải **tái hiện đúng ca của mục Tình huống** (cùng loại lỗi/cùng cơ chế), không thay bằng một ca dễ dựng hơn.
- Khối dọn dẹp là **lệnh CLI chạy được**, không phải lời văn; gỡ phụ thuộc trước (detach-policy, stop-logging, xoá object...) rồi
  mới xoá. Lệnh dọn không được nằm riêng trong `<details>` lời giải.
- Giá trị suy ra được thì tự suy bằng lệnh (vd ARN IAM của operator từ `sts get-caller-identity` + `iam get-role`), không bắt
  người học điền tay. Thư mục tạm có tiền tố `hubNN-`. Không dùng `rg` (dùng `grep`); tool ngoài AWS CLI (jq...) ghi ở đầu lab.
- Không lặp khung lab của bài khác (hàm helper, cặp đối chứng giống hệt) — mỗi bài một phép thử gắn với cơ chế của chính nó.
- Không định nghĩa lại khái niệm bài hub trước đã dạy (endpoint, AZ, principal...) — viết "như Bài N" rồi đi tiếp.
- Lab mở đầu bằng `export AWS_PROFILE=<profile sandbox>` + `aws sts get-caller-identity` để không chạy nhầm account.
- Tài nguyên IAM vừa tạo cần thời gian lan truyền: chèn `aws iam wait role-exists` / `instance-profile-exists` + `sleep 10`,
  và chờ trạng thái bằng `aws ... wait` hoặc vòng `until` có giới hạn — không để lời dặn "nếu lỗi thì chạy lại".
- Lab không giả định hạ tầng có sẵn mà bài trước không dựng (runner trong VPC, subnet group...): tự dựng và tự dọn.
- Ca mở bài và lab không được trùng cơ chế với bài hub khác (đợt 2: bài 14 chép ca health check của bài 13).
- BẠN KHÔNG được gọi AWS thật, không dùng credential nào trên máy. Mọi output trong bài là trích docs AWS hoặc minh hoạ:
  code block output minh hoạ có dòng đầu `# Minh hoạ cấu trúc — giá trị là ví dụ, chưa chạy thật`; output nguyên văn docs ghi nguồn.
- Kiểm cú pháp Bash ngoại tuyến (`bash -n`), JSON bằng `jq`, template/HCL bằng tool offline nếu có sẵn.

## Nguồn

Ghi `<repo>/tmp/sources/hub-NN.md`: bảng mệnh đề | trích nguyên văn tiếng Anh | URL
(URL là trang bạn đã thực sự tải bằng `curl -sL`, lưu bản tải vào `<repo>/tmp/sources/hub-NN-src/`).
Ưu tiên docs.aws.amazon.com, trang pricing chính thức, API reference. Không bịa URL, không bịa trích dẫn, không bịa output.
Nhãn phát biểu trong bài: `> **Nguồn.** ...`, `> **Suy luận.** ...`, `> **Chưa đo.** ...` — ≥ 2 hộp nhãn.
Con số AWS hay đổi (giá, quota mặc định) ghi kèm ngày tra.

## Chống AI slop

- Tự tính lại mọi phép tính bằng `python3`.
- KHÔNG emoji trang trí. Chỉ ⏸ ở hộp đoán trước và ✓ ✗ trong ô bảng. Không ký tự khung `┌─┐└┘├│`.
- Không câu sáo rỗng ("trong thế giới công nghệ ngày nay", "đóng vai trò then chốt", "hãy cùng khám phá"...).
- Không khuôn lặp cứng giữa các bài (mở bài, câu chuyển mục không được giống nhau từ bài này sang bài khác).
- Không tên công ty/app thật của người đọc.

## Hình

2–3 hình mỗi bài, chọn dạng theo bản chất (BRIEF-draw): request/gói tin đi qua nhiều chặng, trạng thái đổi theo sự kiện ->
step-flow (data-until cho thứ bị thay/hết hạn); so sánh 2 cách cùng bố cục -> ab-toggle; cấu trúc tĩnh -> SVG tĩnh.
Icon AWS dùng được (xem memory/visual brief). id SVG tiền tố `hubNN-`. Kiểm bằng `rsvg-convert -b white` ra PNG
(thêm `color="#1c1917"` tạm) và XEM PNG. CẤM mở/lái browser.

## Gate (chạy trong worktree cho từng bài, dán output vào report)

    python3 handoff/aws-hub/gate-hub.py lessons/aws-hub/hub-NN-*.md
    python3 handoff/aws-hub/visuals/check-visuals.py lessons/aws-hub/hub-NN-*.md
    node .claude/workflows/check-svg.mjs
    git diff --check

## Phạm vi ghi

Chỉ ghi: file bài được giao trong worktree, `tmp/sources/hub-NN*` (đường dẫn tuyệt đối repo gốc), report.
KHÔNG sửa `web/` (main agent đăng ký bài), bài khác, labs, OUTLINE. Không đụng `lessons/containers/ct-04-cgroup-v1-vs-v2.md`.

## Kết thúc

`git add` ĐÚNG từng file bài (không add thư mục), commit trên nhánh worktree, không push.
Message: `feat - content - aws-hub: hub-NN <tên bài> (codex lane <lane>)`.
Report `handoff/aws-hub/reports/<lane>.md`, mỗi bài: đường dẫn + số ký tự phần chữ + số hình (dạng gì);
bảng mọi mệnh đề kỹ thuật/con số -> nhãn -> dòng nguồn; chỗ không chắc; output gate. Dòng cuối: DONE (sau khi commit).
