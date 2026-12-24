# Зертхана фоны мен жер беттерін есептейді (Blender Cycles, bpy модулі). Сыртқы сурет, модель жоқ: бәрі осы кодтан туады.
#   pip install bpy pillow numpy   (bpy 5.3.1, Python 3.13)
#   python есепте.py s13 ../../7-энергия/фон.webp [ені=1200] [үлгі=16]
#   python есепте.py шөп ../жер/шөп.webp
import importlib, os, sys, tempfile; sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, kit, post
name, out = sys.argv[1], os.path.abspath(sys.argv[2]); width = int(sys.argv[3]) if len(sys.argv) > 3 else 1200; samples = int(sys.argv[4]) if len(sys.argv) > 4 else 16
raw = os.path.join(tempfile.mkdtemp(), "сурет"); kit.reset()
if name[0] == "s" and name[1:].isdigit():
    look = getattr(importlib.import_module("s4"), name)(); mist = list(bpy.context.scene["mist"]) if "mist" in bpy.context.scene else None; blur, exposure = look.pop("blur", 5), look.pop("exposure", 0)
    kit.render(raw, width, samples, exposure, look.pop("look", "AgX - Medium High Contrast")); post.post(raw, out, blur * width / 1600, mist, **look)
else:
    from PIL import Image; import numpy as np
    getattr(importlib.import_module("tex"), name)(); kit.render(raw, 1024, 20, 0, "None"); a = post.rd(raw + ".png")
    if name in ("ағаш", "бетон", "мәрмәр"): a = a * (.86 / np.percentile(a.mean(-1), 90))  # реңін зертхана өзі береді (tint)
    if name == "қар": a = (a * 255 - 170) * 1.55 / 255 + 196 / 255
    side = 768 if name in ("шөп", "дала") else 896; Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).resize((side, side), 3).save(out, quality=52 if side == 768 else 70, method=6)
