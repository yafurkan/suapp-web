# Suu — Su, Kalori ve Egzersiz Takibi (Web Sitesi)

Suu'nun pazarlama ve SEO web sitesi. [suuapp.com](https://suuapp.com) adresinde canlı.

- **Kanonik ad:** Suu – Su Takibi, Kalori Sayacı ve Egzersiz Takibi
- **Tagline:** Su, Kalori ve Egzersiz — Tek Uygulamada

> **Tek doğruluk kaynağı:** [content/suu-facts.json](content/suu-facts.json). Uygulamaya dair her sayı, özellik ve platform bilgisi önce orada güncellenir; ardından `python3 scripts/check-facts.py` ile site taranır.

## Uygulama Hakkında

Suu artık sadece bir su takip uygulaması değil — **su takibi, kalori sayımı ve egzersiz takibini yapay zekâ ile birleştiren** bir sağlık ve fitness uygulaması. İstanbul'da iki kişilik bağımsız bir ekip (Furkan Mert Fındıklı, Mert Öz) tarafından geliştirilir; Android ve iOS'ta ücretsiz.

- **Mağaza puanı:** sitede sabit yazılmaz (değişir; 18 Ara 2026'da Google Play 4,5★ / 6 değerlendirme idi). Sitede "Google Play ve App Store'da yayında" + mağazaya yönlendirme kullanılır.
- **Uygulama dil desteği:** Türkçe, English, العربية, Deutsch, Italiano, Русский, हिन्दी, Français, Español (9 dil, RTL dahil; fr + es 2026-12-08'de eklendi)
- **Site dil desteği:** TR / EN / AR / RU / DE / IT / UK / FR / ES canlı — HI park'ta
- **Hedef pazar:** Türkiye, MENA, BDT, DACH, İtalya, Ukrayna, Hindistan
- **Not:** site 8 dilde, uygulama 7 dilde. Ukraynaca yalnızca sitede — bu ayrım
  `.well-known/ai-plugin.json`'da `languages_supported` (uygulama) ile
  `knowledge_sources` (site) olarak korunur ve karıştırılmamalıdır.

## Özellikler — Üç Sütun

### 1. Su Takibi
- Kişiselleştirilmiş günlük su hedefi (yaş, kilo, aktivite, hava sıcaklığı bazlı)
- **158 içecek** + içeceğe özel hidrasyon katsayısı; Starbucks ve kahve zinciri menüleri entegre
- Yenen besinlerin protein/sodyum değerine göre **sindirim suyu** hesabı
- Egzersize göre otomatik ek sıvı ihtiyacı; gün boyunca dinamik güncelleme
- **Suu Endeksi** (0–100 hidrasyon skoru), **Ana Beyin** (adaptif hedef)

### 2. Kalori ve Beslenme
- **Fotoğrafla kalori analizi (ücretsiz planda da var, günlük haktan düşer):** yemek tanıma, porsiyon tahmini, kalori + makro çıkarımı. Görsel kalıcı saklanmaz.
- **Sesli/yazılı kayıt:** konuşarak öğün/içecek ekleme; AI katı-sıvı ayrımını otomatik yapar. Ses, cihazın işletim sistemi (Apple Speech / Android SpeechRecognizer) ile metne çevrilir — ses kaydı Suu backend'ine gönderilmez.
- Kalori, protein, karbonhidrat, yağ takibi ve otomatik makro hesaplama
- **1–100 beslenme puanı**, günlük denge görünümü
- **Limit:** ücretsiz planda her gün yapay zekâ öğün analizi ve koç mesajı hakkı var (günlük sınır sunucuda tanımlı, sitede sayı yazılmaz). Fotoğraf, yazı ve ses aynı günlük haktan düşer; yeni hesaplar ilk 3 gün daha fazla hak alır. Premium'da günlük sınır kalkar.

### 3. Egzersiz Takibi
- **~50 spor aktivitesi:** koşu, yürüyüş, bisiklet, fitness, yüzme, doğa yürüyüşü, kardiyo…
- Koşu/yürüyüş: mesafe, süre, tempo, ortalama hız, yakılan kalori
- Bisiklet: hız, ortalama hız, mesafe, irtifa, süre, yakılan kalori
- Her egzersiz su hedefini otomatik günceller

### Suu AI
Sohbet ederek su ekleme, içecek kaydetme, öğün oluşturma, egzersiz ekleme, beslenme analizi, hedef güncelleme, hatırlatıcı düzenleme.

### Platform
- **iOS:** Apple Health, **Siri** komutları, **Dynamic Island**, **Live Activities**, widget'lar
- **Android:** Google Health Connect, widget'lar
- **Apple Watch:** yayında — saatten su ekleme, sesle öğün kaydı (analiz iPhone'da), saatin GPS'i ve canlı nabızla antrenman, Hareket/Beslenme halkaları; Watch antrenmanları Apple Health üzerinden su hedefini de güncelliyor

### Sosyal & Oyunlaştırma
- Arkadaş ligleri (haftalık, 4 kişiye kadar, iOS + Android çapraz platform)
- Sanal evcil hayvan, rozetler, streak'ler

### İstatistik & Raporlama
- 7 / 30 / 365 günlük grafikler
- PDF & CSV rapor dışa aktarımı (Premium)
- Hidrasyon skoru, Su Yolculuğu hikayesi

## Fiyatlandırma

- **Ücretsiz:** temel su-hidrasyon takibi + her gün yapay zekâ öğün analizi (fotoğraf, yazı veya ses) + Apple Health/Health Connect senkronu — her zaman ücretsiz
- **Premium:** sınırsız yapay zekâ öğün analizi (fotoğraf, yazı, ses), dinamik sindirim suyu bildirimleri, gelişmiş makro/mikro istatistikleri, reklamsız, PDF/CSV rapor
- **Fiyat:** ₺1.199,99/yıl (gerçek fiyat; üstü çizili eski fiyat ya da indirim yazılmaz) · aylık ₺149,99 · aile planı ₺2.399,99/yıl (6 kişiye kadar) · 7 gün ücretsiz deneme yalnız yıllık planda · yerel para birimi otomatik

## Web Sitesi Yapısı

Çok dilli statik site. Ana sayfa dışında diğer dil sayfaları `-en`/`-ar`/`-ru`/`-de`/`-it`/`-uk` suffix'ini kullanır. Ana sayfa istisnası: `hosgeldiniz-*`. Karşılaştırma merkezi her dilde kendi doğal slug'ını taşır: `karsilastirmalar` · `comparisons` · `muqaranat` · `sravneniya` · `vergleiche` · `confronti` · `porivnyannya`.

**URL kuralı — kritik:** Mevcut URL'ler değiştirilmez. GitHub Pages 301 yönlendirme veremediği için dizin tabanlı (`/en/`, `/de/`) yapıya geçmek yıllık ~40.000 görüntülemenin dayandığı URL'leri kırardı.

**`_default` ile `_xdefault` ayrımı — kritik:** `content/page-registry.json` iki ayrı anahtar taşır ve karıştırılmamalıdır.

| Anahtar | Değer | Neyi sürer |
|---|---|---|
| `_default` | `tr` | **URL yapısı.** Türkçe blog yazıları `blog/<slug>.html`, diğerleri `blog/<lang>/<slug>.html`. Değiştirmek her URL'yi kırar. |
| `_xdefault` | `en` | **`hreflang="x-default"` hedefi.** Dil tercihi belirsiz kullanıcıya/crawler'a sunulacak sürüm. |

Bu ayrım olmadan 222 kümenin 220'si "varsayılan Suu = Türkçe" sinyali veriyordu. Yeni bir şablon yazarken x-default'u **sabit kodlamayın** — `xdefault_href` değişkenini kullanın, aksi hâlde her build `inject-hreflang.py`'nin işini geri alır.

```
/
├── index.html                    # Türkçe ana sayfa
├── hosgeldiniz-en|ar|ru|de|it|uk.html  # diğer dillerin ana sayfası
├── premium{,-en,-ar,-ru}.html    # Fiyatlandırma
├── ozellikler{,-en,-ar,-ru}.html # Özellikler
├── faq{,-en,-ar,-ru}.html        # SSS
├── kimler-icin / who-is-suu-for* # Kullanım senaryosu hub'ı
├── gizlilik-politikasi.html      # Gizlilik (tek URL, sekmeli çok dil)
├── kullanim-sartlari.html        # Kullanım Şartları (tek URL, sekmeli çok dil)
├── su-hesaplayici / water-calculator*  # Su hesaplama aracı
├── blog/                         # Türkçe blog (50 yazı)
│   ├── en/                       # İngilizce blog
│   ├── ar/                       # Arapça blog
│   ├── ru/                       # Rusça blog
│   ├── de/ · it/ · uk/           # Almanca · İtalyanca · Ukraynaca
├── content/languages.json        # DİL TABLOSU
├── content/suu-facts.json        # TEK DOĞRULUK KAYNAĞI
├── sitemap.xml · robots.txt
├── llms.txt · llms-full.txt      # AI asistan referans dosyaları (dil başına)
└── aso-store-listing.md          # Dahili ASO/mağaza metinleri (.gitignore — yayınlanmaz)
```

## Tek Kaynak Mimarisi

Sitenin üç ayrı gerçek kaynağı vardı (lang-switcher'ın `PAGE_MAP`'i, hreflang script'inin `CLUSTERS`'ı, sitemap script'inin kendi kopyası) ve zamanla birbirinden saptı. Artık hepsi iki dosyadan besleniyor:

| Kaynak | Besledikleri |
|---|---|
| `content/suu-facts.json` | JSON-LD, `llms.txt` ailesi, `ai-plugin.json`, sayfa metinleri, `check-facts.py` |
| `content/page-registry.json` | dil seçici, hreflang, sitemap |
| `content/languages.json` | dil bağımlı HER sabit — locale, yön, ay adları, UI dizeleri, blog indeksi/besleme adları, konu rozetleri |

**Dil eklemek artık script düzenlemek değil.** `content/languages.json`'dan önce
aynı bilgi 12'den fazla script'te ayrı ayrı sabitti ve iki kez birbirinden
saptı. Hepsi `scripts/_langs.py` üzerinden okuyor. `blog_langs()` ve
`home_hrefs()` diski kontrol ediyor: `blog-<lang>.html` + `blog/<lang>/`
oluşturmak o dili kendiliğinden etkinleştirir, karşılama sayfası yazılmamış
bir dil de altbilgi menüsüne 404 koymaz.

`published: false` olan dil hreflang kümesine girmez — tek sayfalık bir dile
hreflang vermek boş kümeye işaret etmekti (de/it/hi 2026-08-20'de tam bu
yüzden park edilmişti; de ve it 2026-08-24'te içerik konunca geri alındı).

Ek olarak `content/home/<lang>.json` (8 dil) ana sayfaların ve `llms.txt` ailesinin metinlerini taşır.

## Bakım Scriptleri

Repo'nun build sistemi `scripts/` altındaki Python dosyalarıdır (CI'da değil, elle çalıştırılır). Hepsi önce **önizleme** yapar; yazmak için `--apply` gerekir ve hepsi idempotenttir.

```bash
# Doğruluk
python3 scripts/check-facts.py              # suu-facts.json ile çelişen iddiaları tara
python3 scripts/check-geo-coverage.py       # dil başına: ana sayfa/blog/besleme/llms/hub/3 para sorgusu
python3 scripts/fix-stale-facts.py --apply  # mekanik düzeltmeler (sayı, dil listesi)

# Üretim
python3 scripts/build-homepages.py --apply --lang xx  # ana sayfa (tüm diller için ÇALIŞTIRMA — enjekte şemayı siler)
python3 scripts/build-i18n-map.py --apply           # i18n-map.json + lang-switcher.js
python3 scripts/build-llms.py --apply               # llms.txt ailesi (10 dil × 2)
python3 scripts/build-compare.py --apply            # karşılaştırma/kategori cevap sayfaları
python3 scripts/build-food-pages.py --apply         # kalori cetveli + "kaç kalori" sayfaları (TR)
python3 scripts/build-feeds.py --apply              # RSS beslemeleri (dil başına, son 40)
python3 scripts/build-gift-pages.py --apply          # hediye kod sayfaları (10 dil) + kısa adresler /hediye, /gift
python3 scripts/new-blog-index.py <dil> --apply       # yeni dil için blog indeksi kabuğu (bir kez)

# Enjeksiyon
python3 scripts/inject-hreflang.py --apply          # hreflang kümesi
python3 scripts/inject-comparison-schema.py --apply # karşılaştırma sayfalarına ItemList
python3 scripts/inject-analytics.py --apply         # ölçüm parçacığı
python3 scripts/inject-special-days.py --apply      # özel gün kutlama katmanı
python3 scripts/inject-theme-toggle.py --apply      # açık/koyu tema düğmesi (suu.css sayfaları; şablonlarda da var)
python3 scripts/update-sitemap.py --apply           # sitemap (image blokları korunur)
python3 scripts/build-blog-index.py --apply         # blog indekslerini (blog*.html ×7) kategorili üret + kart küçük resimleri
python3 scripts/sync-blog-index.py --apply          # eski elle bakılan indekslere eksik kart ekle (üretilmiş indeksi atlar)
python3 scripts/sync-blog-schema.py --apply         # blog indeksinin Blog.blogPost ŞEMASINI eşitle
python3 scripts/generate-og.py                      # blog paylaşım resimleri (yayında kendiliğinden de çalışır)
python3 scripts/generate-og.py --site               # hediye + ana sayfa paylaşım resimleri (content/share.json)

# Yayın sonrası (CI bunu her push'ta kendisi yapar — bkz. Deploy)
python3 scripts/indexnow-submit.py --changed        # Bing + Yandex'e anında bildirim (son commit)
python3 scripts/indexnow-submit.py --range <önce>..<sonra> --dry  # bir push'un tamamı

# Rapor
python3 scripts/check-screenshots.py --missing      # eksik ekran görüntüleri
```

**Tipik yayın akışı:**
```bash
python3 scripts/build-homepages.py --apply && \
python3 scripts/build-compare.py --apply && \
python3 scripts/generate-og.py && \
python3 scripts/build-blog-index.py --apply && \
python3 scripts/build-i18n-map.py --apply && \
python3 scripts/build-llms.py --apply && \
python3 scripts/inject-hreflang.py --apply && \
python3 scripts/sync-blog-index.py --apply && \
python3 scripts/sync-blog-schema.py --apply && \
python3 scripts/update-sitemap.py --apply && \
python3 scripts/build-feeds.py --apply && \
python3 scripts/check-facts.py && \
python3 scripts/check-faq-visibility.py && \
python3 scripts/check-geo-coverage.py
git push origin main
# IndexNow bildirimi artık otomatik (deploy.yml → indexnow işi); elle gerekmez.
```

**Blog indeksleri üretilir (2026-10-14):** `blog.html`, `blog-en.html` … elle düzenlenmez. Kategoriler, küme→kategori ataması ve 7 dilin arayüz metni `content/blog-index.json`'da, şablon `content/blog-index.html.j2`'de. Yazı başlığı/özeti/tarihi/görseli yazının kendi meta verisinden okunur; sayılar (yazı, kategori, son güncelleme) build anında hesaplanır. Yeni yazı eklerken kümesini `assign` altında bir kategoriye yaz; yazmazsan script slug'dan tahmin edip uyarır. Kart görselleri (`assets/og/blog/thumb/*.webp`, 600×315) paylaşım resmiyle birlikte `generate-og.py` tarafından çizilir — bu yüzden o ÖNCE çalışmalı.

**Paylaşım resimleri kendiliğinden çizilir (2026-12-30):** Bir yazı push edilince `deploy.yml` → "Paylaşım resimleri" adımı başlığını (`<h1>`), dilini ve konusunu okur, kedili köpekli resmini çizer (`assets/og/blog/*.jpg`, 1200×630), yazının `og:image` / `twitter:image` / şema `image` alanlarına bağlar ve depoya geri yazar. Başlık ya da konu değişirse resim yenilenir; neyin çizildiği `content/share-images.json`'da tutulur. Çizim başarısız olursa yazı `assets/og-image.png`'ye bağlanır, yayın durmaz. Sahneler `scripts/share/` altında (`card.html`, `card.js`, `render.mjs`; Chrome ve Node gerekir), kedi/köpek `assets/js/suu-pet.js`'ten gelir. Tasarım değişince `generate-og.py` içindeki `DESIGN`'ı artır. `assets/og/blog/*.png` eski resimlerdir; daha önce paylaşılmış bağlantılar bozulmasın diye durur.

**Adres çubuğu:** `assets/js/analytics.js`, ölçüm sayfayı kaydettikten sonra Facebook/Instagram/TikTok/X'in eklediği uzun kodu (`fbclid`, `igsh`, …) adresten siler; `utm_*`, `src`, `kutu` kalır.

**Sıra önemli:** `inject-hreflang.py`, sayfa üreten her script'ten SONRA çalışmalı — `build-compare.py` ve `build-compare-hub.py` sayfayı baştan yazdığı için enjekte edilmiş hreflang bloğunu düşürür. `sync-blog-schema.py` de `sync-blog-index.py`'den sonra gelir (biri kart, diğeri `Blog.blogPost` şeması).

**"Kaç kalori" sayfaları (`build-food-pages.py`):** metin `content/foods/pages.json`, besin değerleri `content/foods/data.json`. Metne elle kalori yazılmaz; `{kcal@120}` gibi yer tutucular veriden hesaplanır. Kaynak BLS 4.0 (Max Rubner-Institut, CC BY 4.0 — sayfadaki kaynak notu kaldırılamaz) ve birkaç kayıt için USDA SR28. Yeni yiyecek: kodu `pages.json`'a ekle → `import-food-data.py <BLS.xlsx> <ABBREV.txt> --apply` → `build-food-pages.py --apply` → `inject-hreflang`, `build-i18n-map`, `update-sitemap`. Simit, börek, köfte, lahmacun gibi yiyecekler kaynakta kayıt olmadığı için yok; tahmini değerle eklenmez.

**Karşılaştırma sayfalarında tarih ve şema (`build-compare.py`):**

- **Görünür güncelleme tarihi.** Rehberlerde olduğu gibi karşılaştırma
  sayfaları da JSON'daki `modified` yayın tarihinden farklıysa başlıkta
  "Yayın: … · Güncelleme: …" gösterir; iki tarih de `<time datetime>` ile
  sarılır ve `article:modified_time` artık her sayfada basılır. Görünür satır,
  `article:*_time` ve JSON-LD `datePublished`/`dateModified` aynı kaynaktan
  (`page_dates`) gelir. Rakip tablosunu güncellediğinizde JSON'da `modified`'ı
  da güncelleyin.
- **Sayfa düzeyinde `published`.** `pages.<dil>.published` varsa o dilin yayın
  tarihi odur (JSON-LD, meta ve görünür tarih) — sonradan çevrilen ya da boru
  hattına taşınan bir sayfa kendi asıl tarihini korur. Elle yazılmış
  `published_display` bu tarihi göstermiyorsa build uyarı verir ve `<time>`
  basmaz; düzeltmek için o dile `published` ekleyin.
- **ItemList yalnızca gerçek uygulamalar.** Tablodan üretilen ItemList'e
  yalnızca "Suu", `suu-facts.json → competitors` ve script'teki `KNOWN_APPS`
  listesindeki adlar girer; "Kaynak", "Reported error", "Drei getrennte Apps"
  gibi sütunlar düşer. Tablo bazında `"non_app_columns": [...]` ile ek
  dışlama yapılabilir; 2'den az uygulama kalırsa ItemList hiç basılmaz. Yeni
  bir rakip sütun eklerken adını `KNOWN_APPS`'e de ekleyin. `ranked`
  açıklamalarından `/app` CTA bağlantıları ("Get Suu free →") çıkarılır.

## Hediye Kod Dağıtımı

1 aylık Premium kodlarını elle DM'den göndermek yerine sıra takip eden bir
dağıtıcı: kullanıcı platformunu seçer, e-postasını yazar, kodu anında ekranda
görür ve postasına da düşer. Havuz bitince "tükendi" der.

| Parça | Yer |
|---|---|
| Sayfalar (7 dil) | `hediye-kod.html`, `gift-code.html`, `gift-code-{ar,ru,de,it,hi}.html` |
| Metinler | `content/gift/<lang>.json` |
| Şablon | `content/gift/_template.html.j2` |
| Yapılandırma | `content/gift/config.json` — Worker adresi + Turnstile anahtarı |
| Üretici | `scripts/build-gift-pages.py` |
| Kod aktarımı | `scripts/gift-codes-import.py` (xlsx + csv → D1 SQL) |
| API | `worker/` — Cloudflare Worker + D1 · kurulum: [worker/SETUP.md](worker/SETUP.md) |
| İstatistik paneli | `x9f4c2e7b.html` — bağlantısız, noindex, parolalı |
| Sponsorluk sayfaları | `content/partners/<slug>.json` → `<slug>/index.html` |

**Kod havuzu:** iOS 465 (elle dağıtılan ilk 35 atlandı) + Android 500.
Kodlar repoya **girmez** — `worker/seed-codes.sql` `.gitignore`'da, kaynak
dosyalar `~/Downloads` altında.

**Kötüye kullanım savunması** (katman katman, hepsi Worker'da):
Origin kontrolü → Turnstile → bal küpü + doldurma süresi → IP başına saatlik
hız sınırı → e-posta normalizasyonu (`a.b+x@gmail.com` = `ab@gmail.com`) →
tek kullanımlık posta reddi → **DB katmanında UNIQUE indeks** (tek IP / tek
e-posta = tek kod, platformdan bağımsız). Uygulama kontrolü eşzamanlı iki
isteği kaçırabilir; UNIQUE indeks kaçırmaz.

**Biçim ortak (2026-12-14'ten beri).** 7 dilin tamamı ve sponsorluk sayfaları
uygulamanın tasarım dilini kullanır: açık/koyu tema token'ları (sistem tercihine
uyar; sağ üstteki düğme ve sitenin geri kalanında seçilen `suu-theme` onu ezer),
Suu mavisi bir hediye kutusu ve kutudan çıkan pet. Açılışta kutu düşer, sallanır,
kapağı açılır, pet zıplayarak çıkar; aynı kutu hero'da durur ve sonuç ekranında
kod gelince bir kez daha açılır. Oturum başına bir pet seçilir (kedi/köpek); form
kartının üstüne oturan pet adımlara tepki verir (seçimde sevinir, hatada üzülür).
Altta "pet vitrini" yalnızca doğrulanmış Premium pet ayrıcalıklarını gösterir
(yeniden adlandırma, renk, taç gibi özel aksesuarlar — `content/suu-facts.json` →
`pet_system`). Pet görselleri `assets/pet/*.webp` (kaynak: newsuu
`docs/xp-system/pet-referans`). Form üç adıma bölünmüştür — telefon → e-posta →
kod. "Kodumu al"dan sonra bir adım biter bitmez sıradaki alan kendiliğinden ekrana
gelir, vurgulanır ve üstteki yapışkan şeritte işaretlenir; ziyaretçi alan aramak
zorunda kalmaz. Adım zaten tümüyle ekrandaysa kaydırma yapılmaz — mobilde
parmağın altındaki buton kaçar.

**Sponsorluk sayfaları.** Bir iş birliği için ayrı şablon yazılmaz — aynı
şablonun partner modu kullanılır, yoksa formda veya güvenlik akışında bir
düzeltme yapılınca iki yerde düzeltmek gerekirdi. Sponsor dosyası yalnızca
DEĞİŞEN metinleri yazar, gerisi `content/gift/<lang>.json`'dan gelir:

```jsonc
// content/partners/dahacommunity.json
{
  "slug": "dahacommunity",          // → suuapp.com/dahacommunity/
  "name": "DAHA Community",
  "logo": "/assets/brand/daha-badge-512.png",
  "langs": ["tr"],
  "copy": { "tr": { /* yalnızca değişen anahtarlar */ } }
}
```

Yeni sponsor = bu dosyanın bir kopyası + logo + `build-gift-pages.py --apply`.
Talep kaydına `partner` sütunu yazılır. Panelde tek tablo var: her satır bir
sayfa (`partner` + dil kırılımı), sponsor sayfaları ve genel hediye sayfaları
yan yana — genel satırlarda dil hangi dosya olduğunu söyler (tr →
`hediye-kod.html`). Hepsi aynı D1 havuzundan okunur. Sponsor sayfasında dil menüsü
gizlidir — kullanıcıyı iş birliği sayfasından markasız sayfaya atmasın diye.

**Sayfalar noindex ve sitemap dışı:** bağlantı elle paylaşılıyor; aramadan gelen
rastgele trafiğin sınırlı havuzu tüketmesini istemiyoruz. Koruma
`scripts/update-sitemap.py` içindeki `EXCLUDE_PARTS` ile de sabitlendi.

**Reklam izni:** form isteğe bağlı açık rıza kutusu içerir; izin, metniyle ve
zaman damgasıyla birlikte saklanır (KVKK/İYS ispatı). Panelin "Duyuru listesi
(CSV)" çıktısında **yalnızca** izin verenler bulunur.

## İçecek Sayısı (yönetim panelinden, otomatik)

Sitedeki içecek sayısı elle yazılmaz: panelde kaç içecek varsa o görünür.
`drink-count.yml` yarım saatte bir panele bakar, sayı değiştiyse `deploy.yml`'i
başlatır; o da `scripts/sync-drink-count.py --apply` ile 10 dildeki bütün sayfaları
düzeltir, depoya yazar ve yayınlar. Rusça, Ukraynaca ve Arapçada sözcük de sayıya
göre çekilir. Yeni metinde o günkü sayıyı "158 içecek" biçiminde yazmak yeterli.
Uygulamanın kendi (yerleşik) listesi değişirse `content/suu-facts.json` →
`numbers.beverages_built_in` güncellenir.

## Blog Tazelik Tarihleri (otomatik)

Yapay zekâ aramaları ve Google güncel içeriği öne çıkarır ve tarihi yazının
JSON-LD `dateModified`'ından, `article:modified_time`'dan, görünür "Güncelleme"
satırından ve sitemap `lastmod`'undan okur. Bu tarihler artık **elle tutulmaz**:
her push'ta yayın akışı (`deploy.yml`) `scripts/stamp-freshness.py --apply`
çalıştırır ve sonucu depoya geri yazar (`chore(yayın): …` commit'i).

**Kural: içerik değişmeden tarih ilerlemez.**

- Ölçülen şey yazının **okunan metni**. Menü, alt bilgi, tarih satırı,
  script/stil ve toplu script'lerin eklediği bloklar (`related*`, `cards`,
  sütunlar arası bağlantı, CTA) sayılmaz. Bu yüzden hreflang, analitik, şema,
  OG görseli ya da "ilgili yazılar" eklemek hiçbir tarihi oynatmaz.
- Metin, `content/freshness.json`'daki son tarihlenmiş hâliyle karşılaştırılır.
  **En az 25 kelime ya da metnin %2'si** değiştiyse yazı güncellenmiş sayılır.
  Küçük düzeltmeler tarih ilerletmez ama birikir.
- Yeni tarih = metni bugünkü hâline getiren **commit'in tarihi** (İstanbul) —
  "bugün" değil. Hesap ne zaman yapılırsa yapılsın aynı sonucu verir.
- Elle yazılmış yazıda JSON-LD + `article:modified_time` + görünür satır
  (`<span class="meta-updated" data-freshness>Güncelleme: …</span>`) yazılır.
  Üretilmiş yazıda (`build-compare.py`) tarih kayıt defterine yazılır, üretici
  sayfayı yeniden basar — üretici bu tarihi okur, yeniden üretim geri almaz.
- Ardından sitemap `lastmod` ve blog indekslerinin şemasındaki tarih eşitlenir.
- Elle ileri alınmış tarihe dokunulmaz; geri düşmüş tarih kayıttakine döner.

Bilerek **yapılmayan**: tarihi takvime göre otomatik ileri almak. Google
`lastmod` değerlerini tutarsız bulursa sinyali **tüm site için** yok sayıyor;
içerik aynıyken yenilenen tarih tazelik taklidi olarak okunur. 2026-08-17'deki
"235 URL'nin 228'i aynı lastmod" sorunu tam olarak buydu.

```
python3 scripts/stamp-freshness.py                      # önizleme
python3 scripts/stamp-freshness.py --explain blog/x.html   # neden ilerledi / ilerlemedi
python3 scripts/stamp-freshness.py --report --days 180  # eskiyen yazılar
```

**Aylık rapor** (`freshness-report.yml`, her ayın 1'i): 180 gündür içeriği
değişmemiş yazılar + `check-facts.py` sonucu, "Aylık içerik tazelik raporu"
konusuna yorum olarak düşer. Tarihleri değiştirmez; neyin gerçekten
güncellenmesi gerektiğini gösterir. Elle: Actions → İçerik tazelik raporu → Run.

**Metin kuralı değişirse** (`SKIP_CLASSES` vb.) `RULES`'u artır: kayıttaki
özetler önceki hâllerden yeniden hesaplanır, tarihlere dokunulmaz.

## Kişisel Profil Sayfaları (suuapp.com/furkan)

Instagram bio'suna konan, kişiyi tanıtan bağlantı sayfası. Panelden düzenlenir:
**suuapp.com/furkan/admin/**. Site statik olduğu için panelin sunucusu yok —
değişiklikleri doğrudan bu depoya commit'ler, `deploy.yml` 1–2 dakikada yayına alır.

| Dosya | Rolü |
|---|---|
| `furkan/index.html` | sayfa **ve** verisi (`<script id="profile-data">` JSON'u — tek kaynak) |
| `furkan/media/` | panelden yüklenen fotoğraflar (tarayıcıda küçültülür) |
| `furkan/admin/index.html` | panel (noindex, sıkı CSP) |
| `assets/js/profile-render.js` | veri → sayfa çizicisi; panel ve `build-profile.mjs` aynı kodu kullanır |
| `assets/js/profile.js` · `assets/css/profile.css` | sayfanın davranışı ve görünümü; profil fotoğrafına ya da bir fotoğrafa dokununca Instagram tarzı hikâye (10 sn, dokun ileri/geri, basılı tut dur, aşağı çek kapat, alttan yükselen kalpler — beğeni yalnızca görsel, hiçbir yere gitmez) |
| `assets/js/profile-admin.js` · `assets/css/profile-admin.css` | panel |
| `scripts/build-profile.mjs` | veriyi elle değiştirince sayfayı yeniden basar |

**Panele giriş — bir kez:** GitHub → Settings → Developer settings → Fine-grained
tokens → *Generate new token*. Repository access: **Only select repositories →
yafurkan/suapp-web**; Repository permissions: **Contents → Read and write**. Oluşan
`github_pat_…` anahtarını panele yapıştır. Anahtar yalnızca o tarayıcıda saklanır ve
yalnızca `api.github.com`'a gider; panel sayfasının CSP'si başka hiçbir yere istek
atılmasına ve dışarıdan script yüklenmesine izin vermez. Bu yüzden `inject-analytics.py`
ve `inject-special-days.py` `admin/` klasörlerini atlar — panele script eklemeyin.

**Yayın:** sayfa + yeni fotoğraflar tek commit (`profil(furkan): panelden güncellendi`).
Artık kullanılmayan fotoğraflar `furkan/media/` altındaysa aynı commit'te silinir;
`assets/` altındaki dosyalara asla dokunulmaz. Bu sırada sayfa başka yerden
değiştiyse panel üzerine yazmaz, uyarır. Yayınlanmamış düzenlemeler tarayıcıda taslak
olarak durur. Bir değişikliği geri almak = o commit'i GitHub'da geri almak.

**Elle düzenleme:** `furkan/index.html` içindeki JSON'u değiştir, sonra
`node scripts/build-profile.mjs furkan --apply`. İşaretler (`<!--profile:head-->`,
`<!--profile:body-->`) arasını elle düzenleme — bir sonraki basımda silinir.

**Yeni kişi (ör. suuapp.com/mert):** `furkan/` klasörünü `mert/` olarak kopyala
(`media/` boş), JSON'da `slug`'ı `mert`, `personId`'yi `https://suuapp.com/#mert` yap,
`node scripts/build-profile.mjs mert --apply`, `sitemap.xml`'e ekle. Panel adresten
slug'ı okur: suuapp.com/mert/admin/.

## Yasal Sayfalar

`gizlilik-politikasi.html` ve `kullanim-sartlari.html` yedi dili (tr, en, ar, ru,
de, it, uk) **tek URL'de** taşır — App Store ve Google Play kayıtlarındaki adres
bu, değişmez. Sitenin ortak menüsü, alt bilgisi ve koyu teması kullanılır.

| Dosya | Rolü |
|---|---|
| `assets/css/legal.css` | görünüm — `suu.css` token'larının üstüne |
| `assets/js/legal.js` | dil seçimi, içindekiler, okunan bölüm, kabuk metinlerinin çevirisi |

**Metni güncellemek:** her dil bir blok, hukuki metin olduğu gibi içinde durur:

```html
<div class="legal-doc" data-lang="en" lang="en"
     data-title="Suu - Privacy Policy"
     data-updated="Last updated: 14 October 2026">
    … <h2>1. Data Controller</h2> …
</div>
```

- Bölüm başlığı `<h2>N. Başlık</h2>` biçiminde kalmalı: numara rozete, başlık
  içindekiler listesine dönüşür. İletişim kutusundaki `<h3>` de listeye girer.
- Tarih değişince hem `data-updated` hem alt bilgideki `.footer-text` satırı güncellenir.
- Dil sırası: `?lang=` → `#xx` (eski bağlantılar) → sitede seçilen dil → tarayıcı dili → tr.

## Özel Gün Kutlamaları

Belirli tarihlerde, belirli dillerde tam ekran bir kutlama animasyonu ve gün
boyunca duran kapatılabilir bir köşe rozeti gösterilir. İlk gün **30 Ağustos
Zafer Bayramı** (30–31 Ağustos, yalnızca Türkçe).

| Dosya | Rolü |
|---|---|
| `assets/js/special-days.js` | motor **ve** gün listesi — tek gerçek kaynak |
| `assets/css/special-days.css` | görünüm; JS tarafından ihtiyaç anında yüklenir |
| `assets/special/` | anma görselleri (`ataturk.jpg`) |
| `scripts/inject-special-days.py` | script etiketini 278 sayfaya dağıtır |

**Maliyet:** yılın 363 günü sıfır. Aktif gün yoksa CSS dosyası bile istenmez;
sayfada duran tek şey `defer` yüklenen script'tir (21 KB ham, gzip 6 KB).

### Açma / kapama

```js
// assets/js/special-days.js
var SISTEM_ACIK = true;          // tüm sistemin ana şalteri

var OZEL_GUNLER = [
    { id: 'zafer-bayrami', acik: true,  ... },   // tek günü kapatmak: acik: false
    { id: 'cumhuriyet-bayrami', acik: false, ... }
];
```

29 Ekim, 19 Mayıs ve 23 Nisan **hazır yazılı, `acik: false`** bekliyor — o gün
gelince tek kelime değiştirmek yetiyor. Yeni bir gün eklemek de diziye bir nesne
yazmaktan ibaret; sayfalara dokunulmaz.

### Alanlar

| Alan | Anlamı |
|---|---|
| `baslangic` / `bitis` | `"AA-GG"` her yıl tekrar eder, `"YYYY-AA-GG"` tek seferliktir |
| `diller` | hangi `<html lang>` değerlerinde çıkacağı (`['tr']`) |
| `ilkYil` | metinlerdeki `{yil}` yer tutucusunu doldurur (2026 − 1922 = 104) |
| `siklik` | `'gun'` (günde bir), `'oturum'`, `'her'` |
| `rozet` / `rozetKisa` | köşe rozeti metni; kısa sürüm ≤480px ekranlarda |
| `gorsel` | anma fotoğrafı yolu — **dosya yoksa kompozisyon bayrakla kurulur** |

**Tarih her zaman Europe/Istanbul'a göre** değerlendirilir; yurt dışındaki bir
ziyaretçi de bayramı Türkiye takvimiyle görür.

### Denemek

```
https://suuapp.com/?ozelgun=zafer-bayrami   # tarihi ve "günde bir"i yok sayar
https://suuapp.com/?ozelgun=kapali          # o sekmede sustur
```

### Görsel

Bayrak koda gömülü SVG'dir — Türk Bayrağı Kanunu ölçüleriyle (dış çember çapı
G/2, iç çember 0,4G, yıldızın çevrel çemberi G/4) ve `feTurbulence` tabanlı bir
kumaş dalgası ile.

`assets/special/ataturk.jpg` varsa **fotoğraf hero olur**: kendi en/boy oranında
çerçevelenir, çok yavaş yakınlaşır ve bayrak alt kenarına binen küçük bir mühre
dönüşür. Dosya yoksa bayrak tek başına hero kalır — iki düzen de sınandı.

`prefers-reduced-motion: reduce` altında konfeti ve dalga tamamen kapanır,
kompozisyon statik kalır. Düzen üç kırılmada sınandı: dar telefon (320px),
telefon (390px), tablet (768px), masaüstü (1440px) ve yatık telefon (844×420).

## Teknoloji

- HTML5, CSS3, Vanilla JavaScript
- GitHub Pages (otomatik deploy)
- Microsoft Clarity (kullanıcı analitiği)

## Deploy

`main` branch'e push → GitHub Actions otomatik deploy eder → suuapp.com'da canlı.

```bash
git push origin main
```

`.github/workflows/deploy.yml` iki iş çalıştırır:

1. **deploy** — yayından önce build girdilerini (`worker/`, `scripts/`,
   `content/`) ve geliştirici notlarını (`README.md`, `app-readme.md`,
   `assets/*/README.md`) siler;
   bunlar suuapp.com'da okunamaz.
2. **indexnow** — yalnızca push'ta, deploy bittikten sonra: ~60 sn Pages
   yayılımını bekler, ardından
   `python3 scripts/indexnow-submit.py --range "<son başarılı yayın>..<sha>"`
   ile o yayından bu yana bütün commit'lerde değişen HTML'leri bildirir ve
   HTTP durumunu yazar. Başlangıç `github.event.before` değil son başarılı
   deploy çalıştırmasının commit'i (`gh run list`): art arda iki push'ta
   bekleyen yayın iptal edilirse o push'un sayfaları da sonrakiyle bildirilir.
   noindex, meta refresh (yönlendirme) ve kanoniği başka adres olan sayfalar,
   `EXCLUDE` listesi ve yayınlanmayan klasörler elenir; sitemap ve beslemeler
   gönderilmez. Başlangıç bulunamazsa `before`'a, o da sıfırsa (ilk push) ya da
   klonda yoksa (force-push) son commit'e düşer. Gizli anahtar gerekmez (anahtar
   dosyası kökte); `continue-on-error` sayesinde başarısız bir ping yayını
   kırmızıya çevirmez.

GitHub Pages'i manuel yeniden etkinleştirmek için:
```bash
export GITHUB_TOKEN=ghp_...
./scripts/enable-pages.sh
```

## DNS Kayıtları

Alan adı Nics Telekom'da, DNS **inetmar** panelinde (`ns3/ns4.inetmar.net`).
Kayıtlar yalnızca orada duruyor. 2026-10-01'de zone boşaldı ve site, www ve
Claude bağlantısı birlikte düştü. Kayıtlar kaybolursa panele girilecek liste
(isim alanına yalnızca alt kısım yazılır, `@` = boş):

| İsim | Tip | İçerik | Ne için |
|---|---|---|---|
| @ | A | 185.199.108.153 | GitHub Pages |
| @ | A | 185.199.109.153 | GitHub Pages |
| @ | A | 185.199.110.153 | GitHub Pages |
| @ | A | 185.199.111.153 | GitHub Pages |
| www | CNAME | yafurkan.github.io | www → suuapp.com |
| mcp | CNAME | ghs.googlehosted.com | Suu for Claude (Cloud Run `suu-mcp-server`, europe-west1) |
| davet | CNAME | suu-invite.web.app | Arkadaş davet linki — Firebase Hosting `suu-invite` (newsuu `firebase/hosting-invite/`) |
| _dmarc | TXT | `v=DMARC1; p=none;` | E-posta politikası |
| resend._domainkey | TXT | aşağıdaki DKIM değeri | Hediye kod e-postası (DKIM) |
| send | MX (öncelik 10) | feedback-smtp.ap-northeast-1.amazonses.com | Resend geri dönüş (Tokyo bölgesi) |
| send | TXT | `v=spf1 include:amazonses.com ~all` | Resend SPF |

DKIM değeri (tek satır, Resend → Domains → suuapp.com ile aynı; herkese açık
anahtar, sır değil):

```
p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDkXRIeJJkpxX9PuCzSpvMsMoW/oJMLHAxdklOh9kUx+vwSUNR80uM0zE/YLUo4Awz4MScRSBd4CcZPs/bgVpnQC2w/F0lci2Wykv5D7vBgxYLNnQpTj/dfM+AXL23jVHVZaYa/akn/CtwzYOSAohHYmAi1X3qLBGkhM3MuIIGZLwIDAQAB
```

⚠️ Resend panelindeki **"Verified" yazısı kayıtların DNS'te olduğunu
göstermez** — 10-01'den 10-07'ye kadar DKIM ve MX silikken panel "Verified"
gösterdi. Gerçeği `dig resend._domainkey.suuapp.com TXT @ns3.inetmar.net`
söyler. Resend alan adı silinip yeniden eklenirse DKIM anahtarı değişir;
bu tabloyu ve bekçiyi güncelle.

Apex'te MX kaydı bilerek yok: suuapp.com gelen e-posta almıyor.

**Bekçi:** `.github/workflows/dns-watch.yml` bu tablodaki her kaydı
8.8.8.8 ve 1.1.1.1'e sorar, suuapp.com'u, mcp'yi ve davet linkinin AASA
dosyasını açar; eksik varsa iş kırmızıya döner ve GitHub e-posta atar.
Zamanlama 30 dakikada bir yazılı ama GitHub pratikte birkaç saatte bir
koşturuyor. Elle çalıştırmak için:
`gh workflow run dns-watch.yml`. Tablo değişirse workflow'daki beklenen
değerler de değişmeli.

**Kayıtları geri girdikten sonra** resolver'lar "kayıt yok" cevabını 1 saate
kadar önbellekte tutar (SOA minimum 3600). Kaynağı doğrudan sorarak kontrol
et: `dig suuapp.com A @ns3.inetmar.net`. inetmar art arda gelen sorgulara
REFUSED döner — bu zone'un yok olduğu anlamına gelmez, birkaç saniye
arayla tekrar sor.
