# Tech Learner — Web

Ứng dụng Next.js, TypeScript và Tailwind để học lập trình, hệ thống và AWS. Tên hiển thị được khai báo ở `lib/site.ts` (`SITE_NAME`, `AWS_SITE_NAME`).

## Cấu trúc

- `app/` — Next.js App Router pages
  - `courses/[courseId]/` — Khoá chung và các trang học, luyện tập, thi thử
  - `aws/` — Lộ trình AWS và các khoá AWS
  - `history/` — Lịch sử các lần làm bài (localStorage)
  - `wrong-answers/` — Tự động gom câu sai để ôn lại
- `components/` — Navbar, QuestionCard, Timer, Runner
- `data/` — Bộ câu hỏi internal (`questions.ts`), metadata bài/chương/bộ
- `lib/` — Types, storage (localStorage), question builder, markdown reader

## Khu /aws và cách tách subdomain

`data/courses.ts` dùng `track: "aws" | "core"` để phân khoá. Mọi URL khoá và điều hướng theo track được sinh qua `lib/routes.ts`. `next.config.js` chuyển hướng 301 URL cũ của sáu khoá AWS, gồm các trang con.

Khi chuyển sang `aws.<domain>`, middleware có thể rewrite các đường dẫn trên host AWS vào prefix `/aws`. Nếu muốn URL hiển thị bỏ prefix, cập nhật helper tại cùng một chỗ. LocalStorage tách theo origin nên tiến độ, lịch sử và câu sai không tự chuyển sang subdomain.

## Chạy local

```bash
cd web
npm install
npm run dev
```

Mở http://localhost:3000.

## Thêm câu hỏi

Mở `data/questions.ts` và push thêm object kiểu `Question`:

```ts
{
  id: "clf-05-008",          // unique
  lesson: "05-s3",           // slug khớp với data/lessons.ts
  certifications: ["CLF-C02"],
  difficulty: "medium",
  type: "single",            // hoặc "multi"
  question: "...",
  options: ["A", "B", "C", "D"],
  correctIndices: [2],        // index (0-based) của đáp án đúng
  explanation: "...",         // hiển thị sau khi trả lời
}
```

Câu hỏi tự động được gom vào các bộ phù hợp (theo lesson, chapter, certification).
