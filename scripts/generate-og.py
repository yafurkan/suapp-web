#!/usr/bin/env python3
"""
Suu — Blog OG görseli üretici.

Kullanım:
    # Eksik olan tüm OG görsellerini üret
    python3 scripts/generate-og.py

    # Belirli bir yazı için
    python3 scripts/generate-og.py blog/yeni-yazi.html

    # Tüm yazıları yeniden üret (mevcut PNG'leri ezer)
    python3 scripts/generate-og.py --force

    # Site geneli varsayılan görsel (assets/og-image.png)
    python3 scripts/generate-og.py --default

    # PNG üret ve aynı zamanda yazının og:image / twitter:image / Article
    # schema'sını güncelle (yeni yazılar için tavsiye edilir)
    python3 scripts/generate-og.py --update-meta

Bağımlılıklar:
    pip3 install Pillow arabic_reshaper python-bidi
    Fontlar: macOS'ta Arial + SF Arabic; Linux'ta Liberation Sans (Arial ile
    metrik uyumlu) + DejaVu Sans (fonts-liberation, fonts-dejavu paketleri).

Notlar:
    - Dil yazının klasöründen tespit edilir (blog/<lang>/; kökteki blog/ TR).
      Eskiden yalnızca en/ar/ru biliniyordu — de/it/uk yazıları TR sayılıp
      TR tagline'ı ve öneksiz dosya adıyla üretiliyordu.
    - Başlık <h1>'den çekilir.
    - Çıktı: assets/og/blog/{slug}.png  (TR)
              assets/og/blog/{lang}-{slug}.png (diğer diller)
    - Üretilmiş sayfalarda (build-compare.py) --update-meta REDDEDİLİR: bir
      sonraki build meta'yı geri yazar. Builder görseli kendisi bulur
      (assets/og/blog/ altında dosya varsa og:image/Article.image ona döner).
"""
from __future__ import annotations

import argparse
import html
import os
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
    import arabic_reshaper
    from bidi.algorithm import get_display
except ImportError as e:
    sys.exit(f"Eksik bağımlılık: {e.name}\n"
             "Yükleme: pip3 install Pillow arabic_reshaper python-bidi")


# === Yapılandırma =========================================================

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://suuapp.com"
OG_DIR = ROOT / "assets" / "og" / "blog"
BLOG_DIR = ROOT / "blog"

# Fontlar — önce macOS (asıl görseller bunlarla üretildi), yoksa Linux
# karşılıkları: Liberation Sans, Arial ile metrik uyumludur (satır kırılımları
# aynı kalır); Arapça için DejaVu Sans Bold.
def _first_font(*paths: str) -> str:
    for path in paths:
        if os.path.exists(path):
            return path
    sys.exit("Font bulunamadı: " + " | ".join(paths))


LATIN_BOLD = _first_font("/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                         "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
                         "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf")
LATIN_REG = _first_font("/System/Library/Fonts/Supplemental/Arial.ttf",
                        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
                        "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf")
AR_FONT = _first_font("/System/Library/Fonts/SFArabic.ttf",
                      "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
# Alt satır (tagline) normal ağırlıkta — macOS'ta SF Arabic ikisini de karşılıyor.
AR_FONT_REG = _first_font("/System/Library/Fonts/SFArabic.ttf",
                          "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")

# Görsel boyutları (FB/Twitter/LinkedIn standardı)
W, H = 1200, 630

# Tagline (her dil için)
TAGLINES = {
    "tr": "Su · Kalori · Egzersiz",
    "en": "Water · Calories · Workouts",
    "ar": "الماء · السعرات · التمارين",
    "ru": "Вода · Калории · Тренировки",
    "de": "Wasser · Kalorien · Training",
    "it": "Acqua · Calorie · Allenamento",
    "uk": "Вода · Калорії · Тренування",
    "fr": "Eau · Calories · Sport",
    "es": "Agua · Calorías · Ejercicio",
}
BLOG_LANGS = {"en", "ar", "ru", "de", "it", "uk", "fr", "es"}
GENERATED_MARK = "ÜRETİLMİŞ DOSYA"


# === Görsel üretimi =======================================================

def _is_arabic(ch: str) -> bool:
    cp = ord(ch)
    return (
        (0x0600 <= cp <= 0x06FF)
        or (0x0750 <= cp <= 0x077F)
        or (0x08A0 <= cp <= 0x08FF)
        or (0xFB50 <= cp <= 0xFDFF)
        or (0xFE70 <= cp <= 0xFEFF)
    )


# --- Marka (2026-12-01): yeni logo — koyu zemin + beyaz damla-yaprak amblemi +
# mavi ışıltı. Kaynak: assets/brand/suu-drop-512.png ve suu-lockup-512.png
# (Desktop/yenilogo.jpeg'den üretildi). Eski mavi degrade + çizilmiş damla
# eski logoydu; kullanıcı 2026-12-01'de değiştirilmesini istedi.
BRAND_DIR = ROOT / "assets" / "brand"
BG_INNER = (26, 32, 40)      # #1A2028 — rozetle aynı radyal degrade
BG_OUTER = (4, 6, 9)         # #040609
GLOW = (94, 170, 255)        # rozet ışıltısı
PILLARS = ((59, 130, 246), (34, 197, 94), (251, 113, 133))  # su · beslenme · hareket
_ASSET_CACHE: dict = {}


def _asset(name: str) -> "Image.Image":
    if name not in _ASSET_CACHE:
        _ASSET_CACHE[name] = Image.open(BRAND_DIR / name).convert("RGBA")
    return _ASSET_CACHE[name]


def _brand_background(cx: float = 0.22, cy: float = 0.18) -> "Image.Image":
    """Radyal koyu degrade (#1A2028 → #040609) + iki yumuşak mavi ışıltı."""
    from PIL import ImageFilter
    grad = Image.radial_gradient("L").resize((int(W * 2.4), int(W * 2.4)))
    ox, oy = int(W * 2.4 / 2 - W * cx), int(W * 2.4 / 2 - H * cy)
    mask = grad.crop((ox, oy, ox + W, oy + H))
    img = Image.composite(Image.new("RGB", (W, H), BG_OUTER),
                          Image.new("RGB", (W, H), BG_INNER), mask).convert("RGBA")
    bloom = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bloom)
    bd.ellipse([int(W * cx) - 260, int(H * cy) - 200, int(W * cx) + 260, int(H * cy) + 200],
               fill=GLOW + (34,))
    bd.ellipse([W - 360, H - 220, W + 260, H + 260], fill=GLOW + (16,))
    bloom = bloom.filter(ImageFilter.GaussianBlur(90))
    return Image.alpha_composite(img, bloom)


def _paste_glowing(img: "Image.Image", logo: "Image.Image", x: int, y: int, h: int,
                   glow_radius: int = 14, glow_alpha: float = 0.85) -> int:
    """Beyaz amblemi kendi mavi ışıltısıyla bindirir; çizilen genişliği döner."""
    from PIL import ImageFilter
    w = round(logo.width * h / logo.height)
    lg = logo.resize((w, h), Image.LANCZOS)
    pad = glow_radius * 3
    glow = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), GLOW + (0,))
    alpha = Image.new("L", glow.size, 0)
    alpha.paste(lg.getchannel("A"), (pad, pad))
    alpha = alpha.filter(ImageFilter.GaussianBlur(glow_radius)).point(lambda v: int(v * glow_alpha))
    glow.putalpha(alpha)
    img.alpha_composite(glow, (x - pad, y - pad))
    img.alpha_composite(lg, (x, y))
    return w


def _pillar_bar(draw, x: int, y: int, seg: int = 34, gap: int = 8, rtl: bool = False) -> None:
    """Üç sütun rengini (su · beslenme · hareket) gösteren kısa çubuk."""
    cols = PILLARS[::-1] if rtl else PILLARS
    for i, c in enumerate(cols):
        sx = x + i * (seg + gap)
        draw.rounded_rectangle([sx, y, sx + seg, y + 6], radius=3, fill=c + (255,))


def _measure_mixed(draw, text, ar_font, latin_font):
    total = 0
    for ch in text:
        font = ar_font if _is_arabic(ch) else latin_font
        bbox = draw.textbbox((0, 0), ch, font=font)
        total += bbox[2] - bbox[0]
    return total


def _draw_mixed(draw, x, y, text, ar_font, latin_font, fill):
    cur = x
    for ch in text:
        font = ar_font if _is_arabic(ch) else latin_font
        draw.text((cur, y), ch, font=font, fill=fill)
        bbox = draw.textbbox((0, 0), ch, font=font)
        cur += bbox[2] - bbox[0]


def _wrap_mixed(text, draw, ar_font, latin_font, max_w):
    words = text.split(" ")
    lines, cur = [], []
    for w in words:
        test = " ".join(cur + [w])
        if _measure_mixed(draw, test, ar_font, latin_font) <= max_w:
            cur.append(w)
        else:
            if cur:
                lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def _visual_ar(text: str) -> str:
    return get_display(arabic_reshaper.reshape(text))


def _wrap_ar(text, draw, ar_font, latin_font, max_w):
    """Arapça başlığı MANTIKSAL sırada satırlara böler, sonra her satırı ayrı
    ayrı görsel sıraya çevirir. Eskiden bidi dönüşümü önce tüm başlığa
    uygulanıyor, ardından bölünüyordu — görsel dizgenin başı mantıksal sonu
    olduğu için satırlar ters sırada çıkıyordu (son kelimeler en üstte)."""
    words = text.split(" ")
    lines, cur = [], []
    for w in words:
        test = " ".join(cur + [w])
        if _measure_mixed(draw, _visual_ar(test), ar_font, latin_font) <= max_w:
            cur.append(w)
        else:
            if cur:
                lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return [_visual_ar(ln) for ln in lines]


def _wrap_latin(text, draw, font, max_w):
    words = text.split()
    lines, cur = [], []
    for w in words:
        test = " ".join(cur + [w])
        b = draw.textbbox((0, 0), test, font=font)
        if b[2] - b[0] <= max_w:
            cur.append(w)
        else:
            if cur:
                lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def make_og_image(title: str, output_path: Path, lang: str = "tr") -> None:
    """Bir blog yazısı için 1200x630 OG görseli üretir (yeni marka)."""
    is_rtl = lang == "ar"
    img = _brand_background(cx=0.78 if is_rtl else 0.22)
    draw = ImageDraw.Draw(img)

    # Marka: ışıltılı amblem + "Suu" (her zaman Latin font)
    emblem = _asset("suu-drop-512.png")
    brand_font = ImageFont.truetype(LATIN_BOLD, 50)
    eh = 70
    bb = draw.textbbox((0, 0), "Suu", font=brand_font)
    tw = bb[2] - bb[0]
    if is_rtl:
        ew = round(emblem.width * eh / emblem.height)
        _paste_glowing(img, emblem, W - 80 - ew, 52, eh)
        draw.text((W - 80 - ew - 18 - tw, 62), "Suu", font=brand_font, fill=(255, 255, 255))
    else:
        ew = _paste_glowing(img, emblem, 80, 52, eh)
        draw.text((80 + ew + 18, 62), "Suu", font=brand_font, fill=(255, 255, 255))

    shadow = (0, 0, 0, 140)
    # Başlık
    if lang == "ar":
        size = 64
        ar_f = ImageFont.truetype(AR_FONT, size)
        latin_f = ImageFont.truetype(LATIN_BOLD, size)
        lines = _wrap_ar(title, draw, ar_f, latin_f, W - 160)
        while len(lines) > 4 and size > 36:
            size -= 4
            ar_f = ImageFont.truetype(AR_FONT, size)
            latin_f = ImageFont.truetype(LATIN_BOLD, size)
            lines = _wrap_ar(title, draw, ar_f, latin_f, W - 160)
        line_h = size + 12
        total_h = len(lines) * line_h
        start_y = (H - total_h) // 2 + 10
        for i, ln in enumerate(lines):
            y = start_y + i * line_h
            tw = _measure_mixed(draw, ln, ar_f, latin_f)
            x = W - 80 - tw
            _draw_mixed(draw, x + 2, y + 3, ln, ar_f, latin_f, shadow)
            _draw_mixed(draw, x, y, ln, ar_f, latin_f, (255, 255, 255))
    else:
        size = 64
        tf = ImageFont.truetype(LATIN_BOLD, size)
        lines = _wrap_latin(title, draw, tf, W - 160)
        while len(lines) > 4 and size > 36:
            size -= 4
            tf = ImageFont.truetype(LATIN_BOLD, size)
            lines = _wrap_latin(title, draw, tf, W - 160)
        line_h = size + 12
        total_h = len(lines) * line_h
        start_y = (H - total_h) // 2 + 10
        for i, ln in enumerate(lines):
            y = start_y + i * line_h
            draw.text((82, y + 3), ln, font=tf, fill=shadow)
            draw.text((80, y), ln, font=tf, fill=(255, 255, 255))

    # Alt bilgi: sütun çubuğu + tagline + URL
    tagline = TAGLINES[lang]
    soft, softer = (214, 222, 233, 255), (150, 164, 182, 255)
    if lang == "ar":
        _pillar_bar(draw, W - 80 - 118, H - 112, rtl=True)
        tagline = get_display(arabic_reshaper.reshape(tagline))
        ar_tag = ImageFont.truetype(AR_FONT_REG, 28)
        latin_tag = ImageFont.truetype(LATIN_REG, 28)
        tw = _measure_mixed(draw, tagline, ar_tag, latin_tag)
        _draw_mixed(draw, W - 80 - tw, H - 92, tagline, ar_tag, latin_tag, soft)
        url_f = ImageFont.truetype(LATIN_REG, 26)
        bbox = draw.textbbox((0, 0), "suuapp.com", font=url_f)
        tw = bbox[2] - bbox[0]
        draw.text((W - 80 - tw, H - 52), "suuapp.com", font=url_f, fill=softer)
    else:
        _pillar_bar(draw, 80, H - 112)
        tag_f = ImageFont.truetype(LATIN_REG, 28)
        draw.text((80, H - 92), tagline, font=tag_f, fill=soft)
        draw.text((80, H - 52), "suuapp.com", font=ImageFont.truetype(LATIN_REG, 26), fill=softer)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(output_path, "PNG", optimize=True)


DEFAULT_OG_PATH = ROOT / "assets" / "og-image.png"


def make_default_og(output_path: Path = DEFAULT_OG_PATH) -> None:
    """Site geneli varsayılan OG görseli (264+ sayfa): kilit logo + üç sütun."""
    img = _brand_background(cx=0.24, cy=0.5)
    draw = ImageDraw.Draw(img)
    lockup = _asset("suu-lockup-512.png")
    lh = 380
    lw = _paste_glowing(img, lockup, 120, (H - lh) // 2, lh, glow_radius=18, glow_alpha=0.75)
    x = 120 + lw + 90
    big = ImageFont.truetype(LATIN_BOLD, 58)
    draw.text((x, 170), "Water, calories", font=big, fill=(255, 255, 255))
    draw.text((x, 240), "& workouts", font=big, fill=(255, 255, 255))
    draw.text((x, 310), "in one app", font=big, fill=(142, 197, 255))
    _pillar_bar(draw, x, 410, seg=44, gap=10)
    reg = ImageFont.truetype(LATIN_REG, 28)
    draw.text((x, 440), "Free on iOS & Android", font=reg, fill=(214, 222, 233))
    draw.text((x, 482), "suuapp.com", font=ImageFont.truetype(LATIN_REG, 26), fill=(150, 164, 182))
    img.convert("RGB").save(output_path, "PNG", optimize=True)


# === Yardımcılar ==========================================================

def detect_lang(path: Path) -> str:
    """blog/<lang>/yazi.html → lang; blog/yazi.html → tr."""
    parent = path.resolve().parent
    if parent.parent == BLOG_DIR and parent.name in BLOG_LANGS:
        return parent.name
    return "tr"


def extract_title(html_path: Path) -> str | None:
    content = html_path.read_text(encoding="utf-8")
    m = re.search(r"<h1[^>]*>(.*?)</h1>", content, re.DOTALL)
    if not m:
        return None
    # <br> satır sonu → boşluk ("Mode:<br>Track" → "Mode: Track"); diğer
    # etiketler sessizce silinir. Varlıklar (&#39; &amp;) çözülür — üretilmiş
    # sayfalarda Jinja autoescape başlığı kaçışlı basıyor.
    text = re.sub(r"<br\s*/?>", " ", m.group(1), flags=re.I)
    text = html.unescape(re.sub(r"<[^>]+>", "", text))
    return re.sub(r"\s+", " ", text).strip()


def og_path_for(html_path: Path) -> Path:
    lang = detect_lang(html_path)
    slug = html_path.stem + ".png"
    name = f"{lang}-{slug}" if lang != "tr" else slug
    return OG_DIR / name


def og_url_for(html_path: Path) -> str:
    return f"{BASE_URL}/assets/og/blog/{og_path_for(html_path).name}"


def update_meta_tags(html_path: Path) -> dict:
    """og:image, twitter:image ve Article schema image alanlarını günceller."""
    url = og_url_for(html_path)
    content = html_path.read_text(encoding="utf-8")
    original = content
    changes = {"og": 0, "twitter": 0, "schema": 0}

    content, n = re.subn(
        r'(<meta\s+property="og:image"\s+content=")[^"]*(")',
        rf"\g<1>{url}\g<2>", content,
    )
    changes["og"] = n

    content, n = re.subn(
        r'(<meta\s+name="twitter:image"\s+content=")[^"]*(")',
        rf"\g<1>{url}\g<2>", content,
    )
    changes["twitter"] = n

    # Article schema: "image": "https://..."
    content, n = re.subn(
        r'("image":\s*")https://suuapp\.com/assets/og[^"]*(")',
        rf"\g<1>{url}\g<2>", content,
    )
    changes["schema"] = n

    if content != original:
        html_path.write_text(content, encoding="utf-8")
    return changes


# === CLI ==================================================================

def collect_targets(args) -> list[Path]:
    if args.path:
        p = (ROOT / args.path).resolve()
        if not p.exists():
            sys.exit(f"Dosya bulunamadı: {args.path}")
        return [p]
    return sorted(BLOG_DIR.rglob("*.html"))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("path", nargs="?",
                    help="Belirli bir blog yazısının yolu (opsiyonel)")
    ap.add_argument("--force", action="store_true",
                    help="Mevcut PNG'leri yeniden üret")
    ap.add_argument("--default", action="store_true",
                    help="Site geneli assets/og-image.png'yi yeni markayla yeniden üret")
    ap.add_argument("--update-meta", action="store_true",
                    help="Yazının og:image / twitter:image / schema'sını güncelle")
    args = ap.parse_args()

    if args.default:
        make_default_og()
        print(f"  ✓ {DEFAULT_OG_PATH.relative_to(ROOT)}")
        return 0

    targets = collect_targets(args)

    stats = {"generated": 0, "skipped": 0, "meta_updated": 0, "errors": []}

    for html in targets:
        rel = html.relative_to(ROOT)
        title = extract_title(html)
        if not title:
            stats["errors"].append(f"{rel}: <h1> bulunamadı")
            continue

        lang = detect_lang(html)
        out = og_path_for(html)

        if out.exists() and not args.force:
            stats["skipped"] += 1
        else:
            try:
                make_og_image(title, out, lang)
                stats["generated"] += 1
                print(f"  ✓ {out.name}")
            except Exception as e:
                stats["errors"].append(f"{rel}: {e}")
                continue

        if args.update_meta and GENERATED_MARK in html.read_text(encoding="utf-8"):
            print(f"    meta atlandı (üretilmiş sayfa — build-compare.py görseli kendisi bulur): {rel}")
        elif args.update_meta:
            try:
                ch = update_meta_tags(html)
                if any(ch.values()):
                    stats["meta_updated"] += 1
                    print(f"    meta güncellendi: og={ch['og']} tw={ch['twitter']} schema={ch['schema']}")
            except Exception as e:
                stats["errors"].append(f"{rel} (meta): {e}")

    print()
    print(f"Üretildi:  {stats['generated']}")
    print(f"Atlandı (zaten var): {stats['skipped']}")
    if args.update_meta:
        print(f"Meta güncellendi: {stats['meta_updated']}")
    if stats["errors"]:
        print(f"\nHatalar ({len(stats['errors'])}):")
        for e in stats["errors"]:
            print(f"  ✗ {e}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
