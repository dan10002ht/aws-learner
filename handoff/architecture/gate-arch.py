import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿]")
ALLOWED = {"⏸", "✓", "✗"}
BOX = re.compile("[┌┐└┘├┤│─]")
SLOP = ["trong thế giới công nghệ", "đóng vai trò then chốt", "hãy cùng khám phá", "không thể phủ nhận", "đóng vai trò quan trọng"]
REQUIRED = ["## 1. Tình huống", "## ⏸ Dừng lại — đoán trước", "## 2. Cơ chế", "## 3. Con số và một phép tính thử",
            "## 4. Thực hành", "## 5. Khi nào không dùng", "## 6. Tự kiểm", "## 7. Đi sâu"]


def slugs():
    src = (ROOT / "web/data/lessons.ts").read_text()
    return set(re.findall(r'slug: "([^"]+)"', src))


def check(path, known):
    errs = []
    raw = Path(path).read_text()
    name = Path(path).name
    m = re.match(r"arch-(\d+)-", name)
    text = re.sub(r"<svg.*?</svg>", "", raw, flags=re.S)
    n = len(text)
    if not 13000 <= n <= 18000:
        errs.append(f"độ dài phần chữ {n} ngoài 13000–18000")
    if m and not raw.startswith(f"# Bài {int(m.group(1))} — "):
        errs.append("tiêu đề phải là '# Bài N — ...' khớp số file")
    pos = -1
    for h in REQUIRED:
        i = raw.find(h)
        if i < 0:
            errs.append(f"thiếu mục: {h}")
        elif i < pos:
            errs.append(f"sai thứ tự mục: {h}")
        else:
            pos = i
    if raw.count("⏸ Dừng lại — đoán trước") < 2:
        errs.append("cần 2 hộp ⏸")
    labels = len(re.findall(r"^> \*\*(Nguồn|Suy luận|Chưa đo)\.\*\*", raw, flags=re.M))
    if labels < 2:
        errs.append(f"cần ≥2 hộp nhãn, có {labels}")
    if "Ôn lại" not in raw:
        errs.append("thiếu câu Ôn lại trong Tự kiểm")
    if raw.count("<details>") < 4:
        errs.append("Tự kiểm/lab cần ≥4 khối <details>")
    bad = sorted({c for c in EMOJI.findall(raw) if c not in ALLOWED})
    if bad:
        errs.append(f"emoji cấm: {' '.join(bad)}")
    if BOX.search(text):
        errs.append("có ký tự khung vẽ")
    low = text.lower()
    for s in SLOP:
        if s in low:
            errs.append(f"câu sáo: {s}")
    for link in set(re.findall(r"\[\[([^\]|]+)", raw)):
        if link not in known:
            errs.append(f"wiki link không có slug: {link}")
    if "chưa chạy thật" in raw:
        errs.append("lab chạy tại máy: output phải là output thật")
    if "labs/architecture/" not in raw:
        errs.append("bài phải trỏ tới labs/architecture/")
    svgs = len(re.findall(r"<svg", raw))
    if svgs < 2:
        errs.append(f"cần ≥2 hình, có {svgs}")
    print(f"{name}: {n} ký tự, {svgs} svg, {labels} nhãn -> {'PASS' if not errs else 'FAIL'}")
    for e in errs:
        print("  -", e)
    return not errs


known = slugs()
ok = all([check(p, known) for p in sys.argv[1:]])
sys.exit(0 if ok else 1)
