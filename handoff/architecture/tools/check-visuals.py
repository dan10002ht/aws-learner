#!/usr/bin/env python3
"""Gate cho hình tương tác trong lessons/ (step-flow, auto-anim, ab-toggle, icon sprite).

Dùng: python3 handoff/architecture/tools/check-visuals.py [file_or_dir ...]   (mặc định lessons/)
Exit 1 nếu có lỗi. Kiểm:
  step-flow : data-step là 1..N liên tục; mỗi step có đúng 1 <step-note>; không note thừa;
              không dòng trống bên trong khối (markdown sẽ cắt khối HTML)
  auto-anim : có data-dur > 0; mọi <animate dur> bằng data-dur; keyTimes tăng dần, bắt đầu 0 kết thúc 1,
              số keyTimes = số values
  ab-toggle : số SVG = số nhãn trong data-labels = số <ab-note> (nếu có note)
  icon      : mọi <use href="#aws-..|#ic-.."> có trong web/data/diagramIcons.json (kể cả alias)
  id        : không trùng id trong cùng một file
"""
import glob, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
ICONS = json.load(open(os.path.join(ROOT, "web/data/diagramIcons.json")))
KNOWN = set(ICONS["icons"]) | set(ICONS["aliases"])

def blocks(s, tag):
    return re.findall(rf"<{tag}\b([^>]*)>(.*?)</{tag}>", s, re.S)

def check(path):
    s = open(path, encoding="utf-8").read()
    s = re.sub(r"^(```|~~~).*?^\1", "", s, flags=re.S | re.M)  # id/tag trong code mẫu không tính
    errs = []

    for attrs, body in blocks(s, "step-flow"):
        if re.search(r"\n\s*\n", body):
            errs.append("step-flow: có dòng trống bên trong khối")
        steps = sorted({int(n) for n in re.findall(r'<g data-step="(\d+)"', body)})
        notes = [int(n) for n in re.findall(r'<step-note data-step="(\d+)"', body)]
        if steps != list(range(1, len(steps) + 1)):
            errs.append(f"step-flow: data-step không liên tục {steps}")
        missing = [n for n in steps if notes.count(n) != 1]
        extra = sorted(set(notes) - set(steps))
        if missing:
            errs.append(f"step-flow: step thiếu/trùng note {missing}")
        if extra:
            errs.append(f"step-flow: note không có step {extra}")
        for tag in re.findall(r"<[^>]*data-until=[^>]*>", body):
            st = re.search(r'data-step="(\d+)"', tag)
            un = re.search(r'data-until="(\d+)"', tag)
            if not un or (st and int(un.group(1)) < int(st.group(1))) or (steps and int(un.group(1)) >= max(steps)):
                errs.append(f"step-flow: data-until sai (phải >= data-step và < bước cuối): {tag[:80]}")

    for attrs, body in blocks(s, "auto-anim"):
        m = re.search(r'data-dur="([\d.]+)"', attrs)
        dur = float(m.group(1)) if m else 0
        if not dur:
            errs.append("auto-anim: thiếu data-dur")
        if re.search(r"\n\s*\n", body):
            errs.append("auto-anim: có dòng trống bên trong khối")
        for a in re.findall(r"<animate\b[^>]*>", body):
            d = re.search(r'dur="([\d.]+)s"', a)
            if d and dur and abs(float(d.group(1)) - dur) > 1e-6:
                errs.append(f"auto-anim: animate dur={d.group(1)}s khác data-dur={dur:g}")
            kt = re.search(r'keyTimes="([^"]+)"', a)
            vs = re.search(r'values="([^"]+)"', a)
            if kt:
                ks = [float(x) for x in kt.group(1).split(";")]
                if ks[0] != 0 or abs(ks[-1] - 1) > 1e-9 or any(b < a_ for a_, b in zip(ks, ks[1:])):
                    errs.append(f"auto-anim: keyTimes sai thứ tự/biên ({kt.group(1)[:40]}…)")
                if vs and len(vs.group(1).split(";")) != len(ks):
                    errs.append("auto-anim: số values khác số keyTimes")

    for attrs, body in blocks(s, "ab-toggle"):
        labels = re.search(r'data-labels="([^"]*)"', attrs)
        n_lab = len(labels.group(1).split("|")) if labels else 0
        n_svg = len(re.findall(r"<svg\b", body))
        n_note = len(re.findall(r"<ab-note\b", body))
        if n_svg < 2 or n_lab != n_svg or (n_note and n_note != n_svg):
            errs.append(f"ab-toggle: svg={n_svg} nhãn={n_lab} note={n_note} không khớp")

    for ref in sorted(set(re.findall(r'href="#((?:aws|ic)-[a-z0-9-]+)"', s))):
        if ref not in KNOWN:
            errs.append(f"icon không tồn tại: {ref}")

    ids = re.findall(r'\sid="([^"]+)"', s)
    dups = sorted({i for i in ids if ids.count(i) > 1})
    if dups:
        errs.append(f"id trùng trong file: {dups[:8]}")

    return errs

def main():
    args = sys.argv[1:] or [os.path.join(ROOT, "lessons")]
    files = []
    for a in args:
        files += sorted(glob.glob(os.path.join(a, "**/*.md"), recursive=True)) if os.path.isdir(a) else [a]
    bad = 0
    counts = {"step-flow": 0, "auto-anim": 0, "ab-toggle": 0, "icon": 0}
    for f in files:
        s = open(f, encoding="utf-8").read()
        for t in ("step-flow", "auto-anim", "ab-toggle"):
            counts[t] += s.count(f"<{t}")
        counts["icon"] += len(re.findall(r'href="#(?:aws|ic)-', s))
        errs = check(f)
        if errs:
            bad += 1
            print(os.path.relpath(f, ROOT))
            for e in errs:
                print("   ", e)
    print(f"{len(files)} file, {bad} file lỗi | step-flow {counts['step-flow']}, auto-anim {counts['auto-anim']}, "
          f"ab-toggle {counts['ab-toggle']}, icon dùng {counts['icon']}")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
