# Bài 39 — Chọn kiến trúc

## 1. Bắt đầu từ ví dụ

### 1.1 Ba nhóm trong tiệm cà phê

Tiệm cà phê bán **gói đăng ký**: khách mua một gói, tiệm thu tiền và giao cà phê theo từng **kỳ**. Tiệm đã thành một chuỗi nhiều quán (Bài 33), nên app có nhiều phần do ba nhóm lập trình phụ trách.

- **Nhóm bán gói** lo trang mua gói. Mùa này chuỗi bán gói hạt đặc biệt với đúng 50 **suất**, nhiều khách cùng chờ giờ mở bán, và luật là không bao giờ bán quá 50 suất.
- **Nhóm kho** lo phần kho của app: mở đơn giao và in phiếu kèm thùng hàng. Phiếu ghi giá cuối khách phải trả, nên phần kho cần biết giá sau giảm.
- **Nhóm nhãn** lo phần tạo ảnh nhãn giao hàng cho từng đơn. Phần này chạy chung máy với màn tra cứu đơn mà nhân viên dùng khi khách gọi điện. Đầu tháng các quán cùng chạy khuyến mãi, nên đợt tạo nhãn chung dồn 12.000 nhãn trong một phút.

Hiện cả ba phần nằm trong một chương trình, được **phát hành** (đưa phiên bản mới vào dùng) cùng một lúc.

### 1.2 Ba lần được hỏi cùng một câu

Trong một tuần, cả ba nhóm hỏi kiến trúc sư: "Có nên chuyển sang microservices không?" **Microservices** là cách chia app thành nhiều **service**, mỗi service là một chương trình chạy riêng, phát hành riêng, và nói chuyện với nhau qua mạng (Bài 29).

1. Thứ Hai, nhóm bán gói kể: hai khách cùng bấm mua suất cuối trong một giây, và cả hai đều được xác nhận. Tiệm bán 51 suất.
2. Thứ Tư, nhóm kho kể: cứ mỗi lần bên định giá đổi công thức giảm giá, nhóm kho lại phải sửa code theo.
3. Thứ Sáu, nhóm nhãn đưa đồ thị: đúng lúc chạy đợt tạo nhãn khuyến mãi, màn tra cứu của nhân viên chậm hẳn.

### 1.3 Lực là gì

**Lực là một điều kiện thật của nghiệp vụ, của nhóm người hay của tải, khiến một cách làm đáng giá hơn hoặc đắt hơn.** Chọn kiến trúc là cân các lực đó, không phải chọn kiểu kiến trúc đang được nhắc nhiều.

Hình dung chọn xe cho tiệm. "Phải chở 40 thùng mỗi chuyến" là yêu cầu bắt buộc. "Muốn tốn ít xăng" chỉ là lực kéo về xe nhỏ; xe nào không chở nổi 40 thùng thì loại trước, dù tiết kiệm đến đâu.

Chọn kiến trúc đi theo bốn bước.

1. Viết ra yêu cầu bắt buộc, rồi loại mọi phương án vi phạm nó.
2. Với từng yêu cầu còn lại, tìm bằng chứng phương án nào đạt, thay vì đoán.
3. Trong các phương án đã có bằng chứng, chọn cách tốn ít công vận hành nhất: ít chương trình phải trông, ít người phải trực.
4. Ghi điều kiện nào xảy ra thì phải xem lại lựa chọn.

### 1.4 Ba kiểu "tách" khác nhau thế nào

Câu "có nên tách không" thường gộp ba việc trị ba loại vấn đề khác nhau.

| Cách làm | Trị được | Không trị được |
|---|---|---|
| Ghi chung trong một **giao dịch** (cơ chế của database: ghi hết hoặc không ghi gì) | Trừ suất có điều kiện và ghi đơn trong cùng một lần, kể cả khi hai lần mua chen nhau | Hai việc tranh nhau CPU |
| Ranh giới **module** trong code (một nhóm code chỉ cho bên ngoài gọi qua vài hàm) | Chi tiết của bên này lọt sang bên kia | Hai việc tranh nhau CPU |
| **Nơi chạy riêng** (service trên máy hoặc **cụm** máy riêng, tức nhóm máy cùng chạy một phần) | Hai việc tranh nhau CPU, cần phát hành riêng | Hai lần ghi ở hai chương trình phải đi cùng nhau |

### 1.5 Câu hỏi của bài này

Trước khi trả lời mỗi nhóm, kiến trúc sư cần xem thêm bằng chứng gì? Và khi đã chọn, ghi gì để biết lúc nào phải chọn lại?

## 2. Ý chính

**Chọn kiến trúc là loại phương án vi phạm yêu cầu bắt buộc, rồi trong số phương án có bằng chứng đạt các yêu cầu còn lại, chọn cách tốn ít công vận hành nhất.**

### 2.1 Mỗi lực, một loại bằng chứng

**Nhóm bán gói.** Bằng chứng cần xem là đường đi của hai lần mua suất cuối. Nếu app đọc "còn 1 suất", rồi mới ghi đơn mua và trừ suất bằng hai lệnh rời nhau, thì hai khách đọc cùng lúc sẽ cùng thấy còn 1. Cách trị là ghi đơn mua và trừ suất có điều kiện ("chỉ trừ khi còn lớn hơn 0") trong một giao dịch.

**Nhóm kho.** Bằng chứng là lịch sử 10 lần đổi giá gần nhất: bao nhiêu lần nhóm kho phải sửa theo. Nếu phần kho chỉ cần giá cuối mà đang tự đọc từng bậc giảm giá, thì vấn đề là phần kho biết quá nhiều về cách tính giá. Cho phần kho gọi một hàm trả giá cuối là đủ để đổi công thức không bắt nhóm kho sửa theo. Nếu đem nguyên các bậc giảm ra một **API** (giao diện để chương trình khác gọi) qua mạng, phần kho vẫn phải hiểu cách tính và nhóm kho vẫn sửa theo.

Còn một lực về người. **Định luật Conway** nói hệ thống thường giống cách các nhóm trao đổi với nhau. Nếu mỗi lần đổi giá nhóm kho vẫn phải chờ một người bên định giá duyệt, thì tách phần kho thành service cũng không giúp nhóm kho tự phát hành.

**Nhóm nhãn.** Bằng chứng là một lần **thử tải**: tạo tải giống lúc khuyến mãi và đo màn tra cứu. Tiệm đặt một kịch bản chất lượng (Bài 2), tức một tình huống ghi rõ điều kiện, cách đo và ngưỡng đạt: trong một phút mà phần nhãn nhận 200 nhãn mỗi giây, nhân viên vẫn tra cứu được và **p95** thời gian trả lời dưới 300 mili giây (ms). p95 là mức mà 95% số lần tra cứu nhanh hơn hoặc bằng, nên thấy được những lần chậm mà số trung bình che mất.

Cùng 12.000 nhãn có thể đến theo hai cách. Hình dưới vẽ hai luồng giả định có cùng tổng số nhãn, tức cùng diện tích.

<svg viewBox="0 0 480 205" role="img" aria-labelledby="arch39-load-t arch39-load-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch39-load-t">Cùng 12.000 nhãn, hai cách đến</title><desc id="arch39-load-d">Luồng đều 20 nhãn mỗi giây suốt 600 giây. Luồng dồn 200 nhãn mỗi giây trong 60 giây đầu, sau đó bằng không.</desc>
<text x="240" y="20">12.000 nhãn trong 600 giây</text>
<path d="M60 38V165H460" fill="none" stroke="currentColor"/>
<rect x="60" y="45" width="40" height="120" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<rect x="60" y="153" width="400" height="12" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="32" y="51">200</text><text x="32" y="156">20</text>
<text x="118" y="66" text-anchor="start">Luồng dồn: 60 giây rồi ngừng</text>
<text x="320" y="143">Luồng đều: cả 10 phút</text>
<text x="60" y="187">0</text><text x="100" y="187">60</text><text x="428" y="187">600 s</text>
<text x="175" y="109">Trục dọc</text><text x="175" y="128">nhãn/giây</text>
</svg>

Một máy tạo được 50 nhãn mỗi giây. Luồng đều chỉ đưa vào 20, nên không dồn việc. Luồng dồn đưa vào 200, vượt công suất, nên nhãn phải xếp vào **hàng chờ**, và máy bận hết sức kéo chậm màn tra cứu chạy chung.

### 2.2 Đọc ba câu chuyện công khai đúng phạm vi

Người ta hay dẫn ba công ty. Mỗi chuyện trả lời một lực khác, nên chỉ mượn phần khớp với lực của mình.

| Ai | Lực chính | Họ đã làm | Không suy ra được |
|---|---|---|---|
| Segment | Sửa một thư viện dùng chung phải phát hành lại hơn 140 service; người trực bị gọi khi lưu lượng tăng vọt | Gộp phần gửi dữ liệu sự kiện tới các **đích nhận** (công cụ bên ngoài nhận dữ liệu) vào một service | Gộp luôn tốt hơn: chính họ nêu lỗi ở một đích có thể làm sập cả service |
| Prime Video | Công cụ giám sát chất lượng video chuyển dữ liệu qua lại giữa nhiều bước, trả phí theo từng lần chuyển | Đưa các bước vào một chương trình, truyền dữ liệu trong bộ nhớ | Tỷ lệ giảm chi phí áp cho hệ thống phát phim |
| Shopify | Đổi thuế hay làm hỏng phần phí vận chuyển; mỗi phần phụ thuộc hơn nửa số phần còn lại | Giữ một app, đặt ranh giới giữa các phần nghiệp vụ (**modular monolith**: một chương trình, chia module có luật gọi nhau) | Số dòng code nào thì phải tách |

> **Nguồn.** [Segment, Goodbye Microservices](https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices). [Prime Video, bản lưu năm 2023](https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90): chi phí hạ tầng của riêng công cụ giám sát giảm hơn 90%. [Shopify, bài đầu](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) và [bài nhìn lại](https://shopify.engineering/shopify-monolith): khối chính hơn 2,8 triệu dòng Ruby, có vòng phụ thuộc.

### 2.3 Ghi điều kiện để chọn lại

Lựa chọn được ghi vào một **ADR** (Architecture Decision Record, Bài 4): một văn bản ngắn ghi bối cảnh, quyết định, trạng thái và hệ quả. Thêm một mục "Xem lại" gồm bốn thứ: ai xem, khi nào, chỉ số gì, vượt ngưỡng nào thì mở lại. Ghi "khi hệ thống lớn" thì không ai biết lúc nào phải mở lại.

Cũng tách phần dễ đảo khỏi phần khó đảo. Chạy phần nhãn trên máy riêng thì đảo dễ: trả máy là xong. Đổi nơi giữ dữ liệu thì khó đảo, vì bản cũ có thể không đọc được dữ liệu bản mới đã ghi. Hai việc nên là hai quyết định riêng.

## 3. Con số và một phép tính thử

Dùng bộ số giả định của nhóm nhãn. Trong 60 giây dồn, mỗi giây đến 200 nhãn mà máy chỉ làm 50, nên dư 200 − 50 = 150 nhãn mỗi giây. Hết phút, hàng chờ có 150 × 60 = 9.000 nhãn. Nếu không có nhãn mới, máy cần 9.000 / 50 = 180 giây để làm hết. Khách chấp nhận nhãn chậm tối đa 3 phút, nên 180 giây vừa chạm ngưỡng: chậm thêm một chút là trượt. Trong 180 giây đó màn tra cứu có bị kéo chậm không thì phải đo.

Nhóm thử tải hai cách với cùng tải tra cứu và cùng đợt 200 nhãn mỗi giây. Vạch đứt là ngưỡng 300 ms.

<svg viewBox="0 0 480 157" role="img" aria-labelledby="arch39-bars-t arch39-bars-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch39-bars-t">p95 màn tra cứu khi đang tạo nhãn</title><desc id="arch39-bars-d">Chạy chung máy 900 ms, tạo nhãn trên cụm riêng 230 ms, ngưỡng 300 ms.</desc>
<text x="103" y="54" text-anchor="end">Chung máy</text><rect x="115" y="34" width="270" height="28" rx="4" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="395" y="54" text-anchor="start">900 ms</text>
<text x="103" y="102" text-anchor="end">Cụm riêng</text><rect x="115" y="82" width="69" height="28" rx="4" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="150" y="101">230 ms</text>
<path d="M205 26v96" stroke="currentColor" stroke-dasharray="4 3"/><text x="205" y="18">300 ms</text>
</svg>

Chạy riêng còn cách ngưỡng 300 − 230 = 70 ms, nhưng còn hai ngân sách. Tiền: trần 400 USD mỗi tháng, dự toán 320 USD, dư 80 USD, nghĩa là chi vượt dự toán 25% (80 / 320) là hết. Giờ vận hành: quỹ 8 giờ mỗi tháng, dự toán 6 giờ, dư 2 giờ. Một sự cố 3 giờ ngoài dự toán là trượt, dù hoá đơn không đổi.

> **Chưa đo.** Các số trên là dữ kiện bài tập. Chưa thử giới hạn CPU của phần nhãn ngay trên máy chung, chưa có kết quả qua nhiều đợt khuyến mãi.

## 4. Mô hình hoá từng bước

Đi bốn câu hỏi lần lượt với từng nhóm. Hàng 1 là yêu cầu bắt buộc: ô nào ở hàng này cần một giao dịch thì kết luận phải giữ chung, dù các hàng dưới nghiêng về tách.

| Câu hỏi | Bán gói | Kho | Nhãn |
|---|---|---|---|
| 1. Điều gì phải đúng ngay khi trả lời khách? | Không bán quá 50 suất: trừ suất phải có điều kiện và đi cùng lần ghi đơn mua | Không có | Không có, nhãn được phép chậm 3 phút |
| 2. Hai nhóm phải phối hợp vì đâu? | Không có | 7/10 lần đổi giá, nhóm kho sửa vì phần kho đọc chi tiết bậc giảm | Không có |
| 3. Thử cùng tải đỉnh cho thấy gì? | 20 lượt mua mỗi giây, chạy chung vẫn đạt | Chưa cần | Chung máy 900 ms, trượt; cụm riêng 230 ms, đạt |
| 4. Ai trả chi phí lâu dài? | Nhóm bán gói (3 người), không thêm giờ trực | Nhóm kho, không thêm giờ trực | Nhóm nhãn trực thêm cụm riêng: 320 USD và 6 giờ mỗi tháng |
| Kết luận | Giữ một app, một giao dịch | Module giá, phần kho chỉ gọi hàm trả giá cuối | Thử giới hạn CPU trước; trượt thì chạy phần nhãn trên cụm riêng |

**Đổi một chi tiết.** Nhóm nhãn thử cách rẻ hơn: vẫn chạy chung máy, nhưng phần tạo nhãn chỉ được dùng nửa số nhân CPU. Nếu p95 tra cứu vẫn dưới 300 ms, cách này qua câu 1 đến 3 mà câu 4 rẻ hơn hẳn (không thêm cụm, không thêm ca trực), nên theo bước 3 ở mục 1.3 nó thắng.

<details>
<summary>ADR mẫu cho nhóm nhãn, phần Quyết định và Xem lại</summary>

**Quyết định.** Chọn cụm riêng chỉ khi phép thử giới hạn CPU trượt. Khi đó phần nhãn vẫn cùng chương trình, chỉ chạy thêm một bản trên cụm riêng và chỉ bản này nhận việc tạo nhãn. Trạng thái: đề xuất, chờ duyệt.

**Đã loại.** Giữ chung máy như hiện nay: trượt ngưỡng 300 ms. Chỉ chia module: vẫn chung CPU nên không đổi kết quả thử tải.

**Chưa loại.** Giới hạn CPU trên máy chung: chưa thử, phải thử trước khi thuê máy.

**Xem lại.** Nhóm nhãn kiểm sau đợt khuyến mãi đầu tiên và cuối mỗi tháng. Mở lại nếu p95 tra cứu từ 300 ms trở lên, chi phí vượt 400 USD hoặc giờ vận hành vượt 8 giờ trong tháng.

</details>

## 5. Khi nào không dùng

**Một câu truy vấn làm trượt ngưỡng.** Dấu hiệu: nhật ký cho thấy mỗi dòng trên màn hình phát sinh thêm một câu đọc database. Cách đơn giản hơn: gom thành một truy vấn rồi đo lại cùng bộ dữ liệu. Lý do: tách nơi chạy mà giữ vòng lặp đó chỉ biến mỗi câu đọc thành một lần gọi qua mạng.

**Chỉ cần giấu công thức.** Dấu hiệu: tìm trong code phần kho thấy đúng một chỗ đọc chi tiết bậc giảm giá. Cách đơn giản hơn: thay chỗ đó bằng lời gọi hàm trả giá cuối và thêm kiểm tra chặn import sai (Bài 35). Lý do: một chỗ gọi sai sửa trong một buổi, không cần tách phần giá ra service.

**Chưa tách được nguyên nhân.** Dấu hiệu: bản chạy riêng vừa được cấp gấp đôi CPU vừa thử trên dữ liệu nhỏ hơn. Cách đơn giản hơn: thử lại với cùng lượng CPU và cùng dữ liệu. Lý do: phép thử đó rẻ hơn nhiều so với cam kết thuê cụm máy cả năm.

## 6. Tự kiểm

**1. Cùng 12.000 nhãn, vì sao chỉ luồng dồn cần hàng chờ?**

<details>
<summary>Đáp án</summary>

Máy làm được 50 nhãn mỗi giây. Luồng đều đưa vào 20, dưới công suất. Luồng dồn đưa vào 200 trong một phút, vượt công suất nên việc dư phải chờ. Tổng số cho biết lượng việc, còn tốc độ đến so với công suất mới cho biết lúc nào dồn việc.

</details>

**2. Vì sao đem bảng giá ra một API qua mạng vẫn có thể khiến nhóm kho sửa theo 7/10 lần?**

<details>
<summary>Đáp án</summary>

Nếu API trả nguyên các bậc giảm và phần kho vẫn tự tính giá cuối, mỗi lần đổi nghĩa một bậc vẫn buộc nhóm kho sửa. Vấn đề là phần kho biết bao nhiêu về cách tính, không phải hai bên chạy ở đâu.

</details>

**3. Vì sao tách bán gói ra service riêng làm vấn đề bán 51 suất khó trị hơn?**

<details>
<summary>Đáp án</summary>

Trong một app, một giao dịch vừa trừ suất có điều kiện vừa ghi đơn mua. Tách ra hai chương trình thì phải tự lo hai ca: hai lần mua chen nhau, và đã trừ suất mà ghi đơn lỗi (mất suất).

</details>

**Ôn lại — Bài 2. Với nhóm nhãn, vì sao đo tốc độ tạo nhãn chưa đủ?**

<details>
<summary>Đáp án</summary>

Thứ cần bảo vệ là màn tra cứu của nhân viên. Tải tạo nhãn chỉ là điều kiện của phép thử. Tạo nhãn nhanh hơn vẫn có thể làm p95 tra cứu vượt 300 ms.

</details>

## 7. Đi sâu

- [[sd-08-tradeoff-strategy]] — so chi phí khi lựa chọn còn gồm mua ngoài hay tự xây.
- [[sre-01-principles-slo]] — chốt cách tính lần thất bại trong một chỉ số chất lượng.
- [[msg-12-schema-registry]] — khi dữ liệu cũ là trở ngại chính để đổi cách hai bên trao đổi.

→ **Bài 40 — Trình bày và bảo vệ quyết định** — người duyệt chỉ có mười phút, giải thích thế nào để họ biết khoản tiền đó mua được điều gì?
