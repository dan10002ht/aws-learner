# Thu một kỳ

Nguồn trong ../s1-clean/src/ gồm gateway.ts chép nguyên, pricing.ts chỉ giữ phép tính dùng khi thu, jobs/charge.ts lấy thứ tự tính tiền → gọi cổng → phân nhánh. Lab tách một kỳ đã đến hạn, thay SQLite bằng dữ liệu cố định và thư bằng mảng. Hai nơi gọi, cờ xem thử, lỗi và giao diện bảy tham số là tình huống thêm cho bài, không phải API gốc. Mỗi lượt chạy dùng dữ liệu mới, không lưu trạng thái kỳ, không chống thu lặp. Node từ 22.18, chạy npm run truoc, npm run sau và npm test.
