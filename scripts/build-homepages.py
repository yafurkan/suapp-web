#!/usr/bin/env python3
"""
Suu — Ana sayfa üreticisi (7 dil, tek şablon)

Girdi:
    content/home/_template.html.j2   ortak şablon
    content/home/<lang>.json         dile özel metinler
    content/suu-facts.json           paylaşılan gerçekler (fiyat, link, sayı)

Çıktı:
    tr → index.html
    xx → hosgeldiniz-xx.html

Neden üretici: aynı sayfayı 7 dilde elle sürdürmek imkânsız. Bir bölüm
değişince şablon bir kez güncellenir, 7 dosya yeniden üretilir. Hreflang
kümesi ve JSON-LD de buradan çıkar — sapma olamaz.

Kullanım:
    python3 scripts/build-homepages.py            # önizleme (fark özeti)
    python3 scripts/build-homepages.py --apply
    python3 scripts/build-homepages.py --apply --lang tr,en
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from _langs import home_files, lang_names, published as published_langs

try:
    from jinja2 import Environment, FileSystemLoader, StrictUndefined
except ImportError:
    print("HATA: jinja2 gerekli.  pip3 install jinja2", file=sys.stderr)
    raise SystemExit(2)

ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / "content" / "home"
FACTS = ROOT / "content" / "suu-facts.json"
REGISTRY = ROOT / "content" / "page-registry.json"
BASE = "https://suuapp.com"

# x-default hedef dili kayıt defterinden gelir. Şablonda sabit kodluyken
# her build inject-hreflang.py'nin işini geri alıyordu.
XDEFAULT_LANG = json.loads(REGISTRY.read_text(encoding="utf-8")).get("_xdefault", "tr")

# Dil tablosu: content/languages.json (bkz. scripts/_langs.py)
TARGETS: dict[str, tuple[str, str, str]] = home_files()

# Dilin kendi adıyla — footer'daki statik dil satırı için. Dil seçici JS ile
# çalışıyor; tarayıcılar ve yapay zekâ getiricileri JS çalıştırmadığından
# çevirilerin keşfedilebilir olması için gövdede gerçek <a> bağlantısı şart.
LANG_NAMES: dict[str, str] = lang_names()


def shot(platform: str, lang: str, slug: str) -> str:
    """Ekran görüntüsünün src'sini DERLEME anında çöz.

    assets/js/screenshots.js zaten dil → tr → placeholder zinciri kuruyor, ama
    o zincir onerror ile çalışıyor: Türkçe olmayan her ana sayfa önce 404 alıp
    sonra doğru görseli çekiyordu. Hero görseli lazy DEĞİL, yani bu doğrudan
    LCP'ye biniyor ve tarayıcılara 404 gösteriyordu. Dosya diskte hangi dilde
    varsa onu basıyoruz; JS zinciri emniyet ağı olarak kalıyor.
    """
    base = ROOT / "assets" / "screenshots" / platform
    # Kendi görüntüsü olmayan dil (fr/es, 2026-12) Türkçe arayüz yerine
    # İngilizce arayüzü göstersin; Türkçe yalnızca son çare.
    chain = (lang, "tr") if lang == "tr" else (lang, "en", "tr")
    for code in chain:
        if (base / code / f"{slug}.webp").exists():
            return f"/assets/screenshots/{platform}/{code}/{slug}.webp"
    return "/assets/screenshots/_placeholder.svg"


HOME_SHOTS = ROOT / "assets" / "home" / "shots"


def home_shot(name: str, lang: str) -> str:
    """Ana sayfadaki güncel uygulama ekranı; o dilde yoksa İngilizcesi.

    "drink" (içecek seçici) yalnız çekildiği dillerde gösterilir, başka dilin
    ekranı araya karışmasın diye yedeği yoktur: boş dize döner.
    """
    for code in (lang,) if name == "drink" else (lang, "en"):
        if (HOME_SHOTS / f"{code}-{name}.webp").exists():
            return f"/assets/home/shots/{code}-{name}.webp"
    return ""


def home_shot_h(name: str) -> int:
    """640 px genişlikteki ekran görüntüsünün yüksekliği (scripts dışı üretim)."""
    return {"home": 1216, "dark": 1216}.get(name, 1391)


def page_url(lang: str) -> str:
    return f"{BASE}/" if lang == "tr" else f"{BASE}/{TARGETS[lang][0]}"


def rel_home(lang: str) -> str:
    """Footer bağlantıları için köke göre yol."""
    return "/" if lang == "tr" else f"/{TARGETS[lang][0]}"


def build_jsonld(lang: str, data: dict, facts: dict) -> str:
    """Ana sayfanın @graph'ı. Sayılar suu-facts.json'dan, metinler dil dosyasından."""
    n = facts["numbers"]
    links = facts["links"]
    founder = facts["entities"]["founder"]
    langs = [l["code"] for l in facts["languages"]["supported"]]
    plans = {p["id"]: p for p in facts["pricing"]["plans"]}
    # Her mağazanın kendi düğümü: iOS → #suuapp-ios, Android → #suuapp-android
    # (suu-facts.json → entities.app_ids). Karma tek bir uygulama düğümü yok.
    app_ids = facts["entities"]["app_ids"]
    watch = facts["platform_matrix"]["apple_watch"]

    def app_node(os_name: str, platform: str, download: str, rating, rating_count, features: list[str]) -> dict:
        # Apple Watch yalnızca iOS düğümünün özelliği; değer platform_matrix'ten
        # gelir (eskiden iki düğümde de sabit "coming soon" yazıyordu).
        watch_value = {"yes": "available", "coming_soon": "coming soon"}.get(watch.get(platform))
        node = {
            "@type": ["MobileApplication", "HealthAndFitnessApplication"],
            "@id": app_ids[platform],
            # iOS: App Store adı (dile göre) · Android: Google Play adı (sahibi teyitli,
            # tek ad; mağazanın TR yerelleştirmesi alternateName'de).
            "name": (facts["identity"]["store_title_play"] if platform == "android"
                     else facts["identity"]["store_title"].get(lang, facts["identity"]["store_title"]["en"])),
            "alternateName": (facts["identity"].get("store_title_play_alternates", []) + ["Suu"]
                              if platform == "android" else "Suu"),
            "operatingSystem": os_name,
            "applicationCategory": "HealthApplication",
            "url": page_url(lang),
            "downloadUrl": download,
            "installUrl": download,
            "inLanguage": langs,
            "author": {"@id": f"{BASE}/#furkan"},
            "publisher": {"@id": f"{BASE}/#organization"},
            "screenshot": f"{BASE}/assets/screenshots/{platform}/{lang}/ana-ekran.webp",
            "offers": [
                {"@type": "Offer", "name": data["pricing"]["plans"][0]["name"], "price": "0", "priceCurrency": facts["pricing"]["currency"]},
                {"@type": "Offer", "name": data["pricing"]["plans"][1]["name"], "price": str(plans["yearly"]["price_try"]), "priceCurrency": "TRY"},
                {"@type": "Offer", "name": "Premium", "price": str(plans["monthly"]["price_try"]), "priceCurrency": "TRY"},
                {"@type": "Offer", "name": "Family", "price": str(plans["family"]["price_try"]), "priceCurrency": "TRY"},
            ],
            "featureList": features,
            "additionalProperty": [
                {"@type": "PropertyValue", "name": "beverages", "value": str(n["beverages"])},
                {"@type": "PropertyValue", "name": "sportActivities", "value": str(n["sport_activities"])},
                {"@type": "PropertyValue", "name": "languages", "value": str(facts["languages"]["count"])},
            ] + ([{"@type": "PropertyValue", "name": "freeAiAnalysesPerDay", "value": str(n["free_ai_analyses_per_day"])}]
                 if n.get("free_ai_analyses_per_day") else []) + [
                {"@type": "PropertyValue", "name": "freeTrialDays", "value": str(n["free_trial_days"])},
            ] + ([{"@type": "PropertyValue", "name": "appleWatch", "value": watch_value}] if watch_value else []),
        }
        # AggregateRating yalnızca O MAĞAZANIN kendi sayımı doğrulanmışsa basılır.
        # Blended puan / başka mağazanın count'unu ödünç almak Google'ın
        # yapılandırılmış veri politikasını ihlal eder ve AI kaynaklarında güven kaybettirir.
        if rating is not None and rating_count:
            node["aggregateRating"] = {
                "@type": "AggregateRating",
                "ratingValue": str(rating),
                "bestRating": "5",
                "ratingCount": str(rating_count),
            }
        return node

    graph = [
        {
            "@type": "Organization",
            "@id": f"{BASE}/#organization",
            "name": "Suu",
            "url": BASE,
            "logo": {"@type": "ImageObject", "url": f"{BASE}/assets/favicon-512.png", "width": 512, "height": 512},
            "email": links["support_email"],
            "founder": {"@id": f"{BASE}/#furkan"},
            "foundingLocation": {"@type": "Place", "name": "İstanbul, Türkiye"},
            "areaServed": ["TR", "SA", "AE", "KW", "QA", "RU", "DE", "IT", "IN", "US", "GB"],
            # Yıl granülerliği bilinçli: kesin gün Play Console'dan teyit edilmeden
            # gün/ay yazmak doğrulanabilir bir iddiayı uydurmak olur.
            # suu-facts.json _needs_confirmation'daki madde kapanınca daraltılabilir.
            **({"foundingDate": facts["identity"]["founded"]} if facts["identity"].get("founded") else {}),
            # Yalnızca KURULUŞUN kendi resmî profilleri: iki mağaza kaydı + resmî
            # sosyal hesaplar (links.official_profiles). Kurucunun kişisel LinkedIn'i
            # Person düğümünde kalır; kuruluşa eklemek iki varlığı birbirine karıştırır.
            # Üçüncü taraf APK aynaları (Uptodown vb.) resmî profil değildir.
            "sameAs": [
                links["app_store"],
                links["google_play"],
                *links.get("official_profiles", {}).values(),
            ],
        },
        {
            "@type": "Person",
            "@id": f"{BASE}/#furkan",
            "name": founder["name"],
            "birthDate": founder["birth_date"],
            "jobTitle": founder["role"],
            "url": founder["profile_page"],
            "homeLocation": {"@type": "Place", "name": founder["location"]},
            "knowsAbout": founder["expertise"],
            "sameAs": founder["sameAs"],
        },
        {
            "@type": "WebSite",
            "@id": f"{BASE}/#website",
            "url": BASE,
            "name": "Suu",
            "alternateName": facts["identity"]["store_title"].get("en"),
            "description": data["meta"]["description"],
            "inLanguage": lang,
            "publisher": {"@id": f"{BASE}/#organization"},
            # SearchAction (sitelinks searchbox) BİLEREK yok: sitede çalışan bir
            # arama uç noktası bulunmuyor. Olmayan bir uç noktayı bildirmek
            # Google'ın yapılandırılmış veri politikasını ihlal eder.
        },
        app_node("iOS 15.0+", "ios", links["app_store"], n.get("rating_app_store"), n.get("rating_count_app_store"), data["schema"]["features_ios"]),
        app_node("Android 8.0+", "android", links["google_play"], n.get("rating_google_play"), n.get("rating_count_google_play"), data["schema"]["features_android"]),
        {
            "@type": "WebPage",
            "@id": f"{page_url(lang)}#webpage",
            "url": page_url(lang),
            "name": data["meta"]["title"],
            "isPartOf": {"@id": f"{BASE}/#website"},
            "about": [{"@id": app_ids["ios"]}, {"@id": app_ids["android"]}],
            "inLanguage": lang,
            # Tazelik sinyali: suu-facts.json'ın kendi _updated tarihinden gelir,
            # her build'de "bugün" yazmaz — aksi hâlde içerik değişmese de
            # sayfa her seferinde güncellenmiş gibi görünürdü.
            "dateModified": facts["_updated"],
            "primaryImageOfPage": {"@type": "ImageObject", "url": f"{BASE}/assets/og-image.png"},
            "speakable": {"@type": "SpeakableSpecification", "cssSelector": [".hero__title", ".hero__lead", ".answer-box"]},
        },
        {
            "@type": "FAQPage",
            "@id": f"{page_url(lang)}#faq",
            "about": [{"@id": app_ids["ios"]}, {"@id": app_ids["android"]}],
            "inLanguage": lang,
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": item["q"],
                    "acceptedAnswer": {"@type": "Answer", "text": item["a"]},
                }
                for item in data["faq"]["items"]
            ],
        },
    ]

    doc = {"@context": "https://schema.org", "@graph": graph}
    out = json.dumps(doc, ensure_ascii=False, indent=2)
    # <script> içine gömülüyor: HTML kaçışı yerine JSON kaçışı kullan —
    # aksi hâlde "</script>" dizisi bloğu erken kapatabilir.
    return out.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")


def available_langs() -> list[str]:
    """Yalnızca içerik dosyası olan diller. hreflang'in 404'e işaret etmesini
    engeller — yeni dil eklendiğinde küme kendiliğinden genişler."""
    return [code for code in TARGETS if (HOME / f"{code}.json").exists()]


def hreflang_cluster(lang: str | None = None) -> list[dict]:
    """Park edilmiş dil (languages.json → published: false) kümeye girmez; yalnız
    kendi sayfasında kendine işaret eder. inject-hreflang.py ile aynı sonuç."""
    live = set(published_langs())
    return [{"code": code, "href": page_url(code)} for code in available_langs()
            if code in live or code == lang]


def footer_langs() -> list[dict]:
    return [{"code": code, "name": LANG_NAMES[code], "href": rel_home(code)}
            for code in available_langs()]


def main() -> int:
    apply = "--apply" in sys.argv
    only = None
    if "--lang" in sys.argv:
        only = {c.strip() for c in sys.argv[sys.argv.index("--lang") + 1].split(",")}

    facts = json.loads(FACTS.read_text(encoding="utf-8"))
    env = Environment(
        loader=FileSystemLoader(str(HOME)),
        undefined=StrictUndefined,        # eksik çeviri sessizce boş geçmesin
        trim_blocks=False,
        lstrip_blocks=False,
        autoescape=True,
    )
    env.globals["shot"] = shot
    env.globals["home_shot"] = home_shot
    env.globals["home_shot_h"] = home_shot_h
    template = env.get_template("_template.html.j2")

    built, skipped, changed = [], [], []

    for lang, (outfile, locale, direction) in TARGETS.items():
        if only and lang not in only:
            continue

        src = HOME / f"{lang}.json"
        if not src.exists():
            skipped.append(f"{lang} (content/home/{lang}.json yok)")
            continue

        data = json.loads(src.read_text(encoding="utf-8"))

        html = template.render(
            lang=lang,
            dir=direction,
            locale=locale,
            url=page_url(lang),
            og_locale_alternates=[TARGETS[c][1] for c in available_langs() if c != lang],
            hreflang=hreflang_cluster(lang),
            xdefault_href=next((h["href"] for h in hreflang_cluster()
                                if h["code"] == XDEFAULT_LANG), f"{BASE}/"),
            footer_langs=footer_langs(),
            facts=facts,
            jsonld=build_jsonld(lang, data, facts),
            **data,
        )

        target = ROOT / outfile
        old = target.read_text(encoding="utf-8") if target.exists() else ""
        if old != html:
            changed.append(outfile)
            if apply:
                target.write_text(html, encoding="utf-8")
        built.append(f"{lang} → {outfile} ({len(html) // 1024} KB)")

    for b in built:
        print(f"  {b}")
    for s in skipped:
        print(f"  atlandı: {s}")

    mode = "yazıldı" if apply else "ÖNİZLEME (yazılmadı)"
    print(f"\n{len(built)} sayfa üretildi, {len(changed)} tanesi değişti — {mode}")
    if changed:
        print("  değişen:", ", ".join(changed))
    if not apply and changed:
        print("\nUygulamak için: python3 scripts/build-homepages.py --apply")
    return 0


if __name__ == "__main__":
    sys.exit(main())
