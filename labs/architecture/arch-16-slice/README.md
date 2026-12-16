# Bỏ qua một kỳ

Node 22.18+ và Git. Chạy npm run truoc, npm run sau, npm run do và npm test.
Bản tang rút từ bản sao ../s2-hexagonal/src, giữ đường gọi adapters/http.ts → app/subscriptions.ts → app/ports.ts → adapters/sqlite.ts. Tách schema.sql để cả hai cách tính cùng chi phí đổi bảng. Bỏ server, mail và nghiệp vụ khác. Hai bản chạy tuần tự trên SQLite trong bộ nhớ. Không mô phỏng tranh chấp. Slice preview chỉ để thử lệch luật, không đổi trong phép đo. Mỗi thư mục truoc và sau là một mốc độc lập, không đồng bộ các bản sao trong lúc làm bài.
