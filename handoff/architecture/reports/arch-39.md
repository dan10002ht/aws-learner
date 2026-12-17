# Bài 39

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-39-chon-kien-truc.md
arch-39-chon-kien-truc.md: 17074 ký tự, 2 svg, 5 nhãn -> PASS
exit 0
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-39-chon-kien-truc.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
exit 0
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-39-chon-kien-truc.md
OK: 1 file sạch emoji
exit 0
$ git diff --check
exit 0
```

Đã render cả hai SVG bằng `rsvg-convert -b white` và xem PNG.

## Lab trên Node 22.23.4

```bash
cd labs/architecture/arch-39-chon/
node check.ts truoc/A.md
node check.ts sau/*.md
WORK=$(mktemp -d)
mkdir "$WORK/test"
cp check.ts package.json sau/A.md "$WORK/test/"
cd "$WORK/test"
sed -n '/^## Decision$/,/^## Status$/p' A.md | head -n 2 > loi.md
node check.ts loi.md
echo $?
cp A.md loi.md
node check.ts loi.md
```

```text
truoc/A.md: 1/6 mục, thiếu Context, Status, Consequences, Loại, Xem lại
sau/A.md: 6/6 mục
sau/B.md: 6/6 mục
sau/C.md: 6/6 mục
loi.md: 1/6 mục, thiếu Context, Status, Consequences, Loại, Xem lại
1
loi.md: 6/6 mục
```

## Đối chiếu nguồn

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Conway và kênh liên lạc | designs which are copies of the communication structures of these organizations. | https://www.melconway.com/Home/Committees_Paper.html |
| Kịch bản chất lượng | can formulate scenarios for given qualities with context, stimulus, response, and measurement | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Segment gộp dịch vụ | consolidate the now over 140 services into a single service. | https://segment.com/blog/goodbye-microservices/ |
| Trực khi tăng tải | get paged to deal with load spikes. | https://segment.com/blog/goodbye-microservices/ |
| Thư viện chung | deploy 140+ services for a change to one of the shared libraries. | https://segment.com/blog/goodbye-microservices/ |
| Thời gian phát hành | One engineer can deploy the service in a matter of minutes. | https://segment.com/blog/goodbye-microservices/ |
| Phạm vi lỗi | the service will crash for all destinations. | https://segment.com/blog/goodbye-microservices/ |
| Chi phí điều phối | Our service performed multiple state transitions for every second of the stream, so we quickly reached account limits. | https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90 |
| Chi phí lưu ảnh | the high number of Tier-1 calls to the S3 bucket was expensive. | https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90 |
| Cùng tiến trình | we moved all components into a single process to keep the data transfer within the process memory | https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90 |
| Phân bộ dò | parametrizing each copy with a different subset of detectors. | https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90 |
| Chi phí hạ tầng VQA | Moving our service to a monolith reduced our infrastructure cost by over 90%. | https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90 |
| Quy mô | we’re able to handle thousands of streams | https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90 |
| Ảnh hưởng ngoài ý muốn | Making a seemingly innocuous change could trigger a cascade of unrelated test failures. | https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity |
| Chọn module | We chose to evolve Shopify into a modular monolith | https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity |
| Quy mô khối chính | Shopify’s core monolith has over 2.8 million lines of Ruby code and 500,000 commits. | https://shopify.engineering/shopify-monolith |
| Đồ thị dày | every component depended on over half of all the other components. We also had lots of circular dependencies. | https://shopify.engineering/shopify-monolith |
| Bối cảnh ADR | Context This section describes the forces at play | https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions |

## Dòng đề nghị cho OPENINGS.md

| 39 | Ba nhóm cùng hỏi có nên dùng microservices trong một tuần | Trùng suất cuối, đổi giá kéo theo sửa kho, kết xuất ảnh làm chậm tra cứu |

## Giới hạn và chỗ chưa chắc

Ba hồ sơ và chi phí là giả định. Script chỉ đếm mục có nội dung. URL Prime Video gốc hiện chuyển trang, đã lấy bản lưu HTML gốc ngày 04/05/2023 bằng Wayback với hậu tố id_. Segment chuyển về Twilio. Đã kiểm từng trích đoạn trong văn bản gốc sau khi chuẩn hoá khoảng trắng. Các file đối chiếu ở tmp/sources/arch-39-src và arch-shared-src.
