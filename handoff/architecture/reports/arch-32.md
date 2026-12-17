# Bài 32

Đề nghị OPENINGS.md

| 32 | Bảng câu hỏi bảo mật trước khi mua | Chuỗi cà phê hỏi dùng chung bảng với ai và làm sao rút dữ liệu khi rời dịch vụ |

## Gate và lab

Node v22.23.4, chạy npm run -s theo thứ tự truoc, sau, test, xoa. Đã render và xem 3 PNG nền trắng.

```text
arch-32-multi-tenant.md: 16860 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check (exit 0, không có output)
A / 7 [{"tenant":"A","id":7,"bags":2},{"tenant":"B","id":7,"bags":5}]
A / 7 [{"tenant":"A","id":7,"bags":2}]
A find OK
A resize OK
B find OK
B resize OK
pool: 3 DELETE, 6+1+1 dòng, B còn 8
silo: 1 unlink, B còn 8
```

Bản sao tạm ưu tiên request, sau đó phục hồi và thử count thiếu điều kiện, lần lượt chưa có và đã có case. Trích các dòng chính.

```text
A / 7 [{"tenant":"B","id":7,"bags":5}]
AssertionError [ERR_ASSERTION]: Missing expected exception.
AssertionError [ERR_ASSERTION]: Thiếu ca kiểm tra
2 !== 1
```

Khôi phục đủ bốn dòng OK. Giới hạn là phiên dựng sẵn, SQLite không chạy RLS. Chỉ đo số lệnh xoá trên dữ liệu đang dùng. Mô hình chi phí và bài toán hàng in là giả định, chưa đo thời gian khôi phục hoặc xoá bản sao.

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Silo | each tenant is running a fully siloed stack of resources | [AWS, tr. 4](https://docs.aws.amazon.com/pdfs/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.pdf) |
| Pool | This shared infrastructure approach, which is referred to as a pool model | [AWS, tr. 7](https://docs.aws.amazon.com/pdfs/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.pdf) |
| Bridge | a mix of the silo and pool models | [AWS, tr. 10](https://docs.aws.amazon.com/pdfs/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.pdf) |
| Chủ bảng và ngoại lệ RLS | Table owners normally bypass row security as well | [PostgreSQL, Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) |
| Vai trò đặc quyền | Superusers and roles with the BYPASSRLS attribute always bypass the row security system | [PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) |
