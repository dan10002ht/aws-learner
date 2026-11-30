# Brief: vẽ hình cho bài học (đợt 2) — chỉ sửa đúng các bài được giao

Repo ~/projects/aws. Bài: lessons/<course>/*.md (markdown, SVG inline, render react-markdown + rehype-raw).
Việc được giao = các mục priority "high" trong tmp/visuals/manifest/<course>.json của bài đó
(svgs[] có decision != keep: đổi hình có sẵn ở idx; missing[]: thêm hình mới ở heading).

## Bước 0: soát lại trước khi vẽ (BẮT BUỘC)
Manifest do agent khác đoán từ chữ/heading, CHƯA mở hình. Với mỗi mục: đọc nguyên mục đó trong bài (và SVG gốc nếu có).
Chỉ làm nếu hình thật sự dạy được điều văn xuôi/hình hiện tại chưa dạy. Được phép: đổi decision (vd step-flow -> hình tĩnh),
hoặc BỎ mục kèm lý do. Hình chỉ động khi động mới dạy được điều tĩnh không dạy được.

## Dạng hình
- Tĩnh: <svg> thường. Mẫu style: lessons/engineering/eng-osi-model.md.
- step-flow (bấm từng bước): mẫu lessons/keycloak/kc-02-oauth2-tham-so.md dòng 67-143. Bọc <step-flow>…</step-flow>;
  mỗi phần một <g data-step="N"> (N = 1..K liên tục); sau </svg> là K dòng <step-note data-step="N">HTML</step-note>
  (dùng <code>, không markdown). Mỗi note 1-2 câu nêu LÝ DO của bước, không lặp lại nhãn trên hình. Mũi tên dùng marker-end.
- auto-anim (tự chạy): mẫu lessons/backend/be-11-reverse-proxy-ratelimit.md dòng ~320. <auto-anim data-dur="D"> bọc 1+ SVG
  dùng SMIL <animate ... dur="Ds" repeatCount="indefinite" keyTimes="0;..;1" values="..">; dur mọi animate = D;
  số keyTimes = số values, tăng dần từ 0 tới 1. Có dải/trục thời gian để người học đọc được "lúc nào".
- ab-toggle (so sánh): mẫu lessons/backend/be-03-caching.md dòng ~225. <ab-toggle data-labels="A|B"> + các SVG CÙNG viewBox,
  CÙNG bố cục (chỉ phần khác nhau thay đổi) + đúng 1 <ab-note> mỗi SVG theo thứ tự (component tự in nhãn trước note: đừng mở đầu note bằng "Nhãn:"). Nhãn tab NGẮN (<= ~16 ký tự) để không bị cắt trên điện thoại.
- Icon AWS (chỉ course AWS: saa-c03, clf-c02, dva-c02): <use href="#aws-lambda" x y width="40" height="40"/>.
  Tra id: python3 -c "import json;print([k for k in json.load(open('web/data/diagramIcons.json'))['icons'] if 'glue' in k])"
  (alias: aws-s3, aws-sqs, aws-sns, aws-ebs, aws-ecs, aws-eks, aws-vpc, aws-elb, aws-iam, aws-kms...). Mẫu: lessons/saa-c03/ch2-06-data-ingestion-analytics.md §1.

## Style (bắt buộc)
- Chữ/viền: fill/stroke="currentColor" (KHÔNG đặt color trên <svg>). Nền khối: tint mờ cố định
  #3b82f6 #10b981 #f59e0b #8b5cf6 #14b8a6 #f43f5e với fill-opacity 0.13-0.16. Tối/sáng đều đọc được.
- <svg viewBox=... role="img" aria-labelledby="<id>-t <id>-d" style="width:100%;max-width:Npx;height:auto;display:block;margin:1.25rem auto">
  với <title id> + <desc id>. MỌI id trong file phải duy nhất: tiền tố theo bài + hình (vd sd12a-, sd12b-).
- ĐỌC ĐƯỢC TRÊN ĐIỆN THOẠI: hình hiển thị ~330px CSS trên máy 390px. Hình tĩnh, auto-anim, ab-toggle: viewBox rộng <= 520
  và font-size >= 13 (=> chữ ~8px+ trên điện thoại). Chỉ step-flow được rộng tới 760 (có camera zoom trên mobile).
  Bố cục ngang quá dài thì xếp dọc / tách 2 hàng thay vì thu nhỏ chữ. Không chữ đè chữ, không chữ tràn khung.
- KHÔNG có dòng trống bên trong khối <svg>/<step-flow>/<auto-anim>/<ab-toggle> (markdown sẽ cắt khối). Có 1 dòng trống trước và sau khối.
- Con số trên hình phải khớp đúng văn bài. Không đổi dữ kiện kỹ thuật trong bài. Không emoji trang trí (chỉ ⏸✓✗☐).
  Không thêm tên công ty/app thật mới (tên có sẵn trong tiêu đề bài thì giữ).
- Thay sơ đồ ASCII/hình cũ: MỌI dữ kiện của bản cũ phải còn (trên hình hoặc 1 câu dưới hình); soát từng nhãn trước khi báo.
- Thay hình cũ: xoá SVG cũ, đặt hình mới cùng chỗ. Thêm hình mới: đặt ngay sau đoạn văn nó minh hoạ; có thể bỏ câu văn trùng ý.

## Cách làm
Viết generator Python riêng trong thư mục scratchpad của MÌNH: <scratchpad>/draw-<lesson-id>/ (không dùng tên file chung
— nhiều agent chạy song song). Chèn vào bài bằng script/Edit. Render thử từng SVG: rsvg-convert -b white tới PNG
(thêm color="#1c1917" tạm khi render) rồi XEM PNG, sửa chữ đè/tràn.

## Gate (phải pass hết trước khi báo)
python3 tmp/visuals/check-visuals.py <file>    node .claude/workflows/check-svg.mjs    python3 tmp/check-emoji.py <file>
Không commit, không sửa web/, không sửa bài ngoài phần được giao.
Báo lại ngắn: mỗi mục -> làm gì (dạng + vị trí heading) hoặc bỏ (lý do).
