# Brief lane Codex: mô hình hoá thao tác cấu trúc dữ liệu (course DSA)

Bạn chạy trong một Orca worktree riêng của repo aws. tmp/ bị gitignore nên KHÔNG có trong worktree:
mọi brief/tool ở /Users/dantt1002/projects/aws/tmp/... (đọc bằng đường dẫn tuyệt đối).

## Vì sao có đợt này
Người học phản hồi: bài DSA thiếu mô hình cho THAO TÁC CƠ BẢN. Đợt trước chỉ vẽ phần "mẹo" (monotonic stack, đảo list),
còn push/pop, enqueue/dequeue, chèn/xoá node, xoá BST, sift heap, va chạm hash, các bước sort, BFS/DFS lan, bảng DP điền dần...
chỉ có code + chữ. Với DSA, người học phải NHÌN cấu trúc thay đổi qua từng thao tác. Đợt này lấp đúng chỗ đó.

## Việc
1. Đọc kỹ /Users/dantt1002/projects/aws/tmp/visuals/BRIEF-draw.md (dạng hình, style, luật 520/13, step-flow <=760,
   id duy nhất có tiền tố, không dòng trống trong khối, không emoji, nhãn tab ngắn) và mục 7 "Chuẩn chất lượng" của
   /Users/dantt1002/projects/aws/tmp/visuals/BRIEF-codex.md. BỎ QUA phần "Bước 0 manifest" (đợt này không dùng manifest).
2. Với MỖI bài được giao: đọc toàn bài, liệt kê mọi khái niệm/thao tác/thuật toán mà người học cần "thấy chạy" để hiểu
   (cấu trúc trước/sau thao tác, con trỏ di chuyển, phần tử được so sánh/đổi chỗ, frontier lan ra, ô bảng được điền
   từ ô nào). Đối chiếu với hình đã có trong bài: thứ nào chưa có hình hoặc chỉ có hình tĩnh khó hiểu thì vẽ.
   Kỳ vọng mỗi bài thêm khoảng 2–4 hình (bài dài/nhiều cấu trúc có thể hơn). Không vẽ cho định nghĩa thuần chữ hay bảng Big-O.
3. Chọn dạng:
   - step-flow là dạng chính: MỘT cấu trúc vẽ cố định, các bước làm sáng/đổi trạng thái (ô đổi màu, con trỏ dời chỗ,
     phần tử mới xuất hiện, phần tử bị lấy ra mờ đi). Dùng ví dụ CỤ THỂ có trong bài (cùng mảng số, cùng cây) để khớp code.
     Mỗi step-note 1–2 câu: thao tác gì, vì sao, chi phí (vd "pop chỉ đụng đỉnh nên O(1)").
     Với cấu trúc thay đổi hình dạng (stack cao lên, cây thêm node), vẽ đủ chỗ cho trạng thái cuối và cho phần tử
     "chưa có" xuất hiện ở bước của nó (g data-step chứa phần tử đó).
   - auto-anim khi bản chất là lặp theo thời gian (vd two pointers quét, sliding window trượt, BFS lan từng tầng).
   - ab-toggle khi so sánh 2 cách trên cùng bố cục (vd BST lệch vs cân bằng, chaining vs open addressing).
   - Hình tĩnh khi chỉ cần thấy cấu trúc (vd node + con trỏ next của linked list).
4. Sơ đồ ASCII trong code block mô tả cấu trúc: thay bằng SVG nếu hình rõ hơn (giữ đủ dữ kiện).
5. Phải khớp đúng code và số liệu trong bài. Thấy bài sai kỹ thuật thì sửa tối thiểu và ghi vào report.

## Luật cứng
- Chỉ sửa đúng các bài được giao, trong worktree của bạn. Không sửa web/. TUYỆT ĐỐI không đụng lessons/containers/ct-04-cgroup-v1-vs-v2.md.
- CẤM mở/lái browser (không Playwright/CDP/curl dev server). Kiểm hình bằng rsvg-convert -b white ra PNG (thêm color="#1c1917"
  tạm khi render) rồi XEM PNG; với step-flow render bản "mọi bước hiện" và soát chữ đè/tràn.
- File nháp/generator: <worktree>/.scratch-<lane>/, xoá trước commit.

## Gate (phải pass trong worktree)
    python3 /Users/dantt1002/projects/aws/tmp/visuals/check-visuals.py <các file bài>
    python3 /Users/dantt1002/projects/aws/tmp/check-emoji.py <từng file>
    node .claude/workflows/check-svg.mjs
    git diff --check

## Kết thúc
git add ĐÚNG từng file bài (không add thư mục), commit trên nhánh worktree (không push). Report
/Users/dantt1002/projects/aws/tmp/visuals/reports/<lane>.md: mỗi bài -> bảng hình đã thêm (heading, dạng, thao tác minh hoạ)
+ những chỗ cân nhắc mà không vẽ (lý do) + lỗi bài đã sửa; output gate. Dòng cuối: DONE.

## BỔ SUNG (sau vòng 1): step-flow có thêm `data-until`
Orchestrator vừa thêm vào component (ở repo gốc; worktree của bạn chưa có, không sao, chỉ là thuộc tính SVG):
`<g data-step="K" data-until="M">` = phần này xuất hiện ở bước K và BIẾN MẤT HẲN khi sang bước M+1 (M >= K).
Ở chế độ toàn cảnh (chưa bấm bước nào), phần có data-until bị ẩn: toàn cảnh = hình trạng thái CUỐI.
Dùng cho mọi thứ bị lấy ra / xoá / ghi đè: phần tử bị pop/dequeue, node bị xoá, giá trị ô bị thay, liên kết cũ bị nối lại,
con trỏ cur/prev dời chỗ (vẽ con trỏ ở mỗi vị trí một nhóm, nhóm cũ có data-until), mảng trước khi dịch.
KHÔNG còn dùng gạch chéo đỏ để "xoá" rồi để nguyên trên hình. Cách vẽ một ô đổi giá trị: nhóm giá trị cũ data-step=a data-until=b-1,
nhóm giá trị mới data-step=b, cùng toạ độ.
Kiểm hình: render PNG cho TỪNG bước k (giữ nhóm có data-step<=k và (không có data-until hoặc data-until>=k)), và một PNG toàn cảnh
(bỏ mọi nhóm có data-until), xem đủ các PNG đó.
