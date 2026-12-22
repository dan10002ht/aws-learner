# Bài 42 — Chuyển app theo từng bước

## 1. Bắt đầu từ ví dụ

### 1.1 Luật thu tiền của tiệm sửa xe

Thợ ghi số lọc dầu lên phiếu. Tiệm tính 50.000 đồng tiền công cộng 30.000 đồng mỗi lọc. Giá báo, số thu và biên nhận phải khớp nhau. Mỗi phiếu chỉ được thu một lần.

### 1.2 Khi nào thu thêm 10.000 đồng là đúng?

1. Thợ mở phiếu hai lọc. App báo 50.000 + 2 × 30.000 = 110.000 đồng.
2. Thu ngân bấm thu. App lại nhân mỗi lọc với 25.000 đồng, nên chỉ thu và ghi 100.000 đồng.
3. Dev đưa hai phép tính ra khỏi phần nhận yêu cầu. Thử lại trên phiếu mới giống hệt, app thu 110.000 đồng.

Nếu chỉ dời phép tính mà số thu lại đổi, ta phải tìm ra nguyên nhân trước khi đi tiếp.

### 1.3 Chuyển app theo từng bước là gì

**Chuyển app theo từng bước là chia việc sửa thành những lần nhỏ, mỗi lần nói trước kết quả nào được phép đổi rồi kiểm lại cả những việc phải giữ nguyên.**

Khi chép sổ, thu ngân cộng từng trang để biết đã chép đủ rồi mới ghi riêng các khoản điều chỉnh. Nếu sửa luôn khi chép, đến lúc lệch tổng chị phải dò lại cả trang.

Một **test** là phép thử so kết quả app trả về với kết quả mong đợi. Mỗi bước dưới đây bắt đầu với một phiếu hai lọc chưa thu.

1. Ghi lại hành vi hiện tại bằng test. Phiếu báo 110.000 đồng, thu 100.000 đồng, mở lại vẫn thấy đã thu 100.000 đồng.
2. Tách hai phép tính thành hai hàm, giữ nguyên từng đơn giá. Test cũ phải qua vì cả ba số đều phải giữ nguyên.
3. Đổi số mong đợi lúc thu và lúc mở lại thành 110.000 đồng theo bảng giá. Kiểm tra rằng bản cũ trượt đúng chỗ ấy rồi cho cả hai nơi dùng chung hàm báo giá.

### 1.4 Refactor khác sửa lỗi thế nào

**Refactor** là đổi cách tổ chức code mà vẫn giữ hành vi quan sát được từ bên ngoài. Bước 2 là refactor, bước 3 là sửa lỗi.

| Refactor | Sửa lỗi |
|---|---|
| So với việc app làm trước khi chuyển code. | So với quy định chủ tiệm đã chốt. |
| Nếu số thu đổi từ 100.000 lên 110.000 đồng, dừng lại tìm nguyên nhân. | Nếu số thu vẫn là 100.000 đồng, lỗi còn nguyên. |

> **Nguồn.** Martin Fowler dùng tiêu chí giữ nguyên hành vi quan sát được trong [định nghĩa refactoring](https://martinfowler.com/bliki/DefinitionOfRefactoring.html).

### 1.5 Câu hỏi của bài này

Nên sửa các lỗi của tiệm theo thứ tự nào? Làm sao biết app ghi đúng dữ liệu và mỗi phần chỉ làm việc được giao?

## 2. Ý chính

**Mỗi lần chuyển code cần có bằng chứng về kết quả phải giữ, kết quả được phép đổi và cách xử lý dữ liệu đã ghi nếu phải quay lại bản trước.**

### 2.1 Đọc lại bằng một yêu cầu khác

Giả sử dev đổi số hiện ra sau khi thu thành 110.000 đồng nhưng vẫn lưu 100.000 đồng. Nếu chỉ kiểm màn hình, đến cuối ngày thu ngân mới thấy sổ lệch 10.000 đồng.

Sau khi thu, hãy mở lại đúng phiếu bằng yêu cầu khác rồi thử thu lần nữa. Biên nhận phải ghi 110.000 đồng và lần thu thứ hai phải bị từ chối.

### 2.2 Tìm một cách sửa vẫn còn sai

Kho đầu ngày có 10 lọc. Thợ ghi **tổng số lọc đang giữ** trên một phiếu chưa thu tiền. Tăng tổng thì lấy thêm phần thiếu, giảm tổng thì trả lại lọc còn nguyên. Nếu thiếu hàng hoặc số lượng âm, app phải từ chối và giữ nguyên cả kho lẫn phiếu.

Thợ lấy hai lọc rồi lưu số 2 hai lần. Trên kệ vẫn còn 8 chiếc. Đổi tab để so số tồn trong sổ, mỗi ô ứng với một lọc.

<ab-toggle data-labels="Mỗi lần lưu trừ cả tổng|Chỉ trừ phần tăng">
<svg viewBox="0 0 480 148" role="img" aria-labelledby="arch42-stock0-t arch42-stock0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch42-stock0-t">Mười lọc dầu sau hai lần lưu tổng hai</title>
<desc id="arch42-stock0-d">Sổ kho ghi sáu lọc, phiếu ghi hai, còn hai chiếc trên kệ bị bỏ sót.</desc>
<defs><marker id="arch42-stock0-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="11" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="31.5" y="75" fill="currentColor">1</text>
<rect x="57" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="77.5" y="75" fill="currentColor">2</text>
<rect x="103" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="123.5" y="75" fill="currentColor">3</text>
<rect x="149" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="169.5" y="75" fill="currentColor">4</text>
<rect x="195" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="215.5" y="75" fill="currentColor">5</text>
<rect x="241" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="261.5" y="75" fill="currentColor">6</text>
<rect x="287" y="47" width="41" height="46" rx="9" fill="#f43f5e" fill-opacity="0.14" stroke="currentColor"/><text x="307.5" y="75" fill="currentColor">7</text>
<rect x="333" y="47" width="41" height="46" rx="9" fill="#f43f5e" fill-opacity="0.14" stroke="currentColor"/><text x="353.5" y="75" fill="currentColor">8</text>
<rect x="379" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="399.5" y="75" fill="currentColor">9</text>
<rect x="425" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="445.5" y="75" fill="currentColor">10</text>

<text x="145" y="28" fill="currentColor">Sổ kho còn 6</text>
<text x="422" y="28" fill="currentColor">Phiếu 2</text>
<text x="240" y="117" fill="currentColor">Lọc 7 và 8 vẫn trên kệ</text>
<text x="240" y="137" fill="currentColor">nhưng sổ kho và phiếu đều không ghi.</text>
</g>
</svg>
<svg viewBox="0 0 480 148" role="img" aria-labelledby="arch42-stock1-t arch42-stock1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch42-stock1-t">Mười lọc dầu sau hai lần lưu tổng hai</title>
<desc id="arch42-stock1-d">Tám lọc trong kho và hai trên phiếu.</desc>
<defs><marker id="arch42-stock1-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="11" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="31.5" y="75" fill="currentColor">1</text>
<rect x="57" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="77.5" y="75" fill="currentColor">2</text>
<rect x="103" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="123.5" y="75" fill="currentColor">3</text>
<rect x="149" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="169.5" y="75" fill="currentColor">4</text>
<rect x="195" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="215.5" y="75" fill="currentColor">5</text>
<rect x="241" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="261.5" y="75" fill="currentColor">6</text>
<rect x="287" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="307.5" y="75" fill="currentColor">7</text>
<rect x="333" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="353.5" y="75" fill="currentColor">8</text>
<rect x="379" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="399.5" y="75" fill="currentColor">9</text>
<rect x="425" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="445.5" y="75" fill="currentColor">10</text>

<text x="192" y="28" fill="currentColor">Sổ kho còn 8</text>
<text x="422" y="28" fill="currentColor">Phiếu 2</text>
<text x="240" y="125" fill="currentColor">Đủ 10 lọc</text>
</g>
</svg>
<ab-note>Sổ thiếu hai lọc vì app trừ hai lần.</ab-note>
<ab-note>Lần sau không cấp thêm, sổ vẫn ghi tám chiếc.</ab-note>
</ab-toggle>

Bỏ qua lần lưu trùng cũng qua được ca này. Nhưng khi tăng từ 2 lên 3, app vẫn trừ cả 3, khiến sổ từ 8 xuống 5 dù chỉ giao thêm một chiếc. Vì thế phải thử cả tăng và giảm.

Giả sử app đã trừ kho nhưng bước ghi phiếu lỗi. Một **giao dịch** gộp hai thay đổi để lưu hết hoặc huỷ hết. Khi ghi phiếu lỗi, app **hoàn tác**, tức là trả kho về số trước lần sửa. Hãy đọc lại ngay trước khi thử lần nữa.

### 2.3 Để máy kiểm cả cách chia việc

Một **module** là phần code phụ trách một nhóm việc. Các hàm nó cho bên khác gọi tạo thành **API công khai**. Ranh giới quy định bên nào được dùng API nào và phần nào phải giữ riêng.

Lễ tân chỉ nhắc lịch còn hiệu lực, nên Nhắc cần dữ liệu từ Lịch. Phần Sửa ở Bài 41 nay gọi là Xưởng, phụ trách phiếu, kho và tiền.

Bài 41 vẽ chiều cấp dữ liệu Lịch → Nhắc. Hình này vẽ chiều `import`, tức là từ tệp dùng sang tệp cung cấp. Nhắc → Lịch chỉ lấy kiểu `Calendar` mô tả cách đọc lịch, không lấy code thực hiện. Các tệp `api.ts` cung cấp hàm công khai. Chỉ Xưởng được dùng công thức nội bộ trong `rules.ts`.

Khi khởi động, `routes.ts` tạo API của Lịch. Khi có yêu cầu lập danh sách, nó truyền API ấy vào Nhắc. Cách truyền sẵn thứ Nhắc cần để Nhắc không phải tự tạo nó gọi là **dependency injection**.

<svg viewBox="0 0 480 276" role="img" aria-labelledby="arch42-mod-t arch42-mod-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch42-mod-t">Chiều phụ thuộc giữa các module</title>
<desc id="arch42-mod-d">Phần nhận yêu cầu dùng ba API. Nhắc phụ thuộc kiểu của Lịch. Chỉ Xưởng sử dụng luật nội bộ.</desc>
<defs><marker id="arch42-mod-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="158" y="7" width="164" height="43" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="33.5" fill="currentColor">routes.ts</text>
<rect x="6" y="108" width="130" height="52" rx="9" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/><text x="71" y="129" fill="currentColor">Nhắc</text><text x="71" y="149" fill="currentColor">api.ts</text>
<rect x="175" y="108" width="130" height="52" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="129" fill="currentColor">Lịch</text><text x="240" y="149" fill="currentColor">api.ts</text>
<rect x="344" y="108" width="130" height="52" rx="9" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/><text x="409" y="129" fill="currentColor">Xưởng</text><text x="409" y="149" fill="currentColor">api.ts</text>
<rect x="344" y="222" width="130" height="44" rx="9" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/><text x="409" y="249" fill="currentColor">rules.ts</text>
<path d="M195 50L71 106" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M240 50V106" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M285 50L409 106" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M71 160V211H240V162" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M409 160V220" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<text x="155" y="235" fill="currentColor">Kiểu Calendar</text>
<text x="373" y="195" fill="currentColor">Nội bộ</text>
</g>
</svg>

**Tích hợp liên tục (CI)** là thường xuyên ghép thay đổi vào bản chung và tự động kiểm tra mỗi lần ghép. Ngoài test hành vi, ta kiểm cả các dòng import để phát hiện Nhắc lấy hàm của Xưởng dù chưa gọi.

Kiểm import không cho biết module đọc bảng nào nếu câu truy vấn cơ sở dữ liệu (SQL) tự ghép tên bảng lúc chạy. Vì thế, hãy cho Nhắc đọc lịch qua API thay vì cấp quyền truy cập bảng.

> **Nguồn.** Neal Ford, Rebecca Parsons và Patrick Kua mô tả cách kiểm một đặc tính kiến trúc bằng tiêu chí khách quan trong [Building Evolutionary Architectures](https://nealford.com/books/buildingevolutionaryarchitectures.html). Chiều gọi trong hình là lựa chọn riêng của tiệm.

## 3. Con số và một phép tính thử

Số liệu lấy từ hai bản mẫu của tác giả. Số dòng chỉ tính mã ứng dụng TypeScript, kể cả dòng trống.

| Chỉ số | Bản đầu | Bản sau |
|---|---:|---:|
| Số tệp ứng dụng | 3 | 7 |
| Tổng số dòng | 90 | 178 |
| Dòng xử lý yêu cầu | 61 | 46 |
| Công thức tính giá | 2 | 1 |
| Lỗi trong năm tình huống ở mục 4 | 5 | 0 |

Phần xử lý yêu cầu giảm 15 dòng. Phần còn lại tăng từ 90 − 61 = 29 lên 178 − 46 = 132 dòng. Tổng cộng app dài thêm 103 − 15 = 88 dòng.

So sổ với số thật trên kệ sau khi ghi 2, 2, 3, 1. Phiếu giữ 1 nên kệ còn 9 chiếc. Bản cũ trừ 2 + 2 + 3 + 1 = 8, sổ chỉ còn 2, thiếu 9 − 2 = 7 chiếc. Bản sau trừ 2 + 0 + 1 − 2 = 1, sổ còn đúng 9.

> **Chưa đo.** Hai bản dùng dữ liệu giả trong bộ nhớ. Chưa đo thời gian chờ khi nhiều thợ cùng ghi hay thời gian quầy gián đoạn khi đổi bản.

## 4. Mô hình hoá từng bước

**Đề bài.** Tiệm muốn ngừng thất thu trước. Thợ không được sửa phiếu đã thu. Mỗi thợ nhận tối đa một xe mỗi giờ tròn, huỷ lịch thì nhả chỗ. Một khách có thể đặt nhiều giờ. App mẫu chỉ lưu dữ liệu trong bộ nhớ, nên tắt app sẽ mất dữ liệu.

| Việc | Năm lỗi của app cũ |
|---|---|
| Đặt chỗ | Hai xe cùng đặt được một thợ lúc 9 giờ |
| Kho | Ghi 2, 2, 3, 1 từ kho 10 thì sổ còn 8, 6, 3, 2 |
| Giá | Hai lọc báo 110.000 nhưng thu và lưu 100.000 đồng |
| Nhắc | Khách hẹn 9 và 10 giờ, huỷ 9 giờ vẫn hiện cả hai |
| Phiếu đã thu | Sửa từ 2 xuống 1 vẫn được, kho từ 8 xuống 7 |

Hãy lập kế hoạch trên giấy.

1. Viết hai test cho việc đang đúng và năm test ghi lại đúng kết quả sai hiện nay. Cả bảy phải qua ở bản đầu và sau khi tách hàm tính giá.
2. Xếp thứ tự sửa, mỗi lượt một lỗi. Ghi kết quả phải đọc lại.
3. Thử thêm rồi bỏ một mũi tên sai ở hình 2.3. Chọn một lượt cần quay lại bản trước và nêu cách xử lý phiếu đã ghi.

<details>
<summary>Gợi ý khi cả bảy test đều qua ở bản đầu</summary>

Kẻ hai cột ghi việc app đang làm và điều tiệm muốn. Mỗi lượt chỉ thay một kỳ vọng rồi kiểm cả bảy ca.

</details>

### Đáp án mẫu

**Hai ca giữ nguyên** là những việc vốn đúng cần kiểm lại sau mỗi lần sửa. Khác thợ hoặc khác giờ vẫn đặt được, huỷ xong đặt lại được. Khi kho còn 8, phiếu mới xin 9 hoặc nhập số âm đều bị từ chối, phiếu vẫn 0 và kho vẫn 8.

**Thứ tự sửa.** Sửa giá trước để ngừng thất thu, rồi chặn sửa phiếu đã thu để giữ số vừa chốt. Lúc này chỉ phiếu còn mở mới được thay đổi số lọc, nên ta sửa phép trừ kho trên các phiếu ấy. Cuối cùng, chặn đặt trùng trước khi sửa Nhắc vì danh sách gọi dựa vào những lịch đã nhận.

| Lượt | Kết quả phải đọc lại |
|---:|---|
| 1. Giá | Báo, thu và biên nhận cùng 110.000 đồng, thu lại bị từ chối |
| 2. Phiếu đã thu | Từ chối sửa, phiếu vẫn 2, kho 8, biên nhận 110.000 đồng |
| 3. Kho | Phiếu lần lượt ghi 2, 2, 3, 1 và kho còn 8, 8, 7, 9 |
| 4. Đặt chỗ | Chỉ xe đầu có lịch. Huỷ lịch đó rồi đặt được xe sau |
| 5. Nhắc | Danh sách chỉ còn đúng mã lịch 10 giờ |

Lượt 4 dùng **chỉ mục duy nhất có điều kiện** (partial unique index). Cơ sở dữ liệu chỉ cấm trùng cặp thợ và giờ trên các lịch còn hiệu lực, nên lịch huỷ không chiếm chỗ.

**Đổi một chi tiết ở lượt 3.** Trong test thứ tám, cố ý làm bước ghi phiếu thất bại sau khi trừ 2 lọc. Đọc ngay phải thấy kho 10, phiếu 0 như ban đầu. Thử lại thành công mới được thấy kho 8, phiếu 2.

**Kiểm ranh giới.** Sau khi chia module, thử ranh giới bằng ba lượt sau.

| Lượt | Thay đổi | Test hành vi | Kiểm ranh giới |
|---|---|---|---|
| 1 | Nhắc chỉ dùng Lịch | 8 ca đạt | Đạt |
| 2 | Nhắc lấy hàm giá nội bộ của Xưởng nhưng chưa gọi | 8 ca vẫn đạt | Chặn vì Nhắc chỉ được dùng Lịch và hàm giá là nội bộ của Xưởng |
| 3 | Bỏ dòng vừa thêm | 8 ca đạt | Đạt lại |

**Quay từ bản sửa kho (lượt 3) về bản chặn sửa phiếu đã thu (lượt 2).** Giả sử bản sửa kho thỉnh thoảng cộng hai lần khi trả lọc. Khởi động lại sẽ xoá dữ liệu trong bộ nhớ. Trước khi dừng app, quầy tạm ngừng ghi và chép lịch, số tồn cùng toàn bộ phiếu ra sổ riêng.

Trước khi đổi bản, thu ngân chốt danh sách phiếu đã thu bằng bản 3, đối chiếu từng mã và số tiền với biên nhận rồi giữ riêng phiếu lệch. Thủ kho kiểm đếm để sửa số tồn bị cộng thừa. Chỉ quay về bản 2 khi đã kiểm tra có thể phục hồi dữ liệu từ sổ. Nếu chưa làm được, quầy tiếp tục dùng sổ giấy. Dù dùng cách nào, quầy không thu lại phiếu đã trả tiền và thủ kho vẫn ghi tay vì bản 2 còn lỗi kho.

### Tự chấm theo thang 12 điểm

Bốn hàng đầu kế thừa Bài 41. Hàng nào thiếu bằng chứng được 0 điểm.

| Tiêu chí | 1 điểm | 2 điểm |
|---|---|---|
| Kịch bản | Có số cần kiểm | Phủ năm lỗi, đổi sang thợ trống để thấy cả hai xe được nhận |
| Luồng công việc | Chỉ có lần cấp đủ | Có cả nhánh từ chối |
| Sơ đồ | Chỉ vẽ các phần | Có chiều cấp dữ liệu và hai mức sơ đồ C4 (ai dùng app, chương trình và kho dữ liệu) |
| Quyết định | Nêu một phương án khác | Hai quyết định có lý do loại phương án khác, cái giá và lúc xét lại |
| Chuyển dần | Chỉ so hai đầu | Có kết quả từng lượt, lần đọc lại và cách lùi |
| Ranh giới | Chỉ có ví dụ đúng | Chỉ ra lần đạt, lần bị chặn và lần đạt lại |

Điểm trên giấy đánh giá kế hoạch. Dù đủ 12 điểm, vẫn phải đối chiếu biên nhận cũ và kiểm kho thực tế trước khi bàn giao quầy.

## 5. Khi nào không dùng

**Chỉ đổi chữ trên nút.** Nếu dữ liệu gửi đi vẫn như cũ, so màn hình và dùng test sẵn có. Tách module không giúp bắt lỗi chính tả.

**Sắp bỏ danh sách gọi tay.** Nếu chỉ màn lễ tân dùng danh sách, sửa cách chọn lịch và giữ test huỷ hẹn. API riêng sẽ sớm bị bỏ.

**App chưa lưu được qua lần khởi động lại.** Hãy tập chuyển trên dữ liệu giả trước. Quay về bản cũ có thể làm mất cả sổ thật.

## 6. Tự kiểm

**1. Vì sao bảy test đều qua ở hai đầu mà vẫn chưa biết lỗi nào đã sửa?**

<details>
<summary>Đáp án</summary>

Năm kỳ vọng đã đổi. Với bảy kỳ vọng cuối, bản đầu phải trượt đúng năm ca và vẫn qua hai ca giữ nguyên.

</details>

**2. Vì sao phải đọc tồn trước khi thử lại lần ghi lỗi?**

<details>
<summary>Đáp án</summary>

Lần sau thành công chỉ cho biết phiếu đã nhận hai lọc. Nếu lần đầu đã trừ kho mà không hoàn tác, kho sẽ còn 6 thay vì 8.

</details>

**3. Vì sao đổi sang gọi API công khai của Xưởng vẫn sai với Nhắc?**

<details>
<summary>Đáp án</summary>

Luật quy định cả ai được gọi lẫn hàm nào được gọi. Nhắc chỉ cần lịch còn hiệu lực, nên không được phụ thuộc Xưởng.

</details>

**Ôn lại — Bài 36. Khi so hai cách tính trên cùng một phiếu, bên nào được ghi tiền?**

<details>
<summary>Đáp án</summary>

Chỉ bên được giao quyền thu. Bên kia nhận cùng dữ kiện và trả số để so, vì cho cả hai cùng ghi có thể khiến một phiếu bị thu hai lần.

</details>

## 7. Đi sâu

- [[sd-27-hotel-reservation]] — Khi một lượt đặt kéo dài nhiều giờ, phải kiểm cả khoảng thời gian bị chiếm.
- [[dst-19-migrations-online-schema]] — Xem cách đổi cấu trúc bảng khi quầy vẫn nhận lịch mới.
- [[ds-21-idempotency]] — Xem cách xử lý lần thử lại khi bên thu tiền chưa trả lời.
