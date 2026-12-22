#!/usr/bin/env python3
"""
Suu — Gerçek denetleyicisi (fact checker)

content/suu-facts.json tek doğruluk kaynağıdır. Bu script sitedeki
tüm dosyaları tarayıp bu kaynakla ÇELİŞEN iddiaları raporlar.

Neden önemli: yapay zekâ asistanları birden fazla kaynağı karşılaştırır.
Sitede "Apple Watch var" yazarken mağazada "yakında" yazıyorsa, model
her iki kaynağa da güvenmez — GEO'da en pahalı hata budur.

Kullanım:
    python3 scripts/check-facts.py            # tüm site
    python3 scripts/check-facts.py index.html # tek dosya
    python3 scripts/check-facts.py --quiet    # sadece hata sayısı

Çıkış kodu: 'error' seviyesinde bulgu varsa 1, yoksa 0.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FACTS_PATH = ROOT / "content" / "suu-facts.json"

SCAN_SUFFIXES = {".html", ".txt", ".json", ".md"}
SKIP_DIRS = {".git", ".github", ".claude", ".kilo", "node_modules", ".qodo", "scripts", "content", "donations"}
SKIP_FILES = {"app-readme.md", "aso-store-listing.md", "cache-bust.txt", "donations.json"}

ERROR, WARN = "error", "warn"


# ───────────────────────────────────────────────────────────
# Kurallar
#
# pattern  : aranan (eski/çelişkili) ifade
# unless   : (isteğe bağlı) aynı satırda geçerse bulgu sayılmaz — dürüst
#            "henüz yok / planlanıyor" cümlelerini yanlış alarmdan ayırır
# message  : neyin yanlış olduğu
# fix      : ne yazması gerektiği
#
# FILE_RULES satır değil dosya düzeyinde çalışır: "şu dosyada şu OLMALI".
# ───────────────────────────────────────────────────────────
def build_rules(facts: dict) -> list[dict]:
    beverages = facts["numbers"]["beverages"]
    lang_count = facts["languages"]["count"]
    watch = facts["platform_matrix"]["apple_watch"]["ios"]

    support_email = facts.get("identity", {}).get("support_email") or facts.get("links", {}).get("support_email")

    rules: list[dict] = [
        {
            # 2026-10-14: sahibi tek şirket adresine geçti (info@suuapp.com, MX =
            # ImprovMX). Eski adreslerin hiçbiri artık iletişim için yazılmaz:
            # gmail destek kutusu, kişisel gmail ve hiç kurulmamış privacy@ /
            # legal@ / kvkk@ / destek@ / support@suuapp.com kutuları.
            "id": "stale-support-email",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)\bsuutakip@gmail\.com\b|\bfurkanmertfurkan@gmail\.com\b"
                r"|\b(?:support|privacy|legal|kvkk|destek)@suuapp\.com\b"),
            "message": "Eski iletişim adresi kullanılıyor",
            "fix": f"tek iletişim adresi: {support_email}",
        },
        {
            "id": "beverages-count",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)\b100\s*\+?\s*(?:farkl[ıi]\s+)?"
                r"(?:i[çc]ecek|beverage|drink|напитк|مشروب)"
                # 2026-10-03: araya kelime giren varyantlar ("100+ other drinks",
                # "أكثر من 100 فئة مشروبات", ASCII "100'den fazla icecek") kaçıyordu.
                r"|\b100\s*\+\s*other\s+(?:drinks|beverages)"
                r"|\b100'?(?:den|ün)?\s+fazla\s+i[çc]ecek"
                r"|أكثر\s+من\s+100\s+(?:فئة|نوع)",
            ),
            "message": "Eski içecek sayısı ('100+')",
            "fix": f"{beverages} içecek",
        },
        {
            "id": "language-count",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)\b4\s*(?:farkl[ıi]\s+)?(?:dil(?:de|i|e)?|languages?|языках?|لغات)\b"
            ),
            "message": "Eski dil sayısı ('4 dil')",
            "fix": f"{lang_count} dil",
        },
        {
            "id": "language-list",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)T[üu]rk[çc]e,?\s*[İI]ngilizce,?\s*(?:ve\s*)?Rus[çc]a(?:,?\s*(?:ve\s*)?Arap[çc]a)?"
                r"|Turkish,?\s*English,?\s*Russian\s*(?:and|&)\s*Arabic"
            ),
            "message": "Eski dil listesi (yalnızca 4 dil sayılıyor)",
            "fix": "Türkçe, English, العربية, Deutsch, Italiano, Русский, हिन्दी",
        },
        {
            "id": "ga-placeholder",
            "severity": ERROR,
            "pattern": re.compile(r"GA_MEASUREMENT_ID"),
            "message": "Google Analytics placeholder — hiç veri toplamıyor",
            "fix": "gerçek GA4 ölçüm ID'si (G-XXXXXXXXXX) veya bloğu tamamen kaldır",
        },
        {
            # 2026-09-14: Suu iki kişilik bağımsız ekip (entities.team). "Tek geliştirici"
            # iddiası hem ekip sayfalarıyla hem dış kaynaklardaki ekip anlatımıyla çelişir.
            "id": "solo-developer-claim",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)single-handedly|built by one developer|by a single developer|as a solo developer|"
                r"tek başına geliştir|tek geliştiricisi|bireysel olarak geliştiril|"
                r"بواسطة مطور واحد|يطوّره مطوّر واحد|одним разработчиком|делает один разработчик|"
                r"eines einzelnen Entwicklers|da un solo sviluppatore|один розробник|"
                # 2026-10-03: hakkımızda sayfalarında kaçan varyantlar (ASCII Türkçe dahil)
                r"\bsole developer|tek gelistiricisi|tek basina gelistir|единственн\w*\s+разработчик|من الصفر بمفرده"
            ),
            "message": "'Tek geliştirici' iddiası — Suu iki kişilik bağımsız ekip",
            "fix": "küçük bağımsız ekip (Furkan Mert Fındıklı + Mert Öz)",
        },
        {
            # Uygulama arayüzü 9 dil: tr en ar de it ru hi fr es. Ukraynaca YALNIZCA sitede.
            # Dürüst "henüz yok / planlanıyor / İngilizce arayüz" cümleleri serbest.
            "id": "ukrainian-ui-claim",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)(?:застосун\w*|додат\w*|інтерфейс\w*|\bapp\b|\bUI\b)[^.<\n]{0,60}(?:українськ\w*|in Ukrainian)"
                r"|(?:українськ\w*|\bUkrainian\b)[^.<\n]{0,40}(?:інтерфейс\w*|локалізац\w*|interface|locali[sz]ation)"
            ),
            "unless": re.compile(r"(?i)в планах|поки що|ще не|наразі не|незабаром|немає|planned|not yet|coming"),
            "message": "Uygulamanın Ukraynaca arayüzü var gibi anlatılıyor — arayüz Ukraynaca DEĞİL",
            "fix": "Українська локалізація в планах; поки що зручно користуватися англійською версією інтерфейсу",
        },
        {
            # Uygulama kataloğu: filtre kahve 0.8, Türk kahvesi 0.7, espresso 0.5
            # (suu-facts.json → beverage_hydration). Sitenin eski "kahve 0.60 / ~%60" değeri yanlış.
            "id": "coffee-hydration-stale",
            "severity": ERROR,   # 2026-09-27 site temizlendi; geri gelirse yayın durur
            "pattern": re.compile(
                r"(?i)(?:coffee|kahve|кофе|قهوة|kaffee|caff[èe]|кава)[^<\n]{0,80}?"
                r"(?:0[.,]60\b|~\s?%\s?60\b|~\s?60\s?%|%60\b)"
                r"|factor:\s?0\.60"
            ),
            "message": "Eski kahve hidrasyon katsayısı (0.60 / ~%60)",
            "fix": f"filtre kahve {facts['beverage_hydration']['factors']['filter_coffee']}, "
                   f"Türk kahvesi {facts['beverage_hydration']['factors']['turkish_coffee']}, "
                   f"espresso {facts['beverage_hydration']['factors']['espresso']}",
        },
        {
            # Alkol katsayısı iOS (1.0) ve Android (-0.2/-0.4/-0.8) arasında farklı —
            # uygulamada eşitlenene kadar sayı yayınlanmaz (beverage_hydration.alcohol).
            "id": "alcohol-negative-factor",
            "severity": ERROR,   # 2026-09-27 site temizlendi; geri gelirse yayın durur
            "pattern": re.compile(
                r"(?i)(?:alcohol|alkol|алкогол\w*|الكحول|alkohol|alcol|пиво|beer|bira|wine|şarap|вино)"
                r"[^<\n]{0,80}?[-−–]\s?0[.,][2-8]\b"
            ),
            "message": "Alkol için negatif hidrasyon katsayısı yazılmış — platformlar arasında farklı, yayınlanmamalı",
            "fix": "niteliksel anlatım: alkol su hedefini 10 ml saf alkol başına +250 ml artırır",
        },
        {
            # 2026-10-03: Suu'nun kullanıcı/indirme sayısı hiçbir yerde doğrulanmadı
            # (".github/workflows/index.html"deki "1 Milyon Kullanıcı" ve blogdaki "1M+ İndirme"
            # kaldırıldı). Yalnızca Suu'ya ait olabilecek "1 milyon / 1M+" kalıpları yakalanır;
            # "200 million users" gibi kaynaklı rakip sayıları (önünde başka rakam var) serbest.
            "id": "user-count-claim",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)(?<![\d.,])\b1\s?M\+"
                r"|(?<![\d.,]\s)(?<![\d.,])\b(?:1|bir)\s*milyon\s*\+?\s+(?:indirme|kullanıc)"
                r"|(?<![\d.,]\s)(?<![\d.,])\b(?:1|one)\s*million\s+(?:users|downloads)"
                r"|(?<![\d.,]\s)(?<![\d.,])\b(?:1|один|одного)\s*(?:млн|миллион)\w*\s+(?:пользовател|скачиван|загруз)"
                r"|(?<![\d٠-٩]\s)(?<![\d٠-٩])مليون\s+(?:مستخدم|تحميل|تنزيل)"
                r"|\b1\s*(?:Million|Mio\.?)\s+(?:Nutzer|Downloads)"
                r"|\b(?:1|un)\s*milione\s+di\s+(?:utenti|download)"
                r"|(?<![\d.,]\s)(?<![\d.,])\b(?:1|один)\s*(?:млн|мільйон)\w*\s+(?:користувач|завантаж)"
            ),
            "message": "Doğrulanmamış kullanıcı/indirme sayısı ('1M+', '1 milyon kullanıcı')",
            "fix": "kullanıcı sayısı yazma; doğrulanmış tek sayı: Google Play 4.9★ (2.847 değerlendirme)",
        },
        {
            # 2026-10-03: "used by thousands / binlerce kişinin güvendiği" — sayım yok.
            # "binlerce kişi her ay ... arıyor" gibi arama hacmi cümleleri serbest.
            "id": "thousands-users-claim",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)(?:used|trusted)\s+by\s+thousands|thousands\s+of\s+(?:users|expectant\s+mothers)"
                r"|binlerce\s+(?:kullanıc|ki[şs]inin\s+(?:g[üu]vendi|kullandı)|anne)"
                r"|тысяч\w*\s+пользовател|(?:доверяют|пользуются)\s+тысячи"
                r"|(?:يثق\s+به|يستخدمه)\s+الآلاف|آلاف\s+(?:المستخدمين|الأمهات)"
            ),
            "message": "Doğrulanmamış 'binlerce kullanıcı' iddiası",
            "fix": "nötr anlatım (kullanıcı sayısı olmadan): 'su, kalori ve egzersiz takip uygulaması Suu'",
        },
        {
            # 2026-12-09: uygulama 9 dilde (fr + es eklendi). "Uygulama 7 dilde" eski.
            # Site dillerini anlatan cümleler (sitede / website / pazar) serbest.
            "id": "stale-7-language-count",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)\b7\s+(?:dil(?:de|i|e|li)?\b|languages?\b|Sprachen\b|lingue\b|язык\w*|мов\w*)"
                r"|7\s*لغات|سبع\s+لغات|7\s+भाषा"
            ),
            "unless": re.compile(r"(?i)\bsite\b|sitede|website|webseite|sito web|сайт|pazar|market|موقع|hediye|gift"),
            "message": "Uygulama 7 dilde deniyor — 2026-12-09'dan beri 9 dil (Fransızca + İspanyolca eklendi)",
            "fix": f"{lang_count} dil: Türkçe, English, العربية, Deutsch, Italiano, Русский, हिन्दी, Français, Español",
        },
        {
            # 2026-10-03: uygulama 7 dilde; "TR / EN / RU / AR", "русский/турецкий/арабский/английский",
            # "للتركية والإنجليزية والروسية والعربية" gibi 4'lü listeler eski. Dört dilden
            # sonra liste devam ediyorsa ("… / DE / IT / HI") bulgu sayılmaz.
            "id": "stale-4-language-list",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?<![/\w])(?<!/\s)(?:TR|EN|RU|AR)(?:\s*/\s*(?:TR|EN|RU|AR)){3}\b(?!\s*/)"
                r"|(?:T[üu]rk[çc]e|[İI]ngilizce|Rus[çc]a|Arap[çc]a)"
                r"(?:\s*/\s*(?:T[üu]rk[çc]e|[İI]ngilizce|Rus[çc]a|Arap[çc]a)){3}(?!\s*/)"
                r"|(?:русск|турецк|арабск|английск)\w*(?:\s*/\s*(?:русск|турецк|арабск|английск)\w*){3}(?!\s*/)"
                r"|(?:русск|турецк|арабск|английск)\w*,\s*(?:русск|турецк|арабск|английск)\w*,\s*"
                r"(?:русск|турецк|арабск|английск)\w*,?\s+(?:и|или)\s+(?:русск|турецк|арабск|английск)\w*"
                r"|(?:ال)?(?:عربية|تركية|روسية|إنجليزية)(?:\s*/\s*(?:ال)?(?:عربية|تركية|روسية|إنجليزية)){3}(?!\s*/)"
                r"|(?:لل|بال|ال)(?:عربية|تركية|روسية|إنجليزية)"
                r"(?:\s+(?:أو\s+)?و?(?:ال)?(?:عربية|تركية|روسية|إنجليزية)){3}(?!\s+(?:و|أو))"
                # TR/EN kelime listeleri: "Türkçe, İngilizce, Arapça ve Rusça" / "English, Arabic, Turkish and Russian"
                # — liste 7 dile devam ediyorsa (Almanca/German…) eşleşmez
                r"|(?:T[üu]rk[çc]e|[İI]ngilizce|Rus[çc]a|Arap[çc]a)(?:\s*\(RTL\))?"
                r"(?:(?:\s*,\s*|\s+(?:ve|veya)\s+)(?:T[üu]rk[çc]e|[İI]ngilizce|Rus[çc]a|Arap[çc]a)(?:\s*\(RTL\))?){3}"
                r"(?!\s*(?:,|ve)\s*(?:Almanca|[İI]talyanca|Hint[çc]e))"
                r"|(?:Turkish|English|Russian|Arabic)(?:\s*\(RTL\))?"
                r"(?:(?:\s*,\s*|,?\s+(?:and|or)\s+)(?:Turkish|English|Russian|Arabic)(?:\s*\(RTL\))?){3}"
                r"(?!\s*(?:,|and)\s*(?:German|Italian|Hindi))"
            ),
            "message": "Eski 4'lü dil listesi (TR / EN / RU / AR)",
            "fix": f"{lang_count} dil: Türkçe, English, العربية, Deutsch, Italiano, Русский, हिन्दी",
        },
        {
            # Karşılaştırma yazılarında mutlak hüküm yerine "X için en iyisi" dili kullanılır
            # (competitors.wedge). Yalnızca açık kalıplar — "en iyi" tek başına serbest.
            "id": "superlative-claim",
            "severity": WARN,
            "pattern": re.compile(r"(?i)clearly the best|الأفضل بوضوح|bariz en iyi|açık ara en iyi"),
            "message": "Mutlak üstünlük iddiası ('bariz en iyi / clearly the best')",
            "fix": "'… istiyorsan en uygun seçenek' gibi koşullu ifade",
        },
    ]

    # 2026-12-18: sitede sabit Google Play puanı (4.9★ / 2.847) yazıyordu; gerçek
    # puan 4,5★ / 6 idi. Değişen puan sitede sabit yazılmaz (bkz. numbers._rating_comment).
    rules += [
        {
            "id": "stale-store-rating",
            "severity": ERROR,
            "pattern": re.compile(r"2[.,\u00a0\u202f ]?847\b|4[.,]9\s*[★⭐]|★\s*4[.,]9\b"),
            "message": "Sabit/eski mağaza puanı (4.9★ · 2.847)",
            "fix": "puan yazma: 'Google Play ve App Store'da yayında' + mağazaya yönlendir",
        },
        {
            # Yıllık plan hiç ₺2.400'den satılmadı (sahibi, 2026-12-18).
            "id": "fake-launch-discount",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)lansman\w*\s+(?:özel|indirim)|%50\s+indirim|launch discount|Launch-Rabatt"
                r"|sconto\s+(?:di\s+)?lancio|descuento de lanzamiento|remise de lancement"
                r"|-50\s?% de lancement|خصم إطلاق|लॉन्च (?:पर )?(?:50% )?छूट|скидк\w* 50\s?% на старте"
                r"|знижк\w* 50\s?% на старті|₺\s?2[.,\u00a0\u202f ]400(?![.,]?\d)|2[.,\u00a0\u202f ]400\s?₺"
            ),
            "message": "Üstü çizili ₺2.400 / '%50 lansman indirimi' (yıllık plan hiç bu fiyattan satılmadı)",
            "fix": "Yıllık Premium ₺1.199,99 ve ilk 7 gün ücretsiz",
        },
        {
            # Ücretsiz yapay zekâ hakkı sunucuda; sayı sitede yazılmaz, fotoğraf ücretsizde de var.
            "id": "stale-free-ai-quota",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)günde\s+3\s+(?:ücretsiz\s+)?(?:AI|yapay|sesli|mesaj)|3\s+(?:free\s+)?(?:voice\s+or\s+text\s+)?AI\s+(?:analys|messag)"
                r"|3\s+KI-(?:Analysen|Nachrichten)|3\s+(?:Sprach- oder Text-KI)|3\s+analisi\s+IA|3\s+ИИ-(?:анализ|сообщ)"
                r"|three\s+free\s+AI|3\s+(?:messages|utilisations)\s+IA|3\s+رسائل|3\s+تحليلات|3\s+análisis\s+con\s+IA|3\s+analyses\s+IA|रोज़\s+3\s+(?:AI|आवाज़)|3\s+аналіз\w*\s+ШІ"
            ),
            "message": "Eski ücretsiz yapay zekâ hakkı ('günde 3 AI analizi')",
            "fix": "her gün ücretsiz yapay zekâ öğün analizi (fotoğraf, yazı veya ses) — sayı yazılmaz",
        },
    ]

    # App Store puanı: suu-facts'te null iken sitede "5.0 App Store / 5.0★ AS" yazılamaz.
    # Gerçek puan girilince kural kendiliğinden kapanır.
    if facts["numbers"].get("rating_app_store") is None:
        rules.append({
            "id": "app-store-rating-claim",
            "severity": ERROR,
            "pattern": re.compile(
                # "AS" büyük harfe duyarlı: İngilizce "as" kelimesi eşleşmesin
                r"(?<![\d.,])5[.,]0\s*★?\s*(?:(?i:App\s*Store)|AS\b)"
                r"|(?i:App\s*Store)[^<\n\d]{0,12}5[.,]0\s*★"
            ),
            "message": "Doğrulanmamış App Store puanı (rating_app_store null)",
            "fix": "puan yazma: 'Google Play ve App Store'da yayında'",
        })

    # Apple Watch: mağaza açıklaması "yakında" diyorsa, "var" iddiaları hatadır.
    if watch == "coming_soon":
        rules += [
            {
                "id": "apple-watch-standalone",
                "severity": ERROR,
                "pattern": re.compile(
                    r"(?i)(?:standalone|ba[ğg][ıi]ms[ıi]z|independent|отдельн\w*|مستقل)"
                    r"[^.<\n]{0,60}Apple\s*Watch"
                    r"|Apple\s*Watch[^.<\n]{0,60}"
                    r"(?:standalone|ba[ğg][ıi]ms[ıi]z|independent|отдельн\w*|مستقل)"
                ),
                "message": "Apple Watch 'bağımsız uygulama var' iddiası",
                "fix": "Apple Watch desteği — yakında",
            },
            {
                "id": "apple-watch-mention",
                "severity": WARN,
                "pattern": re.compile(r"(?i)apple\s*watch|watchOS"),
                "message": "Apple Watch geçiyor — 'yakında' olarak işaretlendiğinden gözden geçir",
                "fix": "mevcut bir özellikmiş gibi anlatılmadığından emin ol",
            },
        ]
    elif watch == "yes":
        # Watch uygulaması yayında: "yakında / geliştiriliyor / henüz yok" iddiaları artık yanlış.
        rules += [
            {
                "id": "apple-watch-stale-soon",
                "severity": ERROR,
                "pattern": re.compile(
                    r"(?i)(?:apple[\s-]*watch|watchos)[^.<\n]{0,90}"
                    r"(?:coming\s*soon|in\s+development|on\s+the\s+way|not\s+(?:yet\s+)?released|no\s+(?:dedicated\s+)?(?:apple\s*)?watch\s+app\s+yet|"
                    r"yakında|yolda|geliştiriliyor|henüz\s+(?:yok|adanmış|özel)|"
                    r"in\s+arbeit|noch\s+aussteht|noch\s+keine|demnächst|in\s+arrivo|deve\s+ancora|non\s+ha\s+ancora|"
                    r"в\s+разработке|пока\s+нет|скоро\s+выйдет|قيد\s+التطوير|لم\s+يصدر|قريبًا|"
                    r"у\s+розробці|поки\s+немає|ще\s+попереду|незабаром|जल्द|अभी\s+नहीं)"
                    r"|(?:coming\s*soon|in\s+development|yakında|in\s+arbeit|in\s+arrivo|в\s+разработке|قيد\s+التطوير|у\s+розробці)"
                    r"[^.<\n]{0,60}(?:apple[\s-]*watch|watchos)"
                ),
                "message": "Apple Watch uygulaması yayında ama metin 'yakında / geliştiriliyor' diyor",
                "fix": "Apple Watch uygulaması mevcut — su, sesli öğün, GPS'li antrenman",
            },
            {
                # Karşılaştırma tablosu: satır etiketi Apple Watch, Suu sütunu ✓ değil
                # (ör. DE "In Arbeit"). Hücreler etiketle ayrı <td>'lerde olduğundan
                # yukarıdaki cümle kuralı bunu göremiyor.
                "id": "apple-watch-table-not-yes",
                "severity": ERROR,
                "pattern": re.compile(
                    r'(?i)<tr><td>[^<]*(?:apple[\s-]*watch|watchos)[^<]*</td>.*?<td class="col-suu (?:soon|no)"'
                ),
                "message": "Karşılaştırma tablosunda Suu'nun Apple Watch hücresi ✓ değil",
                "fix": "content/compare|guides/*.json → hücreyi {\"text\": \"✓\", \"cls\": \"yes\"} yap, build-compare.py --apply",
            },
            {
                # Sesli öğün analizi iPhone'da tamamlanır; su/antrenman kuyruğa alınıp
                # eşitlenir. "Bağımsız / standalone" abartı (bkz. suu-facts device_integrations).
                "id": "apple-watch-standalone-claim",
                "severity": WARN,
                "pattern": re.compile(
                    r"(?i)(?:standalone|автономн\w*|eigenständig\w*|bağımsız)[^.<\n]{0,40}(?:apple\s*watch|watchos)"
                    r"|(?:apple\s*watch|watchos)[^.<\n]{0,20}(?:standalone|автономн\w*)"
                ),
                "message": "Apple Watch uygulaması 'bağımsız/standalone' diye anlatılıyor",
                "fix": "su ve antrenman iPhone yanında olmasa da saatte kaydedilir, sonra eşitlenir; sesli öğün analizi iPhone'da tamamlanır",
            },
        ]

    # Yalnızca platform_matrix.lock_screen_widgets.ios == "no" iken çalışır.
    # 2026-09-29: kodda accessory ailesi bulunamadığı için "no" yazılmıştı; sahibi
    # kilit ekranı widget'ını cihazda teyit etti → "yes", kural şu an devre dışı.
    # Olumsuz cümleler ve rakip hücreleri hariç.
    if facts["platform_matrix"].get("lock_screen_widgets", {}).get("ios") == "no":
        rules.append({
            "id": "lock-screen-widget-claim",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)lock[- ]?screen\s+widget|home\s*(?:/|and)\s*lock[- ]?screen\s+widget"
                r"|kilit\s+ekran[ıi]\s+(?:ve\s+ana\s+ekran\s+)?widget"
                r"|виджет\w*\s+(?:на\s+)?(?:главн\w*\s+)?экран\w*\s+блокировки|экран\w*\s+блокировки\s+трёх"
                r"|ودجات\s+شاشة\s+القفل|وشاشة\s+القفل\s+بثلاثة"
                r"|Sperrbildschirm-?\s*(?:und\s+Homescreen-)?Widgets|widget\s+(?:della\s+)?schermata\s+di\s+blocco"
                r"|віджет\w*\s+на\s+(?:заблокованому|екрані\s+блокування)|लॉक\s+स्क्रीन\s+(?:और\s+होम\s+स्क्रीन\s+)?विजेट"
            ),
            "unless": re.compile(
                r"(?i)\bno\b|isn't|\byok|нет\b|немає|لا\s+توجد|gibt\s+es\s+nicht|non\s+ci\s+sono|नहीं"
                r"|WaterMinder|Waterllama|Hydro\s+Coach"
            ),
            "message": "Suu'da kilit ekranı widget'ı yok (yalnızca ana ekran widget'ı + Live Activity)",
            "fix": "ana ekran widget'ı (küçük/orta/büyük; iOS 17+ tek dokunuşla su) — kilit ekranında Live Activity",
        })

    # 2026-10-15: sahibi barkod taramasının VAR olduğunu teyit etti (ücretsizde
    # günlük sınırla). Site 7 dilde "barkod yok" diyordu; bu kural geri dönüşü yakalar.
    if facts["platform_matrix"].get("barcode_scanner", {}).get("ios") == "yes":
        rules.append({
            "id": "suu-no-barcode-claim",
            "severity": ERROR,
            "pattern": re.compile(
                r"(?i)no barcode|does not scan barcodes|barcode scann(?:er|ing) yet|without barcode"
                r"|barkod okum(?:az|uyor)|barkod tarayıcısı ve tarif kütüphanesi yok"
                r"|не сканирует штрих|нет сканера штрих|без сканирования штрих|сканера штрихкодов и библиотеки рецептов нет"
                r"|не сканує штрих|немає сканера штрих|сканера штрихкодів у Suu немає"
                r"|لا يقرأ الباركود|دون قراءة باركود|ولا ماسح باركود|ولا يملك ماسح باركود"
                r"|scannt aber keine Barcodes|kein(?:en)? Barcode-Scanner"
                r"|non scansiona codici a barre|nessuno scanner di codici a barre|non ha uno scanner"
            ),
            "message": "Suu'da barkod tarama VAR (ücretsiz planda günlük sınırla) — 'barkod yok' denemez",
            "fix": "barkod tarama var; ücretsiz planda günlük sınırlı (sınır sayısı yazılmaz)",
        })

    return rules


# Dosya düzeyi kurallar: seçilen dosyalarda bir işaretin BULUNMASI gerekir.
FILE_RULES: list[dict] = [
    {
        # content/guides/ rehberleri sağlık sorusu cevaplıyor: her biri görünür bir
        # "tıbbi tavsiye değildir / sağlık uzmanına danış" bloğu taşımalı (Play Sağlık
        # İçerikleri politikasıyla aynı ilke).
        "id": "guide-health-note",
        "severity": ERROR,
        "applies": re.compile(r"Kaynak: content/guides/"),
        "requires": re.compile(r'class="[^"]*\bhealth-note\b'),
        "message": "Rehber sayfasında sağlık notu (health-note) yok",
        "fix": "content/guides/<konu>.json → pages.<lang>.health_note",
    },
]


def iter_files(explicit: list[str]) -> list[Path]:
    if explicit:
        return [ROOT / p for p in explicit]

    files: list[Path] = []
    for path in ROOT.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in SCAN_SUFFIXES:
            continue
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts[:-1]):
            continue
        if path.name in SKIP_FILES:
            continue
        files.append(path)
    return sorted(files)


# Yapısal kurallar (satır regex'i değil): sayfanın kendi içindeki iki sinyalin
# tutarlılığı. article:author meta'sı Article JSON-LD yazarından ayrı
# güncelleniyordu; yazar dağıtımında 36 sayfada eski ad kaldı (2026-10-06).
AUTHOR_RULE = {
    "id": "article-author-mismatch",
    "severity": ERROR,
    "message": "<meta property=\"article:author\"> Article JSON-LD yazarıyla aynı değil",
    "fix": "meta içeriğini JSON-LD author.name ile eşitle (görünen imza da aynı olmalı)",
}
RE_META_AUTHOR = re.compile(r'<meta property="article:author" content="([^"]*)"')
RE_LD_BLOCK = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)


def ld_article_author(text: str) -> str | None:
    for block in RE_LD_BLOCK.findall(text):
        try:
            data = json.loads(block)
        except ValueError:
            continue
        nodes = data.get("@graph", [data]) if isinstance(data, dict) else data
        for node in nodes if isinstance(nodes, list) else [nodes]:
            if not isinstance(node, dict):
                continue
            types = node.get("@type")
            types = types if isinstance(types, list) else [types]
            if any(t in ("Article", "BlogPosting", "NewsArticle") for t in types):
                author = node.get("author")
                if isinstance(author, list) and author:
                    author = author[0]
                if isinstance(author, dict) and author.get("name"):
                    return author["name"]
    return None


def scan(path: Path, rules: list[dict]) -> list[tuple[dict, int, str]]:
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return []

    hits: list[tuple[dict, int, str]] = []
    if path.suffix.lower() == ".html":
        meta = RE_META_AUTHOR.search(text)
        if meta:
            ld_name = ld_article_author(text)
            if ld_name and ld_name != meta.group(1):
                lineno = text.count("\n", 0, meta.start()) + 1
                hits.append((AUTHOR_RULE, lineno, f"meta '{meta.group(1)}' ≠ JSON-LD '{ld_name}'"))
    for rule in FILE_RULES:
        if rule["applies"].search(text) and not rule["requires"].search(text):
            hits.append((rule, 1, "(dosya düzeyi)"))
    for lineno, line in enumerate(text.splitlines(), start=1):
        for rule in rules:
            match = rule["pattern"].search(line)
            if match and rule.get("unless") and rule["unless"].search(line):
                continue
            if match:
                snippet = line.strip()
                if len(snippet) > 110:
                    start = max(0, match.start() - 40)
                    snippet = "…" + snippet[start : start + 110] + "…"
                hits.append((rule, lineno, snippet))
    return hits


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    quiet = "--quiet" in sys.argv

    if not FACTS_PATH.exists():
        print(f"HATA: {FACTS_PATH.relative_to(ROOT)} bulunamadı.", file=sys.stderr)
        return 2

    facts = json.loads(FACTS_PATH.read_text(encoding="utf-8"))
    rules = build_rules(facts)

    # rule_id → [(dosya, satır, parça)]
    findings: dict[str, list[tuple[Path, int, str]]] = {}
    for path in iter_files(args):
        for rule, lineno, snippet in scan(path, rules):
            findings.setdefault(rule["id"], []).append((path, lineno, snippet))

    by_id = {r["id"]: r for r in rules + FILE_RULES + [AUTHOR_RULE]}
    errors = sum(
        len(v) for k, v in findings.items() if by_id[k]["severity"] == ERROR
    )
    warns = sum(len(v) for k, v in findings.items() if by_id[k]["severity"] == WARN)

    if not quiet:
        for rule in rules + FILE_RULES + [AUTHOR_RULE]:
            hits = findings.get(rule["id"])
            if not hits:
                continue
            tag = "HATA" if rule["severity"] == ERROR else "UYARI"
            print(f"\n[{tag}] {rule['message']}  ({len(hits)} bulgu)")
            print(f"       → olması gereken: {rule['fix']}")
            shown = hits if rule["severity"] == ERROR else hits[:15]
            for path, lineno, snippet in shown:
                print(f"       {path.relative_to(ROOT)}:{lineno}  {snippet}")
            if len(hits) > len(shown):
                print(f"       … ve {len(hits) - len(shown)} tane daha")

        pending = facts.get("_needs_confirmation") or []
        if pending:
            print(f"\n[BEKLEYEN] suu-facts.json içinde teyit bekleyen {len(pending)} madde:")
            for item in pending:
                print(f"       • {item}")

    print(f"\nÖzet: {errors} hata, {warns} uyarı.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
