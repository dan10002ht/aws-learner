import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHAPTERS = [
    ("arch-ch1", "Chương 1 — Nền tảng để ra quyết định", 1, 4, "foundation"),
    ("arch-ch2", "Chương 2 — Thiết kế trong code", 5, 10, "compute"),
    ("arch-ch3", "Chương 3 — Kiến trúc bên trong một ứng dụng", 11, 18, "compute"),
    ("arch-ch4", "Chương 4 — DDD chiến lược", 19, 22, "foundation"),
    ("arch-ch5", "Chương 5 — DDD chiến thuật", 23, 27, "database"),
    ("arch-ch6", "Chương 6 — Kiến trúc ở mức hệ thống", 28, 34, "network"),
    ("arch-ch7", "Chương 7 — Tiến hoá và đánh giá", 35, 40, "security"),
    ("arch-ch8", "Chương 8 — Capstone", 41, 42, "compute"),
]
SHORT = ['Quyết định khó đổi', 'Chất lượng đo được', 'Coupling & cohesion', 'C4 và ADR', 'Clean Code', 'Refactor an toàn', 'SOLID & DI', 'Pattern hành vi', 'Pattern ranh giới', 'Interface module', 'Bốn cách viết nghiệp vụ', 'Layered & MVC', 'Hexagonal, Onion, Clean', 'Dựng hexagonal', 'Repository & UoW', 'Vertical slice', 'CQRS trong code', 'Pipeline & plugin', 'Subdomain', 'Event storming', 'Bounded context', 'Context map & ACL', 'Value object & entity', 'Aggregate & invariant', 'Aggregate to hay nhỏ', 'Domain event & service', 'DDD bao nhiêu là đủ', 'Modular monolith', 'Khi nào tách service', 'Ai sở hữu dữ liệu', 'Contract', 'Multi-tenant', 'Các style còn lại', 'Micro-frontend', 'Fitness function', 'Strangler fig', 'Tách database', 'Đánh giá kiến trúc', 'Chọn kiến trúc', 'Bảo vệ quyết định', 'Capstone: thiết kế lại', 'Capstone: chuyển từng bước']
plan = {}
for line in (ROOT / "handoff/architecture/PLAN.md").read_text().splitlines():
    m = re.match(r"\| (\d+) \| ([^|]+) \| ([^|]+) \|", line)
    if m and 1 <= int(m.group(1)) <= 42 and int(m.group(1)) not in plan:
        scope = re.sub(r"\s*\[→[^\]]*\]", "", m.group(3)).strip()
        plan[int(m.group(1))] = (m.group(2).strip().replace('"', "“", 1).replace('"', "”", 1), scope[0].upper() + scope[1:] + ".")


def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')


lessons, by_ch = [], {}
for f in sorted((ROOT / "lessons/architecture").glob("arch-*.md")):
    slug = f.stem
    n = int(re.match(r"arch-(\d+)-", slug).group(1))
    title = re.match(r"# Bài \d+ — (.+)", f.read_text().splitlines()[0]).group(1).strip()
    _, desc = plan[n]
    short = SHORT[n - 1]
    ch = next(c for c in CHAPTERS if c[2] <= n <= c[3])
    by_ch.setdefault(ch[0], []).append(slug)
    lessons.append(
        f'  {{ slug: "{slug}", courseId: "ARCHITECTURE", title: "{esc(title)}", shortTitle: "{esc(short)}", chapter: "{ch[0]}", order: {n}, available: true,\n'
        f'    description: "{esc(desc)}", file: "architecture/{slug}.md" }},'
    )
chapters = [
    f'  {{ id: "{c[0]}", courseId: "ARCHITECTURE", title: "{c[1]}", lessonSlugs: [{", ".join(json.dumps(s) for s in by_ch[c[0]])}], category: "{c[4]}" }},'
    for c in CHAPTERS if c[0] in by_ch
]
block = ("// =====================================================================\n// ARCHITECTURE — Software Architecture (knowledge, architecture)\n"
         "// =====================================================================\nconst archLessons: Lesson[] = [\n" + "\n".join(lessons)
         + "\n];\nconst archChapters: Chapter[] = [\n" + "\n".join(chapters) + "\n];\n")
p = ROOT / "web/data/lessons.ts"
s = p.read_text()
pat = r"// =+\n// ARCHITECTURE — .*?\nconst archChapters: Chapter\[\] = \[.*?\n\];\n"
if re.search(pat, s, flags=re.S):
    s = re.sub(pat, lambda m: block, s, flags=re.S)
else:
    s = s.replace("export const lessons: Lesson[] = [", block + "export const lessons: Lesson[] = [", 1)
    s = s.replace("...netLessons];", "...netLessons, ...archLessons];", 1).replace("...netChapters];", "...netChapters, ...archChapters];", 1)
p.write_text(s)
print(f"{len(lessons)} bài, {len(chapters)} chương")
