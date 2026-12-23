#!/usr/bin/env python3
"""
Suu — besin değeri içe aktarıcı (content/foods/data.json)

"Kaç kalori" sayfalarındaki bütün sayılar buradan gelir; metinlerde elle
yazılmış kalori yoktur (bkz. build-food-pages.py → yer tutucular).

Kaynaklar:
  · BLS 4.0 (2025) — Max Rubner-Institut, Bundeslebensmittelschlüssel.
    Lisans CC BY 4.0: "Bei Verwendung ist das Max Rubner-Institut als
    Herausgeber zu nennen." İndirme: https://blsdb.de/download → .xlsx
  · USDA SR28 — ABD Tarım Bakanlığı, kamu malı. ABBREV.txt (kod: U + NDB no).
    BLS'te karşılığı olmayan birkaç kayıt ve "başka tabloda ne yazıyor" notları
    için. USDA karbonhidratı lifi içerir; AB tanımına (kullanılabilir
    karbonhidrat) uysun diye lif düşülür. Tuz = sodyum × 2,5.

Yalnızca content/foods/pages.json'da adı geçen kodlar alınır. Yeni yiyecek
eklerken: kodu pages.json'a yaz, bu scripti yeniden çalıştır.

Kullanım (openpyxl gerekir):
    python3 scripts/import-food-data.py <BLS.xlsx> <ABBREV.txt>            # önizleme
    python3 scripts/import-food-data.py <BLS.xlsx> <ABBREV.txt> --apply
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = ROOT / "content" / "foods" / "pages.json"
DATA = ROOT / "content" / "foods" / "data.json"

BLS_COLS = {"kcal": "ENERCC ", "kj": "ENERCJ ", "water": "WATER ", "prot": "PROT625 ", "fat": "FAT ",
            "cho": "CHO ", "fib": "FIBT ", "sugar": "SUGAR ", "salt": "NACL "}
RE_CODE = re.compile(r'(?<![A-Za-z0-9])([A-Z][0-9A-Z]\d[0-9A-Z]{4}|[A-Z]\d[A-Z]\d{4}|U\d{5})(?![A-Za-z0-9])')


def num(v) -> float | None:
    try:
        return float(str(v).replace(",", "."))
    except ValueError:
        return None


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 2:
        print(__doc__)
        return 2
    import openpyxl

    codes = sorted(set(RE_CODE.findall(PAGES.read_text(encoding="utf-8"))))
    ws = openpyxl.load_workbook(args[0], read_only=True).worksheets[0]
    rows = ws.iter_rows(values_only=True)
    head = [str(x) for x in next(rows)]
    idx = {k: next(i for i, h in enumerate(head) if h.startswith(p)) for k, p in BLS_COLS.items()}
    bls = {r[0]: r for r in rows if r and r[0]}
    usda = {}
    for line in Path(args[1]).read_text(encoding="latin-1").splitlines():
        cells = [c.strip("~") for c in line.split("^")]
        usda["U" + cells[0]] = cells

    out: dict[str, dict] = {}
    missing = []
    for code in codes:
        if code in bls:
            r = bls[code]
            vals = {k: num(r[i]) for k, i in idx.items()}
            out[code] = {"src": "bls", "name": r[1], **{k: None if v is None else round(v, 3) for k, v in vals.items()}}
        elif code in usda:
            c = usda[code]
            f = lambda i: float(c[i]) if c[i] else None  # noqa: E731
            out[code] = {"src": "usda", "name": c[1], "kcal": f(3), "kj": round(f(3) * 4.184), "water": f(2),
                         "prot": f(4), "fat": f(5), "cho": round(f(7) - (f(8) or 0), 2), "fib": f(8), "sugar": f(9),
                         "salt": round(f(15) * 2.5 / 1000, 3) if c[15] else None, "refuse": f(52)}
        else:
            missing.append(code)
    print(f"{len(out)} kayıt" + (f" · KAYNAKTA YOK: {missing}" if missing else ""))
    if missing:
        return 1
    text = json.dumps(out, ensure_ascii=False, indent=1) + "\n"
    if "--apply" in sys.argv:
        DATA.write_text(text, encoding="utf-8")
        print("yazıldı:", DATA.relative_to(ROOT))
    else:
        print("önizleme —", "değişiklik yok" if DATA.exists() and DATA.read_text(encoding="utf-8") == text else "değişir (--apply)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
