#!/usr/bin/env python3
"""Gate: cấm emoji trang trí trong lessons/. Cho phép ⏸ (hộp đoán trước), ✓ ✗ (ô bảng), ☐ (checklist),
😀 trong cs-01 (ví dụ Unicode). Mũi tên/hình học (▶ ▼ ● ↔) và ký hiệu toán (⌈⌉) không bị tính.
Dùng: python3 tmp/check-emoji.py [path...]  (mặc định lessons/). Exit 1 nếu có vi phạm."""
import re, sys, glob, os
SCAN = re.compile('[\U0001F000-\U0001FAFF☀-➿⬀-⯿⏰-⏿⌚⌛]')
ALLOW = set('⏸✓✗☐')
ALLOW_FILE = {'lessons/cs/cs-01-data-representation.md': set('😀')}
paths = sys.argv[1:] or ['lessons']
files = []
for p in paths:
    files += sorted(glob.glob(os.path.join(p, '**/*.md'), recursive=True)) if os.path.isdir(p) else [p]
bad = 0
for f in files:
    ok = ALLOW | ALLOW_FILE.get(f, set())
    for i, line in enumerate(open(f, encoding='utf-8'), 1):
        hits = [c for c in SCAN.findall(line) if c not in ok]
        if hits:
            bad += 1
            if bad <= 40: print(f'{f}:{i}: {"".join(sorted(set(hits)))}  {line.strip()[:90]}')
print(f'\n{bad} dòng vi phạm trong {len(files)} file' if bad else f'OK: {len(files)} file sạch emoji')
sys.exit(1 if bad else 0)
