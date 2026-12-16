# Danh sách gói

Node ≥ 22.18. Chạy `npm run truoc`, `npm run sau`, `npm test`. SQLite trong bộ nhớ.
Ở bản sao tạm, chạy `patch -p1 < column.patch` rồi `node verify.ts --column` để thêm số kỳ đã bỏ.

`truoc/app/*.ts` và `truoc/adapters/sqlite.ts` chép từ `s2-hexagonal/src`. Chỉ thêm ORDER BY rowid vào all() để cố định thứ tự trên dữ liệu lab. Hai bản dùng chung phần ghi và công thức admin. Không sửa lỗi nghiệp vụ của s2. Đầu vào đo có plan hợp lệ, mỗi gói có sáu kỳ. Bộ đếm, cách làm nóng và lấy hạng trong measure.ts lấy từ arch-02-quality-scenario/measure.ts, thay phần tạo gói, gọi hàm và đối chiếu kết quả.
