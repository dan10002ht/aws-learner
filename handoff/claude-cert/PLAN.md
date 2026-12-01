# Plan — track Claude: course tổng + course theo chứng chỉ (01/12/2026)

Theo khuôn track AWS: một course tổng học để **dựng thật** (học trước), rồi mỗi chứng chỉ một course
**ôn thi** bám blueprint, link ngược về bài tổng thay vì viết lại.

Research: `research/claude-cert-blueprints.md` (5 blueprint, nguồn chính thức), `research/claude-academy-courses.md`
(khoá Anthropic Academy + Partner Academy). Exam guide gốc (PDF/txt) để ở `tmp/claude-cert/guides/` — gitignore,
không đưa lên repo công khai.

## 1. Cấu trúc

| Course | Thư mục | Vai trò | Bài (ước) |
|---|---|---|---|
| CLAUDE-HUB "Claude thực chiến" | `lessons/claude-hub/` | dựng app/agent với Claude, không gắn cert | ~31 |
| CCAR-F Architect Foundations | `lessons/ccar-f/` | ôn thi: 5 domain, 30 task statement, 6 scenario | ~12 |
| CCDV-F Developer Foundations | `lessons/ccdv-f/` | ôn thi: 8 domain (bản 7/12) | ~10 |
| CCAO-F Associate Foundations | `lessons/ccao-f/` | ôn thi: 6 domain (bản 7/12), không code | ~8 |
| CCAR-P Architect Professional | `lessons/ccar-p/` | ôn thi: 7 domain (bản 7/12) | ~10 |
| CCDV-P Developer Professional | `lessons/ccdv-p/` | ôn thi: 8 domain (v1.0 11/2026) | ~10 |

Web: track mới `claude`, route `/claude/<slug>` như `/aws/<slug>`. Course `agentic/` (dùng agent để làm việc) giữ nguyên,
hub link sang khi trùng (CLAUDE.md, skill, hook, subagent).

## 2. Dàn ý CLAUDE-HUB (nháp, chốt ở OUTLINE.md)

| Chương | Bài | Phủ domain của |
|---|---|---|
| 1. Nền tảng model | token, sampling, model tier, thinking/effort, chi phí | DV-F D5, AR-P D2, AO-F D3 |
| 2. Messages API | request/response + stop_reason; streaming + lỗi/retry; batch + Files API; prompt caching | DV-F D2/D5, AR-P D3 |
| 3. Prompt và structured output | system prompt + tiêu chí rõ; few-shot; JSON schema qua tool, parse phòng thủ, validate-retry | AR-F D4, DV-F D6 |
| 4. Tool use | thiết kế tool + mô tả; tool_choice + phân tool cho agent; lỗi có cấu trúc | AR-F D2, DV-F D8 |
| 5. MCP | server/client, stdio vs HTTP; resources/prompts/auth; `.mcp.json` + chọn MCP vs API/CLI/Skill | AR-F D2, DV-F D8, AR-P D3 |
| 6. Agent | agentic loop tự viết; Agent SDK + hooks; coordinator–subagent; session resume/fork; managed runtime | AR-F D1, DV-F D1, DV-P D1 |
| 7. Context và RAG | long context + lost-in-the-middle; compaction/memory tool; RAG vs agentic search vs full corpus; citation | AR-F D5, DV-F D6, AR-P D3 |
| 8. Claude Code cho team | CLAUDE.md + rules theo path; skill/command/plugin/hook; plan mode; headless `-p` trong CI | AR-F D3, DV-F D3 |
| 9. Eval và vận hành | golden set + LLM judge; regression/A-B; observability, chi phí/latency | DV-F D4, AR-P D4, DV-P |
| 10. Bảo mật và governance | prompt injection, guardrail tất định, least privilege, key/secret, PII, HITL, compliance | DV-F D7, AR-P D5, AO-F D6 |
| 11. Capstone | agent support khách hàng end-to-end (scenario 1 của AR-F) | tổng hợp |

Khuôn bài lấy theo `handoff/aws-hub/BRIEF-lesson.md` (tình huống → ⏸ đoán → cơ chế → số + tính thử →
làm tay có bước cố ý làm hỏng → tự kiểm → đi sâu), 13–18 nghìn ký tự, ≥2 SVG, không emoji.
Lab gọi API thật dùng model rẻ nhất + ghi ước tính chi phí; code dài tách ra `labs/claude-hub-NN/`.

## 3. Course cert — khuôn chung

- Mỗi domain 1–2 bài ngắn (~8–12 nghìn ký tự): task statement → thứ đề hay bẫy → link bài hub → 5 câu tự kiểm.
- Bài cuối mỗi course: format đề, chiến thuật làm bài, chênh lệch bản cũ/mới 7/12.
- CCAR-F thêm 6 bài "đi qua scenario" (support agent, code gen, multi-agent research, dev productivity, CI/CD, extraction).
- Ngân hàng câu hỏi `practice/<code>/` làm sau, như CLF/SAA (scenario, shuffle-safe, đúng trọng số domain).

## 4. Luật nội dung riêng track này

- **Nguồn chính thức bắt buộc**: platform.claude.com, code.claude.com, exam guide. API/SDK đổi nhanh — mọi tên
  tham số, flag, giá phải đối chiếu docs lúc viết, ghi `> **Nguồn.**`; không viết từ trí nhớ model.
- Không chép nguyên văn exam guide/câu mẫu (repo công khai) — diễn giải lại.
- Không tên công ty/app/khách/người (như AGENTIC).

## 5. Thứ tự làm

| Phase | Việc | Gate |
|---|---|---|
| 0 | OUTLINE.md hub + brief tác giả + gate script (sửa từ gate-hub.py) | dantt duyệt dàn ý |
| 1 | CLAUDE-HUB ~31 bài, mỗi đợt 4 lane Codex → critic Claude → lượt 2 | gate + build web |
| 2 | Web track `claude` + register | `npx tsc --noEmit && npm run build` |
| 3 | CCAR-F → CCDV-F (blueprint chốt, nhiều kỹ thuật nhất) | gate cert |
| 4 | CCAO-F, CCAR-P, CCDV-P | gate cert |
| 5 | Ngân hàng câu hỏi 5 cert | review-exam-content |

## 6. Còn mở

- Đăng ký thi chỉ cho thành viên Claude Partner Network (tổ chức join miễn phí) — cá nhân ngoài partner chưa thi được.
- CCDV-P chưa có trên blog chính thức, ngày ra mắt chưa xác minh.
- Bản 7/12 bỏ chữ "multiple-response" ở 3 đề — chưa rõ còn câu chọn nhiều hay không.
