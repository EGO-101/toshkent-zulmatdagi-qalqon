"""public/models/facilities.json yasaydi: muhim obyektlar, chorrahalar, yo'laklar va kolonna yo'nalishlari.
Ishlatish: python tools/build_facilities.py <osm_papka>   (o1.json = obyektlar, o2.json = yo'llar; Overpass JSON, out geom)
Obyekt va yo'l joylari: (c) OpenStreetMap contributors, ODbL. "sim": true = mashg'ulot uchun shartli joy."""
import heapq, json, math, os, sys

SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
city = json.load(open(os.path.join(ROOT, "public/models/tashkent.json"), encoding="utf8"))
LAT0, LON0 = city["origin"]
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110540
xy = lambda lat, lon: ((lon - LON0) * KX, (lat - LAT0) * KY)
osm = json.load(open(os.path.join(SRC, "o1.json"), encoding="utf8"))["elements"]


def find(part):
    for e in osm:
        t = e["tags"]
        if any(part == t.get(k) for k in ("name", "name:uz", "name:ru")):
            c = e.get("center", e)
            return c["lat"], c["lon"]
    raise SystemExit("topilmadi: " + part)


def district_of(p):
    best = None
    for d in city["districts"]:
        for r in d["rings"]:
            pts = list(zip(r[::2], r[1::2]))
            c = False
            for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
                if (ay > p[1]) != (by > p[1]) and p[0] < (bx - ax) * (p[1] - ay) / (by - ay) + ax:
                    c = not c
            if c:
                return d["id"]
        dist = math.dist(p, d["c"])
        if best is None or dist < best[0]:
            best = (dist, d["id"])
    return best[1]


F = [
    # id, tur, nom, joy (OSM nomi yoki lat,lon)
    ("rshtyoim", "hospital", "RSHTYoIM (Respublika tez yordam markazi)", "Respublika shoshilinch tibbiy yordam ilmiy markazi"),
    ("klinika4", "hospital", "4-son shahar klinik shifoxonasi", (41.3325, 69.2215)),
    ("h_klinik1", "hospital", "1-son shahar klinik shifoxonasi", "Shahar Klinik Kasalxonasi № 1"),
    ("h_klinik6", "hospital", "6-son shahar klinik shifoxonasi", "Городская клиническая больница №6"),
    ("h_klinik7", "hospital", "7-son klinik shifoxona", "Клиническая Больница №7 (бывшая №17)"),
    ("h_kardio", "hospital", "Kardiologiya markazi", "Республиканский Специализированный Научно-практический Медицинский Центр Кардиологии"),
    ("h_perinatal", "hospital", "Shahar perinatal markazi", "Toshkent Shahar Perinatal Markazi"),
    ("h_bolalar", "hospital", "Bolalar milliy tibbiyot markazi", "Bolalar Milliy Tibbiyot Markazi"),
    ("h_onko", "hospital", "Onkologiya markazi", "Respublika onkologiya markazi"),
    ("h_iiv", "hospital", "IIV markaziy gospitali", "Центральный госпиталь МВД"),
    ("h_103", "hospital", "103 tez yordam stansiyasi", "Станция неотложной помощи 103"),
    ("h_tugruq9", "hospital", "9-son tug‘ruqxona", "9-sonli tug‘ruqxona (sobiq 10-sonli tug‘ruqxona)"),
    ("e_ozodlik", "power", "«Ozodlik» podstansiyasi 220 kV", 'ПС "Озодлик"'),
    ("e_yuksak", "power", "«Yuksak» podstansiyasi 500 kV", (41.3833, 69.3707)),
    ("e_keles", "power", "«Keles» podstansiyasi 220 kV", (41.3684, 69.1897)),
    ("e_qoyliq", "power", "«Qo‘yliq» podstansiyasi 220 kV", (41.2495, 69.3381)),
    ("e_traktor", "power", "«Traktorsoz» podstansiyasi 220 kV", "ПС «Тракторсоз»"),
    ("e_janub", "power", "Janubiy podstansiya 220 kV", (41.2112, 69.2667)),
    ("e_markaz", "power", "Markaziy podstansiya 110 kV", (41.3147, 69.2765)),
    ("e_sharq", "power", "Sharqiy podstansiya 220 kV", (41.2559, 69.3693)),
    ("e_tec", "power", "Toshkent IEM (issiqlik elektr markazi)", "ТашТЭЦ"),
    ("e_bozsuv", "power", "Bo‘zsuv GES", "ГЭС Бозсу"),
    ("t_tc2", "heat", "TS-2 «Qorasuv» issiqlik markazi", "ТЦ-2 «Карасу»"),
    ("t_tc4", "heat", "TS-4 «Shimoliy» issiqlik markazi", "ТЦ-4 «Северная»"),
    ("t_tc5", "heat", "TS-5 issiqlik markazi", "ТЦ-5"),
    ("t_tc7", "heat", "TS-7 issiqlik markazi", "ТЦ-7"),
    ("g_shimol", "gas", "Shimoliy gaz taqsimlash punkti", (41.3735, 69.2975)),
    ("g_sharq", "gas", "Sharqiy gaz taqsimlash punkti", (41.3180, 69.3510)),
    ("g_markaz", "gas", "Yakkasaroy gaz taqsimlash punkti", (41.2850, 69.2480)),
    ("g_garb", "gas", "G‘arbiy gaz taqsimlash punkti", (41.3000, 69.1800)),
    ("g_janub", "gas", "Janubiy gaz taqsimlash punkti", (41.2250, 69.2300)),
    ("w_qodiriya", "water", "«Qodiriya» suv inshooti", "Кадырьинские водопроводные сооружения"),
    ("w_bozsuv", "water", "«Bo‘zsuv» suv inshooti", "Бозсуйские водопроводные сооружения"),
    ("w_olmazor", "water", "Olmazor nasos stansiyasi", "(ПНС) Алмазар"),
    ("w_chorsu", "water", "Chorsu nasos stansiyasi", "(ПНС) Чорсу"),
    ("w_qoyliq", "water", "Qo‘yliq-2 nasos stansiyasi", "(ПНС) Куйлюк-2"),
    ("w_qorasuv", "water", "Qorasuv-4 nasos stansiyasi", "(ПНС) Карасу-4"),
    ("f_yunusobod", "fuel", "AYoQSh Yunusobod (Bodomzor)", "UzbekNefteGaz - Bodomzor"),
    ("f_chilonzor", "fuel", "AGNKSh Chilonzor", (41.2602, 69.1740)),
    ("f_qoyliq", "fuel", "AYoQSh Qo‘yliq", (41.2415, 69.3367)),
    ("f_sergeli", "fuel", "AGNKSh Sergeli", (41.2313, 69.2066)),
    ("f_olmazor", "fuel", "AGNKSh Olmazor", (41.3630, 69.1762)),
    ("f_mulugbek", "fuel", "AYoQSh Mirzo Ulug‘bek", (41.3563, 69.3444)),
    ("p_iibb", "police", "Toshkent shahar IIBB", "ГУВД г. ТАШКЕНТ"),
    ("p_yunusobod", "police", "Yunusobod IIO FMB", "УВД Юнусабадского района"),
    ("p_olmazor", "police", "Olmazor IIO FMB", "Olmazor tumani IIB"),
    ("p_shayx", "police", "Shayxontohur IIO FMB", "УВД Шайхантахурского района"),
    ("p_chilonzor", "police", "Chilonzor IIO FMB", "Чиланзарское РОВД"),
    ("p_uchtepa", "police", "Uchtepa IIO FMB", "РОВД Учтепинского района"),
    ("p_yakkasaroy", "police", "Yakkasaroy IIO FMB", "РОВД Яккасарайского района"),
    ("p_mirobod", "police", "Mirobod IIO FMB", "Toshkent shahar Mirobod tumani IIB"),
    ("p_yashnobod", "police", "Yashnobod IIO FMB", "Яшнабадский РОВД"),
    ("p_mulugbek", "police", "Mirzo Ulug‘bek IIO FMB", "Мирзо-Улугбекский РОВД"),
    ("p_bektemir", "police", "Bektemir IIO FMB", "РОВД Бектемирского района"),
    ("p_sergeli", "police", "Sergeli IIO FMB", "УВД Сергелийского района"),
    ("s_yunusobod", "fire", "Yunusobod FVV qismi (19)", "ОПБ Юнусабадского р-на (19-ВПБ часть)"),
    ("s_olmazor", "fire", "Olmazor FVV qismi", "ОПБ Алмазарского р-на"),
    ("s_chilonzor", "fire", "Chilonzor FVV qismi (5)", "ОВПО-5 Чиланзарского р-на"),
    ("s_yashnobod", "fire", "Yashnobod FVV qismi (15)", "ОПБ Яшнаабадского района (ПЧ-15)"),
    ("s_sergeli", "fire", "Sergeli FVV qismi (8)", "ОПБ Сергилийского района (ПЧ-8)"),
    ("s_bektemir", "fire", "Bektemir FVV qismi (9)", "ОПБ Бектемирского района (ПЧ-9)"),
]
SIM = {"klinika4"} | {f[0] for f in F if f[1] == "gas"}
facilities = []
for fid, kind, name, where in F:
    lat, lon = where if isinstance(where, tuple) else find(where)
    x, y = xy(lat, lon)
    f = {"id": fid, "kind": kind, "name": name, "x": round(x), "y": round(y), "district": district_of((x, y))}
    if fid in SIM:
        f["sim"] = True
    facilities.append(f)

# ---- Yo'l grafi (haqiqiy OSM geometriyasi) ----
W = {"motorway": 1, "trunk": 1, "primary": 1.05, "secondary": 1.2, "tertiary": 1.6}
graph, pos = {}, {}
for e in json.load(open(os.path.join(SRC, "o2.json"), encoding="utf8"))["elements"]:
    t = e["tags"]
    k = W[t["highway"].replace("_link", "")]
    prev = None
    for p in e["geometry"]:
        key = (round(p["lat"], 6), round(p["lon"], 6))
        pos[key] = xy(*key)
        graph.setdefault(key, [])
        if prev and prev != key:
            d = math.dist(pos[prev], pos[key])
            # Bir tomonlama yo'lda ham maxsus transportga ruxsat, lekin qimmatroq
            graph[prev].append((key, d * k))
            graph[key].append((prev, d * k * (2.2 if t.get("oneway") == "yes" else 1)))
            # chiziqni kesmasligi uchun ikkala yo'nalish saqlanadi
        prev = key
# faqat eng katta bog'langan qism
left, comp = set(graph), set()
while left and len(left) > len(comp):
    stack, seen = [next(iter(left))], set()
    while stack:
        n = stack.pop()
        if n in seen: continue
        seen.add(n)
        stack += [m for m, _ in graph[n] if m not in seen]
    left -= seen
    if len(seen) > len(comp): comp = seen
nodes = list(comp)
snap = lambda p: min(nodes, key=lambda n: (pos[n][0] - p[0]) ** 2 + (pos[n][1] - p[1]) ** 2)


def route(a, b):
    dist, back, q = {a: 0}, {}, [(0, a)]
    while q:
        d, n = heapq.heappop(q)
        if n == b: break
        if d > dist[n]: continue
        for m, w in graph[n]:
            nd = d + w
            if nd < dist.get(m, 1e18):
                dist[m], back[m] = nd, n
                heapq.heappush(q, (nd, m))
    path = [b]
    while path[-1] != a: path.append(back[path[-1]])
    return [pos[n] for n in reversed(path)]


def simplify(pts, tol=5):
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
            if d > best: best, bi = d, i
        if best > tol:
            keep.add(bi)
            stack += [(a, bi), (bi, b)]
    return [pts[i] for i in sorted(keep)]


flat = lambda pts: [round(c) for p in simplify(pts) for c in p]

J = [
    ("CH01", "Yunusobod / A. Donish", 41.3655, 69.2890, "shimol"), ("CH02", "Shahriston", 41.3525, 69.2885, "shimol"),
    ("CH03", "Bodomzor", 41.3380, 69.2855, "shimol"), ("CH04", "Amir Temur xiyoboni", 41.3112, 69.2797, "markaz"),
    ("CH05", "Mustaqillik maydoni", 41.3155, 69.2685, "markaz"), ("CH06", "Paxtakor / Navoiy", 41.3170, 69.2545, "markaz"),
    ("CH07", "Chorsu / Beruniy", 41.3262, 69.2350, "g'arb"), ("CH08", "Olmazor / Kichik Halqa", 41.3440, 69.2290, "g'arb"),
    ("CH09", "Bunyodkor / Xalqlar do‘stligi", 41.3105, 69.2425, "janub"), ("CH10", "Novza / Bunyodkor", 41.2920, 69.2235, "janub"),
    ("CH11", "Chilonzor / Kichik Halqa", 41.2745, 69.2045, "janub"), ("CH12", "Olmazor bekati (Chilonzor)", 41.2560, 69.1960, "janub"),
    ("CH13", "Farhod / Kichik Halqa", 41.2885, 69.1890, "g'arb"), ("CH14", "Yakkasaroy / Sh. Rustaveli", 41.2850, 69.2520, "janub"),
    ("CH15", "Mirobod / Oybek", 41.2975, 69.2735, "markaz"), ("CH16", "Toshkent vokzali", 41.2925, 69.2865, "sharq"),
    ("CH17", "Pushkin / Buyuk Ipak Yo‘li", 41.3265, 69.3285, "sharq"), ("CH18", "Yashnobod / Tashselmash", 41.2955, 69.3330, "sharq"),
    ("CH19", "Farg‘ona yo‘li / Qo‘yliq", 41.2415, 69.3330, "sharq"), ("CH20", "Sergeli / Katta Halqa", 41.2300, 69.2250, "janub"),
]
junctions, jn = [], {}
for jid, name, lat, lon, cor in J:
    n = snap(xy(lat, lon))
    jn[jid] = n
    junctions.append({"id": jid, "name": name, "corridor": cor, "x": round(pos[n][0]), "y": round(pos[n][1])})

C = {
    "shimol": ["CH01", "CH02", "CH03", "CH04", "CH15"],
    "markaz": ["CH07", "CH06", "CH05", "CH04", "CH17"],
    "janub": ["CH06", "CH09", "CH10", "CH11", "CH12", "CH20"],
    "g'arb": ["CH08", "CH07", "CH13", "CH11"],
    "sharq": ["CH16", "CH18", "CH19"],
}
corridors = {}
for cid, seq in C.items():
    pts = []
    for a, b in zip(seq, seq[1:]):
        pts += route(jn[a], jn[b])[1 if pts else 0:]
    corridors[cid] = flat(pts)

by = {f["id"]: f for f in facilities}
P = lambda fid: (by[fid]["x"], by[fid]["y"])
R = {  # kolonna: qayerdan -> qayerga
    "diesel_rshtyoim": ("f_qoyliq", "rshtyoim"),
    "water_olmazor": ("w_qodiriya", "w_olmazor"),
    "gas_104_yakkasaroy": ("g_janub", "g_markaz"),
}
routes = {k: flat(route(snap(P(a)), snap(P(b)))) for k, (a, b) in R.items()}

out = os.path.join(ROOT, "public/models/facilities.json")
json.dump({"attribution": "© OpenStreetMap contributors (ODbL)", "facilities": facilities, "junctions": junctions,
           "corridors": corridors, "routes": routes}, open(out, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
km = lambda f: round(sum(math.dist(f[i:i + 2], f[i + 2:i + 4]) for i in range(0, len(f) - 2, 2)) / 1000, 1)
print(len(facilities), "obyekt;", {k: km(v) for k, v in corridors.items()}, {k: km(v) for k, v in routes.items()}, os.path.getsize(out) // 1024, "KB")
for j in J: print(j[0], round(math.dist(xy(j[2], j[3]), pos[jn[j[0]]])), end=" ")
print([(f["id"], f["district"]) for f in facilities])
