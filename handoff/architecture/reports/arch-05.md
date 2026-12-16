# Bài 5

OPENINGS.md đề nghị | 5 | Hai nhận xét cùng một lượt review | Một người chê hàm thu tiền dài, người kia chỉ ba công thức trước đợt giảm theo số túi |

Node 22.23.4, DB_FILE=:memory:, node --test test/*.ts tại s0 và s1. Kết quả lần lượt là # pass 5 và # pass 13. wc -l file 33 → 53, sed từ khai báo tới dấu đóng 28 → 16. Đã chạy merge.ts trong thư mục tạm rồi node --test "$dir/s1-clean/test/behavior.test.ts" (exit 1), chép trả pricing.ts và chạy lại (exit 0).

~~~text
    not ok 3 - hai màn hình, N+1, thu nhiều kỳ theo thứ tự và chạy lại
      expected: '14.17'
      actual: '14.18'
    not ok 5 - thử lại thành công sau khi thay thẻ
    not ok 7 - ghi kỳ thất bại sau khi thu tiền, chạy lại thu trùng
not ok 1 - s1 giữ hành vi HTTP, SQLite, mail và thanh toán của s0
# pass 4
# fail 4

# pass 8
# fail 0

18.9 1889 1889
14.174999999999999 1417 1417
~~~

Hai dòng cuối từ node arch-05-smell/read.ts. Số lần mở định nghĩa khác 0 và 3, cùng file. Hai hình tĩnh mục 2.2 và 2.3 đã render rsvg-convert -b white và xem PNG, sửa cạnh đè nhãn.

~~~text
arch-05-clean-code-smell.md: 16396 ký tự, 2 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
~~~

git diff --check exit 0. mr-pattern-scan origin/main không xét các file lab, rà tay. Nguồn và trích nguyên văn trong tmp/sources/arch-05.md. Fowler phân biệt dấu hiệu và vấn đề (https://martinfowler.com/bliki/CodeSmell.html), thiên về hàm ngắn theo ý định (https://martinfowler.com/bliki/FunctionLength.html). Ousterhout nhấn mạnh công hiểu phối hợp ở §9.8 (https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf#page=14). Không suy từ sách Clean Code. Chưa biết tần suất đổi thực hay quy tắc làm tròn đúng của cửa hàng. Xếp hạng dựa trên kịch bản giả định.
