# Handoff — course AWS-HUB "AWS thực chiến" (30/11/2026)

Đọc file này trước khi làm tiếp trên máy khác. `tmp/` bị gitignore nên toàn bộ tool/brief cần thiết
đã được chép vào `handoff/aws-hub/` (thư mục này), đường dẫn đã đổi sang tương đối theo repo.

## Bối cảnh

- AWS-HUB là course học AWS để dựng/vận hành, học TRƯỚC các course cert (CLF-C02, SAA-C03, DVA-C02).
  Course cert giữ nguyên, học sau để ôn thi.
- Web đã tách: brand chung "Tech Learner" (tên tạm, anh chưa chốt) ở `/`, mọi course AWS ở `/aws/<slug>`
  (để sau tách subdomain). Code: `web/lib/site.ts`, `web/lib/routes.ts`, `web/app/aws/**`, redirect 301
  trong `web/next.config.js`, field `track` trong `web/data/courses.ts`.
- Bài: `lessons/aws-hub/hub-01…hub-34*.md`, 34 bài / 10 chương, đăng ký trong `web/data/lessons.ts`
  (khối `hubLessons` / `hubChapters`, sinh bằng `register.py`).

## Trạng thái

| Việc | Trạng thái |
|---|---|
| 34 bài, 10 chương | XONG, push `4c8fce4` |
| Bài 34 capstone container | XONG, code tách ra `labs/aws-hub-34/` |
| Bài 33 capstone serverless | ĐANG LÀM LẠI (xem mục dưới) |
| Quiz cho AWS-HUB | CHƯA |
| Lab chạy bằng emulator | CHƯA — chỉ làm sau khi course ổn |
| Next.js 14.2.5 có advisory (1 critical, 4 high khi `npm ci`) | CHƯA, task riêng |
| Tên brand | anh chưa chốt |

### Bài 33 — việc đang làm

Phần chữ ngoài code chỉ ~8.100 ký tự (255 dòng code chiếm gần hết trần 18.000 của gate). Cách sửa giống
bài 34 lượt 3: chuyển code dài ra `labs/aws-hub-33/` (Lambda handler, state machine, CDK/IaC, `env.sh`,
`setup.sh`, `ship.sh`, `cleanup.sh`, README), bài giữ ≤ 60 dòng code, viết lại phần chữ ≥ 11.000 ký tự
theo giọng bài mẫu hub-07. Giữ ca "lệch field" (producer gửi `sample`, Choice tìm `sampleId`) vì bài 34
đã dùng ca migration. Kiểm `git log -- lessons/aws-hub/hub-33-capstone-serverless.md labs/aws-hub-33`
để biết đã xong chưa.

## Toolkit trong thư mục này

| File | Dùng làm gì |
|---|---|
| `BRIEF-lesson.md` | brief chung cho tác giả (khuôn bài, luật lab, luật mở bài, sở hữu khái niệm) |
| `OUTLINE.md` | dàn ý 34 bài + ghi chú cho phase lab |
| `OPENINGS.md` | sổ kiểu mở bài đã dùng — bài mới không được lặp |
| `STATE.md` | bảng đợt viết |
| `reviews/wave1-5.md` | review chéo của critic Claude từng đợt (lỗi hay gặp) |
| `gate-hub.py` | gate: `python3 handoff/aws-hub/gate-hub.py lessons/aws-hub/hub-*.md` (34 PASS lúc bàn giao) |
| `register.py` + `meta.json` | sinh lại khối hub trong `web/data/lessons.ts`: `python3 handoff/aws-hub/register.py` |
| `check-emoji.py` | soát emoji trang trí |
| `BRIEF-web.md` | brief đợt tách web /aws (đã xong, để tham khảo) |
| `visuals/BRIEF-*.md` | brief vẽ SVG inline; còn trỏ tới tool ở `tmp/visuals/` của máy cũ, chỉ đọc phần luật vẽ |

Khuôn bài (gate kiểm): `# Bài N — …`, các mục theo thứ tự 1. Tình huống → ⏸ Dừng lại — đoán trước →
2. Cơ chế (≤3 mục con, hộp ⏸ thứ hai) → 3. Con số và một phép tính thử → 4. Làm tay (dựng → cố ý làm hỏng
→ tìm → sửa → dọn bằng CLI) → 5. Tự kiểm (có "Ôn lại") → 6. Đi sâu. Độ dài 13.000–18.000 ký tự (bỏ SVG),
≥2 SVG, ≥2 hộp nhãn `> **Nguồn.**` / `> **Suy luận.**` / `> **Chưa đo.**`, ≥4 `<details>`, không emoji
(chỉ ⏸ ✓ ✗), không ký tự khung vẽ. Output chưa chạy thật ghi
`# Minh hoạ cấu trúc — giá trị là ví dụ, chưa chạy thật`.

## Quy trình đã dùng

Mỗi đợt: 4 lane Codex qua Orca (`orca orchestration worker-start --worktree new-child --agent codex`)
→ gate → critic Claude đọc chéo (khác họ model) → lượt 2 → chép bài vào main → `register.py` →
`cd web && npx tsc --noEmit && npm run build` → commit + push (gom 1 push/đợt vì mỗi push là 1 deploy
Vercel) → xoá worktree + nhánh. Viết spec lane trực tiếp, đừng sinh bằng sed (từng khớp sai, 2 lane nhận
nhầm bài).

Bài học: Codex lặp khuôn mở bài dù brief cấm (nên có OPENINGS.md); critic chéo mỗi đợt bắt 1–2 bài phải
sửa nặng; capstone nhiều code thì tách code ra `labs/aws-hub-NN/`.

## Luật repo (máy mới chưa có memory của máy cũ)

- Push thẳng `main`, gate pass thì commit không cần hỏi; message `type - role - scope`; MR thì hỏi trước.
- Gom push (Vercel giới hạn dung lượng).
- Không `git add lessons` / `git add .`; add đúng danh sách file.
- Không đụng `lessons/containers/ct-04-cgroup-v1-vs-v2.md` (file untracked của anh, chỉ có ở máy cũ).
- Không emoji trang trí trong bài. Bài dài giao subagent/Codex, agent chính chỉ brief + verify + commit.
- Lane Codex không gọi AWS thật, không dùng credential, không push.

## Phase lab bằng emulator (bắt đầu khi course ổn)

Nghiên cứu 30/11/2026:
- LocalStack bắt auth token từ 23/03/2026 → bỏ.
- AWS Emulator (chính chủ, ra 11/11/2026): in-memory, không đánh giá IAM, HTTPS cổng 9297, macOS phải tự
  build image Docker.
- Floci (MIT, thay thế drop-in cổng 4566), LocalEmu (Apache, fork LocalStack), Moto.

Ghi chú sẵn có (`OUTLINE.md` cuối file): `labs/docker-compose.yml` SERVICES thiếu kms, stepfunctions;
emulator không enforce IAM nên phần deny của lab07/08 có thể pass giả; README labs còn path cũ.
Việc đầu tiên: thử chạy `labs/lab01…lab10` và các bài hub đánh dấu [L] trong OUTLINE trên AWS Emulator
và Floci, ghi bảng chạy được / không.
