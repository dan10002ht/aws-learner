# AWS-HUB — trạng thái viết bài

Brief: BRIEF-lesson.md · Dàn ý: OUTLINE.md · Gate: gate-hub.py · Spec lane: specs/ · Report: reports/
Quy trình mỗi đợt: 4 lane Codex (Orca, worktree new-child) -> worker_done -> main đọc bài + gate -> cherry-pick bài vào main,
đăng ký web/data/lessons.ts (hubLessons/hubChapters) -> tsc + build -> commit + push (gom 1 push/đợt) -> dọn worktree.

| Đợt | Lane | Bài | Trạng thái |
|---|---|---|---|
| mẫu | hub-07 | 07 | XONG 99dc6c9 |
| 1 | a | 01, 02 | XONG 52707ee |
| 1 | b | 03, 04 | XONG 52707ee |
| 1 | c | 05, 06 | XONG 52707ee |
| 1 | d | 08, 09 | XONG 52707ee |
| 2 | a–d | 10–11, 12–13, 14–15, 16–17 | XONG 211a01a |
| 3 | a–d | 18–19, 20–21, 22–23, 24–25 | XONG 4afaf98 |
| 4 | a–d | 26–27, 28–29, 30–31, 32–33 | XONG |
| 5 | a | 34 | XONG |
| 6 | a | 33 làm lại | XONG |
