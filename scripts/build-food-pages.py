#!/usr/bin/env python3
"""
Suu — "kaç kalori" sayfaları ve kalori cetveli (TR)

Neden: "muz kaç kalori", "1 dilim ekmek kaç kalori" gibi sorgular Türkiye'de
beslenme alanının en çok aranan soruları; sitede tek bir yiyecek sayfası yoktu
(2026-12-22 araştırması). 30 yiyecekle pilot: sonuç ölçülmeden sayı artırılmaz.

Girdiler:  content/foods/pages.json  metin, porsiyonlar, ana tablo
           content/foods/data.json   besin değerleri (import-food-data.py)
Çıktılar:  kalori-cetveli.html · kac-kalori/<slug>.html

Kural: metinde elle yazılmış kalori YOK. Yer tutucular ({kcal@120} …) buradan
hesaplanır; bilinmeyen kod ya da boş değer build'i durdurur.

Sayfa eklemek: pages.json'a ekle → import-food-data.py → bu script →
content/page-registry.json "root"a `"food-<slug>": {"tr": "kac-kalori/<slug>.html"}`
(--apply bunu kendisi yapar) → update-sitemap.py, build-i18n-map.py.

Kullanım:
    python3 scripts/build-food-pages.py            # önizleme
    python3 scripts/build-food-pages.py --apply
"""
from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "content" / "foods"
REGISTRY = ROOT / "content" / "page-registry.json"
BASE = "https://suuapp.com"
ORG = f"{BASE}/#organization"
REF_KCAL = 2000  # etiketlerdeki günlük referans enerji
MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]

FACTS = json.loads((ROOT / "content" / "suu-facts.json").read_text(encoding="utf-8"))
SPEC = json.loads((SRC / "pages.json").read_text(encoding="utf-8"))
DATA = json.loads((SRC / "data.json").read_text(encoding="utf-8"))
PAGES = SPEC["pages"]

RE_PH = re.compile(r"\{([^{}]+)\}")
RE_TERM = re.compile(r"^(kcal|prot|fat|cho|fib|sugar|salt|water|refuse)(?:@([\d.]+))?(?::([A-Z0-9]+))?$")


def fmt(x: float, d: int = 0) -> str:
    """Türkçe biçim; yarım yukarı (tarayıcıdaki Math.round ile aynı)."""
    v = math.floor(x * 10**d + 0.5 + 1e-9) / 10**d
    s = f"{v:,.{d}f}"
    return s.replace(",", "\0").replace(".", ",").replace("\0", ".")


def value(code: str, field: str) -> float:
    v = DATA[code].get(field)
    if v is None:
        raise SystemExit(f"✗ {code} için '{field}' değeri yok")
    return v


def fill(text: str, main: str) -> str:
    def one(m: re.Match) -> str:
        total, field = 0.0, ""
        for term in m.group(1).split("+"):
            t = RE_TERM.match(term.strip())
            if not t:
                raise SystemExit(f"✗ bozuk yer tutucu: {m.group(0)}")
            field, grams, code = t.group(1), float(t.group(2) or 100), t.group(3) or main
            total += value(code, field) if field == "refuse" else value(code, field) * grams / 100
        return fmt(total) if field in ("kcal", "refuse", "water") else fmt(total, 1)
    return RE_PH.sub(one, text)


def macro(code: str, field: str) -> str:
    v = DATA[code].get(field)
    return "—" if v is None else f"{fmt(v, 1)} g"


def grams(g: float) -> str:
    return fmt(g, 0 if float(g).is_integer() else 1)


def date_tr(iso: str) -> str:
    y, m, d = iso.split("-")
    return f"{int(d)} {MONTHS[int(m) - 1]} {y}"


def cap(s: str) -> str:
    return ("İ" if s[0] == "i" else s[0].upper()) + s[1:]


def faq_node(faq: list[dict], url: str) -> dict:
    return {"@type": "FAQPage", "@id": f"{url}#faq", "inLanguage": "tr",
            "mainEntity": [{"@type": "Question", "name": i["q"],
                            "acceptedAnswer": {"@type": "Answer", "text": i["a"]}} for i in faq]}


def crumbs(url: str, *items: tuple[str, str]) -> dict:
    return {"@type": "BreadcrumbList", "@id": f"{url}#breadcrumb", "itemListElement": [
        {"@type": "ListItem", "position": n, "name": name, "item": href} for n, (name, href) in enumerate(items, 1)]}


BLS_CITE = {"@type": "Dataset", "name": "Bundeslebensmittelschlüssel (BLS) 4.0", "url": "https://blsdb.de/",
            "description": "Almanya'nın resmî gıda besin değerleri veri tabanı (Max Rubner-Institut, 2025).",
            "creator": {"@type": "Organization", "name": "Max Rubner-Institut"},
            "license": "https://creativecommons.org/licenses/by/4.0/"}


def webpage(url: str, name: str, desc: str, about: str | None) -> dict:
    node = {"@type": "WebPage", "@id": f"{url}#webpage", "url": url, "name": name, "description": desc,
            "inLanguage": "tr", "datePublished": SPEC["published"], "dateModified": SPEC["modified"],
            "isPartOf": {"@id": f"{BASE}/#website"}, "publisher": {"@type": "Organization", "@id": ORG, "name": "Suu", "url": BASE},
            "breadcrumb": {"@id": f"{url}#breadcrumb"}, "citation": BLS_CITE}
    if about:
        node["about"] = {"@type": "Thing", "name": about}
    return node


def dump(graph: list[dict]) -> str:
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=2).replace("</", "<\\/")


def typical(p: dict) -> tuple[str, float]:
    """Kısa cevaptaki ilk porsiyon; hesap kutusu ve kartlar onunla açılır."""
    m = re.search(r"\{kcal(?:@([\d.]+))?\}", p["answer"])
    g = float(m.group(1) or 100) if m else None
    return next(((label, x) for label, x in p["portions"] if x == g), tuple(p["portions"][0]))


def line(slug: str) -> str:
    p = PAGES[slug]
    label, g = typical(p)
    if not re.search(r"\d\s*g\b|gram", label):
        label = f"{label[:-1]}, {grams(g)} g)" if label.endswith(")") else f"{label} ({grams(g)} g)"
    return f"{label}: {fmt(value(p['code'], 'kcal') * g / 100)} kcal"


def href(slug: str) -> str:
    return f"/{SPEC['dir']}/{slug}.html"


def common() -> dict:
    return {"facts": FACTS, "hub": SPEC["hub"], "published": SPEC["published"], "modified": SPEC["modified"],
            "modified_display": date_tr(SPEC["modified"]), "total": sum(len(g["rows"]) for g in SPEC["table"])}


def render_page(env: Environment, slug: str) -> str:
    p = PAGES[slug]
    main = p["code"]
    t = lambda s: fill(s, main)  # noqa: E731
    url = f"{BASE}{href(slug)}"
    kc = value(main, "kcal")
    portions = [{"label": label, "g": g, "g_txt": grams(g), "kcal": fmt(kc * g / 100),
                 "pct": fmt(kc * g / 100 / REF_KCAL * 100)} for label, g in p["portions"]]
    owner = {pp["code"]: s for s, pp in PAGES.items()}
    variants = [{"label": label, "kcal": fmt(value(c, "kcal")), "prot": macro(c, "prot"), "fat": macro(c, "fat"),
                 "usda": DATA[c]["src"] == "usda", "href": href(owner[c]) if c in owner and owner[c] != slug else None}
                for label, c in p["variants"]]
    d = DATA[main]
    nutrients = [{"label": "Enerji", "value": f"{fmt(kc)} kcal / {fmt(d['kj'])} kJ"}] + [
        {"label": label, "value": macro(main, f)} for label, f in
        (("Protein", "prot"), ("Yağ", "fat"), ("Karbonhidrat", "cho"), ("bunun şekeri", "sugar"), ("Lif", "fib"), ("Tuz", "salt"))]
    faq = [{"q": q, "a": t(a)} for q, a in p["faq"]]
    blob = json.dumps(p, ensure_ascii=False)
    g0 = typical(p)[1]
    ctx = {**common(), "slug": slug, "name": p["name"], "q": p["q"], "title": p["title"], "desc": t(p["desc"]), "url": url,
           "answer": t(p["answer"]), "what": p["what"], "what_cap": cap(p["what"]),
           "src_short": "USDA SR28, BLS 4.0" if d["src"] == "usda" else "BLS 4.0 (Max Rubner-Institut)",
           "portions": portions, "per100": {"kcal": fmt(kc), "pct": fmt(kc / REF_KCAL * 100)}, "nutrients": nutrients,
           "variants": variants, "sections": [{"h": h, "p": [t(x) for x in ps]} for h, ps in p["sections"]], "faq": faq,
           "related": [{"href": href(s), "q": PAGES[s]["q"], "line": line(s)} for s in p["related"]],
           "uses_usda": bool(re.search(r"U\d{5}", blob)), "default_g": f"{g0:g}", "default_kcal": fmt(kc * g0 / 100),
           "default_macros": f"Protein {fmt(value(main, 'prot') * g0 / 100, 1)} g · Yağ {fmt(value(main, 'fat') * g0 / 100, 1)} g"
                             f" · Karbonhidrat {fmt(value(main, 'cho') * g0 / 100, 1)} g",
           "js_values": json.dumps({k: value(main, k) for k in ("kcal", "prot", "fat", "cho")}),
           "jsonld": dump([webpage(url, p["q"], t(p["desc"]), p["name"]),
                           crumbs(url, ("Suu", f"{BASE}/"), ("Kalori cetveli", f"{BASE}/{SPEC['hub']}"), (p["name"], url)),
                           faq_node(faq, url)])}
    return env.get_template("page.html.j2").render(ctx) + "\n"


def render_hub(env: Environment) -> str:
    c = common()
    url = f"{BASE}/{SPEC['hub']}"
    groups = [{"name": g["group"], "rows": [
        {"name": r["name"], "k": value(r["code"], "kcal"), "p": DATA[r["code"]]["prot"] or 0, "kcal": fmt(value(r["code"], "kcal")),
         "prot": macro(r["code"], "prot"), "fat": macro(r["code"], "fat"), "cho": macro(r["code"], "cho"),
         "href": href(r["page"]) if r.get("page") else None} for r in g["rows"]]} for g in SPEC["table"]]
    title = "Kalori Cetveli: Besinlerin Kalori Tablosu"
    f = lambda s: fill(s, "F503100")  # noqa: E731
    desc = f(f"{c['total']} yiyeceğin 100 gram kalorisi, proteini, yağı ve karbonhidratı tek tabloda. Ara, sırala; yumurta, ekmek, pilav, muz ve daha fazlasında porsiyon hesabı.")
    faq = [
        {"q": "Kalori cetveli nasıl kullanılır?", "a": f("Yiyeceği bul, 100 gram değerini yediğin gramla çarp ve 100'e böl. Örneğin 150 gram pirinç pilavı: {kcal@100:X820252} × 150 ÷ 100 = {kcal@150:X820252} kcal.")},
        {"q": "En düşük kalorili yiyecekler hangileri?", "a": f("Bu tabloda sebzeler: 100 gramda marul {kcal@100:G105100}, salatalık {kcal@100:G520100}, domates {kcal@100:G561100}, kabak {kcal@100:G582100} kcal. Meyvede en düşükler greyfurt ve karpuz: ikisi de {kcal@100:F535100} kcal.")},
        {"q": "En yüksek kalorili yiyecekler hangileri?", "a": f("Yağlar ve kuruyemişler. 100 gramda zeytinyağı {kcal@100:Q120000}, tereyağı {kcal@100:Q611000}, ceviz {kcal@100:H120100}, fındık {kcal@100:H130100} kcal. Bu yüzden onları kaşık ve adetle ölçmek önemli.")},
        {"q": "Neden başka sitelerde farklı sayılar var?", "a": f("Çeşit, olgunluk, tarif ve ölçüm yöntemi değişir. Örneğin 100 gram muz Alman tablosunda {kcal@100:F503100} kcal, Amerikan USDA tablosunda {kcal@100:U09040} kcal. Birkaç kalorilik farklar günlük takibi bozmaz; önemli olan aynı kaynağı kullanmaya devam etmek.")},
        {"q": "Günde kaç kalori almalıyım?", "a": "Yaşına, boyuna, kilona, cinsiyetine ve hareketine bağlı. Kalori açığı hesaplayıcımız birkaç saniyede sana özel bir tahmin verir. Hastalığın varsa ya da hamileysen doktoruna veya bir diyetisyene danış."},
    ]
    cards = [{"href": href(s), "q": p["q"], "line": line(s)} for s, p in PAGES.items()]
    items = {"@type": "ItemList", "@id": f"{url}#list", "name": "Porsiyon hesabı olan yiyecekler", "numberOfItems": len(cards),
             "itemListElement": [{"@type": "ListItem", "position": n, "name": k["q"], "url": BASE + k["href"]} for n, k in enumerate(cards, 1)]}
    ctx = {**c, "title": title, "desc": desc, "url": url, "groups": groups, "cards": cards, "faq": faq, "uses_usda": True,
           "example": f("150 gram muz için {kcal} × 150 ÷ 100 = {kcal@150} kcal."),
           "oil_line": f("1 yemek kaşığı (13,5 g) zeytinyağı {kcal@13.5:Q120000} kcal; bir tabak salatanın kendisinden fazla."),
           "jsonld": dump([webpage(url, title, desc, None), crumbs(url, ("Suu", f"{BASE}/"), ("Kalori cetveli", url)), items, faq_node(faq, url)])}
    return env.get_template("hub.html.j2").render(ctx) + "\n"


def check_spec() -> None:
    for s, p in PAGES.items():
        for r in p["related"]:
            if r not in PAGES or r == s:
                raise SystemExit(f"✗ {s}: related '{r}' yok")
        if len(p["title"]) > 60:
            print(f"  ⚠ {s}: başlık {len(p['title'])} karakter")
        n = len(fill(p["desc"], p["code"]))
        if not 90 <= n <= 165:
            print(f"  ⚠ {s}: açıklama {n} karakter")
    for g in SPEC["table"]:
        for r in g["rows"]:
            if r.get("page") and r["page"] not in PAGES:
                raise SystemExit(f"✗ tablo: '{r['page']}' sayfası yok")


def main() -> int:
    apply = "--apply" in sys.argv
    check_spec()
    env = Environment(loader=FileSystemLoader(SRC), autoescape=True, undefined=StrictUndefined, keep_trailing_newline=False)
    out = {ROOT / SPEC["hub"]: render_hub(env)}
    for slug in PAGES:
        out[ROOT / SPEC["dir"] / f"{slug}.html"] = render_page(env, slug)
    changed = [p for p, h in out.items() if not p.exists() or p.read_text(encoding="utf-8") != h]

    reg_text = REGISTRY.read_text(encoding="utf-8")
    reg = json.loads(reg_text)
    want = {"calorie-table": {"tr": SPEC["hub"]}, **{f"food-{s}": {"tr": f"{SPEC['dir']}/{s}.html"} for s in PAGES}}
    new_keys = [k for k, v in want.items() if k not in reg["root"]]
    print(f"{len(out)} sayfa · {len(changed)} değişti · kayıt defterine {len(new_keys)} yeni aile")
    if not apply:
        print("önizleme — yazmak için --apply")
        return 0
    (ROOT / SPEC["dir"]).mkdir(exist_ok=True)
    for p in changed:
        p.write_text(out[p], encoding="utf-8")
    if new_keys:
        for k in new_keys:
            reg["root"][k] = want[k]
        REGISTRY.write_text(json.dumps(reg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("yazıldı")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
