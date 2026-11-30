# Brief lane Codex: tách khu /aws + đổi brand web app

Bạn chạy trong một Orca worktree riêng của repo aws. `tmp/` bị gitignore: brief ở
`handoff/aws-hub/` (đường dẫn tuyệt đối). App: `web/` (Next.js App Router, TypeScript, Tailwind).
Một lane khác đang viết bài `lessons/aws-hub/hub-07-*.md` song song — bạn KHÔNG đụng `lessons/`.

## Mục tiêu

Site đang tên "AWS Learner" nhưng đã chứa ~30 course chung (lập trình, hệ phân tán, K8s, game server...).
Đổi thành brand chung, và gom mọi course AWS về một khu riêng `/aws` để sau này tách ra subdomain `aws.<domain>`.

| Path | Nội dung |
|---|---|
| `/` | Trang chủ brand chung: các course KHÔNG phải AWS (theo category như hiện nay) + một thẻ lớn dẫn vào `/aws` |
| `/aws` | Trang gốc AWS: lộ trình học AWS-HUB trước -> cert CLF-C02 -> SAA-C03 / DVA-C02 -> SOA-C02 / SAP-C02 (coming-soon giữ nguyên trạng thái) -> link labs (labs/ README là file repo, chỉ cần một dòng mô tả, không cần render) |
| `/aws/<slug>` và `/aws/<slug>/learn/<lesson>`, `/practice`, `/practice/<setKey>`, `/exam`, `/exam/<setKey>` | Course AWS. `<slug>` = courseId viết thường (`saa-c03`, `aws-hub`) |
| `/aws/history`, `/aws/review` | Như `/history`, `/wrong-answers` nhưng chỉ lọc dữ liệu thuộc course AWS |
| `/courses/<id>/...` | Course chung, giữ nguyên |

## Yêu cầu

1. **Brand**: tạo `web/lib/site.ts` với hằng số `SITE_NAME = "Tech Learner"`, `AWS_SITE_NAME = "Tech Learner · AWS"`,
   `AWS_BASE = "/aws"`. Mọi chỗ hiện "AWS Learner"/"AWSLearner" (navbar, `<title>` metadata, README web) dùng hằng số này.
   Trong khu `/aws` navbar hiện AWS_SITE_NAME, logo trỏ về `/aws`, link History/Review trỏ `/aws/history`, `/aws/review`,
   và có một link nhỏ về trang chủ chung. `app/aws/layout.tsx` đặt metadata title riêng.
2. **Track**: thêm `track: "aws" | "core"` vào type `Course` (`lib/types.ts`) và mọi course trong `data/courses.ts`.
   AWS = CLF-C02, SAA-C03, DVA-C02, SOA-C02, SAP-C02 và course MỚI `AWS-HUB`. Còn lại `core` (kể cả FOUNDATIONS, NETWORKING).
3. **Course mới AWS-HUB**: thêm vào `data/courses.ts` (id/code `AWS-HUB`, title "AWS thực chiến", shortTitle "AWS thực chiến",
   level "Nền tảng", kind "knowledge", status "available", durationHours 24, mô tả 1–2 câu: học AWS để dựng và vận hành,
   học trước rồi mới sang cert). Thêm vào `CourseId` type nếu là union. Course hiện CHƯA có bài (main agent đăng ký bài
   sau vào `data/lessons.ts`) — trang course phải render được khi 0 bài, không crash build. KHÔNG sửa `data/lessons.ts`
   ngoài mức bắt buộc cho type-check.
4. **Một nguồn sinh link**: tạo helper (vd `lib/routes.ts`: `courseHref(courseId, sub?)`, `lessonHref(courseId, slug)`,
   `practiceHref`, `examHref`, `historyHref(track)`) — course AWS ra `/aws/<slug>/...`, course core ra `/courses/<id>/...`.
   Thay MỌI chỗ đang hard-code `/courses/` bằng helper. Danh sách hiện có (tự grep lại cho đủ):
   `app/page.tsx`, `app/wrong-answers/page.tsx`, `app/courses/[courseId]/{page,practice/page,exam/page,learn/[slug]/page}.tsx`,
   `components/{Runner,MobileLessonNav,ChapterAccordion,LessonSidebarNav}.tsx`, `lib/{remarkWikiLinks,contentIndex}.ts`,
   cả search index (`app/search-index.json/route.ts`, `components/CommandPalette.tsx`) và file generated nếu chúng chứa link.
   Mục tiêu tách subdomain: sau này chỉ cần một middleware map host `aws.<domain>` -> prefix `/aws`; không link AWS nào được
   sinh ngoài helper.
5. **Không nhân bản code trang**: route dưới `app/aws/[slug]/...` phải dùng lại component trang hiện có (tách phần thân
   trang thành component nhận `courseId`, hoặc re-export với ánh xạ param). Không copy-paste 6 file trang.
   `generateStaticParams` của `/courses/[courseId]` chỉ sinh course core; của `/aws/[slug]` chỉ sinh course aws.
6. **Redirect 301** trong `next.config.js`: `/courses/<AWS id>` và `/courses/<AWS id>/:path*` -> `/aws/<slug>` tương ứng
   (liệt kê tường minh 6 id). Bookmark cũ phải vào được trang mới.
7. **/aws/history, /aws/review**: dùng lại logic `app/history/page.tsx`, `app/wrong-answers/page.tsx`, thêm tham số lọc theo
   track (lọc theo `courseId` của bản ghi). Trang chung `/history`, `/wrong-answers` giữ hành vi hiện tại (hiện tất cả).
   Không đổi key localStorage (giữ dữ liệu cũ của người dùng).
8. **Trang chủ `/`**: bỏ category "certification" khỏi danh sách (course AWS không hiện ở `/` nữa), thay bằng thẻ lớn dẫn vào
   `/aws` (số course AWS, số bài, một câu mô tả). Hero text hiện nhắc "chứng chỉ AWS" trong lộ trình — sửa cho hợp brand chung.
9. `web/README.md`: đổi tên, thêm một đoạn ngắn "Khu /aws và cách tách subdomain" (track, helper, redirect, middleware sau này,
   lưu ý localStorage tách theo origin nên tiến độ không tự sang subdomain).

## Ràng buộc

- Giữ style/giao diện hiện có (Tailwind class, component có sẵn). Text UI tiếng Việt như hiện tại. Không emoji trang trí.
- Không comment thừa trong code. Không thêm dependency.
- Không đổi nội dung `lessons/`, `practice/`, `labs/`. Không đụng `lessons/containers/ct-04-cgroup-v1-vs-v2.md`.
- CẤM mở/lái browser (Playwright/CDP). Kiểm bằng build + curl `next start` cục bộ trên port riêng (vd 3417), tắt khi xong.

## Gate (dán output vào report)

    cd web && npm ci (nếu chưa có node_modules) && npx tsc --noEmit
    cd web && npm run build            # route list phải có /aws, /aws/[slug]..., /aws/history, /aws/review
    grep -rn '"/courses/\|`/courses/' web/app web/components web/lib | grep -v routes.ts   # phải rỗng hoặc chỉ còn chỗ hợp lệ, giải thích từng dòng
    # sau build: npx next start -p 3417, rồi curl -sI / -s:
    #   /  /aws  /aws/aws-hub  /aws/saa-c03  /aws/saa-c03/learn/10-iam-advanced  /aws/saa-c03/practice
    #   /aws/history  /aws/review  /courses/NETWORKING
    #   /courses/SAA-C03 và /courses/SAA-C03/learn/10-iam-advanced -> 308/301 tới /aws/...
    #   /courses/SAA-C03 trên / không còn link; trang /aws chứa link /aws/aws-hub
    git diff --check

## Kết thúc

`git add` đúng danh sách file từ `git status --porcelain` của bạn (không `git add .`), commit trên nhánh worktree, không push.
Report `handoff/aws-hub/report-web.md`: danh sách file đổi + lý do; cách bạn tránh nhân bản trang;
bảng curl (path -> status -> ghi chú); output tsc/build (rút gọn route list); chỗ chưa làm hoặc không chắc.
Dòng cuối: DONE (sau khi commit).
