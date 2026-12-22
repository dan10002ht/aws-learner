# Bài 25 — Aggregate to hay nhỏ

## 1. Bắt đầu từ ví dụ

### 1.1 App và luật cần giữ

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Khách bận thì được bỏ một kỳ, nhưng tiệm đặt một luật:

> Một gói không được bỏ quá 2 kỳ liền nhau.

Luật này nghe đơn giản, nhưng có một điểm quan trọng: muốn biết bỏ kỳ 4 có hợp lệ không, phải nhìn cả kỳ 2, 3, 5, 6 nữa. Chỉ nhìn riêng kỳ 4 thì không trả lời được.

### 1.2 Hai người sửa cùng lúc thì luật dễ bị phá

Giả sử kỳ 3 đã bị bỏ. Cùng một phút:

- Nhân viên mở lịch, thấy chỉ có kỳ 3 bị bỏ, bấm bỏ thêm kỳ 2. Kiểm luật: 2 kỳ liền (2, 3), hợp lệ.
- Khách mở lịch, cũng thấy chỉ có kỳ 3 bị bỏ, bấm bỏ thêm kỳ 4. Kiểm luật: 2 kỳ liền (3, 4), hợp lệ.

Cả hai đều kiểm đúng, nhưng mỗi người kiểm trên lịch mình đọc lúc trước, không biết người kia đang sửa. Lưu xong, kỳ 2, 3, 4 bị bỏ liền nhau. Luật bị phá.

### 1.3 Aggregate là gì

**Aggregate là một nhóm dữ liệu mà app coi như một khối: đọc cả khối, kiểm luật trên cả khối, lưu cả khối, và mỗi lúc chỉ một lần sửa được lưu thành công.**

Có thể hình dung aggregate như một tờ phiếu giấy ghi cả sáu kỳ của gói. Ai muốn sửa phải cầm cả tờ phiếu. Nếu hai người cùng chép tờ phiếu ra để sửa, chỉ người nộp lại trước được chấp nhận. Người nộp sau bị trả về, phải lấy tờ phiếu mới nhất, kiểm luật lại rồi mới nộp.

Trong code, việc "biết ai nộp trước" được làm bằng một **số phiên bản**. Mỗi aggregate có một số đếm, ví dụ đang là 1:

1. Lúc đọc, mỗi người nhớ số phiên bản mình thấy (cả hai đều thấy 1).
2. Lúc lưu, database chỉ chấp nhận nếu số phiên bản vẫn là 1, và tăng nó lên 2.
3. Nhân viên lưu trước: thành công, phiên bản thành 2.
4. Khách lưu sau, vẫn cầm số 1: bị từ chối, app báo "lịch đã thay đổi, mở lại". Khách mở lại sẽ thấy kỳ 2, 3 đã bỏ, và bỏ kỳ 4 bị chặn.

Cách này gọi là khoá lạc quan (optimistic locking, Bài 15). Bài 24 dùng nó để gom cả gói và sáu kỳ vào **một** aggregate, nên ví dụ ở 1.2 không còn phá được luật.

### 1.4 Aggregate khác transaction thế nào

Hai khái niệm này hay bị nhầm vì đều nói về "lưu cùng nhau", nhưng chúng trả lời hai câu hỏi khác nhau.

| | Transaction | Aggregate |
|---|---|---|
| Là gì | Cơ chế của database | Quyết định thiết kế của mình |
| Trả lời câu hỏi | Lần lưu này: hoặc ghi hết, hoặc không ghi gì | Dữ liệu nào phải được kiểm luật và lưu chung với nhau |
| Kéo dài | Vài mili giây, trong một lần lưu | Suốt đời dữ liệu, mỗi lần sửa đều theo ranh giới này |

Transaction một mình không cứu được ví dụ ở mục 1.2. Nhân viên và khách mở lịch từ trước, nghĩ vài giây rồi mới bấm. Lúc bấm, mỗi người lưu trong một transaction riêng, và mỗi transaction đều ghi trọn vẹn. Nhưng hai transaction ghi vào **hai dòng khác nhau** (kỳ 2 và kỳ 4), nên database không thấy chúng đụng nhau. Cả hai thành công, luật vẫn bị phá.

Aggregate sửa chỗ này bằng cách bắt hai lần lưu cùng đụng vào **một chỗ chung**: số phiên bản của gói. Giờ database thấy hai bên tranh nhau, và chỉ một bên thắng.

Tóm lại: aggregate quyết định phải bảo vệ dữ liệu nào chung với nhau, còn transaction là công cụ dùng để lưu nhóm đó cho trọn vẹn. Quy ước thường dùng là **mỗi transaction chỉ sửa một aggregate**.

### 1.5 Câu hỏi của bài này

Gom cả gói vào một aggregate thì an toàn, nhưng có cái giá. Nhân viên bỏ kỳ 1, cùng phút đó khách bỏ kỳ 6. Hai kỳ cách xa nhau, không thể tạo thành 3 kỳ liền. Vậy mà vì dùng chung một số phiên bản, khách vẫn bị báo xung đột và phải làm lại.

Có người đề xuất: cho mỗi kỳ một aggregate riêng, mỗi kỳ một số phiên bản. Bài này trả lời: đề xuất đó được gì, mất gì, và làm sao chọn một aggregate to hay nhỏ cho đúng.

## 2. Ý chính

**Một aggregate phải chứa đủ mọi dữ liệu mà một luật cần kiểm cùng lúc, và không nên chứa thêm gì khác.** Nhỏ hơn mức đó thì luật bị phá mà không ai hay. Lớn hơn mức đó thì người dùng đụng nhau vô cớ.

### 2.1 Aggregate lớn: an toàn nhưng hay đụng nhau

Với aggregate cả gói, cả sáu kỳ dùng chung một số phiên bản (cơ chế ở mục 1.3). Lần lưu của nhân viên đẩy phiên bản gói từ 1 lên 2. Khách vẫn cầm số 1, nên bị từ chối dù chỉ đụng tới kỳ 6. Bấm tab "Từng kỳ" để xem đề xuất kia: kỳ 6 có phiên bản riêng, chưa ai sửa, nên khách lưu được ngay.

<ab-toggle data-labels="Cả gói|Từng kỳ">
<svg viewBox="0 0 480 183" role="img" aria-labelledby="arch25-v0-t arch25-v0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch25-v0-t">Phiên bản chung</title><desc id="arch25-v0-d">Admin ghi kỳ 1 trước, khách ghi kỳ 6 sau. Hai lần ghi kiểm cùng phiên bản gói hoặc hai phiên bản kỳ.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="65" y="22">Admin · kỳ 1</text>
<text x="415" y="22">Khách · kỳ 6</text>
<path d="M65 30 V40 H415 V30 M240 40 V60" stroke="currentColor" fill="none"/><rect x="30" y="60" width="420" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="240" y="82">Phiên bản gói 1 → 2</text>
<rect x="40" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="65" y="116">Bỏ</text>
<rect x="110" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="135" y="116">Chờ</text>
<rect x="180" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="205" y="116">Chờ</text>
<rect x="250" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="275" y="116">Chờ</text>
<rect x="320" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="345" y="116">Chờ</text>
<rect x="390" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="415" y="116">Chờ</text>
<text x="65" y="166">Đã lưu</text>
<text x="415" y="166">Xung đột</text>

</g>
</svg>
<svg viewBox="0 0 480 183" role="img" aria-labelledby="arch25-v1-t arch25-v1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch25-v1-t">Phiên bản riêng</title><desc id="arch25-v1-d">Admin ghi kỳ 1 trước, khách ghi kỳ 6 sau. Hai lần ghi kiểm cùng phiên bản gói hoặc hai phiên bản kỳ.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="65" y="22">Admin · kỳ 1</text>
<text x="415" y="22">Khách · kỳ 6</text>
<path d="M65 30 V60 M415 30 V60" stroke="currentColor"/><rect x="35" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="65" y="82">1 → 2</text>
<rect x="40" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="65" y="116">Bỏ</text>
<rect x="105" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="135" y="82">1</text>
<rect x="110" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="135" y="116">Chờ</text>
<rect x="175" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="205" y="82">1</text>
<rect x="180" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="205" y="116">Chờ</text>
<rect x="245" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="275" y="82">1</text>
<rect x="250" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="275" y="116">Chờ</text>
<rect x="315" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="345" y="82">1</text>
<rect x="320" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="345" y="116">Chờ</text>
<rect x="385" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="415" y="82">1 → 2</text>
<rect x="390" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="415" y="116">Bỏ</text>
<text x="65" y="166">Đã lưu</text>
<text x="415" y="166">Đã lưu</text>

</g>
</svg>
<ab-note>Khách mang phiên bản 1 đến khi gói đã lên 2. Kỳ 6 vẫn chờ giao.</ab-note>
<ab-note>Kỳ 6 còn nguyên phiên bản 1 sau lần ghi của admin nên khách cũng lưu được.</ab-note>
</ab-toggle>


Nếu chỉ nhìn ví dụ này, chia theo kỳ có vẻ tốt hơn hẳn. Vấn đề nằm ở luật.

### 2.2 Aggregate nhỏ: ít đụng nhau nhưng luật có thể bị phá

Quay lại ca ở mục 1.2: kỳ 3 đã bỏ, nhân viên xin bỏ kỳ 2, khách xin bỏ kỳ 4, cùng lúc. Lần này mỗi kỳ là một aggregate riêng, có số phiên bản riêng.

1. Nhân viên và khách cùng đọc lịch, cùng kiểm luật, cả hai đều thấy hợp lệ (như mục 1.2).
2. Nhân viên lưu: chỉ kiểm phiên bản **kỳ 2**. Kỳ 2 chưa ai sửa, thành công.
3. Khách lưu: chỉ kiểm phiên bản **kỳ 4**. Kỳ 4 cũng chưa ai sửa, thành công.

Kết quả: kỳ 2, 3, 4 bị bỏ liền nhau. Luật bị phá, và không có lần lưu nào bị chặn. Lý do: mỗi người kiểm luật trên dữ liệu đã cũ, nhưng lúc lưu chỉ xác nhận đúng dòng mình sửa. Không ai xác nhận rằng kỳ bên cạnh vẫn như lúc mình đọc.

Có một phép thử đơn giản để phát hiện lỗi kiểu này: **xếp hai yêu cầu lần lượt, cái này xong mới tới cái kia.** Nếu làm lần lượt thì người thứ hai chắc chắn bị từ chối, nhưng hệ thống lại cho cả hai cùng thành công, nghĩa là aggregate đã bị chia nhỏ quá.

Vậy chia đôi lịch, mỗi nửa ba kỳ, có được không? Hình dưới vẽ mọi bộ ba kỳ liền nhau có thể vi phạm luật. Đường đứt chia giữa kỳ 3 và 4.

<svg viewBox="0 0 480 223" role="img" aria-labelledby="arch25-window-t arch25-window-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch25-window-t">Bốn bộ ba cần giữ</title><desc id="arch25-window-d">Mỗi hàng là một nhóm ba kỳ liên tiếp. Đường chia giữa kỳ 3 và 4 cắt ngang hai nhóm.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="65" y="23">Kỳ 1</text>
<text x="135" y="23">Kỳ 2</text>
<text x="205" y="23">Kỳ 3</text>
<text x="275" y="23">Kỳ 4</text>
<text x="345" y="23">Kỳ 5</text>
<text x="415" y="23">Kỳ 6</text>
<rect x="33" y="36" width="200" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="65" y="58">1</text>
<text x="135" y="58">2</text>
<text x="205" y="58">3</text>
<rect x="103" y="81" width="204" height="34" rx="8" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/>
<text x="135" y="103">2</text>
<text x="205" y="103">3</text>
<text x="275" y="103">4</text>
<rect x="173" y="126" width="204" height="34" rx="8" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/>
<text x="205" y="148">3</text>
<text x="275" y="148">4</text>
<text x="345" y="148">5</text>
<rect x="247" y="171" width="200" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="275" y="193">4</text>
<text x="345" y="193">5</text>
<text x="415" y="193">6</text>
<path d="M240 6 V219" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>
</g>
</svg>


Hai bộ ba ở giữa (2–3–4 và 3–4–5) vắt qua đường chia. Dời đường chia sang chỗ khác vẫn cắt ít nhất một bộ ba. Muốn chia được, phải có một chỗ ngắt mà nghiệp vụ bảo đảm chuỗi bỏ kỳ không bao giờ nối qua, ví dụ một kỳ đã giao xong thì không bao giờ bỏ được nữa. Một đường kẻ tuỳ ý thì không làm được việc đó. Với luật này, cả sáu kỳ phải nằm chung một aggregate.

### 2.3 Thứ không cần cho luật thì đưa ra ngoài

Giữ cả lịch trong gói không có nghĩa là gom mọi thứ liên quan tới gói vào đó. Đơn giao hàng là ví dụ. Kho đổi vị trí đặt thùng thì không làm yêu cầu bỏ kỳ nào hợp lệ thành sai, nên đơn giao không cần nằm trong aggregate gói. Đơn chỉ cần giữ mã gói và số kỳ để biết nó sinh ra từ đâu; đây gọi là tham chiếu bằng định danh.

Khi hai thứ nằm ở hai aggregate, chúng không được lưu cùng một lần. Sẽ có lúc tiền đã thu mà đơn chưa được tạo. Cách chấp nhận khoảng trễ này gọi là nhất quán sau (eventual consistency): hai bên tạm thời lệch nhau, và có một việc chạy sau để đưa chúng về khớp. Bài 26 xem ai làm việc đó.

> **Nguồn.** Vaughn Vernon, [Effective Aggregate Design, phần I](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf): xác định aggregate từ những luật phải đúng ngay trong một lần lưu, rồi giữ nó nhỏ. [Phần II](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_2.pdf): tham chiếu aggregate khác bằng định danh, dùng nhất quán sau cho phần có thể chờ.

Khi gặp hai thứ và phân vân có nên để chung một aggregate, hỏi ba câu:

| Câu hỏi | Nếu trả lời "có" |
|---|---|
| Hai thao tác cùng thành công có thể tạo ra trạng thái mà luật cấm không? | Phải để chung |
| Người dùng có chấp nhận phần thứ hai xong muộn một lúc không? | Có thể tách, kèm việc đối chiếu chạy sau |
| Hai thứ này có hay bị sửa cùng lúc bởi những người khác nhau không? | Để chung sẽ sinh nhiều xung đột; cân nhắc tách nếu câu 1 cho phép |

## 3. Con số và một phép tính thử

Đếm thử cái giá của aggregate cả gói bằng một mô hình nhỏ. Bốn người cùng đọc một gói, rồi lần lượt lưu, mỗi người bỏ một kỳ khác nhau: kỳ 1, 6, 3, 4. Bốn kỳ này được chọn sao cho bỏ hết vẫn hợp lệ (kỳ 2 và 5 còn ngắt chuỗi), nên mọi xung đột đều là xung đột vô cớ.

| Số người (N) | Xung đột, cả gói | Xung đột, từng kỳ |
|---:|---:|---:|
| 1 | 0/1 | 0/1 |
| 2 | 1/2 | 0/2 |
| 4 | 3/4 | 0/4 |

Với cả gói, người lưu đầu tiên đẩy phiên bản lên 2, nên mọi người sau đều bị từ chối: tỉ lệ xung đột là (N − 1) / N. Với N = 4 là 3/4 = 75%. Ba người bị từ chối phải đọc lại và lưu lại, tổng cộng 4 + 3 = 7 lượt lưu để được 4 lần thành công.

Con số này là trường hợp xấu nhất: cả bốn người đọc đúng cùng một lúc. Ngoài thực tế, hai người sửa cùng một gói trong cùng vài giây là hiếm, nên trước khi tách aggregate vì sợ xung đột, hãy đếm số lỗi xung đột thật trong log.

> **Chưa đo.** Đây là phép đếm trên giấy, chưa đo tải thật, thời gian chờ hay tỉ lệ khách gặp lỗi thực tế.

## 4. Mô hình hoá từng bước

Đi lại ca bốn người ở mục 3 từng lượt một. Cả bốn đọc gói lúc phiên bản gói là 1 và phiên bản mỗi kỳ là 1. Sau đó lần lượt lưu.

**Aggregate cả gói** (một phiên bản chung):

| Lượt | Người bỏ | Cầm phiên bản | Phiên bản gói lúc lưu | Kết quả |
|---:|---|---:|---:|---|
| 1 | kỳ 1 | 1 | 1 | thành công, gói lên 2 |
| 2 | kỳ 6 | 1 | 2 | bị từ chối, đọc lại rồi lưu lại |
| 3 | kỳ 3 | 1 | 2 | bị từ chối, đọc lại rồi lưu lại |
| 4 | kỳ 4 | 1 | 2 | bị từ chối, đọc lại rồi lưu lại |

Ba người bị từ chối, dù bốn yêu cầu bỏ hết vẫn hợp lệ. Luật được giữ, nhưng ta trả bằng ba lần làm lại.

**Aggregate từng kỳ** (mỗi kỳ một phiên bản):

| Lượt | Người bỏ | Kiểm phiên bản của | Kết quả |
|---:|---|---|---|
| 1 | kỳ 1 | kỳ 1 | thành công |
| 2 | kỳ 6 | kỳ 6 | thành công |
| 3 | kỳ 3 | kỳ 3 | thành công |
| 4 | kỳ 4 | kỳ 4 | thành công |

Không ai bị từ chối. Ca này ổn vì kỳ 2 và kỳ 5 vẫn giao, chặn mọi chuỗi ba kỳ.

**Đổi một chi tiết.** Người thứ tư xin bỏ kỳ **2** thay vì kỳ 4. Với aggregate từng kỳ, lượt 4 vẫn chỉ kiểm phiên bản kỳ 2, vẫn thành công. Kết quả: kỳ 1, 2, 3 bị bỏ liền nhau, luật bị phá, không ai bị chặn. Với aggregate cả gói, người thứ tư bị từ chối, đọc lại thấy kỳ 1 và 3 đã bỏ, và bỏ kỳ 2 bị luật chặn.

<details>
<summary>Vì sao lượt 4 thành công mà kết quả vẫn sai?</summary>

Người thứ tư đọc lịch trước khi ai lưu. Trong bản họ đọc, kỳ 1 và 3 vẫn đang chờ giao, nên phép kiểm luật cho qua. Lúc lưu, aggregate từng kỳ chỉ kiểm phiên bản kỳ 2, không thấy kỳ 1 và 3 đã bị người khác bỏ.

</details>

## 5. Khi nào không dùng

**Đừng tách aggregate chỉ vì thấy nhiều câu ghi.** Bản cả gói ghi 7 dòng mỗi lần (một dòng gói, sáu dòng kỳ) dù chỉ một kỳ đổi. Nếu đó là vấn đề, sửa repository để chỉ ghi kỳ đã đổi, vẫn giữ một phiên bản chung. Lượng ghi giảm mà luật vẫn được bảo vệ.

**Đừng gộp chỉ để hiện hai thứ trên một màn hình.** Màn hình cần lịch và trạng thái đơn giao cạnh nhau thì dùng một truy vấn đọc ghép theo mã gói (Bài 17), không cần nhét đơn giao vào aggregate gói.

**Khi đã giữ aggregate lớn, thử lại cho đúng cách.** Lệnh bị xung đột phải đọc lại dữ liệu mới rồi xét lại từ đầu, không gửi lại bản cũ. Nếu thao tác đã gọi ra ngoài (ví dụ đã thu tiền), không chạy lại cả quy trình, vì có thể thu tiền hai lần.

## 6. Tự kiểm

**1. Mô hình ở mục 3 cho tỉ lệ xung đột 75%. Vì sao con số này không nói được tỉ lệ xung đột lúc cao điểm?**

<details>
<summary>Đáp án</summary>

Mô hình cho cả bốn người đọc cùng một gói tại cùng một thời điểm, đó là trường hợp xấu nhất. Ngoài thực tế các yêu cầu rải ra nhiều gói và nhiều thời điểm. Phải đếm xung đột thật trong log.

</details>

**2. Vì sao chia sáu kỳ thành hai nửa, mỗi nửa ba kỳ, vẫn để lọt chuỗi bỏ ba kỳ liền?**

<details>
<summary>Đáp án</summary>

Chuỗi 2–3–4 và 3–4–5 vắt qua đường chia. Mỗi nửa chỉ xác nhận phiên bản của mình, nên không biết nửa kia vừa đổi.

</details>

**3. Đơn giao đã giữ mã gói. Vì sao vẫn cần một việc chạy sau để tìm đơn bị thiếu?**

<details>
<summary>Đáp án</summary>

Mã gói trên đơn chỉ giúp tra ngược khi đơn đã tồn tại. Nếu chương trình dừng ngay sau khi lưu tiền, chưa có đơn nào để tra. Phải đi từ danh sách kỳ đã thu, so với danh sách đơn, để tìm kỳ còn thiếu đơn.

</details>

**Ôn lại — Bài 24. Nếu code bên ngoài sửa được trực tiếp trạng thái một kỳ, luật đặt trong aggregate còn bảo vệ được gì?**

<details>
<summary>Đáp án</summary>

Không còn gì. Luật chỉ chạy khi thay đổi đi qua hàm `skip` của aggregate. Vì vậy snapshot trả ra ngoài phải là bản sao, kể cả các kỳ bên trong, để sửa bản sao không làm đổi aggregate.

</details>

## 7. Đi sâu

- [[ds-06-isolation-vs-consistency]] — mức cô lập nào cho phép hai giao dịch đọc chung dữ liệu rồi ghi hai dòng khác nhau (chính là lỗi ở mục 2.2).
- [[sd-27-hotel-reservation]] — cùng bài toán trên các đêm đặt phòng chồng lấn.
- [[msg-16-cqrs]] — ghép dữ liệu nhiều nơi cho một màn hình mà vẫn giữ đường ghi riêng.

→ **Bài 26 — Domain event và hai loại service** — sau khi gói ghi nhận đã thu tiền, ai báo cho phía giao hàng?
