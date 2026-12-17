# Bài 25

Node 22.23.4, npm run goi rồi npm run ky, stdout khớp nguyên văn với bài. npm test 4/4, s3 gốc 28/28. SQLite in ExperimentalWarning trên stderr.

```text
N=1 xung đột=0/1 (0.0%) ghi=7 bỏ=1 hợp lệ=true
N=2 xung đột=1/2 (50.0%) ghi=7 bỏ=1 hợp lệ=true
N=3 xung đột=2/3 (66.7%) ghi=7 bỏ=1 hợp lệ=true
N=4 xung đột=3/4 (75.0%) ghi=7 bỏ=1 hợp lệ=true
Đã bỏ 3, xin bỏ 2 và 4 { conflicts: [ 4 ], rows: 7, skipped: [ 2, 3 ], valid: true }
```

```text
N=1 xung đột=0/1 (0.0%) ghi=1 bỏ=1 hợp lệ=true
N=2 xung đột=0/2 (0.0%) ghi=2 bỏ=1,6 hợp lệ=true
N=3 xung đột=0/3 (0.0%) ghi=3 bỏ=1,3,6 hợp lệ=true
N=4 xung đột=0/4 (0.0%) ghi=4 bỏ=1,3,4,6 hợp lệ=true
Đã bỏ 3, xin bỏ 2 và 4 { conflicts: [], rows: 2, skipped: [ 2, 3, 4 ], valid: false }
```

Đổi 4 thành 2 ở cuối targets trên bản sao tạm, trích dòng N=4 của npm run ky

```text
N=4 xung đột=0/4 (0.0%) ghi=4 bỏ=1,2,3,6 hợp lệ=false
```

```text
not ok 2 - nhóm kỳ độc lập phải giữ lịch hợp lệ
# pass 3
# fail 1
```

Chép lại schedule.ts, npm test 4/4. Gate

```text
arch-25-aggregate-to-nho.md: 16378 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
```

git diff --check exit 0, không output. Đã xem PNG nền trắng của hai tab ở 2.1 và bốn bộ ba ở 2.2. Đã kiểm trích đoạn TypeScript và output cả hai bài với file thật. mr-pattern-scan origin/main báo 0 mục trên 0 file, bộ quét chỉ xét JS của app nên kiểm tay lab TS.

| Mệnh đề | Nguồn |
|---|---|
| Luật quyết định biên và giữ nhỏ | [Vernon phần I](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf) |
| Tham chiếu qua mã, nhất quán sau ngoài biên | [Vernon phần II](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_2.pdf), trích ở tmp/sources/arch-25.md |
| 7 dòng, phiên bản chung, từ chối chuỗi ba | s3-domain/src/adapters/repository.ts và src/domain/subscription.ts, arch-25-bien/schedule.ts |
| HTTP 409 có cả Conflict lẫn lỗi luật, đơn có mã gói và số kỳ | s3-domain/src/adapters/http.ts và sqlite.ts |
| 3/4 so với 0/4, lọt chuỗi 2–3–4 | arch-25-bien/run.ts, schedule.test.ts thử cả hai thứ tự |

Giới hạn là mô phỏng xếp lịch một kết nối trong bộ nhớ, chỉ thay phạm vi ghi, dùng cùng phép xét skip. Chưa có số liệu tải thật. 28 dòng khi thử lại là phép tính, độ trễ kho chấp nhận là giả thiết.

| 25 | Hai thao tác trong cùng một phút | Admin bỏ kỳ 1, khách bỏ kỳ 6 của cùng gói phải bấm lại dù yêu cầu giữ nguyên |
