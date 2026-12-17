# Bài 41 — Kết quả kiểm

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-41-thiet-ke-lai.md
arch-41-thiet-ke-lai.md: 17459 ký tự, 2 svg, 3 nhãn -> PASS
exit 0
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-41-thiet-ke-lai.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
exit 0
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-41-thiet-ke-lai.md
OK: 1 file sạch emoji
exit 0
$ git diff --check
exit 0
```

Đã render hai hình C4 bằng `rsvg-convert -b white` và xem từng PNG. Đã soát khoảng trắng cả file mới vì `git diff --check` bỏ qua file chưa track. `mr-pattern-scan` với origin/master và origin/main đều báo 0 file, công cụ chỉ nhắm JS trong packages và extensions. Đã đối chiếu thủ công hai bản TypeScript, giữ HTTP và dữ liệu test giống nhau để chạy độc lập. Server chỉ lắng nghe loopback, SQL dùng tham số, giới hạn thân yêu cầu, không trả chi tiết lỗi nội bộ.

## Lab trên Node 22.23.4

Từ `labs/architecture/capstone-crud`, chạy `npm start`, đọc GET /stock rồi dừng. Dưới đây là các dòng từ server, curl và `npm test`, bỏ thời gian từng test.

```text
http://127.0.0.1:4141
{"leftover":10}
ok 1 - khác thợ hoặc khác giờ vẫn nhận, huỷ thì đặt lại được
ok 2 - thiếu hàng và số âm đều giữ nguyên kho lẫn phiếu
ok 3 - L1 cùng thợ cùng giờ
ok 4 - L2 danh sách nhắc sau khi huỷ
ok 5 - L3 lưu lại 2 rồi tăng lên 3 và giảm về 1
ok 6 - L4 giá báo, tiền thu và biên nhận
ok 7 - L5 lưu số lượng sau khi thu
# tests 7
# pass 7
# fail 0
```

Trong `arch-41-thiet-ke`, `node check.ts` báo trên mẫu trống, `npm test` qua với vi-du.

```text
kich-ban: mục 1 thiếu tinhHuong
su-kien: mục 1 thiếu lenh
mien: mục 1 thiếu cotLoi
ban-do: mục 1 thiếu nguon
c4: mục 1 thiếu context
adr: mục 1 thiếu boiCanh
```

Trên bản sao tạm vi-du, đổi do đầu thành “đúng”, khôi phục, xoá giá trị loai ở ADR đầu rồi khôi phục. Chạy `node check.ts` với đường dẫn bản sao sau từng lần.

```text
kich-ban: mục 1 thiếu số đo
Đủ 6 phần. Chỉ kiểm hình thức.
adr: mục 1 thiếu loai
Đủ 6 phần. Chỉ kiểm hình thức.
```

## Nguồn đã mở

| Mệnh đề | Trích nguyên văn hoặc bằng chứng | Nguồn |
|---|---|---|
| C4 phân mức | A set of hierarchical diagrams - system context, containers, components, and code. | [Simon Brown](https://c4model.com/) · arch-shared-src/c4.txt |
| ADR ghi cả tác động bất lợi | All consequences should be listed here, not just the "positive" ones. | [Michael Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) · arch-shared-src/nygard.txt |
| Ca hai lọc lệch 10.000 đồng | Hai công thức 30.000 và 25.000 đồng mỗi lọc, test L4 đọc lại paid | capstone-crud/src/routes.ts và test/http.test.ts |

Các bước là bài tập áp dụng Bài 2, 4, 19–22 và 39. Ghi nguồn trong report theo phạm vi ghi của dispatch.

## Dòng đề nghị cho OPENINGS.md

| 41 | Chủ tiệm gửi năm phàn nàn kèm câu hỏi có nên viết lại | Trùng giờ thợ, nhắc nhầm, mất tồn, giá lệch, sửa phiếu đã thu |

## Chỗ chưa chắc

Giả định lọc trả dùng lại được, khách ghé thẳng có thể mở phiếu và chưa có cổng nhắn tin. Bốn kịch bản là yêu cầu của đề. Script chỉ kiểm cấu trúc, không xác định sơ đồ đúng hay con số hợp lý. Chưa đo mức thiệt hại tại tiệm thật.
