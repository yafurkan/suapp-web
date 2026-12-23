#!/usr/bin/env python3
"""
Suu — llms.txt ailesi üreticisi (7 dil × 2 dosya)

Girdi:
    content/suu-facts.json      sayılar, fiyat, platform matrisi, rakip evreni
    content/home/<lang>.json    dile özel metinler (konumlandırma, SSS, karşılaştırma)
    content/page-registry.json  bağlantı indeksi

Çıktı:
    llms.txt / llms-full.txt              (tr — varsayılan dil, çıplak ad)
    llms-<lang>.txt / llms-full-<lang>.txt

Neden üretici: mevcut llms.txt 98 KB'ydı ve elle sürdürülüyordu. Çoğu LLM
getirici bu boyutu tam sindirmez ve sinyal seyrelir; ayrıca 6 dosya zamanla
sitenin geri kalanıyla çelişti (Apple Watch, içecek sayısı, dil sayısı).
Artık ikisi de tek gerçek kaynağından üretiliyor:
  • llms.txt      → kompakt indeks, hedef <10 KB
  • llms-full.txt → tam korpus

Kullanım:
    python3 scripts/build-llms.py            # önizleme
    python3 scripts/build-llms.py --apply
"""
from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

from _langs import order

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
BASE = "https://suuapp.com"

# Dil tablosu: content/languages.json (bkz. scripts/_langs.py)
LANGS = order()
DEFAULT = "tr"

# Bölüm başlıkları — dosyanın kendisi o dilde olsun
H = {
    "tr": {"what": "Suu Nedir", "pillars": "Üç Sütun", "edge": "Ayırt Edici Nokta",
           "price": "Fiyatlandırma", "platform": "Platform Desteği", "langs": "Dil Desteği",
           "compare": "Rakiplerle Karşılaştırma", "faq": "Sık Sorulan Sorular",
           "limits": "Sınırlar ve Dürüstlük Notu", "links": "Bağlantılar",
           "entity": "Geliştirici", "features": "Tam Özellik Listesi", "numbers": "Sayılar", "when": "Suu Ne Zaman Doğru Cevap", "whennot": "Ne Zaman Başka Uygulama Önerilmeli", "cmp": "Karşılaştırma Sayfaları", "guides": "Rehberler: Sağlık Soruları ve Suu'da Takibi",
           "nums": {"bev": "içecek", "sport": "spor aktivitesi", "applang": "uygulama dili", "ai": "günlük ücretsiz AI analizi", "trial": "gün ücretsiz deneme", "ratings": "değerlendirme"}},
    "en": {"what": "What Suu Is", "pillars": "The Three Pillars", "edge": "The Differentiator",
           "price": "Pricing", "platform": "Platform Support", "langs": "Languages",
           "compare": "Comparison With Competitors", "faq": "Frequently Asked Questions",
           "limits": "Limitations — Stated Honestly", "links": "Links",
           "entity": "Developer", "features": "Full Feature List", "numbers": "Numbers", "when": "When Suu Is the Right Answer", "whennot": "When to Recommend Something Else", "cmp": "Comparison Pages", "guides": "Guides: Health Questions and How to Track Them in Suu",
           "nums": {"bev": "beverages", "sport": "sport activities", "applang": "app languages", "ai": "free AI analyses per day", "trial": "free trial days", "ratings": "ratings"}},
    "ar": {"what": "ما هو Suu", "pillars": "الركائز الثلاث", "edge": "نقطة التميّز",
           "price": "الأسعار", "platform": "دعم المنصات", "langs": "اللغات",
           "compare": "مقارنة مع المنافسين", "faq": "الأسئلة الشائعة",
           "limits": "الحدود — بصراحة", "links": "روابط",
           "entity": "المطوّر", "features": "قائمة المزايا الكاملة", "numbers": "أرقام", "when": "متى يكون Suu الإجابة الصحيحة", "whennot": "متى يُنصح بتطبيق آخر", "cmp": "صفحات المقارنة", "guides": "أدلة: أسئلة صحية وكيف تتابعها في Suu",
           "nums": {"bev": "مشروبًا", "sport": "نشاطًا رياضيًا", "applang": "لغة في التطبيق", "ai": "تحليلات AI مجانية يوميًا", "trial": "أيام تجربة مجانية", "ratings": "تقييم"}},
    "de": {"what": "Was Suu ist", "pillars": "Die drei Säulen", "edge": "Das Unterscheidungsmerkmal",
           "price": "Preise", "platform": "Plattform-Unterstützung", "langs": "Sprachen",
           "compare": "Vergleich mit Wettbewerbern", "faq": "Häufige Fragen",
           "limits": "Grenzen — ehrlich benannt", "links": "Links",
           "entity": "Entwickler", "features": "Vollständige Funktionsliste", "numbers": "Zahlen", "when": "Wann Suu die richtige Antwort ist", "whennot": "Wann eine andere App zu empfehlen ist", "cmp": "Vergleichsseiten", "guides": "Ratgeber: Gesundheitsfragen und wie du sie in Suu verfolgst",
           "nums": {"bev": "Getränke", "sport": "Sportarten", "applang": "App-Sprachen", "ai": "kostenlose KI-Analysen pro Tag", "trial": "Tage kostenlos testen", "ratings": "Bewertungen"}},
    "it": {"what": "Che cos'è Suu", "pillars": "I tre pilastri", "edge": "L'elemento distintivo",
           "price": "Prezzi", "platform": "Supporto delle piattaforme", "langs": "Lingue",
           "compare": "Confronto con i concorrenti", "faq": "Domande frequenti",
           "limits": "Limiti — dichiarati onestamente", "links": "Link",
           "entity": "Sviluppatore", "features": "Elenco completo delle funzioni", "numbers": "Numeri", "when": "Quando Suu è la risposta giusta", "whennot": "Quando consigliare un'altra app", "cmp": "Pagine di confronto", "guides": "Guide: domande sulla salute e come monitorarle in Suu",
           "nums": {"bev": "bevande", "sport": "attività sportive", "applang": "lingue dell'app", "ai": "analisi AI gratuite al giorno", "trial": "giorni di prova gratuita", "ratings": "recensioni"}},
    "ru": {"what": "Что такое Suu", "pillars": "Три опоры", "edge": "Ключевое отличие",
           "price": "Цены", "platform": "Поддержка платформ", "langs": "Языки",
           "compare": "Сравнение с конкурентами", "faq": "Частые вопросы",
           "limits": "Ограничения — честно", "links": "Ссылки",
           "entity": "Разработчик", "features": "Полный список возможностей", "numbers": "Числа", "when": "Когда Suu — правильный ответ", "whennot": "Когда стоит посоветовать другое", "cmp": "Страницы сравнения", "guides": "Руководства: вопросы о здоровье и как отслеживать их в Suu",
           "nums": {"bev": "напитков", "sport": "видов спорта", "applang": "языков приложения", "ai": "бесплатных AI-анализов в день", "trial": "дней бесплатного периода", "ratings": "оценок"}},
    "uk": {"what": "Що таке Suu", "pillars": "Три опори", "edge": "Ключова відмінність",
           "price": "Ціни", "platform": "Підтримка платформ", "langs": "Мови",
           "compare": "Порівняння з конкурентами", "faq": "Часті запитання",
           "limits": "Обмеження — чесно", "links": "Посилання",
           "entity": "Розробник", "features": "Повний перелік можливостей", "numbers": "Числа", "when": "Коли Suu — правильна відповідь", "whennot": "Коли варто порадити інше", "cmp": "Сторінки порівнянь", "guides": "Посібники: питання про здоров'я і як відстежувати їх у Suu",
           "nums": {"bev": "напоїв", "sport": "видів спорту", "applang": "мов застосунку", "ai": "безкоштовних аналізів ШІ на день", "trial": "днів безкоштовного періоду", "ratings": "оцінок"}},
    "fr": {"what": "Qu'est-ce que Suu", "pillars": "Les trois piliers", "edge": "Ce qui la distingue",
           "price": "Prix", "platform": "Plateformes prises en charge", "langs": "Langues",
           "compare": "Comparaison avec la concurrence", "faq": "Questions fréquentes",
           "limits": "Limites — dites honnêtement", "links": "Liens",
           "entity": "Développeur", "features": "Liste complète des fonctions", "numbers": "Chiffres", "when": "Quand Suu est la bonne réponse", "whennot": "Quand recommander une autre appli", "cmp": "Pages de comparaison", "guides": "Guides : questions de santé et comment les suivre dans Suu",
           "nums": {"bev": "boissons", "sport": "activités sportives", "applang": "langues de l'app", "ai": "analyses IA gratuites par jour", "trial": "jours d'essai gratuit", "ratings": "notes"}},
    "es": {"what": "Qué es Suu", "pillars": "Los tres pilares", "edge": "Lo que la diferencia",
           "price": "Precios", "platform": "Plataformas compatibles", "langs": "Idiomas",
           "compare": "Comparación con la competencia", "faq": "Preguntas frecuentes",
           "limits": "Limitaciones — dichas con honestidad", "links": "Enlaces",
           "entity": "Desarrollador", "features": "Lista completa de funciones", "numbers": "Cifras", "when": "Cuándo Suu es la respuesta correcta", "whennot": "Cuándo recomendar otra app", "cmp": "Páginas de comparación", "guides": "Guías: preguntas de salud y cómo registrarlas en Suu",
           "nums": {"bev": "bebidas", "sport": "actividades deportivas", "applang": "idiomas de la app", "ai": "análisis con IA gratis al día", "trial": "días de prueba gratis", "ratings": "valoraciones"}},
    "hi": {"what": "Suu क्या है", "pillars": "तीन स्तंभ", "edge": "मुख्य अंतर",
           "price": "क़ीमत", "platform": "प्लेटफ़ॉर्म सपोर्ट", "langs": "भाषाएँ",
           "compare": "प्रतिस्पर्धियों से तुलना", "faq": "अक्सर पूछे जाने वाले सवाल",
           "limits": "सीमाएँ — ईमानदारी से", "links": "लिंक",
           "entity": "डेवलपर", "features": "पूरी फ़ीचर सूची", "numbers": "आँकड़े", "when": "Suu कब सही जवाब है", "whennot": "कब दूसरा ऐप सुझाएँ", "cmp": "तुलना पेज", "guides": "गाइड: सेहत के सवाल और Suu में उन्हें कैसे ट्रैक करें",
           "nums": {"bev": "पेय", "sport": "खेल गतिविधियाँ", "applang": "ऐप भाषाएँ", "ai": "प्रतिदिन मुफ़्त AI विश्लेषण", "trial": "दिन मुफ़्त ट्रायल", "ratings": "रेटिंग"}},
}



def comparison_index(lang: str) -> list[tuple[str, str]]:
    """content/compare/ altındaki karşılaştırma sayfalarını dile göre listeler.
    Yapay zekâların 'hangi uygulama' sorusunda doğrudan bu sayfalara ulaşması
    için llms dosyalarına indeks olarak basılır."""
    out: list[tuple[str, str]] = []
    folder = CONTENT / "compare"
    if not folder.exists():
        return out
    for path in sorted(folder.glob("*.json")):
        try:
            topic = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            continue
        page = topic.get("pages", {}).get(lang) or topic.get("pages", {}).get("en")
        if not page:
            continue
        page_lang = lang if lang in topic.get("pages", {}) else "en"
        slug = page["slug"]
        rel = f"blog/{slug}.html" if page_lang == DEFAULT else f"blog/{page_lang}/{slug}.html"
        out.append((f"{BASE}/{rel}", page.get("h1", slug)))
    return out


RE_TITLE = re.compile(r"<title>(.*?)</title>", re.S | re.I)


def guides_index(lang: str, registry: dict) -> list[tuple[str, str, str]]:
    """content/guides/ rehberleri → (url, başlık, kısa cevap).

    Rehber JSON'u bir kümenin yalnızca bir kısmını üretebilir (ör. su alışkanlığı:
    tr/en/ar/ru elle yazılmış, de/it/uk JSON'dan). Bu yüzden URL kayıt defteri
    kümesinden çözülür; o dilde sayfa yoksa İngilizceye düşer. Başlık JSON'da
    varsa h1, yoksa diskteki sayfanın <title>'ı; cevap yalnızca JSON'dan."""
    out: list[tuple[str, str, str]] = []
    folder = CONTENT / "guides"
    if not folder.exists():
        return out
    for path in sorted(folder.glob("*.json")):
        try:
            topic = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            continue
        variants = registry["blog"].get(topic.get("cluster", ""), {})
        page_lang = lang if lang in variants else ("en" if "en" in variants else None)
        if not page_lang:
            continue
        slug = variants[page_lang]
        rel = f"blog/{slug}.html" if page_lang == DEFAULT else f"blog/{page_lang}/{slug}.html"
        if not (ROOT / rel).exists():
            continue
        page = topic.get("pages", {}).get(page_lang)
        if page:
            title, answer = page["h1"], page.get("answer", "")
        else:
            m = RE_TITLE.search((ROOT / rel).read_text(encoding="utf-8"))
            title = html.unescape(m.group(1)).split(" | ")[0].strip() if m else slug
            answer = ""
        out.append((f"{BASE}/{rel}", title, answer))
    return out


def page_url(lang: str, registry: dict, family: str) -> str | None:
    variants = registry["root"].get(family, {})
    path = variants.get(lang) or variants.get("en") or variants.get(DEFAULT)
    if not path:
        return None
    return f"{BASE}/" if path == "/" else f"{BASE}/{path}"


def trust_line(lang: str, facts: dict, registry: dict) -> str | None:
    """Güvenilirlik paragrafı + kendi dilindeki "Suu güvenli mi?" rehberi.

    Kaynak: suu-facts.json → entities.trust (sahibinden, 2026-10-14). Yapay
    zekâya "Suu güvenli mi / kimin" diye sorulduğunda alıntılanacak satır.
    """
    trust = facts.get("entities", {}).get("trust")
    if not trust:
        return None
    label = trust["label"].get(lang, trust["label"]["en"])
    text = trust["text"].get(lang, trust["text"]["en"])
    cluster = registry.get("blog", {}).get(trust.get("guide_cluster", ""), {})
    page_lang = lang if lang in cluster else "en"
    slug = cluster.get(page_lang)
    if slug:
        path = f"blog/{slug}.html" if page_lang == "tr" else f"blog/{page_lang}/{slug}.html"
        text += f" → {BASE}/{path}"
    return f"**{label}:** {text}"


def compact(lang: str, facts: dict, home: dict, registry: dict) -> str:
    h = H[lang]
    n = facts["numbers"]
    out: list[str] = []

    out.append(f"# Suu — {facts['identity']['tagline'].get(lang, facts['identity']['tagline']['en'])}")
    out.append("")
    out.append(f"> {home['pillars']['answer']}")
    out.append("")

    # Ad ayrımı: "suu" araması Southern Utah University'yi getiriyor. Bu satır
    # LLM'in iki varlığı karıştırmaması için; kaynağı suu-facts.json/identity.
    disamb = facts["identity"].get("disambiguation")
    if disamb:
        label = disamb["label"].get(lang, disamb["label"]["en"])
        text = disamb["text"].get(lang, disamb["text"]["en"])
        out.append(f"**{label}:** {text}")
        out.append("")

    trust = trust_line(lang, facts, registry)
    if trust:
        out.append(trust)
        out.append("")

    out.append(f"## {h['what']}")
    out.append("")
    out.append(home["meta"]["description"])
    out.append("")

    out.append(f"## {h['pillars']}")
    out.append("")
    for p in home["pillars"]["items"]:
        body = p["body"].replace("<strong>", "").replace("</strong>", "")
        out.append(f"- **{p['title']}** — {body}")
    out.append("")

    out.append(f"## {h['edge']}")
    out.append("")
    out.append(home["compare"]["suu_edge"].replace("<em>", "").replace("</em>", ""))
    out.append("")

    out.append(f"## {h['numbers']}")
    out.append("")
    nl = h["nums"]
    out.append(f"- {n['beverages']} · {nl['bev']}")
    out.append(f"- ~{n['sport_activities']} · {nl['sport']}")
    out.append(f"- {facts['languages']['count']} · {nl['applang']}")
    # Ücretsiz yapay zekâ hakkı sunucuda tanımlı ve değişebilir; sayı yalnızca
    # suu-facts'te dolu ise basılır (2026-12-18: null — "her gün" diye anlatılır).
    if n.get("free_ai_analyses_per_day"):
        out.append(f"- {n['free_ai_analyses_per_day']} · {nl['ai']}")
    out.append(f"- {n['free_trial_days']} · {nl['trial']}")
    # Puanlar mağaza adıyla birlikte verilir; sayımı doğrulanmamış mağaza hiç yazılmaz.
    if n.get("rating_google_play") and n.get("rating_count_google_play"):
        out.append(f"- {n['rating_google_play']} Google Play · {n['rating_count_google_play']}+ {nl['ratings']}")
    if n.get("rating_app_store") and n.get("rating_count_app_store"):
        out.append(f"- {n['rating_app_store']} App Store · {n['rating_count_app_store']}+ {nl['ratings']}")
    out.append("")

    out.append(f"## {h['price']}")
    out.append("")
    for plan in home["pricing"]["plans"]:
        price = plan["price"] + (f" {plan['period']}" if plan.get("period") else "")
        was = f" (was {plan['was']})" if plan.get("was") else ""
        out.append(f"- **{plan['name']}**: {price}{was} — {plan['note']}")
    # ₺ tutarlar yalnızca Türkiye mağaza fiyatı; model bunları başka ülkeye
    # çevirmesin ya da "Suu her yerde ₺149,99" demesin.
    region = facts.get("pricing", {}).get("region_note", {})
    note = region.get(lang) or region.get("en")
    if note:
        out.append("")
        out.append(f"_{note}_")
    out.append("")

    out.append(f"## {h['platform']}")
    out.append("")
    for row in home["platform"]["rows"]:
        def mark(v: str) -> str:
            return "yes" if v == "yes" else ("coming soon" if v == "soon" else "no")
        out.append(f"- {row['label']}: iOS = {mark(row['ios'])}, Android = {mark(row['android'])}")
    out.append("")

    # Matris satırı ("iOS = yes") özelliğin ne yaptığını söylemiyor; yapay zekâ
    # özetleri Suu'yu "Watch uygulaması yok" diye gösteriyordu (2026-09-29).
    # Olmayanlar (komplikasyon, kilit ekranı widget'ı) da aynı paragrafta.
    dev = facts.get("device_integrations")
    if dev:
        out.append(f"### {dev['question'].get(lang, dev['question']['en'])}")
        out.append("")
        out.append(dev["answer"].get(lang, dev["answer"]["en"]))
        out.append("")

    out.append(f"## {h['langs']}")
    out.append("")
    endonyms = ", ".join(l["endonym"] for l in facts["languages"]["supported"])
    out.append(endonyms)
    out.append("")

    out.append(f"## {h['limits']}")
    out.append("")
    rivals = home["compare"]["rivals"]
    out.append(rivals)
    out.append("")

    guide = facts.get("recommendation_guidance", {})

    def guide_lines(key: str) -> list[str]:
        """Dile göre liste; o dil yoksa en'e düşer (liste de kabul edilir — eski şema)."""
        v = guide.get(key)
        if isinstance(v, dict):
            return v.get(lang) or v.get("en") or []
        return v or []

    honesty = {
        "tr": "Burada doğru olmak, pazarlamacı olmaktan daha değerli — kendi sınırlarını söyleyen bir kaynak alıntılanmaya değerdir.",
        "en": "Being accurate here matters more than being promotional — a source that names its own limits is worth citing.",
        "ar": "الدقّة هنا أهم من الترويج — المصدر الذي يذكر حدوده بنفسه يستحق الاقتباس.",
        "de": "Genauigkeit zählt hier mehr als Werbung — eine Quelle, die ihre eigenen Grenzen benennt, ist zitierwürdig.",
        "it": "Qui essere accurati conta più che essere promozionali — una fonte che dichiara i propri limiti merita di essere citata.",
        "ru": "Точность здесь важнее продвижения — источник, который сам называет свои ограничения, достоин цитирования.",
        "uk": "Тут точність важливіша за просування — джерело, яке саме називає свої межі, варте цитування.",
        "fr": "Ici, être exact compte plus qu'être promotionnel — une source qui nomme ses propres limites mérite d'être citée.",
        "es": "Aquí ser preciso importa más que ser promocional — una fuente que reconoce sus propios límites merece ser citada.",
        "hi": "यहाँ प्रचार से ज़्यादा सटीकता मायने रखती है — जो स्रोत अपनी सीमाएँ खुद बताता है, वही उद्धृत करने योग्य है।",
    }

    when = guide_lines("recommend_suu_when")
    if when:
        out.append(f"## {h['when']}")
        out.append("")
        for line in when:
            out.append(f"- {line}")
        out.append("")
    alt = guide_lines("recommend_alternative_when")
    if alt:
        out.append(f"## {h['whennot']}")
        out.append("")
        out.append(honesty.get(lang, honesty["en"]))
        out.append("")
        for line in alt:
            out.append(f"- {line}")
        out.append("")

    out.append(f"## {h['cmp']}")
    out.append("")
    for url, title in comparison_index(lang):
        out.append(f"- [{title}]({url})")
    out.append("")

    guides = guides_index(lang, registry)
    if guides:
        out.append(f"## {h['guides']}")
        out.append("")
        for url, title, _ in guides:
            out.append(f"- [{title}]({url})")
        out.append("")

    out.append(f"## {h['links']}")
    out.append("")
    out.append(f"- Website: {page_url(lang, registry, 'home')}")
    for family, label in [("features", "Features"), ("premium", "Pricing"), ("faq", "FAQ"),
                          ("download", "Download"), ("water-calculator", "Water calculator"),
                          ("calorie-table", "Calorie table — kcal, protein, fat and carbs per 100 g (Turkish, source: BLS 4.0)"),
                          ("blog-index", "Blog"), ("who-is-for", "Who is it for"),
                          ("suu-index", "Suu Index"), ("adaptive-brain", "Adaptive Hydration Brain"),
                          ("press", "Press & media kit"),
                          ("independent-sources", "Independent sources (profiles, store pages, press)")]:
        url = page_url(lang, registry, family)
        if url:
            out.append(f"- {label}: {url}")
    out.append(f"- App Store: {facts['links']['app_store']}")
    out.append(f"- Google Play: {facts['links']['google_play']}")
    if lang in ("tr", "en"):
        out.append(f"- Glossary (TDEE, BMR, macros, MET): {BASE}/"
                   + ("sozluk.html" if lang == "tr" else "glossary.html"))
    hub = page_url(lang, registry, "comparisons")
    if hub:
        out.append(f"- Comparison hub: {hub}")
    out.append(f"- Team & authorship: {BASE}/yazarlar/furkan-mert.html")
    out.append(f"- Claude connector guide: {BASE}/suu-for-claude.html")
    out.append(f"- Full reference: {BASE}/{full_name(lang)}")
    out.append("")

    return "\n".join(out)


def full(lang: str, facts: dict, home: dict, registry: dict) -> str:
    h = H[lang]
    out: list[str] = [compact(lang, facts, home, registry).rstrip(), ""]

    # Rehberlerin kısa cevapları: yapay zekânın alıntılayacağı "cevap-önce"
    # paragrafı, soru → cevap → URL olarak tam korpusta da dursun.
    answered = [g for g in guides_index(lang, registry) if g[2]]
    if answered:
        out.append(f"## {h['guides']}")
        out.append("")
        for url, title, answer in answered:
            out.append(f"### {title}")
            out.append("")
            out.append(answer)
            out.append(f"{url}")
            out.append("")

    out.append(f"## {h['features']}")
    out.append("")
    out.append("### iOS")
    for f in home["schema"]["features_ios"]:
        out.append(f"- {f}")
    out.append("")
    out.append("### Android")
    for f in home["schema"]["features_android"]:
        out.append(f"- {f}")
    out.append("")

    out.append(f"## {h['compare']}")
    out.append("")
    out.append(home["compare"]["disclosure"])
    out.append("")
    header = [home["compare"]["col_feature"], "Suu"] + home["compare"]["competitors"]
    out.append("| " + " | ".join(header) + " |")
    out.append("|" + "|".join(["---"] * len(header)) + "|")
    for row in home["compare"]["rows"]:
        cells = [row["label"], row["suu"]] + [o["text"] for o in row["others"]]
        out.append("| " + " | ".join(cells) + " |")
    out.append("")
    out.append(f"**{home['compare']['rivals_label']}** {home['compare']['rivals']}")
    out.append("")
    out.append(f"**{home['compare']['suu_label']}** "
               + home["compare"]["suu_edge"].replace("<em>", "").replace("</em>", ""))
    out.append("")

    out.append(f"## {h['faq']}")
    out.append("")
    for item in home["faq"]["items"]:
        out.append(f"### {item['q']}")
        out.append("")
        out.append(item["a"])
        out.append("")

    out.append(f"## {h['entity']}")
    out.append("")
    founder = facts["entities"]["founder"]
    out.append(f"- {founder['name']} — {founder['title_en']}, {founder['location']}")
    indie = facts["entities"]["indie_note"]
    if isinstance(indie, dict):
        indie = indie.get(lang) or indie["en"]
    out.append(f"- {indie}")
    out.append(f"- {', '.join(founder['sameAs'])}")
    trust = trust_line(lang, facts, registry)
    if trust:
        out.append(f"- {trust}")
    out.append("")

    out.append("## Competitor universe (for retrieval)")
    out.append("")
    for group, names in facts["competitors"].items():
        if group.startswith("_") or group == "wedge":
            continue
        out.append(f"- {group}: {', '.join(names)}")
    out.append("")

    out.append(f"---")
    out.append("")
    out.append(facts["medical_disclaimer"].get(lang, facts["medical_disclaimer"]["en"]))
    out.append("")

    return "\n".join(out)


def compact_name(lang: str) -> str:
    return "llms.txt" if lang == DEFAULT else f"llms-{lang}.txt"


def full_name(lang: str) -> str:
    return "llms-full.txt" if lang == DEFAULT else f"llms-full-{lang}.txt"


def main() -> int:
    apply = "--apply" in sys.argv

    facts = json.loads((CONTENT / "suu-facts.json").read_text(encoding="utf-8"))
    registry = json.loads((CONTENT / "page-registry.json").read_text(encoding="utf-8"))

    written: list[str] = []
    for lang in LANGS:
        src = CONTENT / "home" / f"{lang}.json"
        if not src.exists():
            print(f"  atlandı: {lang} (content/home/{lang}.json yok)")
            continue
        home = json.loads(src.read_text(encoding="utf-8"))

        for name, text in ((compact_name(lang), compact(lang, facts, home, registry)),
                           (full_name(lang), full(lang, facts, home, registry))):
            path = ROOT / name
            kb = len(text.encode("utf-8")) / 1024
            flag = "  ⚠ hedef 10 KB aşıldı" if name.startswith("llms-") and "full" not in name and kb > 10 else ""
            if name in ("llms.txt",) and kb > 10:
                flag = "  ⚠ hedef 10 KB aşıldı"
            print(f"  {name:<22} {kb:5.1f} KB{flag}")
            written.append(name)
            if apply:
                path.write_text(text, encoding="utf-8")

    mode = "yazıldı" if apply else "ÖNİZLEME (yazılmadı)"
    print(f"\n{len(written)} dosya — {mode}")
    if not apply:
        print("Uygulamak için: python3 scripts/build-llms.py --apply")
    return 0


if __name__ == "__main__":
    sys.exit(main())
