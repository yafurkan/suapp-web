#!/usr/bin/env python3
"""
Suu — İçecek sayısı: yönetim panelinde kaç içecek varsa sitede de o yazar

Panel, uygulamanın kendi içecek listesinden (numbers.beverages_built_in) FARKLARI
tutar: eklenenler, gizlenenler. Uygulama açılışta aynı herkese açık belgeyi okur.
Bu script toplamı uygulamayla aynı kuralla hesaplar ve sitedeki her içecek
sayısını (sayfalar, JSON-LD, llms*.txt, content/ kaynakları) buna çeker.

  toplam = yerleşik + panelden eklenen (eksiksiz ve gizli olmayan) − gizlenen yerleşik

Yalnızca "91 içecek", "91 beverages", "91 напиток" gibi yanında içecek sözcüğü olan
ya da LABELED'da tarif edilen yerler değişir; "91 kcal", "%91 su" gibi sayılara
dokunulmaz. Rusça/Ukraynaca/Arapçada sözcük de sayıya göre çekilir
(91 напиток → 158 напитков). Aranan sayılar: suu-facts.json'daki beverages +
beverages_past; eski bir daldan gelen eski sayı da böylece düzelir.

Yayın akışı (deploy.yml) her yayında --apply ile çalıştırır; drink-count.yml yarım
saatte bir --changed ile bakar, sayı değiştiyse yayını başlatır. Panele ulaşılamazsa
kayıtlı sayı kullanılır, yayın durmaz. Uygulamanın yerleşik listesi değişirse
suu-facts.json → numbers.beverages_built_in elle güncellenir.

Kullanım:
    python3 scripts/sync-drink-count.py              # önizleme
    python3 scripts/sync-drink-count.py --apply
    python3 scripts/sync-drink-count.py --changed    # yalnızca panel ≠ kayıt mı (true/false)
    python3 scripts/sync-drink-count.py --count 120  # paneli okumadan bu sayıyla dene
    python3 scripts/sync-drink-count.py --self-test
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FACTS = ROOT / "content" / "suu-facts.json"
PANEL = ("https://firestore.googleapis.com/v1/projects/sutakip-fcm-app-furkan-da7fe/"
         "databases/(default)/documents/app_control/beverages")

SUFFIXES = {".html", ".txt", ".json", ".md", ".j2", ".xml"}
SKIP_DIRS = {".git", ".github", ".claude", "node_modules", "worker", "scripts", "donations"}
SKIP_FILES = {"freshness.json", "package-lock.json"}
# Uygulama kaynağını anlatan not satırı: oradaki sayı yerleşik listenin sayısıdır
SKIP_LINE = "beverage_definitions.dart"


# ── panel ────────────────────────────────────────────────────
APP_LANGS = ("tr", "en", "ar", "ru", "de", "it", "hi", "es", "fr")
CATEGORIES = {"water", "tea", "coffee", "chain_coffee", "soda", "fruity_soda", "juice",
              "energy", "dairy", "alcohol", "sports", "other"}
RANGES = {"hydration": (-1, 1.2), "sugar": (0, 100), "caffeine": (0, 400), "alcohol": (0, 100)}


def plain(value: dict):
    """Firestore REST değeri → düz Python değeri."""
    kind, v = next(iter(value.items()))
    if kind == "mapValue":
        return {k: plain(x) for k, x in v.get("fields", {}).items()}
    if kind == "arrayValue":
        return [plain(x) for x in v.get("values", [])]
    return float(v) if kind in ("integerValue", "doubleValue") else v


def is_complete(item: dict) -> bool:
    """Uygulama eksik eklenen içeceği göstermez (BeverageDefinitions.applyRemote)."""
    for key, (low, high) in RANGES.items():
        v = item.get(key)
        if not isinstance(v, float) or not low <= v <= high:
            return False
    names = item.get("names")
    if not isinstance(names, dict) or not all(names.get(lang) for lang in APP_LANGS):
        return False
    if not item.get("icon") or item.get("category") not in CATEGORIES:
        return False
    return item["category"] != "chain_coffee" or bool(item.get("brand"))


def total(items: dict, built_in: int) -> int:
    n = built_in
    for key, item in items.items():
        if not isinstance(item, dict):
            continue
        hidden = item.get("hidden") is True
        if item.get("added") is True:
            n += is_complete(item) and not hidden
        elif hidden and key != "water":      # su gizlenemez
            n -= 1
    return n


def panel_count(built_in: int) -> int:
    for attempt in range(3):
        try:
            with urllib.request.urlopen(PANEL, timeout=20) as r:
                doc = json.load(r)
            return total(plain(doc["fields"]["items"]), built_in)
        except Exception as e:               # ağ ya da beklenmeyen biçim
            error = e
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"panel okunamadı: {error}")


# ── dilbilgisi ───────────────────────────────────────────────
# (tekil, 2-4, 5+) — yalın hâl; diğer hâller (tekil, çoğul)
RU = {"nom": ("напиток", "напитка", "напитков"), "gen": ("напитка", "напитков"),
      "dat": ("напитку", "напиткам"), "ins": ("напитком", "напитками"), "loc": ("напитке", "напитках")}
UK = {"nom": ("напій", "напої", "напоїв"), "gen": ("напою", "напоїв"),
      "dat": ("напою", "напоям"), "ins": ("напоєм", "напоями"), "loc": ("напою", "напоях")}
# Önündeki sözcük hâli belirler: "для 158 напитков" ↔ "для 161 напитка"
GENITIVE = {"из", "для", "от", "без", "до", "у", "із", "з", "зі", "від", "учёт", "облік"}


def slavic(forms: dict, word: str, before: str, old: int, new: int) -> str:
    low = word.lower()
    cases = {c for c, fs in forms.items() if low in fs}
    prev = (re.findall(r"\w+", re.sub(r"<[^>]*>", " ", before)) or [""])[-1].lower()
    if len(cases) > 1:
        if prev in GENITIVE:
            case = "gen"
        elif prev == "по":
            case = "loc" if forms is UK else "dat"
        else:
            case = "nom" if "nom" in cases else "gen"
    else:
        case = cases.pop()
    one = new % 10 == 1 and new % 100 != 11
    few = new % 10 in (2, 3, 4) and new % 100 not in (12, 13, 14)
    fs = forms[case]
    out = fs[0] if one else fs[1] if case != "nom" or few else fs[2]
    return out.capitalize() if word[0].isupper() else out


def arabic(word: str, old: int, new: int) -> str:
    def group(n: int) -> int:
        return 0 if 11 <= n % 100 <= 99 else 1 if 3 <= n % 100 <= 10 else 2
    if group(old) == group(new):
        return word
    return ("مشروبًا", "مشروبات", "مشروب")[group(new)]


INVARIANT = (r"beverages?|drinks?|bevand[ae]|Getränken?|bebidas?|boissons?|"
             r"[iİ]çece[kğ]\w*|[iI]cece[kg]\w*|पेय(?:ों)?")
FORMS_RU = "|".join(sorted({f for fs in RU.values() for f in fs}, key=len, reverse=True))
FORMS_UK = "|".join(sorted({f for fs in UK.values() for f in fs}, key=len, reverse=True))
ARABIC = "مشروب(?:ات|ًا|اً|ا)?"
# İçecek sözcüğü sayının hemen yanında değilse: (öncesi, sonrası)
LABELED = [
    (r'"name": "beverages",\s*"value": "', r'"'),
    (r'(?:İçecek (?:çeşidi|sayısı)|Number of drinks|Количество напитков|عدد المشروبات)</td>\s*<td><span class="check">', r'</span>'),
    (r'(?:<td class="col-suu yes">|"text": ")', r', (?:each with|je mit|cada una|ognuna|chacune|кожен із)'),
    (r'drinks — ', r' in total'),
    (r'المشروبات الـ', r'(?!\d)'),
]


def rewrite(text: str, olds: set[int], new: int) -> str:
    olds = olds - {new}
    if not olds:
        return text
    num = "(?:%s)" % "|".join(str(n) for n in sorted(olds, reverse=True))
    if not re.search(num, text):
        return text
    noun = f"{INVARIANT}|{FORMS_RU}|{FORMS_UK}|{ARABIC}"
    # "%91", "0,91", "#91…" değil; "و91 مشروبًا" evet
    near = re.compile(rf"(?<![0-9٠-٩#%.,/])({num})((?:\s|&nbsp;|-|·|</span>|</div>|<(?:div|span) class=\"(?:metric__)?label\">)+)({noun})(?!\w)", re.I)

    def one(m: re.Match) -> str:
        line = text[text.rfind("\n", 0, m.start()) + 1:(text.find("\n", m.end()) + 1 or len(text) + 1) - 1]
        if SKIP_LINE in line:
            return m[0]
        old, word = int(m[1]), m[3]
        before = text[max(0, m.start() - 60):m.start()]
        low = word.lower()
        listed = "·" in m[2]                 # "- 158 · напитков": etiket, çekilmez
        if not listed and any(low in fs for fs in RU.values()):
            word = slavic(RU, word, before, old, new)
        elif not listed and any(low in fs for fs in UK.values()):
            word = slavic(UK, word, before, old, new)
        elif not listed and low.startswith("مشروب"):
            word = arabic(word, old, new)
        return f"{new}{m[2]}{word}"

    out = near.sub(one, text)
    for left, right in LABELED:
        out = re.sub(rf"({left}){num}(?={right})", rf"\g<1>{new}", out)
    return out


def neutral(text: str) -> str:
    """Bilinen içecek sayılarını tek biçime indirger: stamp-freshness.py sayı
    değişikliğini yazının güncellenmesi saymasın."""
    n = json.loads(FACTS.read_text(encoding="utf-8"))["numbers"]
    return rewrite(text, {n["beverages"], *n["beverages_past"]}, 0)


# ── dosyalar ─────────────────────────────────────────────────
def site_files():
    for p in sorted(ROOT.rglob("*")):
        rel = p.relative_to(ROOT)
        if p.suffix in SUFFIXES and p.name not in SKIP_FILES and not SKIP_DIRS & set(rel.parts) and p.is_file():
            yield p


def updated_facts(text: str, old: int, past: set[int], new: int) -> str:
    text = re.sub(r'("beverages": )\d+', rf"\g<1>{new}", text, count=1)
    past = sorted((past | {old}) - {new})
    return re.sub(r'("beverages_past": )\[[^\]]*\]', rf"\g<1>{json.dumps(past)}", text, count=1)


def self_test() -> None:
    ru, uk = "для 91 напитка|Все 91 напиток|по 91 напитку|с 91 напитком", "із 91 напою|Усі 91 напій|по 91 напою|з 91 напоєм"
    for src, new, want in [
        (ru, 158, "для 158 напитков|Все 158 напитков|по 158 напиткам|с 158 напитками"),
        (ru, 102, "для 102 напитков|Все 102 напитка|по 102 напиткам|с 102 напитками"),
        (ru, 111, "для 111 напитков|Все 111 напитков|по 111 напиткам|с 111 напитками"),
        (uk, 158, "із 158 напоїв|Усі 158 напоїв|по 158 напоях|з 158 напоями"),
        (uk, 103, "із 103 напоїв|Усі 103 напої|по 103 напоях|з 103 напоями"),
        ("91 مشروبًا و91 مشروبًا", 105, "105 مشروبات و105 مشروبات"),
        ("91 içeceğin, 91-drink, 91 Getränken, 91 पेयों", 158, "158 içeceğin, 158-drink, 158 Getränken, 158 पेयों"),
        ("كل المشروبات الـ91 مع", 158, "كل المشروبات الـ158 مع"),
        ("91 kcal, %91 su, <strong>91</strong>, 0,91 içecek, 191 drinks", 158, None),
    ]:
        got = rewrite(src, {91}, new)
        assert got == (want or src), f"{src!r} → {new}: {got!r}"
        assert rewrite(got, {new}, 91) == src, f"geri dönüş: {src!r} ← {new}"
    good = {"added": True, "hydration": 1.0, "sugar": 0.0, "caffeine": 0.0, "alcohol": 0.0, "icon": "x",
            "category": "tea", "names": dict.fromkeys(APP_LANGS, "a")}
    items = {"a": good, "b": good | {"hidden": True}, "c": good | {"names": {"tr": "a"}},
             "d": good | {"category": "chain_coffee"}, "cola": {"hidden": True},
             "water": {"hidden": True}, "milk": {"free": True}}
    assert total(items, 91) == 91
    assert total({"a": good}, 91) == 92
    print("self-test: tamam")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--changed", action="store_true")
    ap.add_argument("--count", type=int)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        self_test()
        return 0

    facts_text = FACTS.read_text(encoding="utf-8")
    numbers = json.loads(facts_text)["numbers"]
    old, past = numbers["beverages"], set(numbers["beverages_past"])
    new = a.count
    if new is None:
        try:
            new = panel_count(numbers["beverages_built_in"])
            # Bozuk/boşalmış panel verisi siteye yansımasın
            if not old * 0.6 <= new <= old * 2.5:
                raise RuntimeError(f"beklenmedik sayı: {old} → {new}; elle: --count {new} --apply")
        except RuntimeError as e:
            print(f"::warning::İçecek sayısı: {e}. Kayıtlı sayı kullanılıyor: {old}", file=sys.stderr)
            if a.changed:
                print("false")
                return 1                     # iş kırmızı olsun, sahibine bildirim gitsin
            new = old
    if a.changed:
        print("true" if new != old else "false")
        return 0

    changed = 0
    for p in site_files():
        text = p.read_bytes().decode("utf-8")
        out = rewrite(text, past | {old}, new)
        if p == FACTS and new != old:
            out = updated_facts(out, old, past, new)
        if out != text:
            changed += 1
            if a.apply:
                p.write_bytes(out.encode("utf-8"))
    print(f"İçecek sayısı: {old} → {new} · {changed} dosya {'güncellendi' if a.apply else 'güncellenecek (önizleme)'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
