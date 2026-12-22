# Brief tác giả — course Software Architecture (khuôn 22/12)

Viết lại `lessons/architecture/arch-NN-slug.md`. Phạm vi từng bài: `handoff/architecture/PLAN.md` §3. Không lấn sang bài khác.

**Vì sao viết lại.** Người đọc (dantt) chê bản cũ "lan man, những ý trọng tâm đọc rất khó hiểu", và hỏi "aggregate là gì?
sao tự nhiên đi vào như vậy thì ai hiểu?". Gốc lỗi: khuôn cũ ép ≥13.000 ký tự nên bài độn chữ, mở phần giải thích bằng
"Chọn B…", và dùng khái niệm khi chưa giải thích. Course **không còn lab**: không lệnh chạy, không output, không đường dẫn
`labs/`. Khái niệm được **mô hình hoá** bằng ví dụ, bảng từng lượt và hình.

## Đọc trước

1. **Bài mẫu bắt buộc: `lessons/architecture/arch-25-aggregate-to-nho.md`.** Bám đúng cách dẫn dắt, độ dài, giọng.
2. Bài cũ của chính bài mình (bản trong git `HEAD`): giữ lại các ý đúng, con số, nguồn, hình. Bỏ phần lab và chữ độn.
3. `handoff/architecture/PLAN.md` (phạm vi), `handoff/architecture/LAB-DOMAIN.md` (luật nghiệp vụ app cà phê, dùng làm ví dụ).

## Người đọc

Dev backend đã đi làm, biết TypeScript, **chưa học kiến trúc**. Có thể nhảy thẳng vào bài này mà không nhớ bài trước.
Tiếng Việt có dấu, số thập phân dùng dấu phẩy.

## Khuôn

```
# Bài N — <tiêu đề>
## 1. Bắt đầu từ ví dụ
### 1.1 <bối cảnh>          app tiệm cà phê bán gói đăng ký, luật nào đang cần giữ — nêu lại, đừng giả định người đọc nhớ
### 1.2 <chuyện xảy ra>     một ca cụ thể, có đánh số bước nếu có trình tự
### 1.3 <Khái niệm> là gì   định nghĩa bằng lời thường + một hình dung đời thường + cơ chế đi từng bước
### 1.4 <Khái niệm> khác <khái niệm dễ nhầm> thế nào   (nếu có cái dễ nhầm; bảng 2 cột + ví dụ)
### 1.x Câu hỏi của bài này  2–3 câu
## 2. Ý chính                một câu in đậm đứng đầu, đọc riêng vẫn hiểu; rồi ≤3 mục con giải thích bằng ví dụ
## 3. Con số và một phép tính thử   đếm trên mô hình; ghi "> **Chưa đo.**" cho thứ chưa đo thật
## 4. Mô hình hoá từng bước          bảng từng lượt / trước–sau; rồi "đổi một chi tiết" để thấy chỗ hỏng; 1 khối <details>
## 5. Khi nào không dùng             3 trường hợp: dấu hiệu → cách đơn giản hơn → lý do
## 6. Tự kiểm                        3 câu "vì sao" + 1 câu "Ôn lại — Bài X", đáp án trong <details>
## 7. Đi sâu                         3–5 wiki link [[slug]] có thật, mỗi link một câu
→ **Bài N+1 — <tên>** — <một câu nối>
```

Bài không có "con số" tự nhiên (ví dụ bài 1, 4, 40) thì mục 3 đếm thứ đếm được trong mô hình: số file phải sửa, số chỗ
giữ luật, số bước. Bài capstone 41–42: mục 4 là bài tập thiết kế trên giấy (đề, gợi ý trong `<details>`, đáp án mẫu).

**Độ dài: tối đa 13.000 ký tự phần chữ (bỏ SVG), nhắm 9.000–12.500.** Không có mức tối thiểu. Dài quá thì cắt phạm vi.

## Giọng — đây là phần bị chê, làm cho đúng

- **Không dùng khái niệm trước khi giải thích nó.** Lần đầu một thuật ngữ xuất hiện, giải thích ngay bằng lời thường. Luật
  nghiệp vụ mà ví dụ dựa vào ("không bỏ quá 2 kỳ liền") phải được nêu ra trước khi dùng.
- Câu đủ chủ ngữ, có từ nối nói lý do: "vì…, nên…", "nhưng…", "nghĩa là…". Không viết câu cụt dồn nhiều ý.
- Mỗi đoạn một ý, 2–4 câu. Ví dụ có trình tự thì đánh số bước 1, 2, 3.
- Không dùng tên nội bộ người đọc không biết ("dòng S1", "phép so đầu tiên", tên biến lab). Code ngắn (≤12 dòng) chỉ dùng khi
  khái niệm là về code (SOLID, refactor, interface); code là minh hoạ, không phải lệnh chạy.
- Không mở bằng câu đố hay đáp án trắc nghiệm. Đi theo thứ tự: ví dụ → định nghĩa → ý chính → giải thích → mô hình.
- Không tính từ không mốc ("linh hoạt", "dễ bảo trì"). Nói rõ sửa mấy file, luật nằm mấy chỗ, ai bị chặn.
- Không sáo ngữ, không emoji (chỉ ✓ ✗), không ký tự khung vẽ, không tên công ty thật trừ case có nguồn công khai.
- Các tác giả bất đồng thì nói rõ ai nói gì. Chỉ trích nguồn đã mở được; giữ hộp `> **Nguồn.**` của bài cũ nếu còn đúng.
- Khái niệm có bài chủ: optimistic lock → 15; kích thước aggregate → 25; domain event → 26; value object → 23. Bài khác
  vẫn **giải thích lại một câu bằng lời thường** rồi mới trỏ sang, không chỉ ghi "xem Bài 15".

### Lỗi lượt đầu (8 bài, 22/12) hay gặp — tự soát trước khi báo xong

- **Một thứ một tên, cả trong SVG.** Bản đầu lẫn "tự huỷ" (khách bấm / tự động), "kho / Delivery / giao hàng",
  "job / chương trình", "Sửa / Xưởng", "về trước / đếm lùi / trái". Chọn một tên, dùng xuyên suốt.
- **Nói chính xác luật.** Bài 24 bản đầu viết "bỏ quá hai kỳ" thay cho "bỏ quá hai kỳ liền nhau" — sai luật.
- **Không câu tự mâu thuẫn**: "đạt cả hai điều kiện" ngay trước ví dụ nó trượt; "từ hôm nay" rồi "tuần tới".
- **Không nhét một pattern vào một câu "khi… nếu…"** (outbox, Unit of Work). Hoặc giải thích bằng 3–4 câu có ví dụ, hoặc cắt và trỏ Đi sâu.
- **Gọi tên kỹ thuật một lần** khi đã mô tả nó (outbox, idempotency, LEFT JOIN, partial unique index) để người đọc tra được.
- **Bài tập phải đủ dữ kiện trong đề**, không bắt mở đáp án mới biết đề hỏi gì. Đáp án phải trả lời đúng từng ý đề hỏi.
- **Con số không dùng lại thì cắt** (giá 18,90, "ba lần", phân bố 4–12 ms khi chỉ dùng trung bình).
- Ví dụ "mỗi kỳ/mỗi lượt" trong bảng: đừng dùng lại chữ "lượt" với nghĩa khác ngay dưới bảng.

## Hình

Giữ hình của bài cũ nếu còn khớp nội dung (bỏ hình về lab/output). 1–3 hình. id có tiền tố `archNN-`.
Render bằng `rsvg-convert -b white` và xem PNG. Không mở trình duyệt.

## Tự soát trước khi báo xong

Đọc lại bài như một dev chưa học kiến trúc, nhảy thẳng vào bài này. Ghi vào report: mỗi thuật ngữ xuất hiện lần đầu ở dòng
nào và được giải thích ở dòng nào. Thuật ngữ nào chưa được giải thích trước khi dùng thì sửa.

## Gate

    python3 handoff/architecture/gate-arch.py lessons/architecture/arch-NN-*.md
    python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-NN-*.md
    python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-NN-*.md
    git diff --check

## Phạm vi ghi

Chỉ bài được giao và `handoff/architecture/reports/arch-NN.md`. Không sửa `labs/`, `web/`, bài khác, brief, gate.
Không commit, không push. Không đụng `lessons/containers/ct-04-cgroup-v1-vs-v2.md`.
