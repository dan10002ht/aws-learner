# Bài 21

## Gate

Chạy gate-arch.py, check-visuals.py, check-emoji.py và git diff --check theo thứ tự trong brief.

```text
arch-21-bounded-context.md: 16296 ký tự, 2 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
diff=0
```

TypeScript strict --noEmit cho hai lab thoát 0. Đã đối chiếu từng đoạn TypeScript trong bài với mã nguồn. Đã render rsvg-convert -b white và xem hai PNG tĩnh (liên hệ hai mô hình và phụ thuộc của test). mr-pattern-scan chỉ quét JS theo cấu trúc repo Avada nên không kiểm được các file TypeScript này.

## Lab Node v22.23.4

node run.ts chung, node run.ts tach, node check.ts. Trong bản sao, chặn nhãn theo past_due, chạy check.ts (trích đầu lỗi), chạy lại nhóm test tách, khôi phục và chạy check.ts.

```text
gốc | trường Thu/Giao 6/6 | file 0 | test bên kia 0
thu | trường Thu/Giao 7/7 | file 4 | test bên kia 2
giao-test.ts, model.ts, thu-rule.ts, thu-test.ts
giao | trường Thu/Giao 7/7 | file 4 | test bên kia 2
giao-rule.ts, giao-test.ts, model.ts, thu-test.ts
gốc | trường Thu/Giao 4/3 | file 0 | test bên kia 0
thu | trường Thu/Giao 5/3 | file 3 | test bên kia 0
thu-rule.ts, thu-test.ts, thu.ts
giao | trường Thu/Giao 4/4 | file 3 | test bên kia 0
giao-rule.ts, giao-test.ts, giao.ts
kỳ 2 đã thu | gói hiện past_due | nhãn: 12 Lê Lợi / 2 túi / kỳ 2
kỳ 2 đã thu | gói hiện past_due | nhãn: null
node:internal/modules/run_main:123
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Mất nhãn kỳ đã thu
gốc | trường Thu/Giao 4/3 | file 0 | test bên kia 0
thu | trường Thu/Giao 5/3 | file 3 | test bên kia 0
thu-rule.ts, thu-test.ts, thu.ts
giao | trường Thu/Giao 4/4 | file 3 | test bên kia 0
giao-rule.ts, giao-test.ts, giao.ts
kỳ 2 đã thu | gói hiện past_due | nhãn: 12 Lê Lợi / 2 túi / kỳ 2
```

## Mệnh đề và nguồn

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Phạm vi áp dụng mô hình (tr. 28) | within which a particular model is defined and applicable. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |
| Mô tả nơi tiếp xúc và dịch (tr. 29) | Describe the points of contact between the models, outlining explicit translation for any communication, highlighting any sharing, isolation mechanisms, and levels of influence. | https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf |

Đã đối chiếu với tmp/sources/arch-shared-src/dddpdf.txt sau khi chuẩn hoá khoảng trắng. Bản ghi nguồn ở tmp/sources/arch-21.md.

Số trường, file và test theo run.ts, kết quả ghép theo check.ts. Các tín hiệu về nhịp đổi và người phân xử là suy luận để kiểm tra, không phải quy tắc ánh xạ một nhóm vào một mô hình.

## Đề nghị OPENINGS.md

| 21 | Câu hỏi review trên kiểu đã có ba mươi trường | Kho in lại nhãn kỳ 2 đã thu khi gói đang nợ kỳ 3 |

## Chỗ chưa chắc và giới hạn

Số test chạy lại phụ thuộc chính sách chọn theo file của lab. Phép đếm trường dùng khai báo phẳng và dữ liệu mẫu. Không mô phỏng đồng bộ qua mạng hoặc thay địa chỉ sau khi chốt đơn.
