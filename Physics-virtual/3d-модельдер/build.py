#!/usr/bin/env python3
"""3D зертхана беттерін жинау.

Әр зертхана қалтасында (мысалы, «1.1-еркін-түсу/») мыналар болады:
  lab.html   — беттің шаблоны
  out.txt    — дайын беттің атауы (Physics-virtual ішінде)
  *.sculta   — аспаптардың Sculta модельдері

Шаблондағы белгілер:
  /*KIT_CSS*/        → _ортақ/kit.css
  //KIT_JS           → _ортақ/kit.js
  "__GLB_ROOM__"     → _ортақ/бөлме.sculta моделі (GLB, base64)
  "__GLB_<АТАУ>__"   → <атау>.sculta моделі (GLB, base64), атауы бас әріппен

Іске қосу:  python3 build.py [қалта ...]
Sculta жолы: SCULTA айнымалысы (әдепкі: npx -y sculta-3d).
"""
import base64, hashlib, os, re, shlex, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.dirname(HERE)
KIT = os.path.join(HERE, "_ортақ")
CACHE = os.path.join(tempfile.gettempdir(), "fizlab-glb-cache")
SCULTA = shlex.split(os.environ.get("SCULTA", "npx -y sculta-3d"))


def glb(path):
    src = open(path, "rb").read()
    os.makedirs(CACHE, exist_ok=True)
    out = os.path.join(CACHE, hashlib.sha1(src).hexdigest() + ".glb")
    if not os.path.exists(out):
        r = subprocess.run(SCULTA + ["eval", "--strict", "--scene", "--out", out, path], capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(out):
            sys.exit(f"Sculta қатесі ({path}):\n{r.stdout}\n{r.stderr}")
    return base64.b64encode(open(out, "rb").read()).decode()


def build(lab):
    d = os.path.join(HERE, lab)
    s = open(os.path.join(d, "lab.html"), encoding="utf-8").read()
    s = s.replace("/*KIT_CSS*/", open(os.path.join(KIT, "kit.css"), encoding="utf-8").read())
    s = s.replace("//KIT_JS", open(os.path.join(KIT, "kit.js"), encoding="utf-8").read())
    if "__GLB_ROOM__" in s:
        s = s.replace('"__GLB_ROOM__"', '"' + glb(os.path.join(KIT, "бөлме.sculta")) + '"')
    for name in re.findall(r'"__GLB_([A-Z0-9_]+)__"', s):
        s = s.replace(f'"__GLB_{name}__"', '"' + glb(os.path.join(d, name.lower() + ".sculta")) + '"')
    out = open(os.path.join(d, "out.txt"), encoding="utf-8").read().strip()
    open(os.path.join(OUT_DIR, out), "w", encoding="utf-8").write(s)
    print(f"✓ {out}  ({len(s) // 1024} КБ)")


if __name__ == "__main__":
    labs = sys.argv[1:] or sorted(x for x in os.listdir(HERE) if os.path.isfile(os.path.join(HERE, x, "lab.html")))
    for lab in labs:
        build(lab.rstrip("/"))
