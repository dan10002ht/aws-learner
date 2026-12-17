# Bài 33

Đề nghị OPENINGS.md

| 33 | Phỏng vấn với ba ràng buộc | In nhãn cùng lúc xem gói, p95 20 ms, kho đợi hai phút và chỉ một tiến trình nền bổ sung |

## Gate

Đã xem ba PNG render nền trắng. Gate đầu báo 18.713 ký tự, đã cắt đoạn lặp và chạy lại.

```text
arch-33-cac-style-con-lai.md: 17555 ký tự, 3 svg, 5 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check (exit 0, không có output)
```

## Lab

Node v22.23.4, nice -n 15 npm run -s lần lượt truoc, sau, tai. Hai dòng cuối là tai trên bản sao với limit = Infinity rồi khôi phục về 4.

```text
inline n = 100 p95 = 43.60 ms
xong = 20 từ chối = 0 chờ cao nhất = 0
queue n = 100 p95 = 0.69 ms
xong = 20 từ chối = 0 chờ cao nhất = 0
xong = 5 từ chối = 35 chờ cao nhất = 4
xong = 40 từ chối = 0 chờ cao nhất = 39
xong = 5 từ chối = 35 chờ cao nhất = 4
```

Chỉ đo p95 phía client riêng khi có tải CPU trên localhost. Không đo thời hạn hai phút, độ bền, tăng số worker hoặc hiệu năng sản xuất. Worker cùng tiến trình, mất hàng khi tiến trình chết. Số đo phụ thuộc máy và lịch CPU.

## Nguồn và giới hạn

Đọc bản xem trước công khai O’Reilly 2020 chương 13 và 15 qua web, không đọc toàn sách. Trang bài 166 dùng đoạn giới thiệu công khai. Không trích nội dung sau paywall hoặc video. Chia chuyến, chuyển quyền ghi, xử lý mất nút là phương án minh hoạ trong bài, không gán cho tác giả. Các con số trong năm tình huống là giả định.

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Style là họ kiến trúc | An architecture style is a family of architectures that share specific characteristics. | [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/) |
| Hàng đợi nối web và worker | The web front end communicates with the worker through a message queue | [Azure Web-Queue-Worker](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/web-queue-worker) |
| Service-based bản cơ bản | separately deployed remote coarse-grained services, and a monolithic database | [Richards và Ford, chương 13, Topology](https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/ch13.html) |
| SOA dùng lại năng lực | Developers use SOA to reuse services in different systems | [AWS SOA](https://aws.amazon.com/what-is/service-oriented-architecture/) |
| Nghẽn dồn về database | moves the bottleneck down to the database server | [Richards và Ford, chương 15](https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/ch15.html) |
| Space-based | employ caching so as to avoid interaction with the database | [Mark Richards, bài 166](https://www.developertoarchitect.com/lessons/lesson166.html) |
| Hàm theo sự kiện | Run code in response to events | [AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) |

## Sửa sau soát (điều phối)

Ở 160000 vòng, một việc chỉ tốn khoảng 17 ms nên bản làm tại chỗ có lượt dưới 20 ms (13–18 ms), lập luận trước/sau không đứng. Đã nâng viec.ts lên 600000 vòng (khoảng 46 ms một việc). Ba lượt đo: inline 42,24 / 43,60 / 50,73 ms, queue 0,65 / 0,69 / 1,00 ms; tai và hai lần chạy đầy đủ giữ nguyên xong, từ chối, chờ cao nhất.
