"""kaynak/ içindeki dosyaları tek index.html'de birleştirir. Kullanım: python paketle.py"""
import glob, os
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kaynak")
A = os.path.dirname(K)
SIRA = {"GRASS": "cimen", "SAHIN": "sahin", "CLA": "cla", "JETTA": "jetta", "RAPTOR": "f22", "FAIRY": "peri",
        "RACE": "yaris", "CAR": "car", "SOUND": "ses", "NIGHT": "gece", "WEATHER": "hava", "FALCON": "sahinbot",
        "ROBOT": "robot", "LIFE": "hayat"}
oku = lambda p: open(p, encoding="utf-8").read()
h = oku(os.path.join(K, "index.html"))
for ad, f in SIRA.items():
    isaret = f"/*{ad}*/"
    assert isaret in h, isaret
    h = h.replace(isaret, oku(os.path.join(K, f + ".js")), 1)
B = sorted(glob.glob(os.path.join(A, "tokat[0-9].bin")))
h = h.replace("__TOTAL__", str(sum(map(os.path.getsize, B)))).replace("__FILES__", str([os.path.basename(b) for b in B]))
open(os.path.join(A, "index.html"), "w", encoding="utf-8", newline="\n").write(h)
print("index.html hazır,", len(h), "karakter")
