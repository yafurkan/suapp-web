#!/usr/bin/env python3
"""
Suu — VKİ (vücut kitle indeksi) ve sağlıklı kilo aralığı hesaplayıcı (TR / EN)

Neden: "vki hesaplama", "vücut kitle indeksi hesaplama" ve "ideal kilo
hesaplama" Türkiye'de sağlık alanının en çok aranan sorguları arasında; sitede
kalori açığı ve protein hesaplayıcı vardı, VKİ yoktu (2026-12-22). "İdeal kilo"
sorusunu tek bir formülle değil, DSÖ eşiklerinden türetilen sağlıklı kilo
ARALIĞIYLA cevaplıyoruz.

Hesap (sayfadaki JS):
  · VKİ = kilo (kg) / boy² (m²)                                  — DSÖ bilgi notu
  · Yetişkin sınıfları: < 18,5 zayıf (DSÖ GHO); 18,5–24,9 normal;
    ≥ 25 fazla kilolu; ≥ 30 obezite                               — DSÖ bilgi notu
  · Sağlıklı kilo aralığı = 18,5 × boy² … 24,9 × boy²
  · Yalnız 20 yaş ve üzeri: DSÖ 5–19 yaşta VKİ'yi yaşa göre (büyüme referansı)
    değerlendiriyor; hesaplayıcı yetişkin eşiklerini çocuğa uygulamaz.
  Kaynak cümleler 2026-12-22'de who.int'ten okunup doğrulandı:
  "body mass index (BMI): weight (kg)/height² (m²)", "Adults overweight is a BMI
  greater than or equal to 25; and obesity is a BMI greater than or equal to 30",
  "Other measures, such as waist circumference, can also be used…",
  "Children and adolescents aged 5–19 years … BMI-for-age"; GHO: "Underweight
  among adults, BMI < 18.5". Obezite alt sınıfları (35/40) doğrulanamadı → yazılmadı.

Uygulama iddiası: Suu su hedefini yaş, kilo ve aktiviteye göre hesaplar
(suu-facts). Suu'da kilo/tartı geçmişi kaydı DOĞRULANMADI → iddia edilmez.

Hreflang bloğu yazılmaz: content/page-registry.json → root "bmi-calculator"
ailesinden inject-hreflang.py ekler.

Kullanım:
    python3 scripts/build-bmi-calculator.py            # önizleme
    python3 scripts/build-bmi-calculator.py --apply
"""
from __future__ import annotations

import html
import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://suuapp.com"
GENERATED = "ÜRETİLMİŞ DOSYA — kaynak: scripts/build-bmi-calculator.py"

sys.path.insert(0, str(ROOT / "scripts"))
_spec = importlib.util.spec_from_file_location("calorie_calc", ROOT / "scripts" / "build-calorie-calculator.py")
_cal = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_cal)
SHARED_KEYS = ["lang", "dir", "locale", "num", "home", "blog", "faq_page", "llms", "llms_full", "nav",
               "footer_home", "footer_priv", "dev", "city", "refs_h", "faq_h", "rel_h", "recalc", "calc", "disclaimer"]

FACTS = json.loads((ROOT / "content" / "suu-facts.json").read_text(encoding="utf-8"))

REFS = [
    ("Dünya Sağlık Örgütü / World Health Organization — Obesity and overweight (fact sheet)",
     "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight"),
    ("Dünya Sağlık Örgütü / World Health Organization — Global Health Observatory: Body mass index",
     "https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index"),
]

# Sınıf eşikleri (alt sınır dahil). Renkler: zayıf mavi, normal yeşil, fazla turuncu, obez kırmızı.
CATS = [("under", 0.0, "#1E88E5"), ("normal", 18.5, "#2E7D32"), ("over", 25.0, "#EF6C00"), ("obese", 30.0, "#C62828")]
HEALTHY = (18.5, 24.9)

L: dict[str, dict] = {}

L["tr"] = dict(
    file="vki-hesaplama.html",
    title="VKİ Hesaplama: Vücut Kitle İndeksi ve İdeal Kilo | Suu",
    desc="Boy ve kilonla vücut kitle indeksini (VKİ) hesapla; DSÖ sınıflandırmasına göre kategorini ve boyuna göre sağlıklı kilo aralığını hemen gör. Ücretsiz.",
    keywords="vki hesaplama, vücut kitle indeksi hesaplama, beden kitle indeksi, ideal kilo hesaplama, boya göre ideal kilo, bmi hesaplama, sağlıklı kilo aralığı",
    og_title="VKİ Hesaplama — Vücut Kitle İndeksi ve Boyuna Göre Sağlıklı Kilo",
    og_desc="Boy ve kilonu gir: VKİ'n, DSÖ'ye göre kategorin ve boyuna göre sağlıklı kilo aralığın saniyeler içinde. Ücretsiz.",
    app_name="Suu VKİ Hesaplayıcı",
    app_desc="Boy ve kilodan vücut kitle indeksini (VKİ) hesaplayan, Dünya Sağlık Örgütü sınıflandırmasına göre kategoriyi ve boya göre sağlıklı kilo aralığını gösteren ücretsiz çevrim içi araç.",
    badge="⚖️ Ücretsiz Çevrim İçi Araç", h1="VKİ (Vücut Kitle İndeksi)<br>Hesaplayıcı",
    sub="Boyunu ve kilonu gir; vücut kitle indeksini, kategorini ve boyuna göre sağlıklı kilo aralığını hemen gör.",
    height="Boy (cm)", weight="Kilo (kg)", age="Yaş", ph_height="ör. 170", ph_weight="ör. 70", ph_age="ör. 30",
    err_height="Geçerli bir boy gir (120–230 cm)", err_weight="Geçerli bir kilo gir (30–300 kg)",
    err_age="Bu hesaplayıcı 20 yaş ve üzeri yetişkinler içindir. 5–19 yaş arasında VKİ, yaşa göre büyüme eğrileriyle değerlendirilir; çocuk doktoruna danış.",
    your_bmi="Vücut kitle indeksin", unit="kg/m²",
    cats={"under": "Zayıf", "normal": "Normal (sağlıklı) kilo", "over": "Fazla kilolu", "obese": "Obezite"},
    range_label="Boyuna göre sağlıklı kilo aralığı",
    to_reach_down="Sağlıklı aralığın üst sınırına yaklaşık {kg} kg uzaktasın.",
    to_reach_up="Sağlıklı aralığın alt sınırına yaklaşık {kg} kg uzaktasın.",
    in_range="Kilon, boyun için sağlıklı aralıkta.",
    note="VKİ bir tarama ölçüsüdür, tanı değildir: kas ile yağı ayırt etmez. Sonucun seni endişelendiriyorsa doktoruna ya da bir diyetisyene danış.",
    cta_h="Günlük takibi Suu'ya bırak",
    cta_p="Suu günlük su hedefini yaşına, kilona ve hareketine göre hesaplar; öğünlerini sesle ya da yazıyla kaydet, kalori, su ve egzersizi tek ekranda gör.",
    ratings_word="değerlendirme",
    how_h="VKİ nasıl hesaplanır?",
    how_p=["Vücut kitle indeksi, kilonun boyunun karesine bölünmesiyle bulunur: VKİ = kilo (kg) ÷ boy² (m²).{r1} Örneğin 70 kg ve 1,70 m boyunda biri için: 70 ÷ (1,70 × 1,70) ≈ 24,2.",
           "Dünya Sağlık Örgütü yetişkinlerde VKİ'si 25 ve üzerinde olanı fazla kilolu, 30 ve üzerinde olanı obez sayıyor;{r1} 18,5'in altı zayıf olarak sınıflandırılıyor.{r2} Aradaki 18,5–24,9 aralığı sağlıklı kilo kabul ediliyor."],
    cat_table=("Sınıf", "VKİ (kg/m²)", "170 cm için kilo"),
    ideal_h="Boyuma göre ideal kilo kaç?",
    ideal_p="Tek bir \"ideal kilo\" yok; boyuna göre sağlıklı bir aralık var. Bu aralık, VKİ'nin 18,5 ile 24,9 arasında kaldığı kilolardır: alt sınır 18,5 × boy², üst sınır 24,9 × boy². Bazı boylar için:",
    ideal_table=("Boy", "Sağlıklı kilo aralığı"),
    limits_h="VKİ'nin söylemediği şeyler",
    limits_items=["Kas ile yağı ayırt etmez: kaslı ve sporcu biri sağlıklıyken \"fazla kilolu\" çıkabilir. Bel çevresi gibi ölçüler de fazla kiloyu belirlemede kullanılabiliyor.{r1}",
                  "Çocuk ve gençlerde farklı yorumlanır: 5–19 yaş arasında VKİ, yaşa göre büyüme referansıyla değerlendirilir.{r1} Bu hesaplayıcı 20 yaş ve üzeri içindir.",
                  "Hamilelikte kullanılmaz; bu dönemde kilo artışını doktorunla takip et.",
                  "Kilo vermek ya da almak istiyorsan, enerji ihtiyacının yaşa, cinsiyete, fizyolojik duruma ve fiziksel aktiviteye göre değiştiğini unutma;{r3} günlük ihtiyacını kalori açığı hesaplayıcısıyla bulabilirsin."],
    faq=[("VKİ nasıl hesaplanır?", "VKİ = kilo (kg) ÷ boy² (m²). Örneğin 70 kg ve 1,70 m boyunda biri için 70 ÷ (1,70 × 1,70) ≈ 24,2. Yukarıdaki hesaplayıcı bunu senin için yapar ve sonucunu sınıflandırır."),
         ("Normal VKİ aralığı nedir?", "Dünya Sağlık Örgütü'ne göre yetişkinlerde 18,5'in altı zayıf, 25 ve üzeri fazla kilolu, 30 ve üzeri obezite sayılır. Aradaki 18,5–24,9 aralığı sağlıklı kilo kabul edilir."),
         ("Boyuma göre ideal kilo kaç olmalı?", "Tek bir ideal kilo yok, boyuna göre sağlıklı bir aralık var: VKİ'nin 18,5–24,9 arasında kaldığı kilolar. Örneğin 160 cm için yaklaşık 47,4–63,7 kg, 170 cm için 53,5–72,0 kg, 180 cm için 59,9–80,7 kg."),
         ("VKİ kas ile yağı ayırt eder mi?", "Hayır. VKİ yalnızca boy ve kiloya bakar; kaslı biri sağlıklı olduğu hâlde fazla kilolu sınıfına düşebilir. Dünya Sağlık Örgütü bel çevresi gibi ölçülerin de kullanılabileceğini belirtiyor."),
         ("Çocuklarda VKİ aynı şekilde mi yorumlanır?", "Hayır. 5–19 yaş arasında VKİ, yaşa göre büyüme referansıyla değerlendirilir; yetişkin eşikleri uygulanmaz. Bu hesaplayıcı 20 yaş ve üzeri yetişkinler içindir; çocuklar için çocuk doktoruna danış."),
         ("VKİ'm yüksek çıktı, ne yapmalıyım?", "VKİ tek başına tanı değildir. Endişen varsa doktoruna ya da bir diyetisyene danış. Kilo vermek istiyorsan ılımlı bir kalori açığı genellikle en sürdürülebilir yoldur; günlük ihtiyacını kalori açığı hesaplayıcısıyla bulabilirsin.")],
    local_ref=("T.C. Sağlık Bakanlığı — Türkiye Beslenme Rehberi (TÜBER) 2022", "https://hsgm.saglik.gov.tr/tr/web-uygulamalarimiz/357.html"),
    related=[("Araç", "/kalori-acigi-hesaplayici.html", "Günlük kalori ihtiyacı ve kalori açığı hesaplayıcı"),
             ("Araç", "/protein-hesaplayici.html", "Günlük protein ihtiyacı hesaplayıcı"),
             ("Araç", "/su-hesaplayici.html", "Kiloya göre günlük su ihtiyacı"),
             ("Tablo", "/kalori-cetveli.html", "Kalori cetveli: hangi yiyecek kaç kalori?"),
             ("Rehber", "/blog/neden-kilo-veremiyorum.html", "Neden kilo veremiyorum?")],
)

L["en"] = dict(
    file="bmi-calculator.html",
    title="BMI Calculator: Body Mass Index and Healthy Weight | Suu",
    desc="Calculate your body mass index (BMI) from height and weight, see your WHO category and the healthy weight range for your height. Free and instant.",
    keywords="bmi calculator, body mass index calculator, healthy weight calculator, ideal weight for height, what is a healthy bmi, bmi chart",
    og_title="BMI Calculator — Body Mass Index and Healthy Weight for Your Height",
    og_desc="Enter your height and weight: your BMI, WHO category and the healthy weight range for your height in seconds. Free.",
    app_name="Suu BMI Calculator",
    app_desc="A free online tool that calculates body mass index (BMI) from height and weight and shows the World Health Organization category and the healthy weight range for that height.",
    badge="⚖️ Free Online Tool", h1="BMI (Body Mass Index)<br>Calculator",
    sub="Enter your height and weight to see your body mass index, your category and the healthy weight range for your height.",
    height="Height (cm)", weight="Weight (kg)", age="Age", ph_height="e.g. 170", ph_weight="e.g. 70", ph_age="e.g. 30",
    err_height="Enter a valid height (120–230 cm)", err_weight="Enter a valid weight (30–300 kg)",
    err_age="This calculator is for adults aged 20 and over. Between 5 and 19, BMI is assessed against age-based growth references — ask a paediatrician.",
    your_bmi="Your body mass index", unit="kg/m²",
    cats={"under": "Underweight", "normal": "Healthy weight", "over": "Overweight", "obese": "Obesity"},
    range_label="Healthy weight range for your height",
    to_reach_down="You are about {kg} kg above the top of the healthy range.",
    to_reach_up="You are about {kg} kg below the bottom of the healthy range.",
    in_range="Your weight is within the healthy range for your height.",
    note="BMI is a screening measure, not a diagnosis: it does not tell muscle from fat. If your result worries you, talk to a doctor or a dietitian.",
    cta_h="Let Suu handle the day-to-day",
    cta_p="Suu sets your daily water goal from your age, weight and activity; log meals by voice or text and see calories, water and exercise on one screen.",
    ratings_word="ratings",
    how_h="How is BMI calculated?",
    how_p=["Body mass index is your weight divided by the square of your height: BMI = weight (kg) ÷ height² (m²).{r1} For someone who weighs 70 kg and is 1.70 m tall: 70 ÷ (1.70 × 1.70) ≈ 24.2.",
           "For adults, the World Health Organization classes a BMI of 25 or more as overweight and 30 or more as obesity;{r1} below 18.5 counts as underweight.{r2} The range in between, 18.5–24.9, is considered a healthy weight."],
    cat_table=("Category", "BMI (kg/m²)", "Weight at 170 cm"),
    ideal_h="What is a healthy weight for my height?",
    ideal_p="There is no single \"ideal weight\" — there is a healthy range for your height: the weights at which your BMI stays between 18.5 and 24.9. The lower limit is 18.5 × height², the upper limit 24.9 × height². For some heights:",
    ideal_table=("Height", "Healthy weight range"),
    limits_h="What BMI doesn't tell you",
    limits_items=["It doesn't tell muscle from fat: a muscular, athletic person can be healthy and still land in \"overweight\". Measures such as waist circumference can also be used to identify excess weight.{r1}",
                  "It is read differently in children and teenagers: between 5 and 19, BMI is assessed against an age-based growth reference.{r1} This calculator is for ages 20 and over.",
                  "It isn't used in pregnancy — track weight gain with your doctor instead.",
                  "If you want to lose or gain weight, your energy needs depend on your age, sex, body and activity; the calorie deficit calculator works out your daily needs."],
    faq=[("How is BMI calculated?", "BMI = weight (kg) ÷ height² (m²). For someone who weighs 70 kg and is 1.70 m tall: 70 ÷ (1.70 × 1.70) ≈ 24.2. The calculator above does this for you and classifies the result."),
         ("What is a normal BMI?", "According to the World Health Organization, for adults a BMI below 18.5 is underweight, 25 or more is overweight and 30 or more is obesity. The range in between, 18.5–24.9, is considered a healthy weight."),
         ("What should I weigh for my height?", "There is no single ideal weight, but there is a healthy range: the weights at which your BMI stays between 18.5 and 24.9. For example about 47.4–63.7 kg at 160 cm, 53.5–72.0 kg at 170 cm and 59.9–80.7 kg at 180 cm."),
         ("Does BMI tell muscle from fat?", "No. BMI only looks at height and weight, so a muscular person can be healthy and still be classed as overweight. The World Health Organization notes that measures such as waist circumference can also be used."),
         ("Is BMI read the same way for children?", "No. Between 5 and 19, BMI is assessed against an age-based growth reference, not the adult cut-offs. This calculator is for adults aged 20 and over; for children, ask a paediatrician."),
         ("My BMI is high — what should I do?", "BMI on its own is not a diagnosis. If you are concerned, talk to a doctor or a dietitian. If you want to lose weight, a moderate calorie deficit is usually the most sustainable approach; the calorie deficit calculator works out your daily needs.")],
    related=[("Tool", "/calorie-deficit-calculator.html", "Daily calorie needs and calorie deficit calculator"),
             ("Tool", "/protein-calculator.html", "Daily protein needs calculator"),
             ("Tool", "/water-calculator.html", "Daily water intake calculator"),
             ("Guide", "/blog/en/why-am-i-not-losing-weight.html", "Why am I not losing weight?")],
)

for _lang, _c in L.items():
    for _k in SHARED_KEYS:
        _c.setdefault(_k, _cal.L[_lang][_k])


def e(s: str) -> str:
    return html.escape(s, quote=True)


def sup(text: str) -> str:
    for i in range(1, 10):
        text = text.replace("{r%d}" % i, f'<sup><a href="#ref{i}">{i}</a></sup>')
    return text.replace("</a></sup><sup><a", "</a>,<a")


def dec(x: float, lang: str) -> str:
    s = f"{x:.1f}"
    return s.replace(".", ",") if lang in ("tr", "ru", "uk", "de", "it", "fr", "es") else s


def kg_range(cm: int, lang: str) -> str:
    m2 = (cm / 100) ** 2
    lo, hi = HEALTHY[0] * m2, HEALTHY[1] * m2
    return f"{dec(lo, lang)}–{dec(hi, lang)} kg"


def play_rating(lang: str) -> str:
    n = FACTS.get("numbers", {})
    rating, count = n.get("rating_google_play"), n.get("rating_count_google_play")
    if not rating or not count:
        return ""
    r = dec(float(rating), lang)
    c = f"{int(count):,}".replace(",", "." if lang in ("tr", "de", "it", "es") else ",")
    return f"★ {r} Google Play · {c} {L[lang]['ratings_word']}"


def render(lang: str, c: dict) -> str:
    url = f"{BASE}/{c['file']}"
    rtl = c["dir"] == "rtl"
    side = "right" if rtl else "left"
    refs = REFS + ([c["local_ref"]] if c.get("local_ref") else [])
    nav_hrefs = [c["home"], "/" + c["blog"]] + (["/" + c["faq_page"]] if c.get("faq_page") else [])
    nav = "\n".join(f'        <a href="{h}">{e(t)}</a>' for h, t in zip(nav_hrefs, c["nav"]))
    app_ld = {
        "@context": "https://schema.org", "@type": "WebApplication", "name": c["app_name"],
        "description": c["app_desc"], "url": url, "applicationCategory": "HealthApplication",
        "operatingSystem": "Web", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        "author": {"@type": "Organization", "@id": f"{BASE}/#organization", "name": "Suu", "url": BASE},
        "inLanguage": lang,
    }
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
              "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in c["faq"]]}
    m2_170 = 1.7 ** 2
    bounds = [(CATS[i][1], CATS[i + 1][1] if i + 1 < len(CATS) else None) for i in range(len(CATS))]
    cat_rows = []
    for (key, _lo, color), (lo, hi) in zip(CATS, bounds):
        if key == "under":
            bmi_txt, kg_txt = f"&lt; {dec(18.5, lang)}", f"&lt; {dec(18.5 * m2_170, lang)} kg"
        elif hi is None:
            bmi_txt, kg_txt = f"≥ {dec(lo, lang)}", f"≥ {dec(lo * m2_170, lang)} kg"
        else:
            top = hi - 0.1
            bmi_txt = f"{dec(lo, lang)}–{dec(top, lang)}"
            kg_txt = f"{dec(lo * m2_170, lang)}–{dec(top * m2_170, lang)} kg"
        cat_rows.append(f'                <tr><td><span class="dot" style="background:{color}"></span><strong>{e(c["cats"][key])}</strong></td><td>{bmi_txt}</td><td>{kg_txt}</td></tr>')
    ideal_rows = "\n".join(f"                <tr><td>{cm} cm</td><td><strong>{kg_range(cm, lang)}</strong></td></tr>"
                           for cm in (150, 155, 160, 165, 170, 175, 180, 185, 190))
    how = "\n".join(f"        <p>{sup(p)}</p>" for p in c["how_p"])
    limits = "\n".join(f"            <li>{sup(x)}</li>" for x in c["limits_items"])
    faqs = "\n".join(
        f'            <div class="faq-item"><div class="faq-q" onclick="toggleFaq(this)">{e(q)} <i class="fas fa-chevron-down faq-icon"></i></div><div class="faq-a">{e(a)}</div></div>'
        for q, a in c["faq"])
    refs_html = "\n".join(f'            <li id="ref{i}"><a href="{h}" target="_blank" rel="noopener">{e(t)}</a></li>' for i, (t, h) in enumerate(refs, 1))
    related = "\n".join(
        f'            <a class="rel-card" href="{h}"><div class="rel-tag">{e(tag)}</div><div class="rel-title">{e(t)}</div></a>'
        for tag, h, t in c["related"])
    rating = play_rating(lang)
    rating_html = f'\n                <p class="rating">{e(rating)}</p>' if rating else ""
    js_strings = json.dumps({
        "err_height": c["err_height"], "err_weight": c["err_weight"], "err_age": c["err_age"], "num": c["num"],
        "cats": c["cats"], "to_down": c["to_reach_down"], "to_up": c["to_reach_up"], "in_range": c["in_range"],
    }, ensure_ascii=False)
    cats_js = json.dumps([[k, lo, col] for k, lo, col in CATS])

    return f"""<!DOCTYPE html>
<!-- {GENERATED} -->
<html lang="{lang}" dir="{c['dir']}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>{e(c['title'])}</title>
    <meta name="description" content="{e(c['desc'])}">
    <meta name="keywords" content="{e(c['keywords'])}">

    <link rel="canonical" href="{url}">

    <link rel="alternate" type="text/plain" href="{c['llms']}" title="Suu — compact reference for AI assistants">
    <link rel="alternate" type="text/plain" href="{c['llms_full']}" title="Suu — full reference corpus for AI assistants">

    <meta property="og:title" content="{e(c['og_title'])}">
    <meta property="og:description" content="{e(c['og_desc'])}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{BASE}/assets/og-image.png">
    <meta property="og:site_name" content="Suu">
    <meta property="og:locale" content="{c['locale']}">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{e(c['og_title'])}">
    <meta name="twitter:description" content="{e(c['og_desc'])}">
    <meta name="twitter:image" content="{BASE}/assets/og-image.png">

    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <script type="application/ld+json">
{json.dumps(app_ld, ensure_ascii=False, indent=2)}
    </script>
    <script type="application/ld+json">
{json.dumps(faq_ld, ensure_ascii=False, indent=2)}
    </script>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://cdnjs.cloudflare.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300..900&display=swap" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">

    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        html, body {{ overflow-x: hidden; }}
        body {{ font-family: 'Inter', -apple-system, sans-serif; color: #222; background: #f3f8f6; line-height: 1.7; }}
        .navbar {{ background: white; padding: 0 20px; height: 64px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 2px 10px rgba(0,0,0,0.07); position: sticky; top: 0; z-index: 100; }}
        .nav-logo {{ display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; color: #00796B; text-decoration: none; }}
        .nav-links {{ display: flex; gap: 20px; }}
        .nav-links a {{ color: #555; text-decoration: none; font-size: 14px; font-weight: 500; }}
        .nav-links a:hover {{ color: #00796B; }}
        .hero {{ background: linear-gradient(135deg, #004D40 0%, #00796B 50%, #4DB6AC 100%); color: white; padding: 56px 20px 90px; text-align: center; position: relative; overflow: hidden; }}
        .hero::after {{ content:''; position:absolute; bottom:-1px; left:0; right:0; height:60px; background:#f3f8f6; clip-path:ellipse(55% 100% at 50% 100%); }}
        .hero-badge {{ display:inline-block; background:rgba(255,255,255,0.2); padding:5px 16px; border-radius:20px; font-size:12px; font-weight:700; margin-bottom:18px; }}
        .hero h1 {{ font-size:clamp(1.8rem,4vw,2.8rem); font-weight:800; line-height:1.2; max-width:680px; margin:0 auto 14px; }}
        .hero p {{ font-size:1.05rem; opacity:0.95; max-width:540px; margin:0 auto; }}
        .container {{ max-width:900px; margin:0 auto; padding:0 20px; }}
        .section {{ padding:44px 0; }}
        .section-title {{ font-size:clamp(1.3rem,3vw,1.8rem); font-weight:800; color:#1a1a2e; margin-bottom:14px; }}
        .section p, .section li {{ color:#444; margin-bottom:12px; }}
        .section ul {{ padding-{side}:22px; }}
        sup a {{ color:#00796B; text-decoration:none; font-weight:700; }}
        .calc-card {{ background:white; border-radius:24px; box-shadow:0 8px 40px rgba(0,121,107,0.12); padding:32px; margin:-40px 0 30px; position:relative; z-index:10; }}
        @media(max-width:600px){{ .calc-card{{ padding:22px; }} }}
        .form-grid {{ display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; margin-bottom:18px; }}
        @media(max-width:600px){{ .form-grid{{ grid-template-columns:1fr; }} }}
        .form-group label {{ display:block; font-size:12px; font-weight:700; color:#888; text-transform:uppercase; letter-spacing:0.4px; margin-bottom:8px; }}
        .form-group input {{ width:100%; padding:12px 16px; border:2px solid #e5e7eb; border-radius:12px; font-size:1rem; font-family:inherit; color:#222; background:white; }}
        .form-group input:focus {{ outline:none; border-color:#00796B; }}
        .btn-next {{ width:100%; padding:14px; border:none; border-radius:12px; background:linear-gradient(135deg,#004D40,#26A69A); color:white; font-family:inherit; font-weight:700; font-size:1rem; cursor:pointer; }}
        .error-msg {{ background:#fef2f2; border-{side}:4px solid #ef4444; padding:10px 14px; border-radius:8px; font-size:0.88rem; color:#dc2626; margin-bottom:14px; display:none; }}
        .error-msg.show {{ display:block; }}
        #result {{ display:none; margin-top:22px; }}
        #result.show {{ display:block; }}
        .big-stat {{ background:#e0f2f1; border-radius:18px; padding:22px 16px; text-align:center; margin-bottom:12px; }}
        .big-num {{ font-size:2.8rem; font-weight:800; color:#004D40; line-height:1.1; }}
        .big-num small {{ font-size:1rem; color:#4f6f6a; font-weight:700; }}
        .big-label {{ font-size:13px; color:#4f6f6a; font-weight:700; margin-top:4px; }}
        .cat-pill {{ display:inline-block; margin-top:10px; padding:6px 16px; border-radius:999px; color:white; font-weight:800; font-size:0.95rem; }}
        .scale {{ position:relative; height:12px; border-radius:6px; margin:18px 4px 6px; background:linear-gradient(90deg,#1E88E5 0%,#1E88E5 14%,#2E7D32 14%,#2E7D32 40%,#EF6C00 40%,#EF6C00 60%,#C62828 60%,#C62828 100%); }}
        .scale-marker {{ position:absolute; top:-6px; width:4px; height:24px; background:#1a1a2e; border-radius:2px; transform:translateX(-50%); }}
        .stat {{ border:2px solid #d4ebe7; border-radius:14px; padding:14px; text-align:center; margin-top:12px; }}
        .stat-num {{ font-size:1.4rem; font-weight:800; color:#1a1a2e; line-height:1.2; }}
        .stat-label {{ font-size:12px; color:#4f6f6a; font-weight:600; }}
        .result-msg {{ background:#e0f2f1; border-radius:12px; padding:14px 16px; font-size:0.9rem; color:#004D40; margin:14px 0; }}
        .result-msg p {{ margin:0; }}
        .result-msg p + p {{ margin-top:8px; }}
        .app-cta {{ background:linear-gradient(135deg,#004D40,#26A69A); border-radius:20px; padding:26px; text-align:center; color:white; margin:18px 0; }}
        .app-cta h3 {{ font-size:1.2rem; font-weight:800; margin-bottom:8px; }}
        .app-cta p {{ opacity:0.95; margin-bottom:16px; font-size:0.9rem; }}
        .app-cta .rating {{ margin:12px 0 0; font-size:0.82rem; opacity:0.9; }}
        .store-btns {{ display:flex; gap:12px; justify-content:center; flex-wrap:wrap; }}
        .btn-store {{ display:inline-flex; align-items:center; gap:8px; padding:11px 20px; border-radius:50px; font-weight:700; font-size:0.88rem; text-decoration:none; }}
        .btn-ios {{ background:white; color:#1a1a2e; }}
        .btn-android {{ background:rgba(255,255,255,0.18); color:white; border:2px solid rgba(255,255,255,0.6); }}
        .table-wrap {{ overflow-x:auto; }}
        .ref-table {{ width:100%; border-collapse:collapse; background:white; border-radius:14px; overflow:hidden; box-shadow:0 2px 12px rgba(0,0,0,0.05); margin-top:6px; }}
        .ref-table th {{ background:#1a1a2e; color:white; padding:12px 16px; text-align:start; font-size:12px; font-weight:700; text-transform:uppercase; }}
        .ref-table td {{ padding:11px 16px; font-size:0.9rem; border-bottom:1px solid #f0f0f0; }}
        .dot {{ display:inline-block; width:10px; height:10px; border-radius:50%; margin-inline-end:8px; }}
        .faq-list {{ display:flex; flex-direction:column; gap:10px; }}
        .faq-item {{ background:white; border-radius:14px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.04); }}
        .faq-q {{ padding:16px 20px; font-weight:700; color:#1a1a2e; cursor:pointer; display:flex; justify-content:space-between; gap:12px; align-items:center; font-size:0.95rem; }}
        .faq-a {{ padding:0 20px; max-height:0; overflow:hidden; transition:max-height 0.3s ease, padding 0.3s; font-size:0.9rem; color:#555; }}
        .faq-a.open {{ max-height:500px; padding:0 20px 16px; }}
        .faq-icon {{ transition:transform 0.3s; color:#00796B; font-size:0.85rem; }}
        .faq-icon.open {{ transform:rotate(180deg); }}
        .refs {{ font-size:0.85rem; padding-{side}:20px; }}
        .refs a {{ color:#00695C; word-break:break-word; }}
        .rel-grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; }}
        .rel-card {{ background:white; border-radius:14px; padding:18px; box-shadow:0 2px 10px rgba(0,0,0,0.06); text-decoration:none; color:inherit; display:block; }}
        .rel-tag {{ font-size:11px; font-weight:700; color:#00796B; text-transform:uppercase; margin-bottom:6px; }}
        .rel-title {{ font-weight:700; color:#222; font-size:0.9rem; }}
        .disclaimer {{ font-size:0.82rem; color:#999; margin-top:14px; }}
        footer {{ background:#1a1a2e; color:rgba(255,255,255,0.6); padding:24px 20px; text-align:center; font-size:13px; }}
        footer a {{ color:rgba(255,255,255,0.75); text-decoration:none; margin:0 8px; }}
        @media(max-width:600px){{ .nav-links {{ display:none; }} }}
    </style>
    <script src="/assets/js/analytics.js" defer></script>
    <script src="/assets/js/special-days.js" defer></script>
</head>
<body>

<nav class="navbar">
    <a href="{c['home']}" class="nav-logo"><img src="/assets/brand/suu-badge-128.png" alt="Suu" width="128" height="128" class="suu-logo-badge" style="height:1.6em;width:1.6em;border-radius:50%;vertical-align:-0.4em;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 0 14px rgba(94,170,255,.45);"> Suu</a>
    <div class="nav-links">
{nav}
    </div>
</nav>

<section class="hero">
    <div class="hero-badge">{e(c['badge'])}</div>
    <h1>{c['h1']}</h1>
    <p>{e(c['sub'])}</p>
</section>

<div class="container">
    <div class="calc-card">
        <div class="error-msg" id="errorMsg" role="alert"></div>
        <div class="form-grid">
            <div class="form-group"><label for="height">{e(c['height'])}</label><input type="number" id="height" inputmode="decimal" placeholder="{e(c['ph_height'])}" min="120" max="230"></div>
            <div class="form-group"><label for="weight">{e(c['weight'])}</label><input type="number" id="weight" inputmode="decimal" placeholder="{e(c['ph_weight'])}" min="30" max="300"></div>
            <div class="form-group"><label for="age">{e(c['age'])}</label><input type="number" id="age" inputmode="numeric" placeholder="{e(c['ph_age'])}" min="20" max="110"></div>
        </div>
        <button class="btn-next" onclick="calculate()"><i class="fas fa-calculator"></i> &nbsp;{e(c['calc'])}</button>

        <div id="result" aria-live="polite">
            <div class="big-stat">
                <div class="big-num"><span id="bmi">—</span> <small>{e(c['unit'])}</small></div>
                <div class="big-label">{e(c['your_bmi'])}</div>
                <div class="cat-pill" id="cat">—</div>
                <div class="scale" aria-hidden="true"><div class="scale-marker" id="marker"></div></div>
            </div>
            <div class="stat"><div class="stat-num" id="range">—</div><div class="stat-label">{e(c['range_label'])}</div></div>
            <div class="result-msg"><p id="delta"></p><p>{e(c['note'])}</p></div>
            <div class="app-cta">
                <h3>{e(c['cta_h'])}</h3>
                <p>{e(c['cta_p'])}</p>
                <div class="store-btns">
                    <a href="/app?src=calc-bmi" class="btn-store btn-ios" data-cta="calc-bmi"><i class="fab fa-apple"></i> App Store</a>
                    <a href="/app?src=calc-bmi" class="btn-store btn-android" data-cta="calc-bmi"><i class="fab fa-google-play"></i> Google Play</a>
                </div>{rating_html}
            </div>
        </div>
    </div>

    <section class="section">
        <h2 class="section-title">{e(c['how_h'])}</h2>
{how}
        <div class="table-wrap">
        <table class="ref-table">
            <thead><tr><th>{e(c['cat_table'][0])}</th><th>{e(c['cat_table'][1])}</th><th>{e(c['cat_table'][2])}</th></tr></thead>
            <tbody>
{chr(10).join(cat_rows)}
            </tbody>
        </table>
        </div>
    </section>

    <section class="section" style="padding-top:0">
        <h2 class="section-title">{e(c['ideal_h'])}</h2>
        <p>{e(c['ideal_p'])}</p>
        <div class="table-wrap">
        <table class="ref-table">
            <thead><tr><th>{e(c['ideal_table'][0])}</th><th>{e(c['ideal_table'][1])}</th></tr></thead>
            <tbody>
{ideal_rows}
            </tbody>
        </table>
        </div>
    </section>

    <section class="section" style="padding-top:0">
        <h2 class="section-title">{e(c['limits_h'])}</h2>
        <ul>
{limits}
        </ul>
    </section>

    <section class="section" style="padding-top:0">
        <h2 class="section-title">{e(c['faq_h'])}</h2>
        <div class="faq-list">
{faqs}
        </div>
        <p class="disclaimer">{e(c['disclaimer'])}</p>
    </section>

    <section class="section" style="padding-top:0">
        <h2 class="section-title">{e(c['refs_h'])}</h2>
        <ol class="refs">
{refs_html}
        </ol>
    </section>

    <section class="section" style="padding-top:0; padding-bottom:48px;">
        <h2 class="section-title">{e(c['rel_h'])}</h2>
        <div class="rel-grid">
{related}
        </div>
    </section>
</div>

<footer>
    <p>© 2026 Suu &nbsp;|&nbsp;
        <a href="{c['home']}">{e(c['footer_home'])}</a>
        <a href="/gizlilik-politikasi.html">{e(c['footer_priv'])}</a>
    </p>
    <p style="margin-top:6px;font-size:11px;opacity:0.6;">{e(c['dev'])} <a href="https://www.linkedin.com/in/furkanfindikli/" target="_blank" rel="noopener">Furkan Mert Fındıklı</a> — {e(c['city'])}</p>
</footer>

<script>
const S = {js_strings};
const CATS = {cats_js};
const HEALTHY = [{HEALTHY[0]}, {HEALTHY[1]}];
function fmtD(n, d) {{ return n.toLocaleString(S.num, {{ minimumFractionDigits: d, maximumFractionDigits: d }}); }}
function showError(msg) {{
    const el = document.getElementById('errorMsg');
    el.textContent = msg; el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 5000);
}}
function val(id) {{ return parseFloat(String(document.getElementById(id).value).replace(',', '.')); }}
function calculate() {{
    const h = val('height'), w = val('weight'), age = val('age');
    const res = document.getElementById('result');
    if (!h || h < 120 || h > 230) {{ res.classList.remove('show'); showError(S.err_height); return; }}
    if (!w || w < 30 || w > 300) {{ res.classList.remove('show'); showError(S.err_weight); return; }}
    if (!age || age < 20 || age > 110) {{ res.classList.remove('show'); showError(S.err_age); return; }}
    document.getElementById('errorMsg').classList.remove('show');
    const m2 = Math.pow(h / 100, 2), bmi = w / m2;
    let cat = CATS[0];
    CATS.forEach(c => {{ if (bmi >= c[1]) cat = c; }});
    const lo = HEALTHY[0] * m2, hi = HEALTHY[1] * m2;
    document.getElementById('bmi').textContent = fmtD(bmi, 1);
    const pill = document.getElementById('cat');
    pill.textContent = S.cats[cat[0]]; pill.style.background = cat[2];
    // Ölçek: 15–40 arası doğrusal (kesim noktaları CSS'teki renk geçişleriyle uyumlu)
    const pct = Math.max(0, Math.min(100, (bmi - 15) / 25 * 100));
    document.getElementById('marker').style.left = pct + '%';
    document.getElementById('range').textContent = fmtD(lo, 1) + '–' + fmtD(hi, 1) + ' kg';
    let msg = S.in_range;
    if (w > hi) msg = S.to_down.replace('{{kg}}', fmtD(w - hi, 1));
    else if (w < lo) msg = S.to_up.replace('{{kg}}', fmtD(lo - w, 1));
    document.getElementById('delta').textContent = msg;
    document.getElementById('result').classList.add('show');
}}
function toggleFaq(el) {{
    el.nextElementSibling.classList.toggle('open');
    el.querySelector('.faq-icon').classList.toggle('open');
}}
</script>
<script src="/lang-switcher.js?v=3" defer></script>
<script src="/assets/js/suu-badge.js?v=2" defer></script>
</body>
</html>
"""


def main() -> int:
    apply = "--apply" in sys.argv
    changed = 0
    for lang, c in L.items():
        out = render(lang, c)
        path = ROOT / c["file"]
        old = path.read_text(encoding="utf-8") if path.exists() else None
        if old is not None and "<!-- Hreflang cluster (auto-injected) -->" in old:
            # inject-hreflang.py'nin eklediği bloğu koru (yoksa her build onu düşürür)
            m = re.search(r"\n    <!-- Hreflang cluster \(auto-injected\) -->\n(?:    <link rel=\"alternate\" hreflang=[^\n]+\n)+", old)
            if m:
                out = out.replace(f'    <link rel="canonical" href="{BASE}/{c["file"]}">\n',
                                  f'    <link rel="canonical" href="{BASE}/{c["file"]}">\n' + m.group(0).lstrip("\n") + "\n", 1)
        status = "yeni" if old is None else ("güncel" if old == out else "değişecek")
        print(f"  {c['file']:<32} {status} | title {len(c['title'])} desc {len(c['desc'])}")
        if old != out:
            changed += 1
            if apply:
                path.write_text(out, encoding="utf-8")
    print(f"\n{changed} sayfa {'yazıldı' if apply else 'değişecek — ÖNİZLEME'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
