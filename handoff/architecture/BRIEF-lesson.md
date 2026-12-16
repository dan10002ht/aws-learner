# Brief tác giả — course Software Architecture

Viết `lessons/architecture/arch-NN-slug.md`. Phạm vi từng bài: `handoff/architecture/PLAN.md` §3. Không lấn sang bài khác.

## Đọc trước

1. `handoff/architecture/PLAN.md`, `handoff/architecture/LAB-DOMAIN.md`, `handoff/architecture/OPENINGS.md`.
2. Giọng, nhịp, cách gắn nhãn nguồn: `lessons/aws-hub/hub-07-debug-accessdenied.md`. Không chép câu.
3. Bài mẫu của course này, bám độ sâu và cách dẫn dắt: `lessons/architecture/arch-24-*.md`.
4. Luật hình: `handoff/aws-hub/visuals/BRIEF-draw.md`, mục 7 của `BRIEF-codex.md`, mục BỔ SUNG cuối `BRIEF-dsa.md`.
5. Code lab của bài trong `labs/architecture/`. **Chạy nó** trước khi viết.

## Người đọc

Dev backend đã đi làm, biết TypeScript, chưa học kiến trúc bài bản. Đã học các bài có số nhỏ hơn. Ghét văn rỗng, tự kiểm lại
con số. Tiếng Việt có dấu, số thập phân dùng dấu phẩy (trong code và output thì giữ nguyên).

## Khuôn

```
# Bài N — <tiêu đề>
## 1. Tình huống                     4–6 câu, kết bằng câu hỏi
## ⏸ Dừng lại — đoán trước           3–4 phương án; đáp án mở đầu mục 2
## 2. Cơ chế                         tối đa 3 mục con, có thêm đúng một hộp "#### ⏸ Dừng lại — đoán trước"
## 3. Con số và một phép tính thử
## 4. Thực hành                      chạy bản trước → đọc code → chạy bản sau → cố ý làm hỏng → tự tìm → khôi phục
## 5. Khi nào không dùng             dấu hiệu cụ thể, kiểm được trong code; nêu cách đơn giản hơn để thay
## 6. Tự kiểm                        3 câu "vì sao" + 1 câu "Ôn lại — Bài X", đáp án trong <details>
## 7. Đi sâu                         3–5 wiki link [[slug]] có thật, mỗi link một câu: đọc khi nào
→ **Bài N+1 — <tên>** — <một câu nối>
```

Phần chữ, bỏ SVG: **13.000–18.000 ký tự**, nhắm 14.000–16.500. Dài quá thì cắt phạm vi, không nén câu.

## Giọng

- Câu liền mạch có lý lẽ: "vì… nên…". Mỗi đoạn một ý. Giọng người đi trước giải thích cho đồng nghiệp.
- Định nghĩa một câu ngay lần đầu dùng thuật ngữ, giải thích bằng tác dụng của nó. Không đổ nhiều thuật ngữ vào một đoạn.
- Bảng đứng sau lời giải thích. Không dùng gạch đầu dòng thay lời giải thích.
- Không tính từ không mốc ("linh hoạt", "dễ bảo trì"). Nói rõ phải sửa mấy file, luật nằm mấy chỗ, test nào vỡ.
- Không sáo ngữ, không emoji trang trí (chỉ ⏸ ✓ ✗), không ký tự khung vẽ, không tên công ty hay app thật của người đọc.

## Luật riêng của course

- **Trước và sau của cùng một yêu cầu**, kèm ít nhất một số đo đếm được từ code lab.
- **Output phải là output chạy thật** từ lab, chép nguyên văn. Lab chạy tại máy nên không có lý do để minh hoạ.
- Bước làm hỏng phải được chạy thật trên bản sao ở thư mục tạm; mô tả đúng cái đã thấy, kể cả khi khác dự đoán.
- Đoạn code trong bài trích từ lab, cắt bớt bằng `// …`, không viết lại thành bản khác.
- Các tác giả bất đồng thì nói rõ ai nói gì. Không viết "theo chuẩn" hay "best practice".
- Không viết như đã đọc sách mà ta chỉ có mục lục. Chỉ trích nguồn đã mở được.
- Khái niệm có bài chủ: optimistic lock → 15; kích thước aggregate và tranh chấp → 25; domain event → 26; value object → 23.
  Bài khác chỉ nhắc một câu rồi trỏ sang.

- **Nói thẳng ý chính**: mục 2 có đúng một câu in đậm nêu kết luận của bài, đọc riêng câu đó vẫn hiểu. Đừng để người đọc tự
  ghép từ các ví dụ. Bài 1 lượt đầu đọc hết vẫn không có câu nào nói kiến trúc là gì.
- **Để lại cách ra quyết định**: một bảng 2–4 câu hỏi, có dấu hiệu nghiêng về mỗi phía, dùng được cho codebase khác app mẫu.
- Câu dẫn phải nói rõ đang nhìn vào đâu và để thấy gì. Tránh câu ám chỉ khiến người đọc phải đoán ý.
- **Mục 5 phải có nội dung thật**: ít nhất 3 trường hợp, mỗi trường hợp gồm dấu hiệu, cách đơn giản hơn và lý do; rồi nêu
  cái giá còn lại cả khi nên dùng (kể cả dữ liệu cũ). Bài 24 lượt đầu chỉ viết một câu và bị trả lại.

## Nguồn

Ghi `tmp/sources/arch-NN.md`: mệnh đề | trích nguyên văn tiếng Anh | URL. Trong bài dùng nhãn `> **Nguồn.**`, `> **Suy luận.**`,
`> **Chưa đo.**`, ít nhất 2 hộp. Không bịa URL, trích dẫn, output.

## Hình

2–3 hình, chọn dạng theo bản chất: trạng thái đổi theo thời gian → step-flow; hai cách cùng bố cục → ab-toggle; cấu trúc → SVG tĩnh.
id có tiền tố `archNN-`. Render bằng `rsvg-convert -b white` và **xem PNG**. Không mở trình duyệt.

## Gate

    python3 handoff/architecture/gate-arch.py lessons/architecture/arch-NN-*.md
    python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-NN-*.md
    python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-NN-*.md
    git diff --check

## Phạm vi ghi

Chỉ bài được giao, lab riêng của bài `labs/architecture/arch-NN-*/`, `tmp/sources/arch-NN*`, và `handoff/architecture/reports/arch-NN.md`.
Không sửa `s0-crud` … `s5-extracted` (thấy lỗi thì báo), `web/`, bài khác, `OPENINGS.md` (ghi dòng đề nghị vào report).
Lab riêng: Node 22.18 trở lên, không dependency, cú pháp TypeScript xoá được (không enum, không parameter property), có `package.json`. Không commit, không push. Không đụng `lessons/containers/ct-04-cgroup-v1-vs-v2.md`.
