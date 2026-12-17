# Fitness function

Chạy từ gốc repo với Node 22.18 trở lên. Chỉ thao tác trên bản sao tạm.

```bash
work=$(mktemp -d)
cp -R labs/architecture/arch-35-fitness/. "$work/"
cp -R labs/architecture/s1-clean "$work/s1"
cp -R labs/architecture/s2-hexagonal "$work/s2"
cd "$work"
cp baseline.json approved.json
check() { node --disable-warning=ExperimentalWarning ci.ts approved.json; echo "code=$?"; }
check
```

Xem mục 4 trong `lessons/architecture/arch-35-fitness-function.md` để thử từng thay đổi và so với dependency-cruiser. Trong lab, `approved.json` mô phỏng bản được duyệt trước khi sửa. Không tạo lại file này giữa các lượt kiểm.
