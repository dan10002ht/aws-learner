# Bài 37

Gate theo brief, git diff --check exit 0 không in gì. Đã xem PNG nền trắng của 4 bước, toàn cảnh và hình đối chiếu.

```text
arch-37-tach-database.md: 16538 ký tự, 2 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
```

Bản sao tạm s4 và s5, Node 22.23.4. Dừng Delivery trước sell 3 rồi mở lại cùng file, echo $? ngay sau check, cuối cùng đọc trực tiếp số dòng bảng cũ.

```text
sold=2 deliveryErrors=0
Delivery http://127.0.0.1:14371
sent=2
old -> dual
source=old orders=2
sold=3 deliveryErrors=3
Delivery http://127.0.0.1:14371
paid=5 old=5 new=2 missing=3 extra=0 changed=0 legacyGap=0 duplicates=0 diff=3
2
paid=5 old=5 new=2 missing=3 extra=0 changed=0 legacyGap=0 duplicates=0 diff=3
source=old orders=5
paid=5 old=5 new=5 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
paid=5 old=5 new=5 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
dual -> read-new
source=new orders=5
sold=1 deliveryErrors=0
paid=6 old=6 new=6 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
paid=6 old=6 new=6 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
read-new -> new
sold=1 deliveryErrors=0
paid=7 old=- new=7 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
6
```

Bảng nguồn đặt tại report theo phạm vi ghi của dispatch.

| Mệnh đề | Trích gốc | Nguồn |
|---|---|---|
| Chia thay đổi thành ba pha | “three distinct phases: expand, migrate, and contract” | [Danilo Sato](https://martinfowler.com/bliki/ParallelChange.html) |
| Ghi sang hai hệ có thể lệch | “A failure in one of these operations might result in inconsistent data.” | [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) |
| Đối soát với paid, chặn đổi đọc, bù thiếu | `if (!await audit(action === "repair"))` | labs/architecture/s5-extracted/migrate.ts, LAB-DOMAIN.md |
| Ràng buộc và khoá HTTP | `UNIQUE(subscription_id, cycle_number)` | src/delivery/store.ts và server.ts |

Đề nghị OPENINGS.md

| 37 | Chuyển thử mất ba đơn dù đã chép đủ | Kho đổi nguồn đọc khi cửa hàng vẫn bán, đếm theo kỳ đã thu |

Chưa chắc về thuật ngữ cụ thể của Bài 36 vì lúc viết chưa có file, ôn lại theo PLAN. Không đo CDC, không mô phỏng cập nhật trạng thái đồng thời. Bài chỉ chạy kịch bản thêm dòng.
