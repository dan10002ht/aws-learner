# Bài 2 — Biến "nhanh, ổn định" thành thứ đo được

## 1. Bắt đầu từ ví dụ

### 1.1 Nhân viên cần đọc được ngày giao tới

Tiệm cà phê bán **gói đăng ký**. Mỗi gói có lịch sáu lần dự kiến thu tiền, mỗi lần gọi là một **kỳ**. Thu được tiền thì tiệm mới tạo đơn giao. Trên danh sách của nhân viên, ngày giao tới là ngày của kỳ đầu tiên còn chờ thu. Nếu không còn kỳ nào chờ thì ô ngày để trống.

Vừa mua gói, An có sáu kỳ chờ thu, bắt đầu từ ngày 06/01. Nếu An huỷ ngay, tiệm huỷ cả sáu kỳ. Nhân viên vẫn cần tìm thấy gói của An để trả lời điện thoại, nhưng ô ngày giao tới phải trống.

### 1.2 Hai người cùng đo xem danh sách mở có nhanh không

Nhân viên nói “lúc khách đang chờ điện thoại, tôi cần mở danh sách thật nhanh”. Lập trình viên thử trên máy mình rồi báo đã đạt. Đến khi ngồi cạnh nhau, họ mới thấy mỗi người đang bấm giờ một việc khác.

1. Nhân viên bấm mở danh sách 1.000 gói. Máy của nhân viên gửi yêu cầu đến máy chủ của tiệm.
2. Máy chủ gọi một hàm lấy danh sách. Lập trình viên chỉ tính từ lúc gọi đến khi hàm trả kết quả, và trước đó mới thử với 10 gói.
3. Máy chủ gửi dữ liệu về. Máy của nhân viên vẽ các dòng lên màn hình. Đến khi đọc được ngày giao, nhân viên mới dừng đồng hồ.

Khoảng đo của lập trình viên nằm trọn trong khoảng chờ của nhân viên. Độ dài các ô trong hình không tỉ lệ với thời gian từng bước.

<svg viewBox="0 0 480 185" role="img" aria-labelledby="arch02-range-t arch02-range-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch02-range-t">Hai khoảng đo lồng nhau</title>
<desc id="arch02-range-d">Thời gian chờ của nhân viên bao trùm thời gian hàm chạy và các bước truyền dữ liệu, hiển thị.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<path d="M12 52V34H468V52M133 117V139H325V117" stroke="currentColor" fill="none" stroke-width="2"/>
<text x="240" y="23">Nhân viên · từ lúc bấm tới khi đọc được</text>
<rect x="12" y="60" width="115" height="48" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="69.5" y="89">Gửi yêu cầu</text><rect x="133" y="60" width="192" height="48" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="229" y="89">Lấy danh sách</text><rect x="331" y="60" width="137" height="48" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="399.5" y="89">Nhận và vẽ</text>
<text x="229" y="163">Hàm · từ lúc gọi tới khi trả về</text>
</g>
</svg>

### 1.3 Thuộc tính chất lượng và kịch bản chất lượng là gì

**Thuộc tính chất lượng là một đặc điểm có thể kiểm tra để biết phần mềm làm tốt đến mức nào.** Nhân viên chờ bao lâu là câu hỏi về **hiệu năng**. **Độ tin cậy** cho biết app có tiếp tục hoạt động đúng qua nhiều lần sử dụng hay không, chẳng hạn khi khách vừa huỷ mà máy chủ còn giữ bản sao danh sách cũ.

**Kịch bản chất lượng là một tình huống cụ thể ghi rõ ai làm gì, trong điều kiện nào, phần mềm phải đáp ứng ra sao và thế nào thì tính là đạt.**

Tiệm hứa “phục vụ nhanh”, nhưng khách tính cả lúc xếp hàng, còn người pha chỉ tính từ lúc nhận phiếu. Muốn kiểm riêng khâu pha, tiệm có thể yêu cầu cả 100 cốc đúng món và ít nhất 95 cốc lên quầy trong hai phút từ lúc nhận phiếu.

Ta viết lời hẹn tương tự cho hàm lấy danh sách.

1. Hai bên chọn một máy thử và chuẩn bị 1.000 gói mới. Mỗi gói có sáu kỳ chờ, nên ngày giao tới phải là ngày bắt đầu gói.
2. Lượt đầu có thể chậm vì chương trình còn phải khởi tạo dữ liệu dùng chung. Ta gọi trước 10 lần để **làm nóng**, rồi đo 100 lượt **tuần tự**, nghĩa là lượt trước xong mới gọi lượt sau.
3. Kiểm tra cả 100 lượt đều trả thành công đủ 1.000 dòng. Ít nhất 95 lượt phải mất không quá 5 mili giây (ms), tính từ lúc gọi đến khi hàm trả về.

### 1.4 Thuộc tính chất lượng khác chức năng thế nào

**Chức năng** cho biết app làm được việc gì. Cùng một chức năng có thể cần kiểm tra theo nhiều cách, tuỳ điều người dùng quan tâm.

| Chức năng | Câu hỏi về chất lượng |
|---|---|
| Liệt kê các gói kèm ngày giao tới | Với 1.000 gói, bao nhiêu lượt lấy danh sách xong trong 5 ms? |
| Để trống ngày khi hết kỳ chờ | Nếu app dùng lại bản sao danh sách, bao nhiêu lần mở sau khi khách huỷ vẫn hiện ngày cũ? |

Có người hiểu “ổn định” là ít lỗi, người khác lại lo những lượt chậm bất thường. Vì một lượt báo lỗi ngay lập tức có thể rất nhanh mà nhân viên vẫn không đọc được ngày, ta phải đếm riêng số lượt thành công và đo thời gian chờ.

### 1.5 Câu hỏi của bài này

Phải ghi những gì để hai người nhìn cùng kết quả và kết luận giống nhau? Nếu một cách làm danh sách mở nhanh hơn lại khiến nhân viên đọc nhầm ngày giao, tiệm nên chọn thế nào?

## 2. Ý chính

**Một yêu cầu chất lượng phải nêu đủ điều kiện thử, kết quả cần có và ngưỡng đạt để hai người kiểm tra cùng bằng chứng sẽ đi đến cùng kết luận.**

### 2.1 Tách lời hẹn thành sáu phần

| Phần | Câu hỏi | Ví dụ lấy danh sách |
|---|---|---|
| Nguồn | Ai tạo yêu cầu? | Chương trình thử đóng vai nhân viên |
| Kích thích (stimulus) | Việc gì xảy ra? | Hàm nhận yêu cầu lấy toàn bộ danh sách |
| Đối tượng | Ta kiểm tra phần nào? | Riêng hàm lấy danh sách |
| Bối cảnh | Máy và dữ liệu ra sao? | 1.000 gói mới trên máy thử. Hệ quản trị cơ sở dữ liệu SQLite lưu dữ liệu trong bộ nhớ máy thay vì trên đĩa. Làm nóng 10 lượt rồi gọi tuần tự |
| Phản ứng | Hàm phải làm xong việc gì? | Trả thành công danh sách đủ dòng |
| Số đo | Bao nhiêu thì đạt? | 100/100 lượt đủ 1.000 dòng và ít nhất 95/100 lượt mất tối đa 5 ms |

> **Nguồn.** [Bass, Clements và Kazman, Software Architecture in Practice, bản 3, §4.4, trang 68–69](https://www.informit.com/content/images/9780321815736/samplepages/0321815734.pdf) tách riêng nguồn phát và đối tượng chịu tác động trong sáu phần. [iSAQB, LG 02-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) trình bày gọn hơn với bối cảnh, kích thích, phản ứng và phép đo.

### 2.2 Dùng cùng cách viết cho lúc chạy và lúc sửa

**Độ tin cậy khi danh sách thay đổi.** Giả sử app giữ bản sao danh sách trong 60 giây để dùng lại. Mỗi lượt thử bắt đầu với 1.000 gói mới và chưa có bản sao. Nhân viên mở danh sách để tạo bản sao, An huỷ gói, rồi nhân viên mở lại ngay khi app xác nhận huỷ xong.

Thử 100 lượt, mỗi lượt cho An huỷ ở một thời điểm khác nhau trong 50 giây đầu. Cả 100 lần mở lại phải có đủ 1.000 mã gói, mỗi mã đúng một lần, ngày của An để trống và 999 ngày còn lại đúng như cũ. Nếu chỉ đọc một lịch cố định, ta sẽ bỏ sót lúc lịch đã đổi mà bản sao vẫn còn ngày cũ.

**Khả năng sửa đổi** cho biết cần bao nhiêu công để sửa phần mềm mà vẫn giữ đúng các việc khác. Ta dùng lại sáu phần ở trên cho một yêu cầu đổi luật.

Khi thẻ bị từ chối, tiệm ghi kỳ đó là **thu lỗi**. Khách có thể huỷ gói, còn chương trình thu tiền tự động huỷ khi gói đã có ba lần thu lỗi. **Đóng kỳ** nghĩa là chuyển kỳ đó sang “đã huỷ”.

1. **Nguồn** là người phụ trách sản phẩm. **Kích thích** là yêu cầu đổi luật huỷ từ tuần tới. Khi huỷ gói, app phải đóng cả kỳ chờ lẫn kỳ thu lỗi, giữ nguyên kỳ đã trả tiền và kỳ khách đã bỏ qua.
2. **Đối tượng** là code xử lý hai cách huỷ. **Bối cảnh** là một lập trình viên đã có dữ liệu thử và đã kiểm tra bản ban đầu.
3. **Phản ứng** mong muốn là cả hai cách huỷ đều cho lịch đúng và giữ nguyên thư gửi khách. Nhóm dùng hai **số đo**. Thời gian từ lúc bắt đầu sửa đến khi kiểm xong không quá 30 phút. Chỉ một nơi trong code quyết định kỳ nào cần đóng.

### 2.3 Chọn ba ưu tiên khi mục tiêu xung đột

Nếu nhân viên đọc nhầm ngày thì họ có thể hứa giao cà phê cho gói đã huỷ. Họ vẫn kịp xử lý cuộc gọi, còn luật huỷ sẽ đổi vào tuần tới. Vì vậy tiệm xếp ưu tiên như sau.

| Ưu tiên | Điều cần đạt | Hậu quả nếu trượt |
|---:|---|---|
| 1 | Trả đủ gói và đúng ngày sau khi huỷ | Nhân viên hứa giao nhầm |
| 2 | Đổi luật trong 30 phút và chỉ sửa một nơi quyết định | Hai cách huỷ có thể cho lịch khác nhau khi đổi luật |
| 3 | Ít nhất 95/100 lượt lấy danh sách trong 5 ms | Nhân viên phải đợi thêm nếu các bước khác giữ nguyên |

Một **đánh đổi** xuất hiện khi cải thiện mục tiêu này khiến mục tiêu khác khó đạt hơn. Dùng lại danh sách giúp bớt thời gian đọc dữ liệu nhưng có thể khiến nhân viên thấy ngày cũ của An.

> **Nguồn.** [iSAQB, LG 02-03](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) mô tả ảnh hưởng qua lại giữa các thuộc tính. Giới hạn ba ưu tiên là lựa chọn của tiệm trong đợt này.

## 3. Con số và một phép tính thử

Xếp 100 lượt đo từ nhanh đến chậm. Bài này gọi thời gian ở vị trí 50 là **p50** và thời gian ở vị trí 95 là **p95**. Đây là hai **phân vị**, tức các mốc chia dãy đã sắp xếp theo tỉ lệ. Ta tính vị trí bằng cách nhân số lượt với tỉ lệ tương ứng rồi làm tròn lên, đếm từ 1.

<svg viewBox="0 0 480 200" role="img" aria-labelledby="arch02-rank-t arch02-rank-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch02-rank-t">Vị trí p50 và p95 trong một trăm lượt</title>
<desc id="arch02-rank-d">Đọc từ trái sang phải, trên xuống dưới. Mỗi hàng hai mươi lượt, sau ô 95 còn năm lượt.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<rect x="16" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="38" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="60" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="82" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="104" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="126" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="148" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="170" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="192" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="214" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="236" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="258" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="280" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="302" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="324" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="346" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="368" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="390" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="412" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="434" y="36" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="16" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="38" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="60" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="82" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="104" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="126" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="148" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="170" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="192" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="214" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="236" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="258" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="280" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="302" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="324" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="346" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="368" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="390" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="412" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="434" y="63" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="16" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="38" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="60" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="82" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="104" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="126" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="148" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="170" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="192" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="214" y="90" width="19" height="22" rx="3" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><rect x="236" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="258" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="280" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="302" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="324" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="346" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="368" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="390" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="412" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="434" y="90" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="16" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="38" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="60" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="82" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="104" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="126" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="148" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="170" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="192" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="214" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="236" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="258" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="280" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="302" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="324" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="346" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="368" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="390" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="412" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="434" y="117" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="16" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="38" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="60" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="82" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="104" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="126" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="148" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="170" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="192" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="214" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="236" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="258" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="280" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="302" y="144" width="19" height="22" rx="3" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="324" y="144" width="19" height="22" rx="3" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><rect x="346" y="144" width="19" height="22" rx="3" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><rect x="368" y="144" width="19" height="22" rx="3" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><rect x="390" y="144" width="19" height="22" rx="3" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><rect x="412" y="144" width="19" height="22" rx="3" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><rect x="434" y="144" width="19" height="22" rx="3" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="21">100 lượt xếp từ nhanh tới chậm</text>
<text x="223.5" y="106" font-size="13" font-weight="bold">50</text>
<text x="333.5" y="160" font-size="13" font-weight="bold">95</text>
<path d="M346 170V177H453V170" stroke="currentColor" fill="none"/>
<text x="399" y="195">5 lượt cuối</text>
</g>
</svg>

Nếu cả 100 lượt đều trả đủ dòng, p95 bằng 5 ms là vừa đạt. Năm lượt cuối có thể lâu hơn. Nếu có sáu lượt chậm hơn 5 ms thì chỉ còn 94 lượt trong hạn, nên vị trí 95 đã vượt ngưỡng.

Mỗi yêu cầu tìm dữ liệu gọi là một **truy vấn**. Hàm đọc danh sách một lần, rồi với mỗi gói lại tìm giá theo loại gói để tính tổng tiền và tìm ngày giao tới. Kiểu đọc danh sách rồi hỏi thêm cho từng dòng gọi là **N+1**. Với hai lần hỏi thêm mỗi gói, N gói cần **1 + 2 × N** truy vấn.

Nhóm đã đo các số liệu dưới đây trên Mac mini Apple M4, macOS 15.2, dùng SQLite trong bộ nhớ. Mỗi mức gồm các gói mới giao hằng tuần, 10 lượt làm nóng và 100 lượt đo tuần tự, chỉ tính thời gian chạy hàm.

| Số gói | Truy vấn mỗi lượt | p50 | p95 | So với mốc 5 ms |
|---:|---:|---:|---:|---|
| 10 | 21 | 0,096 ms | 0,108 ms | Đạt ở 10 gói |
| 100 | 201 | 0,897 ms | 3,033 ms | Đạt ở 100 gói |
| 1.000 | 2.001 | 9,318 ms | 19,106 ms | Trượt ở quy mô đã hẹn |

Từ 100 lên 1.000 gói, số truy vấn tăng 2.001 / 201 ≈ 9,96 lần, p50 tăng 9,318 / 0,897 ≈ 10,4 lần, còn p95 chỉ tăng 19,106 / 3,033 ≈ 6,3 lần. Ở 100 gói, p95 đã gấp 3,38 lần p50, trong khi ở 1.000 gói chỉ gấp 2,05 lần. Vì vậy, muốn biết p95 có đạt hay không, ta phải đo đúng 1.000 gói thay vì nhân thời gian với tỉ lệ tăng số truy vấn.

> **Chưa đo.** Ta chưa đo thời gian chờ trên màn hình, độ tin cậy khi dùng bản sao hay thời gian sửa luật. Mốc 5 ms và 30 phút là mục tiêu minh hoạ.

## 4. Mô hình hoá từng bước

Xét hai cách mở danh sách. Cách đầu đọc lại dữ liệu mỗi lượt. Cách sau giữ một bản sao trong bộ nhớ suốt 60 giây và dùng lại nếu chưa hết hạn. Ban đầu có 1.000 gói mới, trong đó có gói của An.

| Thời điểm | Việc xảy ra | Đọc lại mỗi lượt | Dùng bản sao 60 giây |
|---|---|---|---|
| Giây 0 | Nhân viên mở danh sách | An có ngày 06/01 | Lưu danh sách có ngày 06/01 |
| Giây 1 | An huỷ xong cả gói | Lịch không còn kỳ chờ | Lịch đã đổi, bản sao vẫn ghi 06/01 |
| Giây 2 | Nhân viên mở lại | Ô ngày trống | Vẫn hiện 06/01 |
| Giây 61 | Nhân viên mở lần nữa | Ô ngày trống | Bản sao hết hạn, đọc lại thấy ô trống |

Ở giây 2, cách dùng bản sao vẫn có đủ 1.000 dòng. Dù trả kết quả trong 5 ms, nó đã trượt ưu tiên đầu vì nhân viên có thể hứa giao nhầm.

**Đổi một chi tiết.** Tiệm chỉ xoá bản sao khi khách huỷ. Ở giây 2, nhân viên sẽ thấy đúng lịch của An. Nhưng khi chương trình thu tiền tự động huỷ gói và đóng hết kỳ chờ, bản sao cũ vẫn còn.

<details>
<summary>Muốn kiểm cả hai cách huỷ, phải chuẩn bị bản sao vào lúc nào?</summary>

Với mỗi cách huỷ, mở danh sách khi gói vẫn còn ngày giao để tạo bản sao. Sau khi huỷ xong, mở lại ngay trước khi bản sao hết hạn. Nếu chỉ mở lần đầu sau khi huỷ, cả hai cách đều đọc được lịch mới dù chưa ai xoá bản sao.

</details>

## 5. Khi nào không dùng

**Chỉ cần kiểm cách tính ngày.** Thử một lịch hết kỳ chờ và một lịch còn đúng một kỳ chờ. Lịch đầu phải trống ngày, lịch sau phải hiện ngày của kỳ còn lại. Lặp riêng lịch đầu 100 lần vẫn chưa kiểm được lịch sau.

**Nhân viên chỉ than chậm ở lần mở đầu.** Hãy khởi động lại chương trình cho từng lần thử và giữ thời gian của lượt đầu. Bỏ mười lượt làm nóng sẽ bỏ luôn hiện tượng cần tìm.

**Kho phải in xong cả danh sách trong hai phút.** Mỗi lượt tính từ lúc bấm in đến khi tờ cuối ra khỏi máy. Hãy so lượt chậm nhất với hai phút, vì p95 đạt vẫn có thể để lọt năm lượt trễ trong 100 lượt in.

## 6. Tự kiểm

**1. Vì sao p95 của hàm dưới 5 ms chưa chắc làm nhân viên hài lòng?**

<details>
<summary>Đáp án</summary>

Nhân viên còn chờ gửi yêu cầu, nhận dữ liệu và vẽ màn hình. Phải tính đến lúc họ đọc được ngày giao mới biết tổng thời gian chờ.

</details>

**2. Vì sao đo 1.000 lượt với 100 gói vẫn chưa đủ để kết luận về 1.000 gói?**

<details>
<summary>Đáp án</summary>

Mỗi lượt vẫn chỉ thực hiện 201 truy vấn. Với 1.000 gói, mỗi lượt cần 2.001 truy vấn và tạo đủ 1.000 dòng.

</details>

**3. Vì sao một lần báo lỗi trong 1 ms vẫn làm cả phép thử trượt?**

<details>
<summary>Đáp án</summary>

Lượt báo lỗi vi phạm yêu cầu cả 100 lượt phải thành công và đủ dòng. Năm lượt được phép vượt 5 ms vẫn phải trả đủ dữ liệu.

</details>

**Ôn lại — Bài 1. Nếu hai hàm tự chọn kỳ cần đóng cùng nằm trong một file, lần đổi luật sau phải sửa mấy nơi?**

<details>
<summary>Đáp án</summary>

Vẫn phải sửa hai nơi vì mỗi hàm giữ một điều kiện riêng. Muốn chỉ sửa một nơi, cả hai phải giao việc chọn kỳ cho cùng một hàm.

</details>

## 7. Đi sâu

- [[sd-01-requirements]] — Cách ước lượng số người dùng và lượng dữ liệu để chọn điều kiện thử.
- [[be-08-performance]] — Cách tìm phần việc chiếm nhiều thời gian trong một lần gọi.
- [[be-03-caching]] — Khi nào có thể dùng lại dữ liệu từ lần đọc trước mà người dùng vẫn nhận kết quả phù hợp?

→ **Bài 3 — Coupling và cohesion** — Khi một yêu cầu buộc ta sửa nhiều nơi, làm sao nhận ra những phần nên thay đổi cùng nhau?
