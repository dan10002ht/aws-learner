# Bài 11

Đề nghị OPENINGS.md

| 11 | Tranh luận dùng chung khuôn cho hai màn nội bộ | Sửa địa chỉ một trường và huỷ gói bảy luật |

Gate theo brief, git diff --check không output, exit 0. Đã xem cả 3 PNG nền trắng sau khi tách nhãn read và save ở §2.1. §3 dùng độ dài thanh theo dòng.

```text
arch-11-bon-cach-viet-nghiep-vu.md: 16147 ký tự, 3 svg, 2 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
```

Node 22.23.4, run.ts truoc, run.ts sau, measure.ts, sau khi phá job ở bản sao tạm và sau khôi phục

```text
truoc script 9 PASS
job ok cancelled
truoc model 9 PASS
job ok cancelled
sau script 9 PASS
job shipping active
sau model 9 PASS
job shipping active
script 13 -> 14 +1 -0 if (plan.shipping) return "shipping";
model 31 -> 32 +1 -0 if (plan.shipping) return "shipping";
sau script 9 PASS
job ok cancelled
sau model 9 PASS
job ok cancelled
sau script 9 PASS
job shipping active
sau model 9 PASS
job shipping active
```

[Catalog Fowler](https://martinfowler.com/eaaCatalog/) phân nhóm Transaction Script và Domain Model riêng với Active Record. [Bản thảo Fowler](https://martinfowler.com/eaaDev/EventSourcing.html) mô tả chuỗi thay đổi. Trích đoạn ở tmp/sources/arch-11.md. Đã đối chiếu msg-15-event-sourcing. Bảy luật là giả định riêng. Chưa đo thời gian đọc code, lấy dữ liệu giao hàng hoặc chi phí chuyển dữ liệu cũ. Kết quả đếm chỉ áp dụng khi đã có cờ shipping.
