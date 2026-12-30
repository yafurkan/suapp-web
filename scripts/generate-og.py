#!/usr/bin/env python3
"""
Suu — paylaşım resimleri (WhatsApp, Instagram, X… bağlantı önizlemesi).

Kullanım:
    python3 scripts/generate-og.py                      # eksik ve başlığı değişen blog resimleri + etiketleri
    python3 scripts/generate-og.py blog/yeni-yazi.html  # tek yazı
    python3 scripts/generate-og.py --force              # hepsini yeniden çiz
    python3 scripts/generate-og.py --site               # hediye, ana sayfa ve genel resim (content/share.json)
    python3 scripts/generate-og.py --check              # yazmaz; çizilecek iş varsa 1 döner

Yayında KENDİLİĞİNDEN çalışır (deploy.yml): yeni yazı push edilince başlığı, dili ve
konusu okunur, resmi çizilir, yazıya bağlanır. Elle bir şey yapmak gerekmez.

Nasıl çalışır:
  - Sahne ve yazı scripts/share/card.html + card.js'te; Chrome ile çizilir (render.mjs).
    Kedi ve köpek sitedekiyle aynı koddan gelir (assets/js/suu-pet.js).
  - Dil klasörden (blog/<dil>/; kökteki blog/ TR), başlık <h1>'den, konu
    content/blog-index.json'dan okunur. Konu sahneyi, yazının adı dostun türünü,
    rengini ve duruşunu belirler; aynı yazı hep aynı resmi alır.
  - Çıktı: assets/og/blog/{slug}.jpg (TR), {dil}-{slug}.jpg (diğer diller) ve blog
    listesi için thumb/ altında 600×315 WebP.
  - content/share-images.json her resmin neyden çizildiğini tutar. Başlık, konu ya da
    tasarım (DESIGN) değişince resim yeniden çizilir.
  - Çizim başarısız olursa yazı genel resme (assets/og-image.png) bağlanır; bir
    bağlantı hiçbir zaman resimsiz kalmaz. Sonraki yayında yeniden denenir.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://suuapp.com"
BLOG_DIR = ROOT / "blog"
OG_DIR = ROOT / "assets" / "og" / "blog"
THUMB_DIR = OG_DIR / "thumb"
STATE = ROOT / "content" / "share-images.json"
SHARE = ROOT / "content" / "share.json"
FALLBACK = f"{BASE_URL}/assets/og-image.png"
BLOG_LANGS = {"en", "ar", "ru", "de", "it", "uk", "fr", "es"}
DESIGN = "pet-1"  # sahneler değişip hepsi yeniden çizilecekse artır


def blog_index():
    """Konu ataması build-blog-index.py ile aynı koddan okunur (iki liste ayrışmasın)."""
    sys.path.insert(0, str(ROOT / "scripts"))
    spec = importlib.util.spec_from_file_location("build_blog_index", ROOT / "scripts" / "build-blog-index.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def detect_lang(path: Path) -> str:
    """blog/<lang>/yazi.html → lang; blog/yazi.html → tr."""
    parent = path.resolve().parent
    return parent.name if parent.parent == BLOG_DIR and parent.name in BLOG_LANGS else "tr"


def extract_title(page: str) -> str | None:
    m = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
    if not m:
        return None
    text = re.sub(r"<br\s*/?>", " ", m.group(1), flags=re.I)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", text))).strip() or None


def name_for(path: Path) -> str:
    lang = detect_lang(path)
    return path.stem if lang == "tr" else f"{lang}-{path.stem}"


def seed_of(text: str) -> int:
    return int(hashlib.sha1(text.encode()).hexdigest()[:7], 16)


def key_of(spec: dict) -> str:
    raw = json.dumps([DESIGN, spec], ensure_ascii=False, sort_keys=True)
    return hashlib.sha1(raw.encode()).hexdigest()[:12]


def set_meta(page: str, url: str) -> str:
    """og:image, twitter:image ve yazının şemasındaki aynı görseli bu adrese çevirir; etiket yoksa ekler."""
    m = re.search(r'<meta\s+property="og:image"\s+content="([^"]*)"', page)
    for attr, name in (("property", "og:image"), ("name", "twitter:image")):
        page, n = re.subn(rf'(<meta\s+{attr}="{name}"\s+content=")[^"]*(")', rf"\g<1>{url}\g<2>", page)
        if not n:
            page = page.replace("</head>", f'    <meta {attr}="{name}" content="{url}">\n</head>', 1)
    # Yalnız yazının görseli: karşılaştırma sayfalarında uygulamanın kendi "image" alanı da var.
    if m:
        page = re.sub(rf'("image":\s*"){re.escape(m.group(1))}(")', rf"\g<1>{url}\g<2>", page)
    return page


def render(jobs: list[dict]) -> None:
    """Çizimi render.mjs'e verir. Hangi resmin çıktığına dosyadan bakılır; hata yayını durdurmaz."""
    try:
        subprocess.run(["node", str(ROOT / "scripts/share/render.mjs")], input=json.dumps(jobs), text=True,
                       cwd=ROOT, timeout=60 + 2 * len(jobs))
    except (OSError, subprocess.TimeoutExpired) as e:
        print(f"⚠ çizim çalışmadı: {e}", file=sys.stderr)


def draw(todo: dict[str, dict], state: dict[str, str]) -> list[str]:
    """todo: çıktı yolu → sahne tarifi. Çizilenlerin izi state'e yazılır, çizilemeyenler döner."""
    before = {out: (ROOT / out).stat().st_mtime_ns if (ROOT / out).exists() else 0 for out in todo}
    jobs = [{"out": out, **({"thumb": f"assets/og/blog/thumb/{Path(out).stem}.webp"} if s["kind"] == "blog" else {}), **s}
            for out, s in todo.items()]
    render(jobs)
    failed = []
    for out, spec in todo.items():
        f = ROOT / out
        if f.exists() and f.stat().st_mtime_ns != before[out]:
            state[out] = key_of(spec)
        else:
            failed.append(out)
    return failed


def blog_specs(paths: list[Path], problems: list[str]) -> dict[Path, dict]:
    bi = blog_index()
    cfg = json.loads(bi.CONFIG.read_text(encoding="utf-8"))
    by_cluster, by_page, page_cluster = bi.category_lookup(cfg, json.loads(bi.REGISTRY.read_text(encoding="utf-8")), [])
    labels = {c["key"]: c["label"] for c in cfg["categories"]}
    specs = {}
    for f in paths:
        page = f.read_text(encoding="utf-8")
        if 'http-equiv="refresh"' in page:
            continue  # yönlendirme sayfası
        lang, slug, title = detect_lang(f), f.stem, extract_title(page)
        if not title:
            problems.append(f"{f.relative_to(ROOT)}: <h1> yok, resim çizilemedi")
            continue
        cat = (by_page.get(f"{lang}/{slug}") or by_cluster.get(page_cluster.get((lang, slug)))
               or next((k for pat, k in bi.GUESS if re.search(pat, slug)), "water"))
        specs[f] = {"kind": "blog", "lang": lang, "title": title, "cat": cat,
                    "label": labels[cat].get(lang) or labels[cat]["en"], "seed": seed_of(f"{lang}/{slug}")}
    return specs


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("path", nargs="?", help="tek bir yazı (ör. blog/yeni-yazi.html)")
    ap.add_argument("--force", action="store_true", help="değişmeyenleri de yeniden çiz")
    ap.add_argument("--site", action="store_true", help="hediye, ana sayfa ve genel resmi çiz")
    ap.add_argument("--check", action="store_true", help="yazmadan denetle")
    args = ap.parse_args()

    state = json.loads(STATE.read_text(encoding="utf-8")) if STATE.exists() else {}
    problems: list[str] = []

    if args.site:
        specs, wanted = {}, json.loads(SHARE.read_text(encoding="utf-8"))["images"]
    else:
        paths = [(ROOT / args.path).resolve()] if args.path else sorted(BLOG_DIR.rglob("*.html"))
        if args.path and not paths[0].exists():
            sys.exit(f"Dosya bulunamadı: {args.path}")
        specs = blog_specs(paths, problems)
        wanted = {f"assets/og/blog/{name_for(f)}.jpg": s for f, s in specs.items()}

    def stale(out: str, spec: dict) -> bool:
        thumb = THUMB_DIR / f"{Path(out).stem}.webp"
        return state.get(out) != key_of(spec) or not (ROOT / out).exists() or (spec["kind"] == "blog" and not thumb.exists())

    todo = {o: s for o, s in wanted.items() if args.force or stale(o, s)}
    failed: list[str] = []
    if todo and not args.check:
        failed = draw(todo, state)
        if not args.path and not args.site:  # silinen yazıların izi kalmasın
            state = {k: v for k, v in state.items() if k in wanted or not k.startswith("assets/og/blog/")}
        STATE.write_text(json.dumps(dict(sorted(state.items())), indent=0) + "\n", encoding="utf-8")

    relinked = 0
    for f in specs:
        out = f"assets/og/blog/{name_for(f)}.jpg"
        page = f.read_text(encoding="utf-8")
        new = set_meta(page, f"{BASE_URL}/{out}" if (ROOT / out).exists() else FALLBACK)
        if new != page:
            relinked += 1
            if not args.check:
                f.write_text(new, encoding="utf-8")

    problems += [f"{o}: çizilemedi" for o in failed]
    print(f"{len(wanted)} resim · {len(todo) - len(failed)} {'çizilecek' if args.check else 'çizildi'} · "
          f"{relinked} yazının etiketi {'değişecek' if args.check else 'güncellendi'}")
    for p in problems:
        print(f"  ⚠ {p}")
    return 1 if problems or (args.check and (todo or relinked)) else 0


if __name__ == "__main__":
    sys.exit(main())
