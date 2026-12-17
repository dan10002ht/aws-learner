# Bài 40

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-40-trinh-bay-bao-ve.md
arch-40-trinh-bay-bao-ve.md: 16891 ký tự, 2 svg, 3 nhãn -> PASS
exit 0
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-40-trinh-bay-bao-ve.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
exit 0
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-40-trinh-bay-bao-ve.md
OK: 1 file sạch emoji
exit 0
$ git diff --check
exit 0
```

Đã render cả hai SVG bằng `rsvg-convert -b white` và xem PNG.

## Lab trên Node 22.23.4

```bash
cd labs/architecture/arch-40-rfc/
node check.ts truoc.md
node check.ts mau.md
node check.ts sau.md
WORK=$(mktemp -d)
cp check.ts package.json sau.md "$WORK/"
cd "$WORK"
sed '/^## Chi phí$/,/^$/d' sau.md > loi.md
node check.ts loi.md
echo $?
cat sau.md sau.md > dai.md
node check.ts dai.md
echo $?
cp sau.md loi.md
node check.ts loi.md
```

```text
truoc.md: 1/6 mục, 18/300 đơn vị
Thiếu Vấn đề, Chi phí, Rủi ro, Cách đảo lại, Câu hỏi mở
mau.md: 0/6 mục, 19/300 đơn vị
Thiếu Vấn đề, Phương án, Chi phí, Rủi ro, Cách đảo lại, Câu hỏi mở
sau.md: 6/6 mục, 234/300 đơn vị
loi.md: 5/6 mục, 197/300 đơn vị
Thiếu Chi phí
1
dai.md: 6/6 mục, 468/300 đơn vị
Vượt 168 đơn vị
1
loi.md: 6/6 mục, 234/300 đơn vị
```

## Đối chiếu nguồn

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Làm rõ yêu cầu | clarify and scrutinize the requirements and constraints. | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Quyết định ranh giới | decide how to decompose the system into building blocks, while determining dependencies and interfaces between the building blocks | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Truyền đạt | communicate and document software architecture based on views, architectural patterns, cross-cutting concerns, and technical concerns | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Theo dõi thực hiện | review and ensure the consistency of source code and software architecture | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Giải thích hệ quả | identify, highlight, and justify the consequences of architectural decisions to other stakeholders | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Trạng thái ADR | Status A decision may be "proposed" if the project stakeholders haven't agreed with it yet, or "accepted" once it is agreed. | https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions |
| Hệ quả ADR | Consequences This section describes the resulting context, after applying the decision. | https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions |

## Dòng đề nghị cho OPENINGS.md

| 40 | Đề xuất đúng kỹ thuật bị bác sau cuộc họp mười phút | Tách Delivery để kho phát hành riêng nhưng chưa nói phải lùi việc gì và giảm chờ bao lâu |

## Giới hạn và chỗ chưa chắc

Đã đối chiếu s4-modular/src/subscriptions/app/events.ts (lưu trước, CyclePaid gọi deliver), subscriptions/api.ts (nối delivery với afterCommit) và delivery/api.ts (id là khoá chính, không có unique theo cặp). Số liệu cuộc họp là giả định, không phải kết quả benchmark. RFC sáu mục, cách phân loại phản biện và 300 đơn vị là quy ước bài tập, không đo trang in hay chấm đúng sai. Script không chạy dịch vụ giao hàng. mr-pattern-scan dùng origin/main vì repo không có origin/master, không có file JS thuộc phạm vi scanner.
