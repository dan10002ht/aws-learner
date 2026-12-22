"""Gate bài course Architecture, khuôn 22/12: gọn, giải thích từ đầu, không lab."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿]")
ALLOWED = {"✓", "✗"}
BOX = re.compile("[┌┐└┘├┤│─]")
SLOP = ["trong thế giới công nghệ", "đóng vai trò then chốt", "hãy cùng khám phá", "không thể phủ nhận", "đóng vai trò quan trọng"]
REQUIRED = ["## 1. Bắt đầu từ ví dụ", "## 2. Ý chính", "## 3. ", "## 4. ", "## 5. Khi nào không dùng",
            "## 6. Tự kiểm", "## 7. Đi sâu"]
MAX_CHARS = 13000
BANNED = [
    (re.compile(r"labs/architecture|npm (run|test)|\bnode --test\b"), "bài không còn lab: bỏ lệnh chạy và đường dẫn lab"),
    (re.compile(r"Dừng lại — đoán trước"), "bỏ hộp đoán trước"),
    (re.compile(r"^\**Chọn \**[A-D]\b", re.M), "không mở phần giải thích bằng đáp án trắc nghiệm"),
]


def slugs():
    src = (ROOT / "web/data/lessons.ts").read_text()
    return set(re.findall(r'slug: "([^"]+)"', src))


def section(raw, head):
    i = raw.find(head)
    if i < 0:
        return ""
    j = raw.find("\n## ", i + 1)
    return raw[i:j if j > 0 else len(raw)]


def check(path, known):
    errs = []
    raw = Path(path).read_text()
    name = Path(path).name
    m = re.match(r"arch-(\d+)-", name)
    text = re.sub(r"<svg.*?</svg>", "", raw, flags=re.S)
    n = len(text)
    if n > MAX_CHARS:
        errs.append(f"độ dài phần chữ {n} > {MAX_CHARS}: cắt phạm vi, đừng nén câu")
    if m and not raw.startswith(f"# Bài {int(m.group(1))} — "):
        errs.append("tiêu đề phải là '# Bài N — ...' khớp số file")
    pos = -1
    for h in REQUIRED:
        i = raw.find(h, pos + 1)
        if i < 0:
            errs.append(f"thiếu mục hoặc sai thứ tự: {h}")
        else:
            pos = i
    if not re.search(r"^### 1\.\d .*là gì", section(raw, "## 1. Bắt đầu từ ví dụ"), flags=re.M):
        errs.append("mục 1 cần một mục con '### 1.x <khái niệm> là gì' định nghĩa bằng lời thường")
    if not re.search(r"^\*\*[^*\n]{20,}\*\*", section(raw, "## 2. Ý chính"), flags=re.M):
        errs.append("mục 2 cần câu in đậm nêu ý chính, đứng đầu một đoạn")
    for rx, msg in BANNED:
        if rx.search(raw):
            errs.append(msg)
    if "Ôn lại" not in raw:
        errs.append("thiếu câu Ôn lại trong Tự kiểm")
    if raw.count("<details>") < 3:
        errs.append("Tự kiểm cần ≥3 khối <details>")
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
    svgs = len(re.findall(r"<svg", raw))
    if svgs < 1:
        errs.append("cần ≥1 hình")
    print(f"{name}: {n} ký tự, {svgs} svg -> {'PASS' if not errs else 'FAIL'}")
    for e in errs:
        print("  -", e)
    return not errs


known = slugs()
ok = all([check(p, known) for p in sys.argv[1:]])
sys.exit(0 if ok else 1)
