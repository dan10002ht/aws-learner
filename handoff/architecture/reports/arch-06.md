# Bài 6

OPENINGS.md đề nghị | 6 | Hai dòng đối soát sau phát hành | Kế toán thấy cùng gói lệch một cent sau bản chỉ dọn code |

Chạy Node 22.23.4 ở labs/architecture/arch-06-refactor, SQLite trong bộ nhớ. node run.ts qua tất cả mốc. Mốc 0 lấy nguyên s0. Mốc 4 lấy job s1, các route vẫn của s0. Ba file giữa là bản đầy đủ để diff, run.ts chép vào thư mục tạm mỗi mốc. sed đếm từ khai báo tới dấu đóng đầu dòng cho 28, 23, 23, 21, 16 dòng.

~~~text
0 app # pass 5 # fail 0
0 characterization # pass 3 # fail 0
1 app # pass 5 # fail 0
1 characterization # pass 3 # fail 0
2 app # pass 5 # fail 0
2 characterization # pass 3 # fail 0
3 app # pass 5 # fail 0
3 characterization # pass 3 # fail 0
4 app # pass 5 # fail 0
4 characterization # pass 3 # fail 0
~~~

node run.ts broken exit 1. Trích output và diff của assert.deepEqual.

~~~text
broken app # pass 5 # fail 0
broken characterization # pass 2 # fail 1
    +     subject: 'Đã thu tiền kỳ 2',
    -     subject: 'Đã thu tiền kỳ 1',
    +     subject: 'Đã thu tiền kỳ 1',
    -     subject: 'Đã thu tiền kỳ 2',
~~~

node run.ts 4 khôi phục bằng bản sao mới, node --test ../s1-clean/test/behavior.test.ts so hai ứng dụng đầy đủ.

~~~text
4 app # pass 5 # fail 0
4 characterization # pass 3 # fail 0
# tests 8
# suites 0
# pass 8
# fail 0
~~~

Gate từng bài, git diff --check exit 0. Đã xem PNG rsvg-convert -b white của sơ đồ mục 2.1 và hai trạng thái ab-toggle mục 3. mr-pattern-scan origin/main không quét file lab, rà tay.

~~~text
arch-06-refactor-an-toan.md: 16824 ký tự, 3 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
~~~

Nguồn đã mở và trích ở tmp/sources/arch-06.md. Giữ hành vi quan sát được theo https://martinfowler.com/bliki/DefinitionOfRefactoring.html, bước nhỏ theo https://refactoring.com/, mô tả thực tế theo https://michaelfeathers.silvrback.com/characterization-testing. Một commit mỗi bước là lựa chọn của bài. Chưa đo thứ tự nhận ở thiết bị, số lần gọi thẻ bị từ chối hay lỗi riêng kỳ 2. Lab gọi thẳng job ở từng mốc, HTTP và bốn kỳ lỗi cùng lượt chỉ kiểm ở hai bản đầy đủ. Lệch tiền mở bài là tình huống giả định, ca phá thật đảo thứ tự biên nhận.
