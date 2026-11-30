# Brief cho lane Codex (đợt 3, mục priority med)

Bạn chạy trong một Orca worktree riêng của repo aws. Thư mục tmp/ bị gitignore nên KHÔNG có trong worktree:
mọi file tool/brief nằm ở repo gốc /Users/dantt1002/projects/aws/tmp/... (đọc bằng đường dẫn tuyệt đối).

1. Đọc kỹ /Users/dantt1002/projects/aws/tmp/visuals/BRIEF-draw.md và làm đúng nó (bước 0 soát lại, luật 520/13,
   step-flow ≤760, giữ đủ dữ kiện khi thay hình cũ, id duy nhất có tiền tố, không dòng trống trong khối, không emoji,
   nhãn tab ≤~16 ký tự, ab-note không mở đầu bằng "Nhãn:", bài tự mâu thuẫn thì BÁO, không tự chọn).
   Mẫu: lessons/keycloak/kc-02-oauth2-tham-so.md (step-flow), lessons/backend/be-11*.md (auto-anim), lessons/backend/be-03*.md (ab-toggle).
2. Danh sách việc: python3 /Users/dantt1002/projects/aws/tmp/visuals/med.py <course> <prefix...>
   (manifest đoán từ chữ, có thể sai: được đổi dạng hình hoặc BỎ mục kèm lý do).
3. SỬA FILE TRONG WORKTREE CỦA BẠN (không sửa repo gốc). Chỉ sửa đúng các bài được giao.
   File nháp/generator: đặt trong <worktree>/.scratch-<tên-lane>/ và XOÁ trước khi commit.
4. CẤM mở hay lái browser (không Playwright, không CDP, không curl dev server). Kiểm hình bằng
   rsvg-convert -b white ra PNG rồi xem PNG. Chụp trên trang thật là việc của orchestrator.
5. Gate trong worktree (phải pass):
     python3 /Users/dantt1002/projects/aws/tmp/visuals/check-visuals.py <các file bài>
     python3 /Users/dantt1002/projects/aws/tmp/check-emoji.py <từng file>
     node .claude/workflows/check-svg.mjs
6. Xong: git add đúng các file bài, commit trên nhánh worktree (message tuỳ ý, KHÔNG push), rồi ghi báo cáo vào
   /Users/dantt1002/projects/aws/tmp/visuals/reports/<tên-lane>.md gồm: mỗi mục -> dạng + heading, hoặc bỏ + lý do;
   output gate; và MỌI chỗ bài sai kỹ thuật/tự mâu thuẫn bạn thấy (chưa sửa). Dòng cuối của báo cáo: DONE.

## 7. Chuẩn chất lượng hình (bổ sung sau lượt 3.1 — orchestrator đã trả lại vì vi phạm)
- Hình phải MÃ HOÁ ý bằng vị trí, hình dạng, độ dài, màu — KHÔNG phải đoạn văn đặt trong hộp. Nếu hình chỉ là danh sách
  câu chữ trong các hộp xếp dọc (đọc chữ là đủ, bỏ hộp đi không mất gì) thì đó không phải hình: BỎ mục, ghi lý do.
- step-flow = MỘT sơ đồ không gian duy nhất (mỗi node/khối vẽ ĐÚNG MỘT LẦN ở vị trí cố định như kiến trúc/sequence thật),
  các bước chỉ làm sáng dần cạnh/khối/thông điệp. CẤM kiểu mỗi bước một hàng "khối X → khối Y" lặp lại node.
  Mẫu đúng: lessons/keycloak/kc-02-oauth2-tham-so.md (sequence), lessons/system-design/sd-28-payment-system.md,
  lessons/system-design/sd-22-email-service.md (khối step-flow cũ, không phải khối mới của lane d).
  Thay một sơ đồ kiến trúc có sẵn bằng step-flow: GIỮ nguyên bố cục sơ đồ cũ, chỉ bọc các phần vào <g data-step>.
- Trạng thái thay đổi phải NHÌN thấy: Bloom filter thì ô bit đổi màu khi bật; gossip thì số node đã nhận tin tăng theo
  fan-out (gần gấp đôi mỗi vòng), không phải chuỗi thẳng n1→n2→n3; đồng hồ lùi thì vẽ trục thời gian thực vs giá trị đồng hồ.
- Dùng màu theo token của mẫu (fill nhạt + stroke cùng tông, chữ dùng currentColor) để hợp cả nền sáng lẫn tối.
- KEYCLOAK: trần 32.000 chỉ tính phần CHỮ (không tính SVG). Đo bằng
  python3 /Users/dantt1002/projects/aws/tmp/gate-keycloak.py lessons/keycloak/<file>.md (đường dẫn có '/').
- AGENTIC: không tên công ty/app/khách/người/kênh/ticket/đường dẫn máy. Trước commit: grep -inE 'avada|joy|solar|orca|cmux|hrm\.|dantt|/Users/|xox[pb]-|merchant' trên phần thêm phải rỗng.
