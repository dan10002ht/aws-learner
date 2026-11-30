import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
meta = json.loads((Path(__file__).parent / "meta.json").read_text())
CHAPTERS = [
    ("hub-ch0", "Chương 0 — Bắt đầu đúng cách", 1, 4, "foundation"),
    ("hub-ch1", "Chương 1 — Identity & quyền", 5, 8, "security"),
    ("hub-ch2", "Chương 2 — Mạng", 9, 11, "network"),
    ("hub-ch3", "Chương 3 — Compute", 12, 15, "compute"),
    ("hub-ch4", "Chương 4 — Dữ liệu", 16, 19, "storage"),
    ("hub-ch5", "Chương 5 — Tích hợp & event", 20, 22, "compute"),
    ("hub-ch6", "Chương 6 — IaC & delivery", 23, 26, "foundation"),
    ("hub-ch7", "Chương 7 — Vận hành", 27, 31, "security"),
    ("hub-ch8", "Chương 8 — Chi phí", 32, 32, "billing"),
    ("hub-ch9", "Chương 9 — Capstone", 33, 34, "compute"),
]


def chapter_of(n):
    return next(c for c in CHAPTERS if c[2] <= n <= c[3])


def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')


files = sorted((ROOT / "lessons/aws-hub").glob("hub-*.md"))
lessons, by_ch = [], {}
for f in files:
    slug = f.stem
    n = int(re.match(r"hub-(\d+)-", slug).group(1))
    title = re.match(r"# Bài \d+ — (.+)", f.read_text().splitlines()[0]).group(1).strip()
    short, desc = meta[slug]
    ch = chapter_of(n)
    by_ch.setdefault(ch[0], []).append(slug)
    lessons.append(
        f'  {{ slug: "{slug}", courseId: "AWS-HUB", title: "{esc(title)}", shortTitle: "{esc(short)}", chapter: "{ch[0]}", order: {n}, available: true,\n'
        f'    description: "{esc(desc)}", file: "aws-hub/{slug}.md" }},'
    )
chapters = [
    f'  {{ id: "{c[0]}", courseId: "AWS-HUB", title: "{c[1]}", lessonSlugs: [{", ".join(json.dumps(s) for s in by_ch[c[0]])}], category: "{c[4]}" }},'
    for c in CHAPTERS if c[0] in by_ch
]
block = "const hubLessons: Lesson[] = [\n" + "\n".join(lessons) + "\n];\nconst hubChapters: Chapter[] = [\n" + "\n".join(chapters) + "\n];\n"
p = ROOT / "web/data/lessons.ts"
s = p.read_text()
s = re.sub(r"const hubLessons: Lesson\[\] = \[.*?\n\];\nconst hubChapters: Chapter\[\] = \[.*?\n\];\n", lambda m: block, s, flags=re.S)
p.write_text(s)
print(f"{len(lessons)} bài, {len(chapters)} chương")
