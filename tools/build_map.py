"""OpenStreetMap (Overpass JSON) fayllaridan public/models/tashkent.json yasaydi.
Ishlatish: python tools/build_map.py <osm_papka>   (admin, roads, water, metro, buildings .json)
Koordinata: metr, markaz LAT0/LON0, x = sharq, y = shimol. Ma'lumot: (c) OpenStreetMap contributors, ODbL."""
import json, math, sys, os
from collections import Counter

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "models", "tashkent.json")
LAT0, LON0 = 41.295, 69.27
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110540
DISTRICTS = {"olmazor": 2441651, "yunusobod": 2448072, "mirzo_ulugbek": 5620904, "shayxontohur": 2439529,
             "uchtepa": 2434059, "chilonzor": 2441810, "yakkasaroy": 2443769, "mirobod": 2447634,
             "yashnobod": 1751444, "bektemir": 2447560, "sergeli": 2447546, "yangihayot": 12030887}

load = lambda n: json.load(open(os.path.join(SRC, n + ".json"), encoding="utf8"))["elements"]
xy = lambda p: ((p["lon"] - LON0) * KX, (p["lat"] - LAT0) * KY)
geom = lambda e: [xy(p) for p in e.get("geometry", []) if p]
flat = lambda pts: [round(c) for p in pts for c in p]


def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    if pts[0] == pts[-1]:  # yopiq chiziqni ikkiga bo'lamiz
        k = max(range(len(pts)), key=lambda i: math.dist(pts[0], pts[i]))
        return pts if k == 0 else simplify(pts[:k + 1], tol)[:-1] + simplify(pts[k:], tol)
    keep, stack = {0, len(pts) - 1}, [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay
        l2 = dx * dx + dy * dy or 1e-9
        best, bi = 0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / l2))
            d = math.hypot(px - ax - t * dx, py - ay - t * dy)
            if d > best:
                best, bi = d, i
        if best > tol:
            keep.add(bi)
            stack += [(a, bi), (bi, b)]
    return [pts[i] for i in sorted(keep)]


def rings(ways):
    ways, out = [w for w in ways if len(w) > 1], []
    while ways:
        r = list(ways.pop())
        grew = True
        while r[0] != r[-1] and grew:
            grew = False
            for i, w in enumerate(ways):
                if w[0] == r[-1]: r += w[1:]
                elif w[-1] == r[-1]: r += w[-2::-1]
                elif w[-1] == r[0]: r = w[:-1] + r
                elif w[0] == r[0]: r = w[:0:-1] + r
                else: continue
                ways.pop(i)
                grew = True
                break
        if r[0] == r[-1] and len(r) > 3:
            out.append(r)
    return out


def area(r):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:])) / 2


def inside(p, r):
    x, y, c = p[0], p[1], False
    for (ax, ay), (bx, by) in zip(r, r[1:]):
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            c = not c
    return c


def clip(r, x0=-17500, x1=27500, y0=-17000, y1=16500):  # shahardan uzoq qismini kesadi
    for ax, lim, sg in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        out = []
        for p, q in zip(r, r[1:] + r[:1]):
            a, b = (p[ax] - lim) * sg, (q[ax] - lim) * sg
            if a >= 0:
                out.append(p)
            if a * b < 0:
                t = a / (a - b)
                out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
        r = out
    return r


admin = {e["id"]: e for e in load("admin")}
ids, polys, districts = list(DISTRICTS), [], []
for k in ids:
    ways = [simplify(geom(m), 12) for m in admin[DISTRICTS[k]]["members"] if m["type"] == "way" and m["role"] != "inner"]
    rs = [r for r in rings(ways) if abs(area(r)) > 20000]
    assert rs, k
    polys.append([(r, min(p[0] for p in r), max(p[0] for p in r), min(p[1] for p in r), max(p[1] for p in r)) for r in rs])
    districts.append({"id": k, "rings": [flat(r[:-1]) for r in rs],
                      "km2": round(sum(abs(area(r)) for r in rs) / 1e6, 1)})


def district_of(p):
    for i, rs in enumerate(polys):
        for r, x0, x1, y0, y1 in rs:
            if x0 <= p[0] <= x1 and y0 <= p[1] <= y1 and inside(p, r):
                return i
    return -1


def in_city(pts):
    step = max(1, len(pts) // 60)
    return any(district_of(p) >= 0 for p in pts[::step] + [pts[-1]])


CLASS = {"motorway": 0, "trunk": 0, "primary": 1, "secondary": 2, "tertiary": 3}
roads = [[], [], [], []]
for e in load("roads"):
    g, c = geom(e), CLASS[e["tags"]["highway"]]
    if len(g) < 2 or not in_city(g):
        continue
    # birinchi son: tuman raqami (-1 = shahar chetida)
    roads[c].append([district_of(g[len(g) // 2])] + flat(simplify(g, 6 if c < 2 else 10)))

rivers, water, parks, runway = [], [], [], []
for e in load("water"):
    t = e["tags"]
    if e["type"] == "relation":
        rs = rings([geom(m) for m in e["members"] if m["type"] == "way" and m["role"] != "inner"])
    else:
        rs = [geom(e)]
    for g in rs:
        if len(g) < 2 or not in_city(g):
            continue
        if t.get("aeroway"):
            runway.append(flat(simplify(g, 5)))
        elif t.get("waterway") and g[0] != g[-1]:
            rivers.append([1 if t["waterway"] == "river" else 0] + flat(simplify(g, 10)))
        elif g[0] == g[-1] and abs(area(g)) > 8000:
            (parks if t.get("leisure") == "park" else water).append(flat(clip(simplify(g, 8)[:-1])))

LINES = {"1": "#e5484d", "2": "#3b82f6", "3": "#22c55e", "4": "#a855f7"}
metro, seen, stations = [], set(), []
els = load("metro")
for e in els:
    ref = e["tags"].get("ref") if e["type"] == "relation" else None
    if ref in LINES and ref not in seen:
        seen.add(ref)
        segs = [simplify(geom(m), 8) for m in e["members"] if m["type"] == "way" and not m["role"].startswith(("platform", "stop"))]
        metro.append({"ref": ref, "color": LINES[ref], "segs": [flat(s) for s in segs if len(s) > 1]})
for e in els:
    if e["type"] == "node" and e["tags"].get("name"):
        p = xy(e)
        near = min(metro, key=lambda l: min(math.dist(p, (s[i], s[i + 1])) for s in l["segs"] for i in range(0, len(s), 2)))
        stations.append([e["tags"]["name"].replace("ʻ", "‘").replace("'", "‘"), round(p[0]), round(p[1]), near["ref"]])


def hull(pts):
    pts = sorted(set(pts))
    def half(ps):
        h = []
        for p in ps:
            while len(h) > 1 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]
    return half(pts) + half(pts[::-1])


def box(pts):  # eng kichik burilgan to'rtburchak
    h, best = hull(pts), None
    for a, b in zip(h, h[1:] + h[:1]):
        t = math.atan2(b[1] - a[1], b[0] - a[0])
        c, s = math.cos(t), math.sin(t)
        u = [p[0] * c + p[1] * s for p in h]
        v = [-p[0] * s + p[1] * c for p in h]
        w, d = max(u) - min(u), max(v) - min(v)
        if best is None or w * d < best[0]:
            mu, mv = (max(u) + min(u)) / 2, (max(v) + min(v)) / 2
            best = (w * d, mu * c - mv * s, mu * s + mv * c, w, d, t)
    return best


def num(s):
    try:
        return float(str(s).split()[0].replace(",", ".").replace("m", ""))
    except ValueError:
        return 0


BH = {"apartments": 15, "hotel": 20, "office": 16, "commercial": 10, "hospital": 12, "university": 12}
buildings, cnt = [], Counter()
for e in load("buildings"):
    g, t = geom(e), e["tags"]
    if len(g) < 4:
        continue
    h = num(t.get("height", 0)) or num(t.get("building:levels", 0)) * 3.2 or BH.get(t["building"], 7)
    a, x, y, w, d, ang = box(g)
    if a < 120 or (h < 6 and a < 300):
        continue
    i = district_of((x, y))
    if i < 0:
        continue
    cnt[ids[i]] += 1
    # L-shakldagi uy to'rtburchagi shishib ketmasin
    f = max(.45, min(1, abs(area(g)) / a))
    if w > d: d *= f
    else: w *= f
    buildings += [round(x), round(y), round(w), round(d), round(ang * 100), round(min(h, 220)), i]

# Yorliq joyi: aholi zich qism markazi (binolar medianasi)
for i, d in enumerate(districts):
    bx = sorted(buildings[k] for k in range(0, len(buildings), 7) if buildings[k + 6] == i)
    by = sorted(buildings[k + 1] for k in range(0, len(buildings), 7) if buildings[k + 6] == i)
    d["c"] = [bx[len(bx) // 2], by[len(by) // 2]]

data = {"attribution": "© OpenStreetMap contributors (ODbL)", "origin": [LAT0, LON0], "districts": districts, "roads": roads,
        "rivers": rivers, "water": water, "parks": parks, "runway": runway, "metro": metro, "stations": stations, "buildings": buildings}
with open(OUT, "w", encoding="utf8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
print(os.path.getsize(OUT) // 1024, "KB;", len(buildings) // 7, "bino;", len(stations), "bekat;", [len(r) for r in roads], "yo'l;", dict(cnt))
