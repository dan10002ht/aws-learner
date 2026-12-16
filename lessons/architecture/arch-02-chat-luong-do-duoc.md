# Bài 2 — Biến "nhanh, ổn định" thành thứ đo được

## 1. Tình huống

Lúc chốt yêu cầu, trưởng nhóm hỗ trợ và lập trình viên cùng gật đầu với câu “hệ thống phải nhanh”. Đến buổi nghiệm thu, một người bấm mở danh sách gói cà phê rồi đợi tới khi đọc được ngày giao tiếp theo. Người kia chỉ vào thời gian chạy hàm lấy danh sách trên máy mình, quả quyết đã đạt. Họ cãi nhau một lúc mới phát hiện máy lập trình có mười gói, còn nhân viên đang tra cả nghìn gói trong ca làm việc. Phải viết lại câu nào trong biên bản để lần sau hai người có thể tự kiểm rồi đi đến cùng kết luận?

## ⏸ Dừng lại — đoán trước

Cả hai đồng ý dành riêng 5 ms cho phần lấy dữ liệu ở máy thử. Bằng chứng nào gần nhất với điều cần nghiệm thu cho **phần này**?

- A. Một ảnh chụp đồng hồ lúc hàm chạy hết 0,1 ms trên mười gói.
- B. Thời gian trung bình của mọi yêu cầu tới cửa hàng trong ngày dưới 5 ms.
- C. Với 1.000 gói trên máy đã chọn, gọi tuần tự 100 lần sau khi làm nóng, kiểm đủ dòng và đếm có bao nhiêu lần hàm trả về trong 5 ms.

## 2. Cơ chế

### 2.1 Đặt hai đầu đồng hồ ở đâu?

Chọn **C**. Bạn có thể chạy lại đúng phép thử và chỉ ra lần nào vượt ngưỡng. A thiếu quy mô đã hẹn. B trộn cả những yêu cầu chẳng đọc danh sách, ví dụ một khách xem riêng gói của mình. Ngay cả C cũng chỉ giải quyết được phần tranh cãi về thời gian lấy dữ liệu.

Mở `s0-crud/src/server.ts`. Sau khi `listSubscriptions` trả về, server còn phải biến kết quả thành JSON rồi ghi ra kết nối. Máy của nhân viên phải nhận dữ liệu và vẽ các dòng. Nếu bạn dừng đồng hồ lúc hàm trả về, tăng kích thước mỗi dòng lên mười lần có thể làm nhân viên đợi lâu hơn mà phép thử vẫn đạt. Hình dưới chỉ vị trí hai cặp mốc, độ dài từng đoạn không biểu diễn số mili giây.

<svg viewBox="0 0 480 185" role="img" aria-labelledby="arch02-range-t arch02-range-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch02-range-t">Hai khoảng đo lồng nhau</title>
<desc id="arch02-range-d">Thời gian chờ của nhân viên bao trùm thời gian hàm chạy và các bước truyền dữ liệu, hiển thị.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<path d="M12 52V34H468V52M133 117V139H325V117" stroke="currentColor" fill="none" stroke-width="2"/>
<text x="240" y="23">Nhân viên · từ lúc bấm tới khi đọc được</text>
<rect x="12" y="60" width="115" height="48" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="69.5" y="89">Gửi yêu cầu</text><rect x="133" y="60" width="192" height="48" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="229" y="89">listSubscriptions</text><rect x="331" y="60" width="137" height="48" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="399.5" y="89">Nhận và vẽ</text>
<text x="229" y="163">Lab · từ lúc gọi tới khi hàm trả về</text>
</g>
</svg>

**Thuộc tính chất lượng** (quality attribute) là đặc tính của hệ thống mà ta có thể đo hoặc kiểm thử để biết nó đáp ứng nhu cầu đến mức nào. “Danh sách cho biết ngày giao tới” mô tả một chức năng. “Nhân viên phải đợi bao lâu mới đọc được ngày ấy?” hỏi về hiệu năng. “Nếu cửa hàng đổi cách xác định ngày giao tới, nhóm mất bao nhiêu công để sửa?” hỏi về khả năng sửa đổi. Cùng một chức năng, hai phép thử cần hai loại bằng chứng.

Từ “ổn định” còn dễ gây nhầm hơn. Một người muốn ít lần mở màn bị lỗi, người khác muốn lần chậm nhất không quá xa lần thường gặp. Thử đưa cho họ một ví dụ có 100 lần mở, 99 lần trả đủ dữ liệu rất nhanh, một lần báo lỗi ngay lập tức. Nếu cả hai cùng ghi thời gian của lần lỗi vào nhóm nhanh, chỉ số có thể đẹp lên đúng lúc nhân viên mất khả năng làm việc. Hãy chốt trước thế nào là một lần thành công.

**Một yêu cầu chất lượng chỉ dùng được khi hai người đo riêng vẫn ra cùng kết luận đạt hay trượt.** Công cụ để viết được như vậy là **kịch bản chất lượng** (quality scenario), một tình huống có điều kiện cụ thể, phản ứng mong muốn và cách phân xử đạt hay trượt. Hãy viết câu đầy đủ trước khi mở công cụ đo. Chẳng hạn, khi nhân viên mở danh sách trên máy thử đã làm nóng với 1.000 gói, hàm lấy danh sách phải trả đủ 1.000 dòng trong cả 100 lượt gọi tuần tự, ít nhất 95 lượt hoàn tất trong 5 ms.

Đọc ngược từ cuối câu. Nếu bỏ “tuần tự”, một người có thể phát cả trăm yêu cầu cùng lúc. Nếu bỏ “hàm”, người khác sẽ bắt đầu tính từ lúc bấm chuột. Sáu phần sau giúp hai người phát hiện những chỗ còn được phép hiểu khác nhau.

| Phần | Câu hỏi cần chốt | Trong phép thử hiệu năng |
|---|---|---|
| Nguồn | Ai tạo ra việc cần xử lý? | Nhân viên hỗ trợ, được chương trình thử đóng vai |
| Kích thích | Việc gì xảy ra? | Yêu cầu mở toàn bộ danh sách |
| Đối tượng | Phần nào chịu yêu cầu và được đo? | Hàm `listSubscriptions` |
| Bối cảnh | Lúc ấy dữ liệu và máy ra sao? | 1.000 gói, SQLite trong bộ nhớ, một lượt tại một thời điểm, đã làm nóng |
| Phản ứng | Phải làm xong việc gì? | Trả thành công danh sách đủ dòng |
| Số đo | Mốc nào quyết định đạt? | 100/100 lượt trả đủ, ít nhất 95/100 lượt trong 5 ms |

> **Nguồn.** [Bass, Clements và Kazman, Software Architecture in Practice, bản 3, §4.4, trang 68–69](https://www.informit.com/content/images/9780321815736/samplepages/0321815734.pdf) tách rõ nguồn phát và đối tượng chịu tác động trong sáu phần. [iSAQB, LG 02-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) nêu gọn bối cảnh, kích thích, phản ứng và phép đo, đồng thời yêu cầu chỉ được cách phân tích. Khi hai người đang đo hai phần khác nhau, viết riêng đối tượng giúp lộ ra bất đồng.

### 2.2 Cùng một câu hỏi cho lúc chạy và lúc sửa

Giữ nguyên màn danh sách, thử viết kịch bản thứ hai cho **độ tin cậy**. Nhóm hỗ trợ lo nhất là đang tra lịch thì một gói không còn kỳ chờ làm hỏng cả danh sách. Trong `routes/admin.ts`, biểu thức `next?.due_date ?? null` cho biết người viết đã tính tới khả năng không tìm thấy kỳ tiếp theo.

Chọn một bộ dữ liệu có 999 gói mới và một gói khách đã tự huỷ ngay sau khi tạo. Nhân viên mở danh sách trong lúc không có ai ghi thêm. Hàm phải trả đủ 1.000 mã gói, mỗi mã đúng một lần, ngày tới của gói đã huỷ là `null`, ngày của 999 gói kia bằng ngày bắt đầu đã nhập. Lặp 100 lần, cho phép **0 lần** trả lỗi hoặc sai một trong các điều kiện đó. Tìm gói bằng mã, vì truy vấn ngoài chưa hứa thứ tự các dòng.

Phép thử này cho biết màn hình chịu được một trường hợp dữ liệu cụ thể. Nó không cho biết cửa hàng hoạt động được bao nhiêu giờ một tháng. Nếu điều khiến nhân viên bỏ việc đang làm là mất kết nối, hãy thay kích thích bằng mất kết nối và chốt thời gian khôi phục. Giữ ví dụ gói đã huỷ rồi đổi tên chỉ số thành “thời gian sẵn sàng” sẽ không tạo ra bằng chứng về sự cố mạng.

#### ⏸ Dừng lại — đoán trước

Kịch bản thứ ba cần đo **khả năng sửa đổi** (modifiability), tức công sức và hệ quả khi thay đổi phần mềm. Ai có thể là nguồn phát, và khi nào bạn bấm giờ?

- A. Khách nhấn huỷ, bấm giờ cho tới khi thư báo huỷ xuất hiện.
- B. Người phụ trách sản phẩm giao một thay đổi luật huỷ đã rõ, tính công từ lúc lập trình viên bắt đầu sửa đến khi các ca nghiệm thu qua.
- C. Tác vụ thu tiền chạy lần thứ ba, bấm giờ cho tới khi gói đổi trạng thái.

Chọn **B**. Hai cách còn lại đo lúc chạy. Để kiểm một thiết kế có giúp sửa luật ít tốn công hơn, bạn cần một thay đổi có thể giao cho người khác làm thử. Dùng lại yêu cầu ở Bài 1, bao gồm cả quyết định giữ nguyên kỳ đã trả tiền và kỳ đã bỏ qua.

Người phụ trách sản phẩm yêu cầu đóng cả kỳ lỗi lẫn kỳ chờ khi huỷ. Đối tượng là code huỷ ở đường khách và đường thu tiền. Một lập trình viên đã chạy được test, bắt đầu từ bản sạch có sẵn dữ liệu thử, chỉ đổi hành vi cho lần huỷ mới. Người đó sửa code, chạy cả hai đường và đối chiếu lịch. Nhóm đặt mục tiêu tối đa **30 phút làm việc**, chỉ một chỗ quyết định tập trạng thái cần đóng, cả hai đường qua kiểm tra và không đổi thư.

Bài 1 đã đo được hai nơi tự chọn trạng thái sau khi sửa trực tiếp. Vậy cách sửa đó trượt một tiêu chí dù chưa bấm giờ. Gộp hai câu SQL vào một file cũng không cải thiện kết quả. Khi thử một cách khác, hãy giao cùng bộ ca nghiệm thu, kể cả ca phải giữ kỳ đã trả tiền. Nếu người thứ hai vừa xem lời giải của người thứ nhất, ghi lại điều đó trước khi dùng chênh lệch thời gian để chọn thiết kế.

> **Chưa đo.** 5 ms và 30 phút là ngưỡng đặt cho bài tập. Lab dưới đây chỉ chạy kịch bản hiệu năng trên các gói mới. Chưa có số đo từ trình duyệt, phép thử 999 + 1 hay thời gian sửa luật. Muốn dùng ngưỡng cho cửa hàng, cần xác nhận người chờ chấp nhận bao lâu và phần nào trong khoảng đó dành cho hàm này.

### 2.3 Nếu chỉ đủ thời gian làm một việc trước

Hãy hỏi người chịu hậu quả xem họ phải làm gì khi mỗi kịch bản trượt. Giả sử ngày giao sai khiến nhân viên hứa giao một đơn đã huỷ, còn danh sách chậm chỉ khiến họ phải chờ. Cửa hàng lại sắp đổi luật huỷ trong tuần tới. Với các điều kiện đó, nhóm chọn tối đa ba ưu tiên cho đợt này, xếp đúng ngày giao trước, sửa luật huỷ tiếp theo, rồi mới đến tốc độ lấy danh sách. Nếu chờ lâu đến mức nhân viên không kịp xử lý cuộc gọi, cần hỏi lại thứ tự.

Thứ tự này thay đổi quyết định kỹ thuật cụ thể. Chẳng hạn, bạn có thể giữ kết quả danh sách trong bộ nhớ một phút để lượt đọc tiếp theo khỏi truy vấn. Một khách huỷ ngay sau khi tạo bản lưu. Trong gần một phút, nhân viên có thể vẫn thấy ngày giao cũ. Thử tạo bản lưu **trước** khi huỷ rồi mở lại ngay sau đó. Nếu vẫn thấy ngày cũ, loại phương án ấy dù nó vượt xa mục tiêu thời gian.

Bạn có thể xoá bản lưu ở mỗi lần huỷ. Bây giờ hãy quay lại kịch bản sửa đổi. Nếu cả hai đường phải nhớ xoá riêng, nhóm vừa nhận thêm hai chỗ cần kiểm khi luật đổi. Còn nếu chỉ lưu cho một lần mở, dữ liệu không tồn tại qua lần mở tiếp theo, nhưng cũng không tiết kiệm được toàn bộ công việc cho lượt sau. Ta có thể đo từng cách với cùng dữ liệu trước khi nhận thêm việc giữ bản lưu đúng.

> **Suy luận.** Giới hạn ba ưu tiên giúp buộc nhóm nói rõ sẽ hy sinh điều gì khi hai mục tiêu xung đột. Đây là quy ước cho một đợt quyết định. [iSAQB, LG 02-03](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) mô tả ảnh hưởng qua lại giữa các thuộc tính, không đặt con số ba. Các điều kiện bắt buộc như quyền xem dữ liệu vẫn phải thoả dù không nằm trong ba mục đang cải thiện.

## 3. Con số và một phép tính thử

Xếp 100 khoảng thời gian từ nhỏ đến lớn. Theo cách lấy hạng trong lab, **p50** là thời gian ở vị trí 50 và **p95** ở vị trí 95, đếm từ 1. Tổng quát, lấy số mẫu nhân với tỉ lệ rồi làm tròn lên. Ở đây ta chọn nguyên một mẫu ngay cả khi số mẫu chẵn. Hai người dùng thư viện có cách nội suy khác cần thống nhất cách tính trước khi so.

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

Nếu mẫu thứ 95 bằng 5 ms, có ít nhất 95 lượt không quá 5 ms. Năm lượt sau có thể bằng đúng 5 ms hoặc chậm hơn nhiều. Nếu có sáu lượt mất hơn 5 ms thì chỉ còn 94 lượt đạt, nên mẫu thứ 95 chắc chắn vượt ngưỡng. Với đúng 10 lượt, làm tròn lên từ 9,5 cho hạng 10. Khi ấy p95 trùng giá trị lớn nhất, chỉ một lượt chậm đã đổi kết luận.

Còn một con số ít phụ thuộc máy hơn. Trong `listSubscriptions`, một câu SQL lấy tất cả gói. Mỗi gói lại cần một lần tìm giá theo phương án và một lần tìm ngày tới theo mã gói. Người ta gọi kiểu truy vấn thêm theo từng dòng này là **N+1**. Ở đây có hai lần tra cho mỗi dòng, nên số câu thực thi chính xác là **1 + 2 × N**. Dù cả nghìn gói đều chọn `weekly`, vòng lặp vẫn hỏi giá một nghìn lần.

| Số gói | Đọc danh sách | Tra giá | Tra ngày | Tổng mỗi lượt |
|---|---|---|---|---|
| 10 | 1 | 10 | 10 | 21 |
| 100 | 1 | 100 | 100 | 201 |
| 1.000 | 1 | 1.000 | 1.000 | 2.001 |

Từ 100 lên 1.000 gói, số truy vấn tăng 2.001 / 201 ≈ 9,96 lần. Nếu p95 cũng tăng, bạn đã biết một phần việc tăng theo số dòng. Chưa thể nói bỏ chín phần mười số truy vấn sẽ làm p95 giảm chín phần mười. Chương trình còn phải tạo đủ 1.000 đối tượng và đọc dữ liệu của chúng. Muốn tách riêng ảnh hưởng của cách truy vấn, phải giữ nguyên số dòng trả về rồi đổi cách đọc, việc của Bài 17.

## 4. Thực hành

Dùng Node.js từ 22.18. Từ gốc repo, chạy phép thử mà người lập trình trong buổi nghiệm thu đã dùng. Lab nhập trực tiếp code của `../s0-crud`, đặt `DB_FILE` về bộ nhớ trước khi nạp database. Mỗi lần chạy lệnh là một tiến trình mới.

```bash
cd labs/architecture/arch-02-quality-scenario
npm run truoc
```

```text
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.094 0.107 21
```

Máy chạy là Mac mini Apple M4, macOS 15.2. Với mười gói, p95 là 0,107 ms. Nếu biên bản chỉ ghi “dưới 5 ms” thì người viết code có lý do để đóng việc. Đọc `measure.ts` trước khi quyết định ký.

```ts
const sizes = process.argv.includes("--small") ? [10] : [10, 100, 1000];
const samples = 100;
```

Mỗi gói được tạo qua `createSubscription`, có sáu kỳ. Chương trình thêm tiếp vào cùng database cho tới khi đủ mốc sau. Từ 10 tới 100 nó tạo thêm 90 gói. Tìm hai dòng đọc đồng hồ trong vòng lặp.

```ts
  for (let i = -10; i < samples; i++) {
    const start = performance.now();
    const result = await listSubscriptions();
    const elapsed = performance.now() - start;
    assert.equal(result.status, 200);
    assert.ok(Array.isArray(result.body) && result.body.length === size);
    if (i >= 0) durations.push(elapsed);
  }
```

Mười lượt đầu làm nóng, tức chạy trước để giảm ảnh hưởng của lần đầu thực thi. Các lượt ấy vẫn phải trả đủ dòng. Thời gian tạo dữ liệu và kiểm kết quả nằm ngoài hai mốc. Sau khi đo, `countQueries` gọi thêm một lượt, đếm mỗi lần thực thi `all` hoặc `get` trên câu lệnh được chuẩn bị trong lượt đó rồi trả lại hàm `prepare` ban đầu. Mở `../s0-crud/src/routes/admin.ts` kiểm xem cả ba chỗ đọc có đi qua hai hàm này không.

```bash
npm run sau
```

```text
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.096 0.108 21
100 0.897 3.033 201
1000 9.318 19.106 2001
```

Cùng yêu cầu, trước khi sửa phép đo ta chỉ biết mười gói đạt. Sau khi thêm đúng quy mô, **p95 ở 1.000 gói là 19,106 ms**, vượt 5 ms. Ngay cả lượt ở giữa cũng đã vượt ngưỡng. Code cửa hàng giữ nguyên, thứ thay đổi là bằng chứng dùng để nghiệm thu.

Tự chia hai dòng cuối trên máy của bạn. Ở lần chạy trên, p50 tăng 9,318 / 0,897 ≈ 10,39 lần, p95 tăng 19,106 / 3,033 ≈ 6,30 lần. So tỉ lệ giữa các mốc **trong cùng lần chạy**, rồi chạy lại để xem mức dao động. Nếu máy bạn qua ngưỡng ở cả ba mốc, ghi đúng kết quả đó. Hai máy cùng đếm 2.001 truy vấn vẫn có thể mất thời gian khác nhau.

**Cố ý làm hỏng phép đo.** Sao chép cả hai thư mục để đường dẫn nhập vẫn đúng. Đứng trong lab vừa chạy, dùng cùng cửa sổ terminal.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R ../s0-crud "$WORK/s0-crud"
cp -R "$LAB" "$WORK/arch-02-quality-scenario"
cd "$WORK/arch-02-quality-scenario"
pwd
```

Trong `measure.ts` của bản sao, thay `[10, 100, 1000]` bằng `[10, 100]`. Giữ nguyên 100 lượt đo, công thức p95 và ngưỡng 5 ms. Chạy lại `npm run sau`.

```text
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.100 0.132 21
100 0.920 3.140 201
```

**Tự tìm.** Hai dòng đều dưới ngưỡng. Vì sao kiểm tra số dòng và kiểm tra công thức truy vấn đều qua? Nếu tăng `samples` lên 1.000, ta có thể ký biên bản cho 1.000 gói chưa?

<details>
<summary>Đối chiếu</summary>

Cả hai phép kiểm lấy kích thước mong đợi từ chính mốc đang chạy. Vòng lặp không bao giờ nhận 1.000, nên chẳng có phép kiểm nào thất bại. Tăng số lượt chỉ cho thêm quan sát ở 10 và 100 gói. Nếu dùng để nghiệm thu tự động, hãy kiểm sự có mặt của mốc bắt buộc độc lập với danh sách đem chạy, rồi mới so p95 ở mốc ấy.

</details>

**Khôi phục** từ file gốc và chạy lại ngay trong bản sao.

```bash
cp "$LAB/measure.ts" measure.ts
npm test
cd "$LAB"
```

```text
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.100 0.241 21
100 0.996 4.186 201
1000 9.343 19.305 2001
```

`npm test` kiểm trạng thái trả về, số dòng và số truy vấn của bản hiện tại. Nó vẫn thoát thành công khi p95 vượt 5 ms vì không áp ngưỡng của máy mẫu lên mọi máy. Khi ghi kết quả, tách “đã chạy đúng phép thử” và “đạt mục tiêu đã thoả thuận”. Với máy trên, câu trả lời lần lượt là có và không.

## 5. Khi nào không dùng

**Chỉ có một kết quả đúng cho mọi đầu vào cùng loại.** Nếu yêu cầu là gói không còn kỳ chờ phải có `nextDue` bằng `null`, một test với lịch đã đóng kiểm thẳng giá trị đó. Lặp lại cả trăm lần trên dữ liệu cố định ít giúp phát hiện trường hợp thiếu. Thêm một lịch còn đúng một kỳ chờ sẽ kiểm được nhánh khác.

**Người dùng phàn nàn ngay lần mở đầu.** Nếu chỉ lần đầu sau khi khởi động bị chậm, vòng lặp bỏ mười lượt đầu đã loại đúng hiện tượng cần tìm. Chạy từng tiến trình mới và giữ lại lần gọi đầu của mỗi tiến trình. Ghi rõ có tính thời gian khởi động hay chỉ thời gian gọi hàm.

**Việc có hạn chót tuyệt đối.** Nếu cửa hàng cần xuất xong toàn bộ lịch trước chuyến xe, p95 của từng lần đọc không trả lời được chuyến xe có phải chờ không. Đo thời điểm hoàn tất dòng cuối cùng của cả đợt và đếm số đợt trễ. Một dòng cuối bị kẹt vẫn có thể giữ cả xe.

Ngay cả khi dùng đúng kịch bản, bạn còn phải duy trì bộ dữ liệu. Lab tạo toàn gói mới cùng phương án, mỗi gói có ngay kỳ đầu đang chờ. Gói cũ có nhiều kỳ đã trả tiền hoặc đã bỏ qua khiến truy vấn tìm ngày tới phải đi qua những dòng khác. Số câu vẫn có thể là 2.001. Trước khi lấy kết quả làm căn cứ đổi cách đọc, hãy chạy thêm một bộ lịch cũ cùng số gói và ghi riêng kết quả.

## 6. Tự kiểm

**1. Vì sao p95 của hàm dưới 5 ms chưa giải quyết được tranh cãi ở đầu bài?**

<details>
<summary>Đáp án</summary>

Người hỗ trợ tính đến khi đọc được ngày giao. Cần đo thêm từ thao tác mở đến khi hiện dữ liệu, gồm cả truyền và vẽ, trên quy mô hai bên đã chốt.

</details>

**2. Vì sao tăng số lượt đo từ 100 lên 1.000 không bù được việc bỏ mốc 1.000 gói?**

<details>
<summary>Đáp án</summary>

Số lượt quyết định ta quan sát bao nhiêu lần. Số gói quyết định mỗi lượt thực hiện bao nhiêu việc. Lặp ở 100 gói vẫn chỉ đọc 201 câu mỗi lượt.

</details>

**3. Vì sao cách lưu lại danh sách có thể bị loại dù giảm được p95?**

<details>
<summary>Đáp án</summary>

Nếu khách vừa huỷ mà nhân viên vẫn nhận ngày giao cũ, cách đó trượt kịch bản được xếp trước tốc độ. Thử huỷ sau khi đã tạo bản lưu rồi đọc lại ngay.

</details>

**Ôn lại — Bài 1. Đo khả năng sửa đổi luật huỷ bằng số file có thể bị đánh lừa thế nào?**

<details>
<summary>Đáp án</summary>

Dời hai câu SQL vào chung một file làm số file giảm dù vẫn phải sửa luật hai lần. Hãy đếm nơi tự chọn trạng thái và chạy thử cả hai đường.

</details>

## 7. Đi sâu

- [[sd-01-requirements]] — Đọc khi cần ước lượng tải để chọn bối cảnh cho phép thử.
- [[be-08-performance]] — Đọc khi đã khoanh được đoạn chậm và cần tìm phần việc chiếm thời gian.
- [[be-03-caching]] — Đọc trước khi giữ lại dữ liệu giữa hai lần mở danh sách để cân nhắc độ cũ có thể chấp nhận.

→ **Bài 3 — Coupling và cohesion** — Khi cùng một yêu cầu cứ buộc ta sửa nhiều nơi, làm sao nhận ra những phần nên thay đổi cùng nhau?
