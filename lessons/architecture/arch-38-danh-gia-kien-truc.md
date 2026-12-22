# Bài 38 — Đánh giá kiến trúc

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm vừa làm thêm một bản có kho chạy riêng

Tiệm cà phê bán **gói đăng ký** gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Đến hạn, tiệm thu tiền của kỳ đó. Mỗi kỳ thu thành công phải có đúng một đơn giao hàng trước giờ xe chạy. Mỗi sáng app chạy một **đợt thu**: đi lần lượt qua các gói đến hạn, thu tiền, ghi kỳ đã trả tiền vào lịch rồi nhờ kho mở đơn. Trên danh sách của nhân viên, ngày giao tới là ngày của kỳ đầu tiên còn chờ thu; gói đã huỷ thì ô này để trống.

App có ba phần: phần quản lý gói giữ **lịch** (ngày và trạng thái từng kỳ), bên thu tiền, và kho mở đơn giao. Nhóm đang có hai bản. Ở **bản chung**, kho là một **module**, tức một nhóm code phụ trách một việc, nằm cùng chương trình với hai phần kia. Ở **bản tách**, kho là một **service**: một chương trình chạy riêng, được **phát hành** riêng (đưa phiên bản mới vào dùng mà không cần phát hành phần khác), và nhận yêu cầu qua mạng (Bài 29).

Tiệm đang lo ba việc: nhân viên đọc đúng ngày giao tới, mỗi kỳ đã thu có đơn trước giờ xe chạy, và kịp đổi luật huỷ vào tháng sau. Theo luật hiện nay, kỳ thu lỗi được ghi là "thu lỗi", không còn chờ thu; lỗi lần thứ ba thì huỷ gói cùng các kỳ còn chờ. Luật mới huỷ luôn cả kỳ thu lỗi.

### 1.2 Ba người, ba cảm giác

Trưởng nhóm hỏi "có nên chuyển sang bản tách không?" và nhận ba câu trả lời.

1. Trưởng nhóm kho thấy yên tâm hơn, vì giờ có thể khởi động lại service kho mà không dừng cả app.
2. **Người trực**, tức người nhận cảnh báo và xử lý khi app hỏng, thấy bất an vì phải trông hai chương trình thay vì một.
3. Lập trình viên mở danh sách gói vài lần ở cả hai bản, thấy nhanh như nhau, nên kết luận tách không tốn gì.

Cả ba đều nói thật, nhưng mỗi người nhìn một việc khác và không ai đưa ra thứ người khác kiểm lại được. Trưởng nhóm còn một buổi chiều. Nên dùng nó để làm gì?

### 1.3 Đánh giá kiến trúc là gì

**Đánh giá kiến trúc là lấy từng tình huống mà tiệm quan tâm, lần theo đường đi của nó trong hệ thống tới quyết định thiết kế chi phối kết quả, rồi ghi lại chỗ nào đã có bằng chứng và chỗ nào còn rủi ro.**

"Tình huống" ở đây là một **kịch bản chất lượng** (Bài 2): một câu ghi rõ việc gì xảy ra, trong điều kiện nào, app phải đáp lại ra sao và đo thế nào thì tính là đạt. Ví dụ: "Có 1.000 gói vừa tạo, chưa thu kỳ nào, trong đó một gói vừa huỷ. Mở danh sách 100 lần; cả 100 lần phải trả đúng ngày giao tới của từng gói, và ít nhất 95 lần xong trong 5 mili giây (ms)."

Hình dung người kiểm định một ngôi nhà. Họ không hỏi "nhà có tốt không". Họ hỏi "mưa to hai giờ thì tầng hầm có ngập không", rồi lần theo đường nước từ mái xuống ống thoát để tìm chỗ quyết định câu trả lời.

Một buổi đánh giá đi qua bốn bước.

1. Ghi mục tiêu của tiệm bằng lời của người dùng, không bằng tên công nghệ. "Có hai service" là một phương án, chưa phải mục tiêu.
2. Viết mỗi mục tiêu thành một vài kịch bản chất lượng, rồi xếp thứ tự theo hậu quả nếu trượt.
3. Với từng kịch bản, vẽ đường đi qua code: hàm nào gọi hàm nào, dữ liệu đọc ở đâu, chỗ nào đi qua mạng.
4. Ghi kết quả thành những câu người khác kiểm lại được.

### 1.4 Đánh giá kiến trúc khác kiểm thử thế nào

| | Kiểm thử (test) | Đánh giá kiến trúc |
|---|---|---|
| Hỏi | Hàm này có trả đúng kết quả không? | Quyết định nào chi phối kết quả của tình huống quan trọng? |
| Đầu ra | Đạt hoặc trượt | Danh sách rủi ro, mỗi rủi ro có bằng chứng và người kiểm tiếp |
| Khi nào làm | Mỗi lần sửa code | Trước một quyết định lớn, hoặc khi mục tiêu đổi |

### 1.5 Câu hỏi của bài này

Phép đo của lập trình viên có trả lời được câu hỏi về việc tách kho không? Nếu không, buổi chiều nên đo gì, và ghi kết quả thế nào để người khác kiểm lại được?

## 2. Ý chính

**Đánh giá kiến trúc không chấm điểm phương án; nó nối từng kịch bản quan trọng với quyết định thiết kế chi phối kịch bản đó, rồi ghi ra rủi ro kèm bằng chứng.** Một phép đo không đi qua chỗ hai phương án khác nhau thì không nói được gì về lựa chọn giữa chúng.

### 2.1 Vẽ đường đi trước khi bấm giờ

Bấm qua hai tab. Đường trên là mở danh sách, đọc lịch trong cùng chương trình ở cả hai bản. Đường dưới là thu một kỳ rồi nhờ kho mở đơn. Chỉ đường dưới đổi khi tách kho, từ gọi hàm thành gọi qua mạng.

<ab-toggle data-labels="Bản chung|Bản tách">
<svg viewBox="0 0 476 212" role="img" aria-labelledby="arch38-s4-t arch38-s4-d" style="width:100%;max-width:476px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch38-s4-t">Đường mở danh sách và đường thu một kỳ ở bản chung</title>
<desc id="arch38-s4-d">Danh sách đọc lịch trong cùng chương trình. Sau khi thu, phần quản lý gói gọi hàm của kho trong cùng chương trình.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<defs><marker id="arch38-tip4" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<rect x="8" y="9" width="460" height="190" rx="14" fill="#3b82f6" fill-opacity="0.13" stroke="currentColor"/>
<text x="132" y="33">Một chương trình</text>
<rect x="23" y="52" width="106" height="39" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="76">Danh sách</text>
<rect x="23" y="127" width="106" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="152">Thu một kỳ</text>
<path d="M129 71H177" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip4)"/>
<path d="M129 139L183 94" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip4)"/>
<path d="M129 152H347" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip4)"/>
<ellipse cx="214" cy="72" rx="36" ry="27" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="214" y="77">Lịch</text>
<text x="261" y="142">gọi hàm</text>
<rect x="348" y="132" width="102" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="399" y="157">Kho</text>
</g>
</svg>
<svg viewBox="0 0 476 212" role="img" aria-labelledby="arch38-s5-t arch38-s5-d" style="width:100%;max-width:476px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch38-s5-t">Đường mở danh sách và đường thu một kỳ ở bản tách</title>
<desc id="arch38-s5-d">Danh sách vẫn đọc lịch trong chương trình chính. Sau khi thu, yêu cầu mở đơn đi qua mạng sang service kho.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<defs><marker id="arch38-tip5" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<rect x="8" y="9" width="250" height="190" rx="14" fill="#3b82f6" fill-opacity="0.13" stroke="currentColor"/>
<rect x="331" y="9" width="137" height="190" rx="14" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="132" y="33">Chương trình chính</text>
<text x="398" y="33">Service kho</text>
<rect x="23" y="52" width="106" height="39" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="76">Danh sách</text>
<rect x="23" y="127" width="106" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="152">Thu một kỳ</text>
<path d="M129 71H177" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip5)"/>
<path d="M129 139L183 94" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip5)"/>
<path d="M129 152H347" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip5)"/>
<ellipse cx="214" cy="72" rx="36" ry="27" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="214" y="77">Lịch</text>
<text x="295" y="142" font-size="13">qua mạng</text>
<rect x="348" y="132" width="102" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="399" y="157">Kho</text>
</g>
</svg>
<ab-note>Cùng chương trình, mở đơn vẫn có thể lỗi sau khi lịch đã ghi.</ab-note>
<ab-note>Kho dừng thì đứt đường dưới; đường trên không đi qua kho.</ab-note>
</ab-toggle>

Vì đường mở danh sách không đi qua kho, phép đo của lập trình viên chỉ cho thấy bản tách không làm hỏng kịch bản danh sách, chưa nói gì về lợi ích của việc tách. Muốn trả lời trưởng nhóm kho và người trực, phải dựng tình huống trên đường dưới, ví dụ dừng kho đúng lúc vừa thu tiền kỳ 2 của khách tên Lan.

### 2.2 Bốn thứ cần ghi khi đi theo đường

Cách làm trong bài rút gọn từ ATAM (Architecture Tradeoff Analysis Method), phương pháp đánh giá kiến trúc của Viện Kỹ nghệ Phần mềm (SEI). ATAM gọi tên bốn loại phát hiện.

- **Điểm nhạy** là chỗ mà đổi một chi tiết thiết kế làm kết quả của một kịch bản đổi hẳn. Câu truy vấn tìm ngày giao tới chỉ lấy kỳ đang chờ thu; bỏ điều kiện đó thì gói đã huỷ hiện ngày của một kỳ đã huỷ.
- **Điểm đánh đổi** là chỗ nhạy với hai kịch bản cùng lúc, nhưng kéo chúng về hai phía. Thời gian chờ kho trả lời là ví dụ: chờ lâu hơn thì nhiều yêu cầu chậm vẫn kịp nhận xác nhận, nhưng đợt thu buổi sáng xử lý từng gói nối tiếp nhau, nên mỗi lần chờ cộng thêm vào cả đợt.
- **Rủi ro** là một quyết định hoặc một chỗ còn bỏ ngỏ có thể làm một kịch bản cụ thể trượt. "Rủi ro mạng" chưa phải rủi ro theo nghĩa này, vì nó không cho ai biết nên kiểm kỳ nào.
- **Không rủi ro** (non-risk) là quyết định đã có bằng chứng để yên tâm, trong đúng điều kiện đã thử.

> **Nguồn.** [Software Engineering Institute, Architecture Tradeoff Analysis Method Collection](https://www.sei.cmu.edu/library/architecture-tradeoff-analysis-method-collection/) mô tả ATAM đủ chín bước, có nhóm đánh giá, người ra quyết định và những bên chịu ảnh hưởng cùng xếp ưu tiên kịch bản. Bài này rút gọn cho một nhóm làm trong một buổi.

ATAM còn nối mỗi mục tiêu với kịch bản của nó thành một cây gọi là **cây tiện ích** (utility tree). Với tiệm, mục tiêu "giữ lời hẹn giao" có kịch bản "mở đơn lỗi ngay sau khi thu tiền"; mục tiêu "kịp đổi luật huỷ" có kịch bản "sửa luật huỷ trong 30 phút". Kịch bản không treo được dưới mục tiêu nào thì bỏ khỏi buổi chiều.

### 2.3 Viết kết quả để người khác bác lại được

Câu "hệ thống có thể gặp sự cố" không ai kiểm được. Viết lại thành: "Khi kho dừng và yêu cầu mở đơn thất bại cả khi đã gửi lại, kỳ 2 của Lan đã được ghi là đã trả tiền, nên đợt thu sau, vốn chỉ tìm kỳ chưa trả tiền, bỏ qua nó. Kho thiếu đơn tới khi có người **đối soát**, tức so danh sách kỳ đã thu với danh sách đơn để tìm kỳ thiếu."

## 3. Con số và một phép tính thử

Trên code mẫu của khoá, bản tách gửi yêu cầu mở đơn với **hẹn giờ** 200 ms mỗi lần, nghĩa là sau 200 ms chưa có trả lời thì coi như lỗi. Lỗi thì nghỉ 20 ms rồi gửi lại, tối đa hai lần gửi.

<svg viewBox="0 0 464 171" role="img" aria-labelledby="arch38-wait-t arch38-wait-d" style="width:100%;max-width:464px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch38-wait-t">Hai lần chờ khi kho không trả lời</title>
<desc id="arch38-wait-d">Trục thời gian tính bằng mili giây. Hai đoạn chờ 200 ms cách nhau 20 ms nghỉ.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="232" y="24">Nếu cả hai lần gửi đều hết hẹn giờ</text>
<rect x="22" y="44" width="200" height="42" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<rect x="242" y="44" width="200" height="42" rx="5" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="122" y="70">Lần đầu · 200 ms</text><text x="342" y="70">Gửi lại · 200 ms</text>
<path d="M22 96H442 M22 90V102 M222 90V102 M242 90V102 M442 90V102 M232 52V132" stroke="currentColor" fill="none"/>
<text x="22" y="120">0</text><text x="205" y="120">200</text><text x="259" y="120">220</text><text x="432" y="120">420</text>
<text x="232" y="151">Nghỉ 20 ms</text>
</g>
</svg>

Nếu cả hai lần đều chờ đến hết hạn, tổng là 200 + 20 + 200 = 420 ms. Tăng hẹn giờ lên 350 ms thì tổng thành 350 + 20 + 350 = 720 ms, thêm 300 ms trước khi bỏ cuộc. Đây là một vế của điểm đánh đổi ở mục 2.2; vế tỉ lệ xác nhận thì phải đo.

Cũng đừng nhân 420 ms với 1.000 gói: trên code mẫu, lỗi mở đơn làm cả đợt thu dừng ở gói đó, nên xấu nhất là "dừng sớm".

Bảng dưới đo trên code mẫu của khoá, cùng một máy, mỗi bản chạy 10 lượt khởi động (bỏ, không tính) rồi đo 100 lượt. **p95** là thời gian của lượt thứ 95 khi xếp 100 lượt từ nhanh đến chậm, tức 95% số lượt nhanh hơn hoặc bằng mức này.

| Kịch bản | Bản chung | Bản tách |
|---|---:|---:|
| Thu một kỳ, p95 | 0,103 ms | 1,432 ms |
| Mở danh sách 1.000 gói, p95 | 1,371 ms | 1,531 ms |
| Lượt mở danh sách xong trong 5 ms | 100/100 | 100/100 |

Thu một kỳ chậm thêm 1,432 − 0,103 = 1,329 ms ở p95. Bản chung giữ đơn trong database đặt trong bộ nhớ, còn bản tách ghi đơn xuống tệp, nên 1,329 ms gồm cả phần ghi tệp chứ không chỉ chặng mạng. Mở danh sách đạt ngưỡng ở cả hai bản, đúng như hình ở mục 2.1 cho thấy.

> **Chưa đo.** Thời gian người trực bù đơn thiếu, thời gian sửa luật huỷ, số giờ tiết kiệm khi phát hành kho riêng. Muốn dùng lợi ích nào để duyệt tách thì phải đo lợi ích đó.

## 4. Mô hình hoá từng bước

Cuối buổi chiều, nhóm điền biên bản, mỗi hàng một kịch bản. Bản tách có sẵn một **lệnh bù**: tìm các kỳ đã thu mà chưa có đơn rồi gửi lại yêu cầu mở đơn, nhưng vẫn cần người chạy.

| Kịch bản | Bản chung | Bản tách | Ghi là |
|---|---|---|---|
| Danh sách 1.000 gói vừa tạo, một gói vừa huỷ | 100/100 đúng | 100/100 đúng | Không rủi ro trong bộ dữ liệu này |
| 95/100 lượt mở danh sách trong 5 ms | Đạt | Đạt | Không giúp chọn |
| Sửa luật huỷ | Sửa 1 điều kiện, 1 kỳ vọng test | Như bản chung | Chưa thấy tách giúp sửa nhanh hơn |
| Mở đơn lỗi ngay sau khi thu tiền | Thiếu đơn, các gói sau chưa được thu, đợt sau không bù | Thiếu đơn, các gói sau chưa được thu, có lệnh bù | Rủi ro chung của cả hai |
| Kho ghi đơn xong nhưng mất phản hồi | Không có chặng mạng | Gửi hai lần, kho giữ một đơn | Không rủi ro về trùng đơn |

Hàng cuối ghi "không rủi ro" vì ở bản tách, bảng đơn của service kho buộc mỗi cặp mã gói và số kỳ chỉ có một đơn (ràng buộc duy nhất), và phép thử cắt phản hồi sau khi ghi cho thấy lần gửi thứ hai không tạo đơn mới. Nếu tiệm cho chia một kỳ thành hai thùng, phải mở lại kết luận này.

Kết luận: giữ bản chung trong đợt này, vì lợi ích khởi động lại kho riêng chưa ai đo. Dù chọn bản nào, người trực vẫn phải thử bù đơn thiếu và đo thời gian bù so với giờ xe chạy.

**Đổi một chi tiết.** Ai đó bỏ điều kiện "chỉ lấy kỳ đang chờ thu" khỏi câu truy vấn ngày giao tới. Chạy lại kịch bản danh sách trên code mẫu: thời gian vẫn đạt ngưỡng, nhưng 100/100 lượt trả ngày sai. Nếu biên bản chỉ ghi p95, lỗi này lọt qua. Vì thế kịch bản phải ghi cả "đúng ngày" lẫn "đủ nhanh".

<details>
<summary>100 lượt sai đó thuộc về bao nhiêu gói?</summary>

Một gói, chính là gói vừa huỷ. Câu truy vấn xếp kỳ theo số thứ tự và lấy kỳ đầu tiên; bỏ điều kiện lọc thì nó lấy kỳ 1 dù kỳ 1 đã huỷ. 999 gói còn lại vẫn đúng vì bộ dữ liệu thử toàn gói vừa tạo, kỳ 1 của chúng đang chờ thu; nếu có gói đã thu kỳ 1, lỗi sẽ lan ra cả những gói đó. Do đó nên giữ kịch bản này làm phép thử chạy lại sau mỗi lần sửa câu truy vấn.

</details>

## 5. Khi nào không dùng

**Thay đổi nhỏ, hoàn tác ngay được.** Dấu hiệu: chỉ sửa câu chữ trong thư gửi khách, đường gửi và người nhận giữ nguyên. Cách đơn giản hơn: một test so nội dung và một người duyệt mẫu thư. Lý do: sai thì hoàn tác ngay, không cần cả nhóm xếp lại ưu tiên.

**Đã có lỗi tái hiện được.** Dấu hiệu: có sẵn dữ liệu làm danh sách trả sai ngày trên bản đang chạy. Cách đơn giản hơn: sửa điều kiện lọc và thêm test. Lý do: lỗi đã có luật đúng rõ ràng, so nhiều phương án không phân xử thêm được gì.

**Hai sơ đồ chỉ khác tên.** Dấu hiệu: chưa ai mô tả được phần nào gọi phần nào, phần nào ghi bảng nào. Cách đơn giản hơn: vẽ một lần chạy thành công và một lần chạy lỗi trước. Lý do: chưa chỉ ra quyết định nào khác nhau thì bảng điểm chỉ phản ánh sở thích người chấm.

## 6. Tự kiểm

**1. Vì sao p95 mở danh sách gần bằng nhau chưa nói được tách kho có ích hay không?**

<details>
<summary>Đáp án</summary>

Đường mở danh sách không đi qua kho, nên nó không chạm vào chỗ hai bản khác nhau. Lợi ích được hứa là khởi động lại kho riêng; phải đo trên đường thu một kỳ, ví dụ khởi động lại kho giữa đợt thu rồi xem mọi kỳ đã thu có đơn trước giờ xe chạy không.

</details>

**2. Vì sao thời gian chờ kho là điểm đánh đổi chứ không chỉ là điểm nhạy?**

<details>
<summary>Đáp án</summary>

Nó ảnh hưởng hai kịch bản theo hai hướng ngược nhau. Chờ lâu hơn thì nhiều yêu cầu chậm kịp xác nhận hơn, nhưng đợt thu chạy nối tiếp nên mỗi lần chờ kéo dài cả đợt. Cần đo cả tỉ lệ xác nhận lẫn thời gian của cả đợt rồi mới chọn số.

</details>

**3. Vì sao hàng "không rủi ro về trùng đơn" phải ghi kèm điều kiện đã thử?**

<details>
<summary>Đáp án</summary>

Kết luận dựa trên ràng buộc mỗi cặp mã gói và số kỳ chỉ có một đơn, và mới thử ca mất phản hồi sau khi kho đã ghi. Nếu tiệm cho một kỳ có hai thùng, hoặc mất kết nối trước khi ghi, bằng chứng cũ không còn dùng được.

</details>

**Ôn lại — Bài 2. Xếp 100 lượt từ nhanh đến chậm, có sáu lượt vượt 5 ms. p95 có đạt mốc 5 ms không?**

<details>
<summary>Đáp án</summary>

Không. Chỉ 94 lượt nằm trong 5 ms, nên lượt thứ 95 đã vượt mốc. Vẫn phải đếm số dòng trả về, vì một lượt thiếu dữ liệu có thể trả rất nhanh.

</details>

## 7. Đi sâu

- [[sre-01-principles-slo]] — chuyển hạn mà người dùng chấp nhận thành mục tiêu vận hành đo được.
- [[sre-05-reliability-patterns]] — thiết kế phép thử mất phản hồi và chọn giới hạn gửi lại.
- [[be-05-testing]] — chọn phép kiểm độc lập để làm bằng chứng cho buổi đánh giá.
- [[sd-08-tradeoff-strategy]] — giải thích chi phí của một phương án với người ra quyết định.

→ **Bài 39 — Chọn kiến trúc** — nếu đổi đội ngũ, nghiệp vụ và tải, bằng chứng nào đủ để chọn giữ chung hay tách riêng?
