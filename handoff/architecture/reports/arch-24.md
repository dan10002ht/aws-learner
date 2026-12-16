# Bài 24 — Báo cáo kiểm tra

Bài mẫu ở `lessons/architecture/arch-24-aggregate-invariant.md`. Không sửa lab gốc. Node v22.23.4, SQLite tạm, hai kết nối đọc và ghi theo thứ tự cố định của chương trình.

## Gate

```text
$ nice -n 15 python3 handoff/architecture/gate-arch.py lessons/architecture/arch-24-*.md
arch-24-aggregate-invariant.md: 16455 ký tự, 2 svg, 3 nhãn -> PASS
[exit 0]
$ nice -n 15 python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-24-*.md
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
[exit 0]
$ nice -n 15 python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-24-*.md
OK: 1 file sạch emoji
[exit 0]
$ nice -n 15 git diff --check
[exit 0]
$ nice -n 15 python3 tmp/visuals/check-visuals.py lessons/architecture/arch-24-*.md
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
[exit 0]
$ nice -n 15 python3 tmp/check-emoji.py lessons/architecture/arch-24-*.md
OK: 1 file sạch emoji
[exit 0]
$ nice -n 15 ~/projects/my-brain/bin/mr-pattern-scan "$PWD" origin/main

mr-pattern-scan: 0 mục trên 0 file đổi — sạch
[exit 0]
$ nice -n 15 node .claude/workflows/check-svg.mjs
✓ 1528 inline SVG đều render OK và có <title>.
[exit 0]
```

Đã sửa dòng trắng trong step-flow mà lượt kiểm đầu phát hiện. Đã xem 6 PNG xuất bằng `rsvg-convert -b white` gồm hình tĩnh ở §2.1, bốn bước và toàn cảnh ở §2.3. Đã kiểm riêng mã trích với lab và sáu câu tiếng Anh với ba file nguồn. Các file mới chưa được Git theo dõi, nên `git diff --check` không kiểm chúng. Đã soát khoảng trắng riêng. Repo dùng origin/main, công cụ quét pattern chỉ xét mã ứng dụng thuộc các đường dẫn nó hỗ trợ.

## Kết quả chạy thật

Trong bản sao tạm, chỉ bỏ `AND version = ?` và đối số `s.version` tương ứng. Lệnh test ở bản hỏng trả 1, các lệnh khác trả 0. Sau khi chép trả repository.ts, output bản sau khớp từng dòng và 4/4 test qua.

### Trước

```text
$ npm run truoc

> truoc
> node --disable-warning=ExperimentalWarning truoc/chay.ts

khách bỏ 1, 2, 3 : skipped | skipped | scheduled | scheduled
admin bỏ 3       : skipped | skipped | skipped | scheduled
A được bỏ kỳ 2?  : true
B được bỏ kỳ 3?  : true
sau khi cả hai ghi: skipped | skipped | skipped | scheduled
```

### Sau

```text
$ npm run sau

> sau
> node --disable-warning=ExperimentalWarning sau/chay.ts

khách bỏ 1 được
khách bỏ 2 được
admin bỏ 3 bị chặn: Không bỏ quá 2 kỳ liền nhau
kết quả: skipped | skipped | scheduled | scheduled
A bỏ 2 được
B bỏ 3 bị chặn: Subscription đã bị request khác thay đổi
B đọc lại rồi bỏ 3 bị chặn: Không bỏ quá 2 kỳ liền nhau
kết quả: skipped | skipped | scheduled | scheduled
```

### Test bản sau

```text
$ npm test

> test
> node --disable-warning=ExperimentalWarning --test sau/*.test.ts

TAP version 13
# Subtest: bỏ kỳ ở giữa hai kỳ đã bỏ thì bị chặn, trạng thái giữ nguyên
ok 1 - bỏ kỳ ở giữa hai kỳ đã bỏ thì bị chặn, trạng thái giữ nguyên
  ---
  duration_ms: 0.6225
  type: 'test'
  ...
# Subtest: kỳ đã thu tiền không bỏ được
ok 2 - kỳ đã thu tiền không bỏ được
  ---
  duration_ms: 0.052417
  type: 'test'
  ...
# Subtest: sửa snapshot không đổi được aggregate
ok 3 - sửa snapshot không đổi được aggregate
  ---
  duration_ms: 0.040625
  type: 'test'
  ...
# Subtest: hai request sửa hai kỳ khác nhau vẫn xung đột ở root
ok 4 - hai request sửa hai kỳ khác nhau vẫn xung đột ở root
  ---
  duration_ms: 2.348416
  type: 'test'
  ...
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 61.567542
```

### Bỏ điều kiện phiên bản

```text
$ npm run sau

> sau
> node --disable-warning=ExperimentalWarning sau/chay.ts

khách bỏ 1 được
khách bỏ 2 được
admin bỏ 3 bị chặn: Không bỏ quá 2 kỳ liền nhau
kết quả: skipped | skipped | scheduled | scheduled
A bỏ 2 được
B bỏ 3 được
B đọc lại rồi bỏ 3 bị chặn: Kỳ 3 không bỏ được
kết quả: skipped | scheduled | skipped | scheduled
```

### Test bản hỏng

```text
$ npm test

> test
> node --disable-warning=ExperimentalWarning --test sau/*.test.ts

TAP version 13
# Subtest: bỏ kỳ ở giữa hai kỳ đã bỏ thì bị chặn, trạng thái giữ nguyên
ok 1 - bỏ kỳ ở giữa hai kỳ đã bỏ thì bị chặn, trạng thái giữ nguyên
  ---
  duration_ms: 0.480959
  type: 'test'
  ...
# Subtest: kỳ đã thu tiền không bỏ được
ok 2 - kỳ đã thu tiền không bỏ được
  ---
  duration_ms: 0.054833
  type: 'test'
  ...
# Subtest: sửa snapshot không đổi được aggregate
ok 3 - sửa snapshot không đổi được aggregate
  ---
  duration_ms: 0.044
  type: 'test'
  ...
# Subtest: hai request sửa hai kỳ khác nhau vẫn xung đột ở root
not ok 4 - hai request sửa hai kỳ khác nhau vẫn xung đột ở root
  ---
  duration_ms: 2.710625
  type: 'test'
  location: '/private/var/folders/dp/108qgzb1597gtxpn46fglg3h0000gn/T/tmp.oWyLZ3jm94/copy/sau/subscription.test.ts:26:1'
  failureType: 'testCodeFailure'
  error: 'Missing expected exception (Conflict).'
  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  stack: |-
    TestContext.<anonymous> (file:///private/var/folders/dp/108qgzb1597gtxpn46fglg3h0000gn/T/tmp.oWyLZ3jm94/copy/sau/subscription.test.ts:35:10)
    Test.runInAsyncScope (node:async_hooks:214:14)
    Test.run (node:internal/test_runner/test:1047:25)
    Test.processPendingSubtests (node:internal/test_runner/test:744:18)
    Test.postRun (node:internal/test_runner/test:1173:19)
    Test.run (node:internal/test_runner/test:1101:12)
    async Test.processPendingSubtests (node:internal/test_runner/test:744:7)
  ...
1..4
# tests 4
# suites 0
# pass 3
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 61.233583
```

## Mệnh đề và bằng chứng

Các trích đoạn giữ nguyên từ ngữ, chuẩn hoá khoảng trắng do PDF xuống dòng. Đọc cột phải của vern1.txt ở dòng 169–205.

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Invariant đòi hỏi nhất quán trong giao dịch | When discussing invariants, we are referring to transactional consistency. | https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf |
| Aggregate xác định biên nhất quán của giao dịch | Thus, aggregate is synonymous with transactional consistency boundary. | https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf |
| Chọn root và giới hạn tham chiếu từ ngoài | Choose one entity to be the root of each aggregate, and allow external objects to hold references to the root only (references to internal members passed out for use within a single operation only). | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Root hoặc framework chịu trách nhiệm kiểm luật của cả nhóm | Define properties and invariants for the aggregate as a whole and give enforcement responsibility to the root or some designated framework mechanism. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Biên giao dịch và kiểm tra đồng bộ | Use the same aggregate boundaries to govern transactions and distribution. Within an aggregate boundary, apply consistency rules synchronously. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Phân biệt logic nghiệp vụ với lưu trữ và trình bày | It's also worth emphasizing that putting behavior into the domain objects should not contradict the solid approach of using layering to separate domain logic from such things as persistence and presentation responsibilities. | https://martinfowler.com/bliki/AnemicDomainModel.html |

Bảng trích dẫn lưu riêng ở `tmp/sources/arch-24.md`. Các đường dẫn lab dưới đây tính từ `labs/architecture/`.

| Mệnh đề trong bài | Bằng chứng |
|---|---|
| Hai chỗ ghi bỏ kỳ, một nơi kiểm giới hạn | s0-crud/src/routes/subscriptions.ts dòng 35–48 và routes/admin.ts dòng 6–11 |
| Sáu câu ghi cycles toàn ứng dụng | Ba trong routes/subscriptions.ts, một trong routes/admin.ts, hai trong jobs/charge.ts. Đếm vị trí SQL, không đếm số lần gọi. |
| Một chỗ định nghĩa luật, một chỗ ghi bản sau | arch-24-aggregate/sau/subscription.ts, #assertSkipRule và sau/repository.ts, save |
| Đếm hai bên, khôi phục trạng thái khi từ chối, sao chép từng kỳ | truoc/cycles.ts, sau/subscription.ts, ba test đầu trong sau/subscription.test.ts |
| Hai quyết định hợp lệ riêng tạo chuỗi ba khi ghi từng dòng | truoc/chay.ts ca 2, truoc/cycles.ts và output trước |
| Kiểm phiên bản riêng dòng đích vẫn lọt | Suy luận theo hai tập ghi rời nhau ở ca 2. Bảng cycles trong db.ts không có version. |
| Root từ 1 lên 2 rồi 3, B gặp hai lỗi khác nhau | db.ts, sau/chay.ts ca 2, sau/repository.ts và output sau |
| B ghi lại trạng thái cũ của kỳ 2 | Vòng lặp put.run trong save và output bản hỏng |
| Sửa kỳ 1 và 4 cũng xung đột | sau/subscription.test.ts test 4 và kết quả hai lượt npm test |
| Ôn định danh và chuyển sang bài về kích thước | PLAN.md §3, bài 23 và 25. Ba slug đã đối chiếu web/data/lessons.ts. |

## Phạm vi và điểm chưa chắc

Lab sau chỉ mô hình hoá thao tác bỏ kỳ trên gói active với bốn kỳ đánh số liên tục. Nó không kiểm trạng thái gói và không thay toàn bộ s0-crud. So sánh 2 → 1 chỉ áp dụng cho vị trí ghi bỏ kỳ. Việc gọi qua root là quy ước của code lab, không phải quyền truy cập SQLite. Không suy rộng tần suất xung đột từ thứ tự chạy cố định. Chưa có bài 23 hoàn chỉnh nên câu ôn chỉ dùng định danh như PLAN nêu.
