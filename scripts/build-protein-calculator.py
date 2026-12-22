#!/usr/bin/env python3
"""
Suu — Protein ihtiyacı hesaplayıcı sayfaları (TR / EN / RU / UK / DE / IT / AR)

Search Console (2026-12-06): hesaplayıcılar sitenin en çok gösterim alan
sayfaları; RU/UA'da kalori hesaplayıcısı sıralama tutuyor. "сколько белка
нужно в день", "how much protein do I need", "günlük protein ihtiyacı" gibi
sorgular için sitede araç yoktu. Bu script, kalori açığı hesaplayıcısının
(build-calorie-calculator.py) yapısını izleyen 4 sayfa üretir. Dil başına
ortak alanlar (menü, footer, llms yolları) o script'teki L sözlüğünden okunur.

Hesap (sayfadaki JS): günlük protein = kilo × hedefin g/kg aralığı
  · Sağlık / az hareket   0,8–1,0 g/kg  (DSÖ/FAO/UNU 2007 ve EFSA 2012 referansı 0,83)
                          65+ yaşta 1,0–1,2 g/kg (PROT-AGE, Bauer 2013)
  · Kilo vermek           1,2–1,6 g/kg  (Leidy 2015, AJCN)
  · Düzenli spor          1,4–2,0 g/kg  (ISSN, Jäger 2017)
  · Kas yapmak / korumak  1,6–2,2 g/kg  (Morton 2018 BJSM: kazanım ~1,62'de düzleşiyor, GA üst ucu 2,2)
  Öğün başına: günlük orta değer ÷ 4 (Schoenfeld & Aragon 2018: ~0,4 g/kg × ≥4 öğün).
  Tüm PubMed kimlikleri/DOI'ler 2026-12-06'da E-utilities ile doğrulandı.

Hreflang bloğu yazılmaz: content/page-registry.json → root "protein-calculator"
ailesinden inject-hreflang.py ekler.

Kullanım:
    python3 scripts/build-protein-calculator.py            # önizleme
    python3 scripts/build-protein-calculator.py --apply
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
GENERATED = "ÜRETİLMİŞ DOSYA — kaynak: scripts/build-protein-calculator.py"

_spec = importlib.util.spec_from_file_location("calorie_calc", ROOT / "scripts" / "build-calorie-calculator.py")
_cal = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_cal)
SHARED_KEYS = ["lang", "dir", "locale", "num", "home", "blog", "faq_page", "llms", "llms_full", "nav",
               "footer_home", "footer_priv", "dev", "city", "refs_h", "faq_h", "rel_h", "back", "recalc", "calc", "disclaimer"]

REFS = [
    ("WHO/FAO/UNU — Protein and amino acid requirements in human nutrition. WHO Technical Report Series 935, 2007", "https://iris.who.int/handle/10665/43411"),
    ("EFSA NDA Panel — Scientific Opinion on Dietary Reference Values for protein. EFSA Journal 10(2):2557, 2012", "https://doi.org/10.2903/j.efsa.2012.2557"),
    ("Morton RW et al. — A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength. Br J Sports Med, 2018", "https://pubmed.ncbi.nlm.nih.gov/28698222/"),
    ("Jäger R et al. — International Society of Sports Nutrition Position Stand: protein and exercise. J Int Soc Sports Nutr, 2017", "https://pubmed.ncbi.nlm.nih.gov/28642676/"),
    ("Bauer J et al. — Evidence-based recommendations for optimal dietary protein intake in older people: a position paper from the PROT-AGE Study Group. J Am Med Dir Assoc, 2013", "https://pubmed.ncbi.nlm.nih.gov/23867520/"),
    ("Leidy HJ et al. — The role of protein in weight loss and maintenance. Am J Clin Nutr, 2015", "https://pubmed.ncbi.nlm.nih.gov/25926512/"),
    ("Schoenfeld BJ, Aragon AA — How much protein can the body use in a single meal for muscle-building? J Int Soc Sports Nutr, 2018", "https://pubmed.ncbi.nlm.nih.gov/29497353/"),
    ("USDA — FoodData Central", "https://fdc.nal.usda.gov/"),
]

GOAL_KEYS = ["health", "loss", "active", "muscle"]
GOAL_RANGE = {"health": (0.8, 1.0), "loss": (1.2, 1.6), "active": (1.4, 2.0), "muscle": (1.6, 2.2)}
GOAL_ICON = {"health": "🧘", "loss": "⚖️", "active": "🏃", "muscle": "🏋️"}
OLDER_HEALTH = (1.0, 1.2)

L: dict[str, dict] = {}

L["tr"] = dict(
    file="protein-hesaplayici.html",
    title="Günlük Protein İhtiyacı Hesaplama — Günde Kaç Gram? | Suu",
    desc="Günde kaç gram protein? Az hareketli yetişkinde ~0,8 g/kg, düzenli sporda 1,4–2,0, kas yapmak için 1,6–2,2 g/kg. Kilona ve hedefine göre hemen hesapla.",
    keywords="protein ihtiyacı hesaplama, günlük protein ihtiyacı, günde kaç gram protein almalıyım, protein hesaplayıcı, kas yapmak için protein, kilo verirken protein, kilo başına protein",
    og_title="Günlük Protein İhtiyacı Hesaplama — Günde Kaç Gram Protein?",
    og_desc="Kilona, yaşına ve hedefine göre günlük protein ihtiyacını ve öğün başına miktarı hesapla. Ücretsiz, bilimsel kaynaklı.",
    app_name="Suu Protein İhtiyacı Hesaplayıcı",
    app_desc="Kilo, yaş ve hedeften (sağlık, kilo verme, düzenli spor, kas yapma) günlük protein ihtiyacını ve öğün başına protein miktarını hesaplayan ücretsiz çevrim içi araç.",
    badge="💪 Ücretsiz Çevrim İçi Araç", h1="Protein İhtiyacı<br>Hesaplayıcı",
    sub="Günde kaç gram protein alman gerektiğini ve bunu öğünlere nasıl böleceğini saniyeler içinde öğren.",
    s1="Kişisel bilgilerin", age="Yaş", weight="Kilo (kg)", ph_age="ör. 30", ph_weight="ör. 75",
    next="Devam", s2="Hedefin",
    goals={"health": ("Sağlıklı kalmak", "Az hareket, spor yok"), "loss": ("Kilo vermek", "Kalori açığı, ağırlık antrenmanı yok"),
           "active": ("Düzenli spor", "Koşu, yüzme, takım sporu"), "muscle": ("Kas yapmak / korumak", "Ağırlık antrenmanı")},
    err_age="Geçerli bir yaş gir (18–100). 18 yaş altında ihtiyaç farklıdır; bir uzmana danış.",
    err_weight="Geçerli bir kilo gir (35–250 kg)", err_goal="Hedefini seç",
    daily="Günlük protein ihtiyacın", gday="g/gün", per_meal="Öğün başına", meals4="4 öğünde", meals3="3 öğünde",
    factor="Kullanılan aralık",
    note_weight="Çok kilon varsa (ör. VKİ 30'un üzerindeyse) hesabı şu anki kilona değil hedef kilona göre yap; yoksa sonuç gereğinden yüksek çıkar.",
    note_older="65 yaş üstünde kas kaybını yavaşlatmak için öneri 1,0–1,2 g/kg'a yükseliyor; sonuç buna göre hesaplandı.",
    cta_h="Proteinini Suu'da takip et",
    cta_p="Öğününü sesle ya da yazıyla anlat; Suu proteinini, karbonhidratını ve yağını çıkarsın, günlük makrolarını tek ekranda gör.",
    how_h="Nasıl hesaplıyoruz?",
    how_p=["Protein ihtiyacı en çok vücut ağırlığına ve ne yaptığına bağlı. Hesaplayıcı kilonu hedefine uygun bir g/kg aralığıyla çarpar. Az hareketli sağlıklı bir yetişkin için başlangıç noktası, DSÖ ve EFSA'nın referans değeri olan kilo başına 0,83 g.{r1}{r2}",
           "Kilo verirken 1,2–1,6 g/kg tokluğa ve kas kütlesini korumaya yardım ediyor.{r6} Düzenli spor yapanlar için ISSN, çoğu kişide 1,4–2,0 g/kg'ı yeterli buluyor.{r4} Ağırlık antrenmanında kas kazanımına katkı yaklaşık 1,6 g/kg'da düzleşiyor; üst sınır olarak 2,2 g/kg kullanılıyor.{r3} 65 yaş üstünde ise alt sınır 1,0–1,2 g/kg'a çıkıyor.{r5}"],
    goal_table=("Hedef", "g/kg", "70 kg için"),
    food_h="Hangi besinde ne kadar protein var?",
    food_table=("Besin", "Porsiyon", "Protein"),
    foods=[("Tavuk göğsü (pişmiş)", "100 g", "≈ 31 g"), ("Ton balığı konservesi (süzülmüş)", "100 g", "≈ 25 g"),
           ("Yağsız dana kıyma (pişmiş)", "100 g", "≈ 26 g"), ("Somon (pişmiş)", "100 g", "≈ 22 g"),
           ("Yumurta", "1 büyük (50 g)", "≈ 6 g"), ("Süzme / Yunan yoğurdu", "150 g", "≈ 12–15 g"),
           ("Lor peyniri", "100 g", "≈ 11 g"), ("Süt", "250 ml", "≈ 8 g"),
           ("Mercimek (pişmiş)", "200 g", "≈ 18 g"), ("Nohut (pişmiş)", "200 g", "≈ 18 g"),
           ("Fıstık ezmesi", "2 yemek kaşığı (32 g)", "≈ 7 g")],
    food_note="Değerler yaklaşıktır{r8}; paketli ürünlerde etiketi kontrol et. Örnek: yaklaşık 120 g protein; 200 g tavuk göğsü, 3 yumurta, 150 g süzme yoğurt, 200 g mercimek ve bir bardak sütle toplanabilir.",
    safe_h="Proteini güne yay ve şunlara dikkat et",
    safe_items=["Kas gelişimi için öğün başına yaklaşık 0,4 g/kg, günde en az 4 öğün öneriliyor (70 kg için öğün başına ≈ 28 g).{r7} Proteinin çoğunu akşam yemeğine yığmak yerine güne yay.",
                "Önce gerçek besinler gelir. Protein tozu yalnızca pratiklik sağlar; ihtiyacını yemekle karşılayabiliyorsan şart değil.",
                "Böbrek hastalığın varsa protein miktarını doktorun belirlemeli; kısıtlanması gerekebilir.",
                "Hamilelik ve emzirme döneminde ihtiyaç artar. 18 yaş altında ise büyüme farklı bir hesap gerektirir. Bu durumlarda hekimine ya da diyetisyene danış."],
    faq=[("Günde ne kadar protein almalıyım?", "Az hareketli sağlıklı bir yetişkin için referans değer kilo başına yaklaşık 0,83 g (70 kg için ≈ 58 g). Düzenli spor yapıyorsan 1,4–2,0 g/kg, ağırlık antrenmanıyla kas yapmak istiyorsan 1,6–2,2 g/kg önerilir. Yukarıdaki hesaplayıcı kilona ve hedefine göre aralığı verir."),
         ("Kas yapmak için günde kaç gram protein gerekir?", "Ağırlık antrenmanı yapanlarda kas kazanımına katkı yaklaşık 1,6 g/kg'da düzleşiyor; bazı kişiler için 2,2 g/kg'a kadar fayda olabiliyor. 70 kg biri için bu günde yaklaşık 112–154 g demek."),
         ("Kilo verirken ne kadar protein almalıyım?", "Kalori açığındayken 1,2–1,6 g/kg protein tokluğa ve kas kütlesini korumaya yardım eder. Ağırlık antrenmanı da yapıyorsan 1,6–2,2 g/kg'ı hedefle. Çok kilon varsa hesabı hedef kilona göre yap."),
         ("Bir öğünde ne kadar protein almalıyım? Vücut 30 g'dan fazlasını kullanır mı?", "30 g kesin bir sınır değil; fazlası da kullanılır. Kas gelişimi için öğün başına yaklaşık 0,4 g/kg, günde en az 4 öğün öneriliyor. 70 kg biri için bu öğün başına yaklaşık 28 g eder."),
         ("Fazla protein zararlı mı?", "Bu hesaplayıcının verdiği aralıklar (en çok 2,2 g/kg) spor beslenmesi araştırmalarında sağlıklı yetişkinlerde kullanılan değerler. Böbrek hastalığın varsa protein kısıtlanması gerekebilir; miktarı doktorun belirlemeli. Hamilelikte ve emzirirken ihtiyaç artar, hekimine danış."),
         ("65 yaş üstünde protein ihtiyacı değişir mi?", "Evet. PROT-AGE çalışma grubu, yaşa bağlı kas kaybını yavaşlatmak için 65 yaş üstünde günde en az 1,0–1,2 g/kg öneriyor; akut ya da kronik hastalığı olanlarda bu 1,2–1,5 g/kg'a çıkabiliyor.")],
    local_ref=("T.C. Sağlık Bakanlığı — Türkiye Beslenme Rehberi (TÜBER) 2022", "https://hsgm.saglik.gov.tr/tr/web-uygulamalarimiz/357.html"),
    related=[("Araç", "/kalori-acigi-hesaplayici.html", "Günlük kalori ihtiyacı ve kalori açığı hesaplayıcı"),
             ("Blog", "/blog/makro-hesaplama.html", "Makro hesaplama: protein, karbonhidrat, yağ"),
             ("Rehber", "/blog/spora-baslayinca-kilo-artisi.html", "Spora başlayınca kilo neden artar?"),
             ("Araç", "/su-hesaplayici.html", "Kiloya göre günlük su ihtiyacı"),
             ("Tablo", "/kalori-cetveli.html", "Kalori cetveli: yiyeceklerin kalorisi ve proteini")],
    disclaimer="Bu araç genel bilgi verir, tıbbi tavsiye değildir. Kişisel ihtiyacın için bir sağlık uzmanına danış.",
)

L["en"] = dict(
    file="protein-calculator.html", lb=True,
    title="Protein Calculator: How Much Protein Do I Need a Day? | Suu",
    desc="How much protein a day? About 0.8 g/kg if you're mostly inactive, 1.4–2.0 g/kg with regular exercise, 1.6–2.2 g/kg to build muscle. Calculate yours in kg or lb.",
    keywords="protein calculator, how much protein do i need, protein intake calculator, how much protein per day, protein to build muscle, protein for weight loss, grams of protein per pound",
    og_title="Protein Calculator: How Much Protein Do I Need a Day?",
    og_desc="Work out your daily protein needs and how much to eat per meal from your weight, age and goal. Free and science-based.",
    app_name="Suu Protein Calculator",
    app_desc="A free online tool that calculates daily protein needs and protein per meal from body weight, age and goal (health, weight loss, regular exercise, muscle gain).",
    badge="💪 Free Online Tool", h1="Protein<br>Calculator",
    sub="Find out how many grams of protein you need a day — and how to split it across your meals — in seconds.",
    s1="Your details", age="Age", weight="Weight", ph_age="e.g. 30", ph_weight="e.g. 75", ph_weight_lb="e.g. 165",
    next="Continue", s2="Your goal",
    goals={"health": ("Stay healthy", "Little activity, no training"), "loss": ("Lose weight", "Calorie deficit, no weights"),
           "active": ("Regular exercise", "Running, swimming, team sports"), "muscle": ("Build / keep muscle", "Strength training")},
    err_age="Enter a valid age (18–100). Under 18, needs are different — ask a professional.",
    err_weight="Enter a valid weight (35–250 kg / 77–550 lb)", err_goal="Select your goal",
    daily="Your daily protein needs", gday="g/day", per_meal="Per meal", meals4="over 4 meals", meals3="over 3 meals",
    factor="Range used",
    note_weight="If you have a lot of weight to lose (e.g. a BMI over 30), calculate with your goal weight rather than your current weight — otherwise the result comes out higher than you need.",
    note_older="Over 65, the recommendation rises to 1.0–1.2 g/kg to slow age-related muscle loss; your result uses that range.",
    cta_h="Track your protein in Suu",
    cta_p="Describe your meal by voice or text — Suu works out the protein, carbs and fat, and shows your daily macros on one screen.",
    how_h="How we calculate it",
    how_p=["Protein needs depend mostly on your body weight and what you do. The calculator multiplies your weight by a grams-per-kilogram range that matches your goal. For a healthy, mostly inactive adult the starting point is the WHO and EFSA reference of 0.83 g per kg.{r1}{r2}",
           "When you're losing weight, 1.2–1.6 g/kg helps with fullness and keeping lean mass.{r6} For people who exercise regularly, the ISSN considers 1.4–2.0 g/kg sufficient for most.{r4} With strength training, the extra muscle gain levels off at about 1.6 g/kg, with 2.2 g/kg used as the upper end.{r3} Over 65, the lower end rises to 1.0–1.2 g/kg.{r5}"],
    goal_table=("Goal", "g/kg", "For 70 kg"),
    food_h="How much protein is in common foods?",
    food_table=("Food", "Portion", "Protein"),
    foods=[("Chicken breast (cooked)", "100 g", "≈ 31 g"), ("Canned tuna (drained)", "100 g", "≈ 25 g"),
           ("Lean beef mince (cooked)", "100 g", "≈ 26 g"), ("Salmon (cooked)", "100 g", "≈ 22 g"),
           ("Egg", "1 large (50 g)", "≈ 6 g"), ("Greek yogurt (plain)", "150 g", "≈ 15 g"),
           ("Cottage cheese", "100 g", "≈ 11 g"), ("Milk", "250 ml", "≈ 8 g"),
           ("Lentils (cooked)", "200 g", "≈ 18 g"), ("Chickpeas (cooked)", "200 g", "≈ 18 g"),
           ("Peanut butter", "2 tbsp (32 g)", "≈ 7 g")],
    food_note="Values are approximate{r8}; check the label on packaged foods. Example: about 120 g of protein can come from 200 g chicken breast, 3 eggs, 150 g Greek yogurt, 200 g lentils and a glass of milk.",
    safe_h="Spread it out — and when to be careful",
    safe_items=["For muscle growth, about 0.4 g/kg per meal across at least 4 meals is recommended (≈ 28 g per meal at 70 kg).{r7} Spread your protein through the day instead of loading it all into dinner.",
                "Food comes first. Protein powder is just convenient — you don't need it if you can meet your needs from meals.",
                "If you have kidney disease, your doctor should set your protein intake; it may need to be limited.",
                "Needs rise during pregnancy and breastfeeding, and under 18 growth changes the maths. In these cases, ask your doctor or a dietitian."],
    faq=[("How much protein do I need per day?", "For a healthy, mostly inactive adult the reference is about 0.83 g per kg of body weight (≈ 58 g at 70 kg). If you exercise regularly, 1.4–2.0 g/kg is recommended, and 1.6–2.2 g/kg if you're strength training to build muscle. The calculator above gives your range from your weight and goal."),
         ("How much protein do I need to build muscle?", "In people doing strength training, extra muscle gain levels off at about 1.6 g/kg (≈ 0.73 g per lb), and some people may benefit up to 2.2 g/kg (1 g per lb). For someone weighing 70 kg (154 lb), that's about 112–154 g a day."),
         ("How much protein should I eat to lose weight?", "In a calorie deficit, 1.2–1.6 g/kg helps with fullness and keeping lean mass. If you also lift weights, aim for 1.6–2.2 g/kg. If you have a lot of weight to lose, calculate with your goal weight."),
         ("How much protein should I eat per meal? Can the body use more than 30 g?", "30 g isn't a hard limit — more is still used. For muscle growth, about 0.4 g/kg per meal across at least 4 meals is recommended. For someone weighing 70 kg that's roughly 28 g per meal."),
         ("Is too much protein bad for you?", "The ranges this calculator uses (up to 2.2 g/kg) are the values used in sports nutrition research on healthy adults. If you have kidney disease, protein may need to be limited — your doctor should set the amount. Needs rise in pregnancy and while breastfeeding; ask your doctor."),
         ("Do protein needs change after 65?", "Yes. The PROT-AGE study group recommends at least 1.0–1.2 g/kg a day over 65 to slow age-related muscle loss, rising to 1.2–1.5 g/kg for people with acute or chronic illness.")],
    local_ref=("British Nutrition Foundation — Protein", "https://www.nutrition.org.uk/nutritional-information/protein/"),
    related=[("Tool", "/calorie-deficit-calculator.html", "Daily calorie needs & calorie deficit calculator"),
             ("Blog", "/blog/en/macro-calculation.html", "How to calculate your macros"),
             ("Guide", "/blog/en/weight-gain-after-starting-exercise.html", "Why did I gain weight after starting exercise?"),
             ("Tool", "/water-calculator.html", "How much water should I drink? Calculator by weight")],
    disclaimer="This tool provides general information and is not medical advice. Consult a healthcare professional for your individual needs.",
)

L["ru"] = dict(
    file="kalkulyator-belka.html",
    title="Сколько белка нужно в день — калькулятор нормы белка | Suu",
    desc="Сколько белка в день? При малоподвижной жизни ~0,8 г/кг, при регулярном спорте 1,4–2,0, для набора мышц 1,6–2,2 г/кг. Рассчитайте норму по весу и цели.",
    keywords="калькулятор белка, сколько белка нужно в день, норма белка в день, суточная норма белка калькулятор, сколько белка для набора мышечной массы, сколько белка при похудении, белок на кг веса",
    og_title="Сколько белка нужно в день — калькулятор нормы белка",
    og_desc="Рассчитайте суточную норму белка и количество на один приём пищи по весу, возрасту и цели. Бесплатно и на научной основе.",
    app_name="Калькулятор белка Suu",
    app_desc="Бесплатный онлайн-инструмент, который рассчитывает суточную потребность в белке и белок на приём пищи по весу, возрасту и цели (здоровье, похудение, регулярный спорт, набор мышц).",
    badge="💪 Бесплатный онлайн-инструмент", h1="Калькулятор<br>нормы белка",
    sub="Узнайте, сколько граммов белка вам нужно в день и как распределить его по приёмам пищи, — за несколько секунд.",
    s1="Ваши данные", age="Возраст", weight="Вес (кг)", ph_age="напр. 30", ph_weight="напр. 75",
    next="Далее", s2="Ваша цель",
    goals={"health": ("Здоровье", "Мало движения, без спорта"), "loss": ("Похудение", "Дефицит калорий, без силовых"),
           "active": ("Регулярный спорт", "Бег, плавание, игровые виды"), "muscle": ("Набор / сохранение мышц", "Силовые тренировки")},
    err_age="Введите корректный возраст (18–100). До 18 лет потребность другая — обратитесь к специалисту.",
    err_weight="Введите корректный вес (35–250 кг)", err_goal="Выберите цель",
    daily="Ваша суточная норма белка", gday="г/день", per_meal="На приём пищи", meals4="при 4 приёмах", meals3="при 3 приёмах",
    factor="Используемый диапазон",
    note_weight="Если у вас большой лишний вес (например, ИМТ выше 30), считайте по целевому весу, а не по текущему — иначе результат получится завышенным.",
    note_older="После 65 лет рекомендация повышается до 1,0–1,2 г/кг, чтобы замедлить возрастную потерю мышц; результат рассчитан по этому диапазону.",
    cta_h="Отслеживайте белок в Suu",
    cta_p="Опишите приём пищи голосом или текстом — Suu посчитает белки, жиры и углеводы и покажет ваши макросы за день на одном экране.",
    how_h="Как мы считаем",
    how_p=["Потребность в белке зависит прежде всего от веса тела и от того, чем вы занимаетесь. Калькулятор умножает ваш вес на диапазон граммов на килограмм, соответствующий цели. Для здорового малоподвижного взрослого отправная точка — референсное значение ВОЗ и EFSA: 0,83 г на кг.{r1}{r2}",
           "При похудении 1,2–1,6 г/кг помогают дольше оставаться сытым и сохранять мышечную массу.{r6} Для тех, кто регулярно тренируется, ISSN считает достаточным для большинства 1,4–2,0 г/кг.{r4} При силовых тренировках прирост мышц перестаёт расти примерно на 1,6 г/кг, а верхней границей служит 2,2 г/кг.{r3} После 65 лет нижняя граница поднимается до 1,0–1,2 г/кг.{r5}"],
    goal_table=("Цель", "г/кг", "Для 70 кг"),
    food_h="Сколько белка в продуктах?",
    food_table=("Продукт", "Порция", "Белок"),
    foods=[("Куриная грудка (готовая)", "100 г", "≈ 31 г"), ("Тунец консервированный (без жидкости)", "100 г", "≈ 25 г"),
           ("Постный говяжий фарш (готовый)", "100 г", "≈ 26 г"), ("Лосось (готовый)", "100 г", "≈ 22 г"),
           ("Яйцо", "1 крупное (50 г)", "≈ 6 г"), ("Творог 5%", "100 г", "≈ 16–18 г"),
           ("Греческий йогурт", "150 г", "≈ 15 г"), ("Молоко", "250 мл", "≈ 8 г"),
           ("Чечевица (варёная)", "200 г", "≈ 18 г"), ("Гречка (варёная)", "200 г", "≈ 7 г"),
           ("Арахисовая паста", "2 ст. л. (32 г)", "≈ 7 г")],
    food_note="Значения приблизительные{r8}; для упакованных продуктов смотрите этикетку. Пример: около 120 г белка можно набрать из 200 г куриной грудки, 2 яиц, 100 г творога, 200 г чечевицы и стакана молока.",
    safe_h="Распределяйте белок и учитывайте ограничения",
    safe_items=["Для роста мышц рекомендуют около 0,4 г/кг на приём пищи и не менее 4 приёмов в день (≈ 28 г на приём при весе 70 кг).{r7} Распределяйте белок в течение дня, а не съедайте почти весь за ужином.",
                "Сначала — обычная еда. Протеиновый порошок лишь удобен; если вы добираете норму едой, он не обязателен.",
                "При болезнях почек количество белка должен определять врач: его может потребоваться ограничить.",
                "Во время беременности и кормления грудью потребность растёт, а до 18 лет рост требует другого расчёта. В этих случаях посоветуйтесь с врачом или диетологом."],
    faq=[("Сколько белка нужно в день?", "Для здорового малоподвижного взрослого референсное значение — около 0,83 г на кг веса (≈ 58 г при 70 кг). При регулярных тренировках рекомендуют 1,4–2,0 г/кг, а для набора мышц при силовых — 1,6–2,2 г/кг. Калькулятор выше рассчитает диапазон по вашему весу и цели."),
         ("Сколько белка нужно для набора мышечной массы?", "При силовых тренировках прирост мышц перестаёт расти примерно на 1,6 г/кг, некоторым может быть полезно до 2,2 г/кг. Для человека весом 70 кг это примерно 112–154 г в день."),
         ("Сколько белка есть при похудении?", "В дефиците калорий 1,2–1,6 г/кг помогают сохранять сытость и мышечную массу. Если вы ещё и занимаетесь силовыми, ориентируйтесь на 1,6–2,2 г/кг. При большом лишнем весе считайте по целевому весу."),
         ("Сколько белка усваивается за один приём? Правда, что не больше 30 г?", "30 г — не жёсткий предел: остальное тоже используется. Для роста мышц рекомендуют около 0,4 г/кг на приём пищи и не менее 4 приёмов в день. Для человека весом 70 кг это примерно 28 г за приём."),
         ("Вреден ли избыток белка?", "Диапазоны этого калькулятора (до 2,2 г/кг) — значения, которые используют в исследованиях спортивного питания у здоровых взрослых. При болезнях почек белок может потребоваться ограничить — количество определяет врач. При беременности и кормлении грудью потребность растёт; посоветуйтесь с врачом."),
         ("Меняется ли потребность в белке после 65 лет?", "Да. Исследовательская группа PROT-AGE рекомендует после 65 лет не менее 1,0–1,2 г/кг в день, чтобы замедлить возрастную потерю мышц, а при острых или хронических заболеваниях — 1,2–1,5 г/кг.")],
    local_ref=None,
    related=[("Инструмент", "/kalkulyator-deficita-kalorij.html", "Калькулятор нормы калорий и дефицита"),
             ("Блог", "/blog/ru/raschet-makrosov.html", "Расчёт макросов"),
             ("Руководство", "/blog/ru/ves-vyros-posle-trenirovok.html", "Почему вырос вес после начала тренировок?"),
             ("Инструмент", "/water-calculator-ru.html", "Сколько воды пить в день по весу")],
    disclaimer="Инструмент носит информационный характер и не является медицинской рекомендацией. По индивидуальным вопросам обратитесь к специалисту.",
)

L["uk"] = dict(
    file="kalkulyator-bilka.html",
    title="Скільки білка потрібно на день — калькулятор норми білка | Suu",
    desc="Скільки білка на день? При малорухливому житті ~0,8 г/кг, при регулярному спорті 1,4–2,0, для набору м'язів 1,6–2,2 г/кг. Розрахуй норму за вагою й ціллю.",
    keywords="калькулятор білка, скільки білка потрібно на день, норма білка на день, добова норма білка калькулятор, скільки білка для набору м'язової маси, скільки білка при схудненні, білок на кг ваги",
    og_title="Скільки білка потрібно на день — калькулятор норми білка",
    og_desc="Розрахуй добову норму білка й кількість на один прийом їжі за вагою, віком і ціллю. Безкоштовно й на науковій основі.",
    app_name="Калькулятор білка Suu",
    app_desc="Безкоштовний онлайн-інструмент, що розраховує добову потребу в білку й білок на прийом їжі за вагою, віком і ціллю (здоров'я, схуднення, регулярний спорт, набір м'язів).",
    badge="💪 Безкоштовний онлайн-інструмент", h1="Калькулятор<br>норми білка",
    sub="Дізнайся, скільки грамів білка тобі потрібно на день і як розподілити їх між прийомами їжі, — за кілька секунд.",
    s1="Твої дані", age="Вік", weight="Вага (кг)", ph_age="напр. 30", ph_weight="напр. 75",
    next="Далі", s2="Твоя ціль",
    goals={"health": ("Здоров'я", "Мало руху, без спорту"), "loss": ("Схуднення", "Дефіцит калорій, без силових"),
           "active": ("Регулярний спорт", "Біг, плавання, ігрові види"), "muscle": ("Набір / збереження м'язів", "Силові тренування")},
    err_age="Введи коректний вік (18–100). До 18 років потреба інша — звернися до фахівця.",
    err_weight="Введи коректну вагу (35–250 кг)", err_goal="Обери ціль",
    daily="Твоя добова норма білка", gday="г/день", per_meal="На прийом їжі", meals4="при 4 прийомах", meals3="при 3 прийомах",
    factor="Використаний діапазон",
    note_weight="Якщо в тебе велика зайва вага (наприклад, ІМТ понад 30), рахуй за цільовою вагою, а не поточною — інакше результат буде завищеним.",
    note_older="Після 65 років рекомендація зростає до 1,0–1,2 г/кг, щоб уповільнити вікову втрату м'язів; результат розраховано за цим діапазоном.",
    cta_h="Відстежуй білок у Suu",
    cta_p="Опиши прийом їжі голосом або текстом — Suu порахує білки, жири й вуглеводи та покаже твої макроси за день на одному екрані.",
    how_h="Як ми рахуємо",
    how_p=["Потреба в білку залежить передусім від ваги тіла й від того, чим ти займаєшся. Калькулятор множить твою вагу на діапазон грамів на кілограм, що відповідає цілі. Для здорового малорухливого дорослого відправна точка — референсне значення ВООЗ і EFSA: 0,83 г на кг.{r1}{r2}",
           "Під час схуднення 1,2–1,6 г/кг допомагають довше залишатися ситим і зберігати м'язову масу.{r6} Для тих, хто регулярно тренується, ISSN вважає достатнім для більшості 1,4–2,0 г/кг.{r4} При силових тренуваннях приріст м'язів перестає зростати приблизно на 1,6 г/кг, а верхньою межею слугує 2,2 г/кг.{r3} Після 65 років нижня межа піднімається до 1,0–1,2 г/кг.{r5}"],
    goal_table=("Ціль", "г/кг", "Для 70 кг"),
    food_h="Скільки білка в продуктах?",
    food_table=("Продукт", "Порція", "Білок"),
    foods=[("Куряча грудка (готова)", "100 г", "≈ 31 г"), ("Тунець консервований (без рідини)", "100 г", "≈ 25 г"),
           ("Пісний яловичий фарш (готовий)", "100 г", "≈ 26 г"), ("Лосось (готовий)", "100 г", "≈ 22 г"),
           ("Яйце", "1 велике (50 г)", "≈ 6 г"), ("Сир кисломолочний 5%", "100 г", "≈ 16–18 г"),
           ("Грецький йогурт", "150 г", "≈ 15 г"), ("Молоко", "250 мл", "≈ 8 г"),
           ("Сочевиця (варена)", "200 г", "≈ 18 г"), ("Гречка (варена)", "200 г", "≈ 7 г"),
           ("Арахісова паста", "2 ст. л. (32 г)", "≈ 7 г")],
    food_note="Значення приблизні{r8}; для упакованих продуктів дивись етикетку. Приклад: близько 120 г білка можна набрати з 200 г курячої грудки, 2 яєць, 100 г кисломолочного сиру, 200 г сочевиці та склянки молока.",
    safe_h="Розподіляй білок і зважай на обмеження",
    safe_items=["Для росту м'язів радять близько 0,4 г/кг на прийом їжі й щонайменше 4 прийоми на день (≈ 28 г на прийом при вазі 70 кг).{r7} Розподіляй білок упродовж дня, а не з'їдай майже весь за вечерею.",
                "Спершу — звичайна їжа. Протеїновий порошок лише зручний; якщо добираєш норму їжею, він не обов'язковий.",
                "Якщо маєш хворобу нирок, кількість білка має визначати лікар: її може знадобитися обмежити.",
                "Під час вагітності й годування груддю потреба зростає, а до 18 років ріст потребує іншого розрахунку. У таких випадках порадься з лікарем чи дієтологом."],
    faq=[("Скільки білка потрібно на день?", "Для здорового малорухливого дорослого референсне значення — близько 0,83 г на кг ваги (≈ 58 г при 70 кг). При регулярних тренуваннях радять 1,4–2,0 г/кг, а для набору м'язів при силових — 1,6–2,2 г/кг. Калькулятор вище розрахує діапазон за твоєю вагою й ціллю."),
         ("Скільки білка потрібно для набору м'язової маси?", "При силових тренуваннях приріст м'язів перестає зростати приблизно на 1,6 г/кг, декому може бути корисно до 2,2 г/кг. Для людини вагою 70 кг це приблизно 112–154 г на день."),
         ("Скільки білка їсти під час схуднення?", "У дефіциті калорій 1,2–1,6 г/кг допомагають зберігати ситість і м'язову масу. Якщо ти ще й займаєшся силовими, орієнтуйся на 1,6–2,2 г/кг. За великої зайвої ваги рахуй за цільовою вагою."),
         ("Скільки білка засвоюється за один прийом? Правда, що не більше 30 г?", "30 г — не жорстка межа: решта теж використовується. Для росту м'язів радять близько 0,4 г/кг на прийом їжі й щонайменше 4 прийоми на день. Для людини вагою 70 кг це приблизно 28 г за прийом."),
         ("Чи шкідливий надлишок білка?", "Діапазони цього калькулятора (до 2,2 г/кг) — значення, які використовують у дослідженнях спортивного харчування на здорових дорослих. За хвороб нирок білок може знадобитися обмежити — кількість визначає лікар. Під час вагітності й годування груддю потреба зростає; порадься з лікарем."),
         ("Чи змінюється потреба в білку після 65 років?", "Так. Дослідницька група PROT-AGE радить після 65 років щонайменше 1,0–1,2 г/кг на день, щоб уповільнити вікову втрату м'язів, а за гострих чи хронічних захворювань — 1,2–1,5 г/кг.")],
    local_ref=None,
    related=[("Інструмент", "/kalkulyator-defitsytu-kaloriy.html", "Калькулятор норми калорій і дефіциту"),
             ("Блог", "/blog/uk/rozrakhunok-makrosiv.html", "Розрахунок макросів"),
             ("Посібник", "/blog/uk/vaha-zrosla-pislya-trenuvan.html", "Чому зросла вага після початку тренувань?"),
             ("Посібник", "/blog/uk/chomu-ya-ne-khudnu.html", "Чому я не худну?")],
    disclaimer="Інструмент надає загальну інформацію й не є медичною порадою. З індивідуальних питань звернися до фахівця.",
)

L["de"] = dict(
    file="proteinbedarf-rechner.html",
    title="Proteinbedarf berechnen: Wie viel Eiweiß am Tag? Rechner | Suu",
    desc="Wie viel Eiweiß am Tag? Erwachsene 0,8 g/kg (DGE), mit Training 1,4–2,0, für Muskelaufbau 1,6–2,2 g/kg. Berechne deinen Proteinbedarf nach Gewicht und Ziel.",
    keywords="proteinbedarf berechnen, proteinbedarf rechner, wie viel eiweiß am tag, eiweißbedarf berechnen, protein muskelaufbau, protein abnehmen, protein pro kg körpergewicht",
    og_title="Proteinbedarf berechnen: Wie viel Eiweiß brauche ich am Tag?",
    og_desc="Berechne deinen täglichen Proteinbedarf und die Menge pro Mahlzeit nach Gewicht, Alter und Ziel. Kostenlos und wissenschaftlich fundiert.",
    app_name="Suu Proteinbedarf-Rechner",
    app_desc="Kostenloses Online-Tool, das den täglichen Proteinbedarf und die Proteinmenge pro Mahlzeit aus Körpergewicht, Alter und Ziel (Gesundheit, Abnehmen, regelmäßiges Training, Muskelaufbau) berechnet.",
    badge="💪 Kostenloses Online-Tool", h1="Proteinbedarf-<br>Rechner",
    sub="Finde in Sekunden heraus, wie viel Gramm Eiweiß du am Tag brauchst und wie du sie auf deine Mahlzeiten verteilst.",
    s1="Deine Angaben", age="Alter", weight="Gewicht (kg)", ph_age="z. B. 30", ph_weight="z. B. 75",
    next="Weiter", s2="Dein Ziel",
    goals={"health": ("Gesund bleiben", "Wenig Bewegung, kein Training"), "loss": ("Abnehmen", "Kaloriendefizit, kein Krafttraining"),
           "active": ("Regelmäßiges Training", "Laufen, Schwimmen, Mannschaftssport"), "muscle": ("Muskeln aufbauen / erhalten", "Krafttraining")},
    err_age="Gib ein gültiges Alter ein (18–100). Unter 18 ist der Bedarf anders — frag eine Fachperson.",
    err_weight="Gib ein gültiges Gewicht ein (35–250 kg)", err_goal="Wähle dein Ziel",
    daily="Dein täglicher Proteinbedarf", gday="g/Tag", per_meal="Pro Mahlzeit", meals4="bei 4 Mahlzeiten", meals3="bei 3 Mahlzeiten",
    factor="Verwendete Spanne",
    note_weight="Bei Übergewicht empfiehlt die DGE, mit dem Normalgewicht zu rechnen. Gib dann dein Zielgewicht statt deines aktuellen Gewichts ein — sonst fällt das Ergebnis zu hoch aus.",
    note_older="Ab 65 steigt die Empfehlung auf 1,0–1,2 g/kg, um altersbedingtem Muskelabbau entgegenzuwirken; dein Ergebnis nutzt diese Spanne.",
    cta_h="Behalte dein Protein in Suu im Blick",
    cta_p="Beschreib deine Mahlzeit per Sprache oder Text — Suu ermittelt Eiweiß, Kohlenhydrate und Fett und zeigt deine Makros des Tages auf einem Bildschirm.",
    how_h="So rechnen wir",
    how_p=["Der Proteinbedarf hängt vor allem von deinem Körpergewicht ab und davon, was du tust. Der Rechner multipliziert dein Gewicht mit einer Gramm-pro-Kilo-Spanne, die zu deinem Ziel passt. Ausgangspunkt für gesunde, wenig aktive Erwachsene ist der Referenzwert von WHO und EFSA von 0,83 g pro kg; die DGE empfiehlt Erwachsenen 0,8 g/kg und ab 65 Jahren 1,0 g/kg.{r1}{r2}{r9}",
           "Beim Abnehmen helfen 1,2–1,6 g/kg, satt zu bleiben und Muskelmasse zu erhalten.{r6} Für Menschen, die regelmäßig trainieren, hält die ISSN 1,4–2,0 g/kg für die meisten für ausreichend.{r4} Beim Krafttraining flacht der zusätzliche Muskelzuwachs bei etwa 1,6 g/kg ab; 2,2 g/kg gilt als obere Grenze.{r3} Ab 65 steigt die Untergrenze auf 1,0–1,2 g/kg.{r5}",
           "Wichtig: Wer nur moderat Sport treibt (etwa 4- bis 5-mal pro Woche 30 Minuten mit mittlerer Intensität), braucht laut DGE kein zusätzliches Protein. Wähle dann „Gesund bleiben“.{r9}"],
    goal_table=("Ziel", "g/kg", "Bei 70 kg"),
    food_h="Wie viel Eiweiß steckt in Lebensmitteln?",
    food_table=("Lebensmittel", "Portion", "Eiweiß"),
    foods=[("Hähnchenbrust (gegart)", "100 g", "≈ 31 g"), ("Thunfisch aus der Dose (abgetropft)", "100 g", "≈ 25 g"),
           ("Mageres Rinderhack (gegart)", "100 g", "≈ 26 g"), ("Lachs (gegart)", "100 g", "≈ 22 g"),
           ("Ei", "1 großes (50 g)", "≈ 6 g"), ("Magerquark", "150 g", "≈ 18 g"),
           ("Griechischer Joghurt", "150 g", "≈ 15 g"), ("Milch", "250 ml", "≈ 8 g"),
           ("Linsen (gekocht)", "200 g", "≈ 18 g"), ("Kichererbsen (gekocht)", "200 g", "≈ 18 g"),
           ("Erdnussbutter", "2 EL (32 g)", "≈ 7 g")],
    food_note="Die Werte sind Richtwerte{r8}; bei verpackten Lebensmitteln gilt das Etikett. Beispiel: Rund 120 g Eiweiß ergeben sich aus 200 g Hähnchenbrust, 2 Eiern, 150 g Magerquark, 200 g Linsen und einem Glas Milch.",
    safe_h="Protein verteilen — und wann Vorsicht gilt",
    safe_items=["Für den Muskelaufbau werden etwa 0,4 g/kg pro Mahlzeit über mindestens 4 Mahlzeiten empfohlen (≈ 28 g pro Mahlzeit bei 70 kg).{r7} Verteile dein Eiweiß über den Tag, statt fast alles zum Abendessen zu essen.",
                "Zuerst kommt normales Essen. Proteinpulver ist nur bequem; wenn du deinen Bedarf über Mahlzeiten deckst, brauchst du es nicht.",
                "Bei einer Nierenerkrankung sollte deine Ärztin oder dein Arzt die Proteinmenge festlegen; eventuell muss sie begrenzt werden.",
                "In Schwangerschaft und Stillzeit steigt der Bedarf, und unter 18 verändert das Wachstum die Rechnung. Sprich in diesen Fällen mit deiner Ärztin, deinem Arzt oder einer Ernährungsfachkraft."],
    faq=[("Wie viel Eiweiß brauche ich am Tag?", "Für gesunde, wenig aktive Erwachsene empfiehlt die DGE 0,8 g pro kg Körpergewicht (≈ 56 g bei 70 kg), ab 65 Jahren 1,0 g/kg. Wer regelmäßig trainiert, liegt laut ISSN mit 1,4–2,0 g/kg richtig, für Muskelaufbau mit Krafttraining werden 1,6–2,2 g/kg empfohlen. Der Rechner oben gibt dir die Spanne für dein Gewicht und Ziel."),
         ("Wie viel Protein brauche ich für den Muskelaufbau?", "Bei Krafttraining flacht der zusätzliche Muskelzuwachs bei etwa 1,6 g/kg ab; manche profitieren bis 2,2 g/kg. Bei 70 kg sind das etwa 112–154 g am Tag."),
         ("Wie viel Eiweiß sollte ich beim Abnehmen essen?", "Im Kaloriendefizit helfen 1,2–1,6 g/kg, satt zu bleiben und Muskelmasse zu erhalten. Wenn du zusätzlich Krafttraining machst, peile 1,6–2,2 g/kg an. Bei Übergewicht rechne mit deinem Zielgewicht."),
         ("Wie viel Eiweiß pro Mahlzeit? Kann der Körper mehr als 30 g verwerten?", "30 g sind keine feste Grenze — auch mehr wird verwertet. Für den Muskelaufbau werden etwa 0,4 g/kg pro Mahlzeit über mindestens 4 Mahlzeiten empfohlen. Bei 70 kg sind das rund 28 g pro Mahlzeit."),
         ("Ist zu viel Eiweiß schädlich?", "Die Spannen dieses Rechners (bis 2,2 g/kg) sind Werte, die in der Sporternährungsforschung bei gesunden Erwachsenen verwendet werden. Bei einer Nierenerkrankung muss Protein eventuell begrenzt werden — die Menge legt deine Ärztin oder dein Arzt fest. In Schwangerschaft und Stillzeit steigt der Bedarf; sprich mit deiner Ärztin oder deinem Arzt."),
         ("Ändert sich der Proteinbedarf ab 65?", "Ja. Die DGE empfiehlt ab 65 Jahren 1,0 g/kg, die PROT-AGE-Studiengruppe mindestens 1,0–1,2 g/kg pro Tag, um altersbedingtem Muskelabbau entgegenzuwirken; bei akuten oder chronischen Erkrankungen 1,2–1,5 g/kg.")],
    local_ref=("Deutsche Gesellschaft für Ernährung (DGE) — Referenzwerte: Protein", "https://www.dge.de/wissenschaft/referenzwerte/protein/"),
    related=[("Tool", "/kaloriendefizit-rechner.html", "Kalorienbedarf & Kaloriendefizit berechnen"),
             ("Blog", "/blog/de/makroberechnung.html", "Makros berechnen: Protein, Kohlenhydrate und Fett"),
             ("Ratgeber", "/blog/de/zunehmen-trotz-sport.html", "Seit ich Sport mache, nehme ich zu – warum?"),
             ("Ratgeber", "/blog/de/warum-nehme-ich-nicht-ab.html", "Warum nehme ich nicht ab?")],
)

L["it"] = dict(
    file="calcolatore-proteine.html",
    title="Calcolo fabbisogno proteico: quante proteine al giorno? | Suu",
    desc="Quante proteine al giorno? Adulti ~0,9 g/kg (LARN), con allenamento regolare 1,4–2,0, per la massa muscolare 1,6–2,2 g/kg. Calcola il tuo fabbisogno proteico.",
    keywords="calcolo fabbisogno proteico, calcolatore proteine, quante proteine al giorno, fabbisogno proteico giornaliero, proteine per massa muscolare, proteine per dimagrire, proteine per kg di peso",
    og_title="Calcolo fabbisogno proteico: quante proteine al giorno?",
    og_desc="Calcola il fabbisogno giornaliero di proteine e la quantità per pasto in base a peso, età e obiettivo. Gratis e su basi scientifiche.",
    app_name="Calcolatore del fabbisogno proteico Suu",
    app_desc="Strumento online gratuito che calcola il fabbisogno giornaliero di proteine e le proteine per pasto in base a peso, età e obiettivo (salute, dimagrimento, allenamento regolare, massa muscolare).",
    badge="💪 Strumento online gratuito", h1="Calcolatore del<br>fabbisogno proteico",
    sub="Scopri in pochi secondi quanti grammi di proteine ti servono al giorno e come distribuirli nei pasti.",
    s1="I tuoi dati", age="Età", weight="Peso (kg)", ph_age="es. 30", ph_weight="es. 75",
    next="Avanti", s2="Il tuo obiettivo",
    goals={"health": ("Restare in salute", "Poco movimento, niente allenamento"), "loss": ("Dimagrire", "Deficit calorico, senza pesi"),
           "active": ("Allenamento regolare", "Corsa, nuoto, sport di squadra"), "muscle": ("Massa muscolare", "Allenamento con i pesi")},
    err_age="Inserisci un'età valida (18–100). Sotto i 18 anni il fabbisogno è diverso: chiedi a un professionista.",
    err_weight="Inserisci un peso valido (35–250 kg)", err_goal="Scegli il tuo obiettivo",
    daily="Il tuo fabbisogno proteico giornaliero", gday="g/giorno", per_meal="Per pasto", meals4="con 4 pasti", meals3="con 3 pasti",
    factor="Intervallo usato",
    note_weight="Se hai molto peso da perdere (per esempio un IMC sopra 30), calcola con il peso obiettivo invece di quello attuale: altrimenti il risultato è più alto del necessario.",
    note_older="Dopo i 65 anni la raccomandazione sale a 1,0–1,2 g/kg per rallentare la perdita muscolare legata all'età; il risultato usa questo intervallo.",
    cta_h="Tieni traccia delle proteine con Suu",
    cta_p="Descrivi il pasto a voce o per iscritto: Suu calcola proteine, carboidrati e grassi e mostra i macro della giornata in un'unica schermata.",
    how_h="Come calcoliamo",
    how_p=["Il fabbisogno proteico dipende soprattutto dal peso corporeo e da ciò che fai. Il calcolatore moltiplica il tuo peso per un intervallo di grammi per chilo adatto al tuo obiettivo. Per un adulto sano e poco attivo il punto di partenza è il valore di riferimento di OMS ed EFSA, 0,83 g per kg; in Italia i LARN della SINU indicano per gli adulti un'assunzione raccomandata di 0,9 g/kg.{r1}{r2}{r9}",
           "Quando dimagrisci, 1,2–1,6 g/kg aiutano a restare sazio e a preservare la massa magra.{r6} Per chi si allena regolarmente, l'ISSN considera sufficienti per la maggior parte delle persone 1,4–2,0 g/kg.{r4} Con l'allenamento con i pesi, l'aumento di massa muscolare si appiattisce intorno a 1,6 g/kg, con 2,2 g/kg come limite superiore.{r3} Dopo i 65 anni il limite inferiore sale a 1,0–1,2 g/kg.{r5}"],
    goal_table=("Obiettivo", "g/kg", "Per 70 kg"),
    food_h="Quante proteine ci sono negli alimenti?",
    food_table=("Alimento", "Porzione", "Proteine"),
    foods=[("Petto di pollo (cotto)", "100 g", "≈ 31 g"), ("Tonno in scatola (sgocciolato)", "100 g", "≈ 25 g"),
           ("Salmone (cotto)", "100 g", "≈ 22 g"), ("Bresaola", "50 g", "≈ 16 g"),
           ("Uovo", "1 grande (50 g)", "≈ 6 g"), ("Yogurt greco", "150 g", "≈ 15 g"),
           ("Ricotta", "100 g", "≈ 9–11 g"), ("Parmigiano Reggiano", "30 g", "≈ 10 g"),
           ("Latte", "250 ml", "≈ 8 g"), ("Lenticchie (cotte)", "200 g", "≈ 18 g"),
           ("Ceci (cotti)", "200 g", "≈ 18 g")],
    food_note="I valori sono indicativi{r8}; per i prodotti confezionati controlla l'etichetta. Esempio: circa 120 g di proteine con 200 g di petto di pollo, 3 uova, 150 g di yogurt greco, 200 g di lenticchie e un bicchiere di latte.",
    safe_h="Distribuisci le proteine e fai attenzione se…",
    safe_items=["Per la crescita muscolare si consigliano circa 0,4 g/kg per pasto in almeno 4 pasti (≈ 28 g a pasto con 70 kg).{r7} Distribuisci le proteine nella giornata invece di concentrarle quasi tutte a cena.",
                "Prima il cibo. Le proteine in polvere sono solo comode; se copri il fabbisogno con i pasti, non servono.",
                "Se hai una malattia renale, la quantità di proteine deve stabilirla il medico: potrebbe essere necessario limitarla.",
                "In gravidanza e durante l'allattamento il fabbisogno aumenta, e sotto i 18 anni la crescita cambia il calcolo. In questi casi parlane con il medico o con un dietista."],
    faq=[("Quante proteine al giorno mi servono?", "Per un adulto sano e poco attivo i LARN indicano circa 0,9 g per kg di peso (≈ 63 g con 70 kg). Se ti alleni regolarmente si consigliano 1,4–2,0 g/kg, e 1,6–2,2 g/kg se fai pesi per aumentare la massa muscolare. Il calcolatore qui sopra ti dà l'intervallo in base a peso e obiettivo."),
         ("Quante proteine servono per aumentare la massa muscolare?", "Con l'allenamento con i pesi l'aumento di massa muscolare si appiattisce intorno a 1,6 g/kg; alcune persone possono trarre beneficio fino a 2,2 g/kg. Con 70 kg sono circa 112–154 g al giorno."),
         ("Quante proteine mangiare per dimagrire?", "In deficit calorico 1,2–1,6 g/kg aiutano a restare sazio e a preservare la massa magra. Se fai anche pesi, punta a 1,6–2,2 g/kg. Se hai molto peso da perdere, calcola con il peso obiettivo."),
         ("Quante proteine per pasto? Il corpo ne usa più di 30 g?", "30 g non sono un limite rigido: anche il resto viene utilizzato. Per la crescita muscolare si consigliano circa 0,4 g/kg per pasto in almeno 4 pasti. Con 70 kg sono circa 28 g a pasto."),
         ("Troppe proteine fanno male?", "Gli intervalli di questo calcolatore (fino a 2,2 g/kg) sono valori usati nella ricerca sulla nutrizione sportiva in adulti sani, e i LARN non fissano un livello massimo tollerabile perché le evidenze non lo consentono. Se hai una malattia renale le proteine potrebbero andare limitate: la quantità la decide il medico. In gravidanza e allattamento il fabbisogno aumenta; chiedi al medico."),
         ("Il fabbisogno proteico cambia dopo i 65 anni?", "Sì. Il gruppo di studio PROT-AGE consiglia dopo i 65 anni almeno 1,0–1,2 g/kg al giorno per rallentare la perdita muscolare legata all'età, e 1,2–1,5 g/kg in caso di malattie acute o croniche.")],
    local_ref=("SINU — LARN, Livelli di Assunzione di Riferimento di Nutrienti ed energia (V revisione)", "https://sinu.it/larn/"),
    related=[("Strumento", "/calcolatore-deficit-calorico.html", "Calcolo fabbisogno calorico e deficit calorico"),
             ("Blog", "/blog/it/calcolo-macro.html", "Come calcolare i macro: proteine, carboidrati e grassi"),
             ("Guida", "/blog/it/peso-aumentato-con-allenamento.html", "Ho iniziato ad allenarmi e il peso è aumentato: perché?"),
             ("Guida", "/blog/it/perche-non-dimagrisco.html", "Perché non dimagrisco?")],
)

L["ar"] = dict(
    file="hasibat-al-protein.html", dash="-",
    title="كم غرامًا من البروتين أحتاج يوميًا؟ حاسبة البروتين | Suu",
    desc="كم بروتينًا تحتاج يوميًا؟ نحو 0.8 غ/كغ مع قلة الحركة، و1.4-2.0 مع التمرين المنتظم، و1.6-2.2 غ/كغ لبناء العضلات. احسب احتياجك حسب وزنك وهدفك.",
    keywords="حاسبة البروتين, كم احتاج بروتين يوميا, احتياج البروتين اليومي, حساب البروتين حسب الوزن, بروتين لبناء العضلات, بروتين للتخسيس, كم غرام بروتين لكل كيلو",
    og_title="حاسبة البروتين — كم غرامًا من البروتين أحتاج يوميًا؟",
    og_desc="احسب احتياجك اليومي من البروتين والكمية لكل وجبة حسب الوزن والعمر والهدف. مجانية ومبنية على العلم.",
    app_name="حاسبة البروتين من Suu",
    app_desc="أداة مجانية على الإنترنت تحسب الاحتياج اليومي من البروتين والبروتين لكل وجبة من وزن الجسم والعمر والهدف (الصحة، إنقاص الوزن، التمرين المنتظم، بناء العضلات).",
    badge="💪 أداة مجانية على الإنترنت", h1="حاسبة<br>البروتين",
    sub="اعرف في ثوانٍ كم غرامًا من البروتين تحتاج يوميًا وكيف توزعها على وجباتك.",
    s1="بياناتك", age="العمر", weight="الوزن (كغ)", ph_age="مثلًا 30", ph_weight="مثلًا 75",
    next="متابعة", s2="هدفك",
    goals={"health": ("البقاء بصحة جيدة", "حركة قليلة، بلا تمارين"), "loss": ("إنقاص الوزن", "عجز حراري، بلا تمارين قوة"),
           "active": ("تمرين منتظم", "جري، سباحة، رياضات جماعية"), "muscle": ("بناء العضلات أو الحفاظ عليها", "تمارين القوة")},
    err_age="أدخل عمرًا صحيحًا (18-100). الاحتياج مختلف لمن هم دون 18 عامًا، فاستشر مختصًا.",
    err_weight="أدخل وزنًا صحيحًا (35-250 كغ)", err_goal="اختر هدفك",
    daily="احتياجك اليومي من البروتين", gday="غ/يوم", per_meal="لكل وجبة", meals4="مع 4 وجبات", meals3="مع 3 وجبات",
    factor="النطاق المستخدم",
    note_weight="إذا كان لديك وزن زائد كبير (مثلًا مؤشر كتلة جسم فوق 30)، فاحسب بوزنك المستهدف لا بوزنك الحالي، وإلا ستكون النتيجة أعلى من حاجتك.",
    note_older="بعد سن 65 ترتفع التوصية إلى 1.0-1.2 غ/كغ لإبطاء فقدان العضلات المرتبط بالعمر، والنتيجة محسوبة على هذا النطاق.",
    cta_h="تابع البروتين في Suu",
    cta_p="صف وجبتك بالصوت أو بالكتابة، فيحسب Suu البروتين والكربوهيدرات والدهون ويعرض الماكروز اليومية في شاشة واحدة.",
    how_h="كيف نحسب؟",
    how_p=["يعتمد احتياج البروتين أساسًا على وزن جسمك وعلى ما تفعله. تضرب الحاسبة وزنك في نطاق من الغرامات لكل كيلوغرام يناسب هدفك. ونقطة البداية للبالغ السليم قليل الحركة هي القيمة المرجعية لمنظمة الصحة العالمية والهيئة الأوروبية لسلامة الأغذية: 0.83 غ لكل كغ.{r1}{r2}",
           "عند إنقاص الوزن، يساعد 1.2-1.6 غ/كغ على الشبع والحفاظ على الكتلة العضلية.{r6} ولمن يتمرنون بانتظام، ترى الجمعية الدولية للتغذية الرياضية (ISSN) أن 1.4-2.0 غ/كغ كافية لمعظم الناس.{r4} ومع تمارين القوة تتوقف زيادة العضلات الإضافية عند نحو 1.6 غ/كغ، ويُستخدم 2.2 غ/كغ حدًّا أعلى.{r3} وبعد سن 65 يرتفع الحد الأدنى إلى 1.0-1.2 غ/كغ.{r5}"],
    goal_table=("الهدف", "غ/كغ", "لوزن 70 كغ"),
    food_h="كم بروتينًا في الأطعمة الشائعة؟",
    food_table=("الطعام", "الحصة", "البروتين"),
    foods=[("صدر دجاج (مطبوخ)", "100 غ", "≈ 31 غ"), ("تونة معلبة (مصفّاة)", "100 غ", "≈ 25 غ"),
           ("لحم بقري مفروم قليل الدهن (مطبوخ)", "100 غ", "≈ 26 غ"), ("سلمون (مطبوخ)", "100 غ", "≈ 22 غ"),
           ("بيضة", "1 كبيرة (50 غ)", "≈ 6 غ"), ("زبادي يوناني", "150 غ", "≈ 15 غ"),
           ("جبن قريش", "100 غ", "≈ 11 غ"), ("حليب", "250 مل", "≈ 8 غ"),
           ("عدس (مطبوخ)", "200 غ", "≈ 18 غ"), ("حمص (مطبوخ)", "200 غ", "≈ 18 غ"),
           ("فول مدمس", "200 غ", "≈ 15 غ")],
    food_note="القيم تقريبية{r8}؛ تحقّق من الملصق في المنتجات المعبأة. مثال: يمكن الوصول إلى نحو 120 غ من البروتين بـ200 غ صدر دجاج و3 بيضات و150 غ زبادي يوناني و200 غ عدس وكوب حليب.",
    safe_h="وزّع البروتين وانتبه في هذه الحالات",
    safe_items=["لبناء العضلات يُنصح بنحو 0.4 غ/كغ في الوجبة على 4 وجبات يوميًا على الأقل (نحو 28 غ في الوجبة لوزن 70 كغ).{r7} وزّع البروتين على اليوم بدل أن تتناول معظمه في العشاء.",
                "الطعام أولًا. مسحوق البروتين مجرد وسيلة مريحة، ولا تحتاج إليه إذا غطّيت احتياجك من الوجبات.",
                "إذا كان لديك مرض في الكلى فليحدد طبيبك كمية البروتين، فقد يلزم تقليلها.",
                "يرتفع الاحتياج أثناء الحمل والرضاعة، ودون 18 عامًا يغيّر النمو طريقة الحساب. في هذه الحالات استشر طبيبك أو أخصائي تغذية."],
    faq=[("كم غرامًا من البروتين أحتاج يوميًا؟", "القيمة المرجعية للبالغ السليم قليل الحركة نحو 0.83 غ لكل كيلوغرام من وزن الجسم (نحو 58 غ لوزن 70 كغ). ومع التمرين المنتظم يُنصح بـ1.4-2.0 غ/كغ، ولبناء العضلات بتمارين القوة 1.6-2.2 غ/كغ. تعطيك الحاسبة أعلاه النطاق حسب وزنك وهدفك."),
         ("كم أحتاج من البروتين لبناء العضلات؟", "مع تمارين القوة تتوقف زيادة العضلات الإضافية عند نحو 1.6 غ/كغ، وقد يستفيد بعض الأشخاص حتى 2.2 غ/كغ. لوزن 70 كغ يعني ذلك نحو 112-154 غ يوميًا."),
         ("كم بروتينًا آكل لإنقاص الوزن؟", "في العجز الحراري يساعد 1.2-1.6 غ/كغ على الشبع والحفاظ على الكتلة العضلية. وإذا كنت تمارس تمارين القوة أيضًا فاستهدف 1.6-2.2 غ/كغ. وإذا كان لديك وزن زائد كبير فاحسب بوزنك المستهدف."),
         ("كم بروتينًا في الوجبة الواحدة؟ هل يستفيد الجسم من أكثر من 30 غ؟", "30 غ ليست حدًّا صارمًا، فالزيادة تُستخدم أيضًا. لبناء العضلات يُنصح بنحو 0.4 غ/كغ في الوجبة على 4 وجبات يوميًا على الأقل، أي نحو 28 غ في الوجبة لوزن 70 كغ."),
         ("هل الإفراط في البروتين ضار؟", "النطاقات التي تستخدمها هذه الحاسبة (حتى 2.2 غ/كغ) قيم تُستخدم في أبحاث التغذية الرياضية على بالغين أصحاء. أما مع أمراض الكلى فقد يلزم تقليل البروتين، ويحدد الطبيب الكمية. ويرتفع الاحتياج أثناء الحمل والرضاعة، فاستشيري طبيبك."),
         ("هل يتغير احتياج البروتين بعد سن 65؟", "نعم. توصي مجموعة دراسة PROT-AGE بعد سن 65 بما لا يقل عن 1.0-1.2 غ/كغ يوميًا لإبطاء فقدان العضلات المرتبط بالعمر، وبـ1.2-1.5 غ/كغ لمن لديهم أمراض حادة أو مزمنة.")],
    local_ref=None,
    related=[("أداة", "/hasibat-al-ajz-al-harari.html", "حاسبة السعرات والعجز الحراري"),
             ("مدونة", "/blog/ar/hisab-al-macro.html", "حساب الماكروز: البروتين والكربوهيدرات والدهون"),
             ("دليل", "/blog/ar/ziyadat-alwazn-baad-arriyada.html", "بدأت الرياضة فلماذا زاد وزني؟"),
             ("أداة", "/water-calculator-ar.html", "كم لترًا أشرب يوميًا حسب الوزن؟")],
)

L["fr"] = dict(
    file="calculateur-proteines.html",
    title="Calcul des besoins en protéines : combien par jour ? | Suu",
    desc="Combien de protéines par jour ? Adultes ~0,83 g/kg, avec un entraînement régulier 1,4–2,0, pour la masse musculaire 1,6–2,2 g/kg. Calcule tes besoins en protéines.",
    keywords="calcul besoin en protéines, calculateur protéines, combien de protéines par jour, besoins en protéines journaliers, protéines prise de masse, protéines pour maigrir, protéines par kg",
    og_title="Calcul des besoins en protéines : combien par jour ?",
    og_desc="Calcule tes besoins quotidiens en protéines et la quantité par repas selon ton poids, ton âge et ton objectif. Gratuit et fondé sur la science.",
    app_name="Calculateur de besoins en protéines Suu",
    app_desc="Outil en ligne gratuit qui calcule les besoins quotidiens en protéines et les protéines par repas selon le poids, l'âge et l'objectif (santé, perte de poids, entraînement régulier, masse musculaire).",
    badge="💪 Outil en ligne gratuit", h1="Calculateur de<br>besoins en protéines",
    sub="Découvre en quelques secondes combien de grammes de protéines il te faut par jour et comment les répartir sur tes repas.",
    s1="Tes informations", age="Âge", weight="Poids (kg)", ph_age="ex. 30", ph_weight="ex. 75",
    next="Suivant", s2="Ton objectif",
    goals={"health": ("Rester en bonne santé", "Peu d'activité, pas d'entraînement"), "loss": ("Maigrir", "Déficit calorique, sans musculation"),
           "active": ("Entraînement régulier", "Course, natation, sports collectifs"), "muscle": ("Masse musculaire", "Musculation")},
    err_age="Saisis un âge valide (18–100). Avant 18 ans, les besoins sont différents : demande à un professionnel.",
    err_weight="Saisis un poids valide (35–250 kg)", err_goal="Choisis ton objectif",
    daily="Tes besoins quotidiens en protéines", gday="g/jour", per_meal="Par repas", meals4="avec 4 repas", meals3="avec 3 repas",
    factor="Fourchette utilisée",
    note_weight="Si tu as beaucoup de poids à perdre (par exemple un IMC supérieur à 30), calcule avec ton poids cible plutôt qu'avec ton poids actuel : sinon le résultat est plus élevé que nécessaire.",
    note_older="Après 65 ans, la recommandation monte à 1,0–1,2 g/kg pour freiner la perte musculaire liée à l'âge ; le résultat utilise cette fourchette.",
    cta_h="Suis tes protéines avec Suu",
    cta_p="Décris ton repas à la voix ou par écrit : Suu calcule les protéines, les glucides et les lipides et affiche les macros de la journée sur un seul écran.",
    how_h="Comment nous calculons",
    how_p=["Les besoins en protéines dépendent surtout du poids et de ce que tu fais. Le calculateur multiplie ton poids par une fourchette de grammes par kilo adaptée à ton objectif. Pour un adulte en bonne santé et peu actif, le point de départ est la valeur de référence de l'OMS et de l'EFSA, 0,83 g par kg.{r1}{r2}",
           "Quand tu maigris, 1,2–1,6 g/kg aident à rester rassasié et à préserver la masse maigre.{r6} Pour les personnes qui s'entraînent régulièrement, l'ISSN considère 1,4–2,0 g/kg comme suffisant pour la plupart.{r4} En musculation, le gain de masse musculaire plafonne autour de 1,6 g/kg, avec 2,2 g/kg comme limite haute.{r3} Après 65 ans, la limite basse monte à 1,0–1,2 g/kg.{r5}"],
    goal_table=("Objectif", "g/kg", "Pour 70 kg"),
    food_h="Combien de protéines dans les aliments ?",
    food_table=("Aliment", "Portion", "Protéines"),
    foods=[("Blanc de poulet (cuit)", "100 g", "≈ 31 g"), ("Thon en conserve (égoutté)", "100 g", "≈ 25 g"),
           ("Saumon (cuit)", "100 g", "≈ 22 g"), ("Jambon blanc", "2 tranches (80 g)", "≈ 17 g"),
           ("Œuf", "1 gros (50 g)", "≈ 6 g"), ("Skyr", "150 g", "≈ 15 g"),
           ("Fromage blanc 0 %", "150 g", "≈ 11 g"), ("Emmental", "30 g", "≈ 8 g"),
           ("Lait", "250 ml", "≈ 8 g"), ("Lentilles (cuites)", "200 g", "≈ 18 g"),
           ("Pois chiches (cuits)", "200 g", "≈ 17 g")],
    food_note="Les valeurs sont indicatives{r8}{r9} ; pour les produits emballés, vérifie l'étiquette. Exemple : environ 120 g de protéines avec 200 g de blanc de poulet, 3 œufs, 150 g de skyr, 200 g de lentilles et un verre de lait.",
    safe_h="Répartis tes protéines et fais attention si…",
    safe_items=["Pour la croissance musculaire, on conseille environ 0,4 g/kg par repas sur au moins 4 repas (≈ 28 g par repas pour 70 kg).{r7} Répartis tes protéines sur la journée plutôt que de les concentrer au dîner.",
                "L'alimentation d'abord. Les protéines en poudre sont seulement pratiques ; si tu couvres tes besoins avec tes repas, elles ne sont pas nécessaires.",
                "Si tu as une maladie rénale, la quantité de protéines doit être fixée par ton médecin : il peut être nécessaire de la limiter.",
                "Pendant la grossesse et l'allaitement, les besoins augmentent, et avant 18 ans la croissance change le calcul. Dans ces cas, parles-en à ton médecin ou à un diététicien."],
    faq=[("De combien de protéines ai-je besoin par jour ?", "Pour un adulte en bonne santé et peu actif, la référence est d'environ 0,83 g par kg de poids (≈ 58 g pour 70 kg). Si tu t'entraînes régulièrement, on conseille 1,4–2,0 g/kg, et 1,6–2,2 g/kg si tu fais de la musculation pour prendre du muscle. Le calculateur ci-dessus te donne la fourchette selon ton poids et ton objectif."),
         ("Combien de protéines pour prendre du muscle ?", "En musculation, le gain de masse musculaire plafonne autour de 1,6 g/kg ; certaines personnes peuvent en profiter jusqu'à 2,2 g/kg. Pour 70 kg, cela fait environ 112–154 g par jour."),
         ("Combien de protéines manger pour maigrir ?", "En déficit calorique, 1,2–1,6 g/kg aident à rester rassasié et à préserver la masse maigre. Si tu fais aussi de la musculation, vise 1,6–2,2 g/kg. Si tu as beaucoup de poids à perdre, calcule avec ton poids cible."),
         ("Combien de protéines par repas ? Le corps en utilise-t-il plus de 30 g ?", "30 g n'est pas une limite stricte : le reste est aussi utilisé. Pour la croissance musculaire, on conseille environ 0,4 g/kg par repas sur au moins 4 repas. Pour 70 kg, cela fait environ 28 g par repas."),
         ("Trop de protéines, est-ce mauvais ?", "Les fourchettes de ce calculateur (jusqu'à 2,2 g/kg) sont des valeurs utilisées dans la recherche en nutrition sportive chez l'adulte en bonne santé. Si tu as une maladie rénale, les protéines peuvent devoir être limitées : c'est ton médecin qui fixe la quantité. Pendant la grossesse et l'allaitement, les besoins augmentent ; demande à ton médecin."),
         ("Les besoins en protéines changent-ils après 65 ans ?", "Oui. Le groupe d'étude PROT-AGE conseille après 65 ans au moins 1,0–1,2 g/kg par jour pour freiner la perte musculaire liée à l'âge, et 1,2–1,5 g/kg en cas de maladie aiguë ou chronique.")],
    local_ref=("ANSES — Table de composition nutritionnelle des aliments Ciqual", "https://ciqual.anses.fr/"),
    related=[("Outil", "/calculateur-deficit-calorique.html", "Calcul des besoins caloriques et du déficit calorique"),
             ("Comparatif", "/blog/fr/meilleure-application-calories.html", "Meilleure application pour compter les calories"),
             ("Blog", "/blog/en/macro-calculation.html", "Calculer ses macros : protéines, glucides et lipides (EN)"),
             ("Guide", "/blog/en/why-am-i-not-losing-weight.html", "Pourquoi je ne maigris pas ? (EN)")],
)

L["es"] = dict(
    file="calculadora-proteinas.html",
    title="Calculadora de proteínas: ¿cuántas al día? | Suu",
    desc="¿Cuánta proteína al día? Adultos ~0,83 g/kg, con entrenamiento regular 1,4–2,0 y para ganar músculo 1,6–2,2 g/kg. Calcula tu necesidad de proteínas.",
    keywords="calculadora de proteínas, cuántas proteínas al día, cuánta proteína necesito, proteínas diarias, proteínas para ganar músculo, proteínas para adelgazar, proteínas por kilo",
    og_title="Calculadora de proteínas: ¿cuántas al día?",
    og_desc="Calcula tu necesidad diaria de proteínas y la cantidad por comida según tu peso, edad y objetivo. Gratis y con base científica.",
    app_name="Calculadora de proteínas de Suu",
    app_desc="Herramienta online gratuita que calcula la necesidad diaria de proteínas y las proteínas por comida según el peso, la edad y el objetivo (salud, adelgazar, entrenamiento regular, masa muscular).",
    badge="💪 Herramienta online gratis", h1="Calculadora de<br>proteínas",
    sub="Descubre en segundos cuántos gramos de proteína necesitas al día y cómo repartirlos entre las comidas.",
    s1="Tus datos", age="Edad", weight="Peso (kg)", ph_age="p. ej. 30", ph_weight="p. ej. 75",
    next="Siguiente", s2="Tu objetivo",
    goals={"health": ("Mantener la salud", "Poca actividad, sin entrenar"), "loss": ("Adelgazar", "Déficit calórico, sin pesas"),
           "active": ("Entrenamiento regular", "Correr, nadar, deportes de equipo"), "muscle": ("Masa muscular", "Entrenamiento con pesas")},
    err_age="Introduce una edad válida (18–100). Por debajo de 18 años las necesidades son distintas: consulta a un profesional.",
    err_weight="Introduce un peso válido (35–250 kg)", err_goal="Elige tu objetivo",
    daily="Tu necesidad diaria de proteínas", gday="g/día", per_meal="Por comida", meals4="con 4 comidas", meals3="con 3 comidas",
    factor="Rango usado",
    note_weight="Si tienes mucho peso que perder (por ejemplo, un IMC por encima de 30), calcula con tu peso objetivo en lugar del actual: si no, el resultado sale más alto de lo necesario.",
    note_older="A partir de los 65 años la recomendación sube a 1,0–1,2 g/kg para frenar la pérdida muscular asociada a la edad; el resultado usa ese rango.",
    cta_h="Controla tus proteínas con Suu",
    cta_p="Describe la comida por voz o por escrito: Suu calcula proteínas, carbohidratos y grasas y muestra los macros del día en una sola pantalla.",
    how_h="Cómo lo calculamos",
    how_p=["La necesidad de proteínas depende sobre todo del peso corporal y de lo que haces. La calculadora multiplica tu peso por un rango de gramos por kilo adecuado a tu objetivo. Para un adulto sano y poco activo, el punto de partida es el valor de referencia de la OMS y la EFSA, 0,83 g por kg.{r1}{r2}",
           "Cuando adelgazas, 1,2–1,6 g/kg ayudan a mantener la saciedad y a conservar la masa magra.{r6} Para quien entrena con regularidad, la ISSN considera suficientes 1,4–2,0 g/kg para la mayoría.{r4} Con entrenamiento de fuerza, la ganancia muscular se estanca en torno a 1,6 g/kg, con 2,2 g/kg como límite superior.{r3} A partir de los 65 años el límite inferior sube a 1,0–1,2 g/kg.{r5}"],
    goal_table=("Objetivo", "g/kg", "Para 70 kg"),
    food_h="¿Cuántas proteínas tienen los alimentos?",
    food_table=("Alimento", "Ración", "Proteínas"),
    foods=[("Pechuga de pollo (cocinada)", "100 g", "≈ 31 g"), ("Atún en lata (escurrido)", "100 g", "≈ 25 g"),
           ("Salmón (cocinado)", "100 g", "≈ 22 g"), ("Jamón serrano", "50 g", "≈ 15 g"),
           ("Huevo", "1 grande (50 g)", "≈ 6 g"), ("Queso fresco batido 0 %", "150 g", "≈ 12 g"),
           ("Queso manchego curado", "30 g", "≈ 8–9 g"), ("Leche", "250 ml", "≈ 8 g"),
           ("Lentejas (cocidas)", "200 g", "≈ 18 g"), ("Garbanzos (cocidos)", "200 g", "≈ 17 g")],
    food_note="Los valores son orientativos{r8}{r9}; en los productos envasados, mira la etiqueta. Ejemplo: unos 120 g de proteína con 200 g de pechuga de pollo, 3 huevos, 150 g de queso fresco batido, 200 g de lentejas y un vaso de leche.",
    safe_h="Reparte las proteínas y ten cuidado si…",
    safe_items=["Para el crecimiento muscular se aconsejan unos 0,4 g/kg por comida en al menos 4 comidas (≈ 28 g por comida con 70 kg).{r7} Reparte las proteínas a lo largo del día en lugar de concentrarlas en la cena.",
                "Primero la comida. La proteína en polvo solo es cómoda; si cubres tus necesidades con las comidas, no hace falta.",
                "Si tienes una enfermedad renal, la cantidad de proteína debe fijarla tu médico: puede que haya que limitarla.",
                "En el embarazo y la lactancia las necesidades aumentan, y por debajo de los 18 años el crecimiento cambia el cálculo. En esos casos, habla con tu médico o con un dietista-nutricionista."],
    faq=[("¿Cuántas proteínas necesito al día?", "Para un adulto sano y poco activo, la referencia es de unos 0,83 g por kg de peso (≈ 58 g con 70 kg). Si entrenas con regularidad se recomiendan 1,4–2,0 g/kg, y 1,6–2,2 g/kg si haces pesas para ganar músculo. La calculadora de arriba te da el rango según tu peso y tu objetivo."),
         ("¿Cuánta proteína hace falta para ganar músculo?", "Con entrenamiento de fuerza, la ganancia muscular se estanca en torno a 1,6 g/kg; algunas personas pueden beneficiarse hasta 2,2 g/kg. Con 70 kg son unos 112–154 g al día."),
         ("¿Cuánta proteína comer para adelgazar?", "En déficit calórico, 1,2–1,6 g/kg ayudan a mantener la saciedad y a conservar la masa magra. Si además haces pesas, apunta a 1,6–2,2 g/kg. Si tienes mucho peso que perder, calcula con tu peso objetivo."),
         ("¿Cuánta proteína por comida? ¿El cuerpo aprovecha más de 30 g?", "30 g no son un límite estricto: el resto también se utiliza. Para el crecimiento muscular se aconsejan unos 0,4 g/kg por comida en al menos 4 comidas. Con 70 kg son unos 28 g por comida."),
         ("¿Es malo tomar demasiada proteína?", "Los rangos de esta calculadora (hasta 2,2 g/kg) son valores usados en la investigación en nutrición deportiva con adultos sanos. Si tienes una enfermedad renal, puede que haya que limitar la proteína: la cantidad la decide tu médico. En el embarazo y la lactancia las necesidades aumentan; consulta a tu médico."),
         ("¿Cambian las necesidades de proteína después de los 65 años?", "Sí. El grupo de estudio PROT-AGE recomienda a partir de los 65 años al menos 1,0–1,2 g/kg al día para frenar la pérdida muscular asociada a la edad, y 1,2–1,5 g/kg en caso de enfermedad aguda o crónica.")],
    local_ref=("BEDCA — Base de Datos Española de Composición de Alimentos", "https://www.bedca.net/"),
    related=[("Herramienta", "/calculadora-deficit-calorico.html", "Calculadora de calorías y déficit calórico"),
             ("Comparativa", "/blog/es/mejor-app-contar-calorias.html", "La mejor app para contar calorías"),
             ("Blog", "/blog/en/macro-calculation.html", "Cómo calcular tus macros: proteínas, carbohidratos y grasas (EN)"),
             ("Guía", "/blog/en/why-am-i-not-losing-weight.html", "¿Por qué no adelgazo? (EN)")],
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


def render(lang: str, c: dict) -> str:
    url = f"{BASE}/{c['file']}"
    rtl = c["dir"] == "rtl"
    side = "right" if rtl else "left"
    dash = c.get("dash", "–")   # AR: ASCII tire — bidi'de aralık ters dönmesin (en dash ON, '-' ES)
    font_link = ("https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@300..800&display=swap" if rtl
                 else "https://fonts.googleapis.com/css2?family=Inter:wght@300..900&display=swap")
    font_family = "'Noto Sans Arabic'" if rtl else "'Inter'"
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
    goals = "\n".join(
        f'                <button class="activity-btn" id="goal_{k}" onclick="selectGoal(\'{k}\')"><span class="act-icon">{GOAL_ICON[k]}</span><span class="act-label">{e(c["goals"][k][0])}</span><span class="act-desc">{e(c["goals"][k][1])}</span></button>'
        for k in GOAL_KEYS)
    g_unit = c["gday"].split("/")[0]
    goal_rows = "\n".join(
        f'                <tr><td><strong>{e(c["goals"][k][0])}</strong> — {e(c["goals"][k][1])}</td><td>{dec(GOAL_RANGE[k][0], lang)}{dash}{dec(GOAL_RANGE[k][1], lang)}</td><td>{round(70 * GOAL_RANGE[k][0])}{dash}{round(70 * GOAL_RANGE[k][1])} {e(g_unit)}</td></tr>'
        for k in GOAL_KEYS)
    food_rows = "\n".join(f"                <tr><td>{e(f)}</td><td>{e(p)}</td><td><strong>{e(g)}</strong></td></tr>" for f, p, g in c["foods"])
    how = "\n".join(f"        <p>{sup(p)}</p>" for p in c["how_p"])
    safe = "\n".join(f"            <li>{sup(x)}</li>" for x in c["safe_items"])
    faqs = "\n".join(
        f'            <div class="faq-item"><div class="faq-q" onclick="toggleFaq(this)">{e(q)} <i class="fas fa-chevron-down faq-icon"></i></div><div class="faq-a">{e(a)}</div></div>'
        for q, a in c["faq"])
    refs_html = "\n".join(f'            <li id="ref{i}"><a href="{h}" target="_blank" rel="noopener">{e(t)}</a></li>' for i, (t, h) in enumerate(refs, 1))
    related = "\n".join(
        f'            <a class="rel-card" href="{h}"><div class="rel-tag">{e(tag)}</div><div class="rel-title">{e(t)}</div></a>'
        for tag, h, t in c["related"])
    lb = bool(c.get("lb"))
    unit_toggle = ('<span class="unit-row"><button type="button" class="unit-btn selected" id="u_kg" onclick="setUnit(\'kg\')">kg</button>'
                   '<button type="button" class="unit-btn" id="u_lb" onclick="setUnit(\'lb\')">lb</button></span>') if lb else ""
    js_strings = json.dumps({
        "err_age": c["err_age"], "err_weight": c["err_weight"], "err_goal": c["err_goal"],
        "note_weight": c["note_weight"], "note_older": c["note_older"], "num": c["num"],
        "ph_kg": c["ph_weight"], "ph_lb": c.get("ph_weight_lb", ""), "lb": lb,
        "g": g_unit, "gkg": c["goal_table"][1], "dash": dash,
    }, ensure_ascii=False)
    ranges_js = json.dumps({k: list(v) for k, v in GOAL_RANGE.items()})
    older_js = json.dumps(list(OLDER_HEALTH))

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
    <link href="{font_link}" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">

    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        html, body {{ overflow-x: hidden; }}
        body {{ font-family: {font_family}, -apple-system, sans-serif; color: #222; background: #f8f5fc; line-height: 1.7; }}
        .navbar {{ background: white; padding: 0 20px; height: 64px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 2px 10px rgba(0,0,0,0.07); position: sticky; top: 0; z-index: 100; }}
        .nav-logo {{ display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; color: #5E35B1; text-decoration: none; }}
        .nav-links {{ display: flex; gap: 20px; }}
        .nav-links a {{ color: #555; text-decoration: none; font-size: 14px; font-weight: 500; }}
        .nav-links a:hover {{ color: #5E35B1; }}
        .hero {{ background: linear-gradient(135deg, #4527A0 0%, #5E35B1 50%, #9575CD 100%); color: white; padding: 56px 20px 90px; text-align: center; position: relative; overflow: hidden; }}
        .hero::after {{ content:''; position:absolute; bottom:-1px; left:0; right:0; height:60px; background:#f8f5fc; clip-path:ellipse(55% 100% at 50% 100%); }}
        .hero-badge {{ display:inline-block; background:rgba(255,255,255,0.2); padding:5px 16px; border-radius:20px; font-size:12px; font-weight:700; margin-bottom:18px; }}
        .hero h1 {{ font-size:clamp(1.8rem,4vw,2.8rem); font-weight:800; line-height:1.2; max-width:680px; margin:0 auto 14px; }}
        .hero p {{ font-size:1.05rem; opacity:0.95; max-width:540px; margin:0 auto; }}
        .container {{ max-width:900px; margin:0 auto; padding:0 20px; }}
        .section {{ padding:44px 0; }}
        .section-title {{ font-size:clamp(1.3rem,3vw,1.8rem); font-weight:800; color:#1a1a2e; margin-bottom:14px; }}
        .section p, .section li {{ color:#444; margin-bottom:12px; }}
        .section ul {{ padding-{side}:22px; }}
        sup a {{ color:#5E35B1; text-decoration:none; font-weight:700; }}
        .calc-card {{ background:white; border-radius:24px; box-shadow:0 8px 40px rgba(94,53,177,0.12); padding:32px; margin:-40px 0 30px; position:relative; z-index:10; }}
        @media(max-width:600px){{ .calc-card{{ padding:22px; }} }}
        .calc-steps {{ display:flex; gap:8px; margin-bottom:26px; }}
        .step-dot {{ flex:1; height:4px; border-radius:4px; background:#e5e7eb; transition:background 0.3s; }}
        .step-dot.active {{ background:#5E35B1; }}
        .step-dot.done {{ background:#B39DDB; }}
        .form-step {{ display:none; }}
        .form-step.active {{ display:block; }}
        .step-title {{ font-size:1.1rem; font-weight:700; color:#1a1a2e; margin-bottom:20px; }}
        .form-grid {{ display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:18px; }}
        @media(max-width:600px){{ .form-grid{{ grid-template-columns:1fr; }} }}
        .form-group label {{ display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:12px; font-weight:700; color:#888; text-transform:uppercase; letter-spacing:0.4px; margin-bottom:8px; min-height:26px; }}
        .form-group input {{ width:100%; padding:12px 16px; border:2px solid #e5e7eb; border-radius:12px; font-size:1rem; font-family:inherit; color:#222; background:white; }}
        .form-group input:focus {{ outline:none; border-color:#5E35B1; }}
        .unit-row {{ display:inline-flex; border:2px solid #e5e7eb; border-radius:10px; overflow:hidden; }}
        .unit-btn {{ border:none; background:white; padding:2px 12px; font-family:inherit; font-weight:700; font-size:12px; color:#777; cursor:pointer; text-transform:none; }}
        .unit-btn.selected {{ background:#ede7f6; color:#4527A0; }}
        .activity-grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:10px; margin-bottom:18px; }}
        .activity-btn {{ padding:14px 10px; border:2px solid #e5e7eb; border-radius:12px; background:white; cursor:pointer; font-family:inherit; text-align:center; }}
        .activity-btn .act-icon {{ font-size:1.5rem; display:block; margin-bottom:6px; }}
        .activity-btn .act-label {{ display:block; font-size:13px; font-weight:700; color:#444; }}
        .activity-btn .act-desc {{ display:block; font-size:11px; color:#999; }}
        .activity-btn.selected {{ border-color:#5E35B1; background:#ede7f6; }}
        .btn-row {{ display:flex; gap:12px; margin-top:8px; }}
        .btn-back {{ padding:14px 22px; border:2px solid #e5e7eb; border-radius:12px; background:white; font-family:inherit; font-weight:700; color:#555; cursor:pointer; }}
        .btn-next {{ flex:1; padding:14px; border:none; border-radius:12px; background:linear-gradient(135deg,#4527A0,#9575CD); color:white; font-family:inherit; font-weight:700; font-size:1rem; cursor:pointer; }}
        .error-msg {{ background:#fef2f2; border-{side}:4px solid #ef4444; padding:10px 14px; border-radius:8px; font-size:0.88rem; color:#dc2626; margin-bottom:14px; display:none; }}
        .error-msg.show {{ display:block; }}
        .big-stat {{ background:#ede7f6; border-radius:18px; padding:22px 16px; text-align:center; margin-bottom:12px; }}
        .big-num {{ font-size:2.6rem; font-weight:800; color:#4527A0; line-height:1.1; }}
        .big-num small {{ font-size:1rem; color:#6a5a8a; font-weight:700; }}
        .big-label {{ font-size:13px; color:#6a5a8a; font-weight:700; margin-top:4px; }}
        .big-factor {{ font-size:12px; color:#8a7aa8; margin-top:6px; }}
        .meal-row {{ display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:6px; }}
        .stat {{ border:2px solid #e3dbf2; border-radius:14px; padding:14px; text-align:center; }}
        .stat-num {{ font-size:1.5rem; font-weight:800; color:#1a1a2e; line-height:1.1; }}
        .stat-label {{ font-size:12px; color:#6a5a8a; font-weight:600; }}
        .result-msg {{ background:#ede7f6; border-radius:12px; padding:14px 16px; font-size:0.88rem; color:#4527A0; margin:16px 0; }}
        .result-msg p {{ margin:0; }}
        .result-msg p + p {{ margin-top:8px; }}
        .app-cta {{ background:linear-gradient(135deg,#4527A0,#9575CD); border-radius:20px; padding:26px; text-align:center; color:white; margin:18px 0; }}
        .app-cta h3 {{ font-size:1.2rem; font-weight:800; margin-bottom:8px; }}
        .app-cta p {{ opacity:0.95; margin-bottom:16px; font-size:0.9rem; }}
        .app-cta .rating {{ margin:12px 0 0; font-size:0.82rem; opacity:0.9; }}
        .store-btns {{ display:flex; gap:12px; justify-content:center; flex-wrap:wrap; }}
        .btn-store {{ display:inline-flex; align-items:center; gap:8px; padding:11px 20px; border-radius:50px; font-weight:700; font-size:0.88rem; text-decoration:none; }}
        .btn-ios {{ background:white; color:#1a1a2e; }}
        .btn-android {{ background:rgba(255,255,255,0.18); color:white; border:2px solid rgba(255,255,255,0.6); }}
        .restart-btn {{ display:inline-flex; align-items:center; gap:8px; padding:12px 22px; border:2px solid #e5e7eb; border-radius:12px; background:white; font-family:inherit; font-weight:600; color:#555; cursor:pointer; }}
        .table-wrap {{ overflow-x:auto; }}
        .ref-table {{ width:100%; border-collapse:collapse; background:white; border-radius:14px; overflow:hidden; box-shadow:0 2px 12px rgba(0,0,0,0.05); margin-top:6px; }}
        .ref-table th {{ background:#1a1a2e; color:white; padding:12px 16px; text-align:start; font-size:12px; font-weight:700; text-transform:uppercase; }}
        .ref-table td {{ padding:11px 16px; font-size:0.9rem; border-bottom:1px solid #f0f0f0; }}
        .note {{ font-size:0.85rem; color:#777; margin-top:12px; }}
        .faq-list {{ display:flex; flex-direction:column; gap:10px; }}
        .faq-item {{ background:white; border-radius:14px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.04); }}
        .faq-q {{ padding:16px 20px; font-weight:700; color:#1a1a2e; cursor:pointer; display:flex; justify-content:space-between; gap:12px; align-items:center; font-size:0.95rem; }}
        .faq-a {{ padding:0 20px; max-height:0; overflow:hidden; transition:max-height 0.3s ease, padding 0.3s; font-size:0.9rem; color:#555; }}
        .faq-a.open {{ max-height:500px; padding:0 20px 16px; }}
        .faq-icon {{ transition:transform 0.3s; color:#5E35B1; font-size:0.85rem; }}
        .faq-icon.open {{ transform:rotate(180deg); }}
        .refs {{ font-size:0.85rem; padding-{side}:20px; }}
        .refs a {{ color:#4527A0; word-break:break-word; }}
        .rel-grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; }}
        .rel-card {{ background:white; border-radius:14px; padding:18px; box-shadow:0 2px 10px rgba(0,0,0,0.06); text-decoration:none; color:inherit; display:block; }}
        .rel-tag {{ font-size:11px; font-weight:700; color:#5E35B1; text-transform:uppercase; margin-bottom:6px; }}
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
        <div class="calc-steps">
            <div class="step-dot active" id="dot1"></div>
            <div class="step-dot" id="dot2"></div>
            <div class="step-dot" id="dot3"></div>
        </div>
        <div class="error-msg" id="errorMsg" role="alert"></div>

        <div class="form-step active" id="step1">
            <div class="step-title">{e(c['s1'])}</div>
            <div class="form-grid">
                <div class="form-group"><label for="weight"><span>{e(c['weight'])}</span>{unit_toggle}</label><input type="number" id="weight" inputmode="decimal" placeholder="{e(c['ph_weight'])}" min="35" max="550"></div>
                <div class="form-group"><label for="age"><span>{e(c['age'])}</span></label><input type="number" id="age" inputmode="numeric" placeholder="{e(c['ph_age'])}" min="18" max="100"></div>
            </div>
            <div class="btn-row"><button class="btn-next" onclick="goStep2()">{e(c['next'])}</button></div>
        </div>

        <div class="form-step" id="step2">
            <div class="step-title">{e(c['s2'])}</div>
            <div class="activity-grid">
{goals}
            </div>
            <div class="btn-row">
                <button class="btn-back" onclick="goStep1()">{e(c['back'])}</button>
                <button class="btn-next" onclick="calculate()"><i class="fas fa-calculator"></i> &nbsp;{e(c['calc'])}</button>
            </div>
        </div>

        <div class="form-step" id="step3">
            <div class="big-stat">
                <div class="big-num"><span id="gRange">—</span> <small>{e(c['gday'])}</small></div>
                <div class="big-label">{e(c['daily'])}</div>
                <div class="big-factor">{e(c['factor'])}: <span id="factor">—</span></div>
            </div>
            <div class="meal-row">
                <div class="stat"><div class="stat-num" id="meal4">—</div><div class="stat-label">{e(c['per_meal'])} · {e(c['meals4'])}</div></div>
                <div class="stat"><div class="stat-num" id="meal3">—</div><div class="stat-label">{e(c['per_meal'])} · {e(c['meals3'])}</div></div>
            </div>
            <div class="result-msg" id="resultMsg"></div>
            <div class="app-cta">
                <h3>{e(c['cta_h'])}</h3>
                <p>{e(c['cta_p'])}</p>
                <div class="store-btns">
                    <a href="/app?src=calc-protein" class="btn-store btn-ios" data-cta="calc-protein"><i class="fab fa-apple"></i> App Store</a>
                    <a href="/app?src=calc-protein" class="btn-store btn-android" data-cta="calc-protein"><i class="fab fa-google-play"></i> Google Play</a>
                </div>{_cal.play_rating_html(lang)}
            </div>
            <button class="restart-btn" onclick="restart()"><i class="fas fa-redo"></i> {e(c['recalc'])}</button>
        </div>
    </div>

    <section class="section">
        <h2 class="section-title">{e(c['how_h'])}</h2>
{how}
        <div class="table-wrap">
        <table class="ref-table">
            <thead><tr><th>{e(c['goal_table'][0])}</th><th>{e(c['goal_table'][1])}</th><th>{e(c['goal_table'][2])}</th></tr></thead>
            <tbody>
{goal_rows}
            </tbody>
        </table>
        </div>
    </section>

    <section class="section" style="padding-top:0">
        <h2 class="section-title">{e(c['food_h'])}</h2>
        <div class="table-wrap">
        <table class="ref-table">
            <thead><tr><th>{e(c['food_table'][0])}</th><th>{e(c['food_table'][1])}</th><th>{e(c['food_table'][2])}</th></tr></thead>
            <tbody>
{food_rows}
            </tbody>
        </table>
        </div>
        <p class="note">{sup(e(c['food_note']))}</p>
    </section>

    <section class="section" style="padding-top:0">
        <h2 class="section-title">{e(c['safe_h'])}</h2>
        <ul>
{safe}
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
const RANGES = {ranges_js};
const OLDER = {older_js};
const LB = 2.20462;
let goal = null, unit = 'kg';
function fmt(n) {{ return Math.round(n).toLocaleString(S.num); }}
function fmtD(n, d) {{ return n.toLocaleString(S.num, {{ minimumFractionDigits: d, maximumFractionDigits: d }}); }}
function showError(msg) {{
    const el = document.getElementById('errorMsg');
    el.textContent = msg; el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 4000);
}}
function setUnit(u) {{
    unit = u;
    document.getElementById('u_kg').classList.toggle('selected', u === 'kg');
    document.getElementById('u_lb').classList.toggle('selected', u === 'lb');
    document.getElementById('weight').placeholder = u === 'lb' ? S.ph_lb : S.ph_kg;
}}
function selectGoal(g) {{
    goal = g;
    Object.keys(RANGES).forEach(k => document.getElementById('goal_' + k).classList.toggle('selected', k === g));
}}
function val(id) {{ return parseFloat(String(document.getElementById(id).value).replace(',', '.')); }}
function kg() {{ const w = val('weight'); return unit === 'lb' ? w / LB : w; }}
function goStep1() {{
    document.getElementById('step2').classList.remove('active');
    document.getElementById('step1').classList.add('active');
    document.getElementById('dot2').classList.remove('active', 'done');
    document.getElementById('dot1').classList.add('active');
}}
function goStep2() {{
    const age = val('age'), w = kg();
    if (!w || w < 35 || w > 250) {{ showError(S.err_weight); return; }}
    if (!age || age < 18 || age > 100) {{ showError(S.err_age); return; }}
    document.getElementById('step1').classList.remove('active');
    document.getElementById('step2').classList.add('active');
    document.getElementById('dot1').classList.remove('active');
    document.getElementById('dot1').classList.add('done');
    document.getElementById('dot2').classList.add('active');
}}
function calculate() {{
    if (!goal) {{ showError(S.err_goal); return; }}
    const age = val('age'), w = kg();
    let [lo, hi] = RANGES[goal], older = false;
    if (age >= 65 && goal === 'health') {{ [lo, hi] = OLDER; older = true; }}   // PROT-AGE (Bauer 2013)
    const gLo = Math.round(w * lo), gHi = Math.round(w * hi), mid = (gLo + gHi) / 2;
    document.getElementById('gRange').textContent = fmt(gLo) + S.dash + fmt(gHi);
    let f = fmtD(lo, 1) + S.dash + fmtD(hi, 1) + ' ' + S.gkg;
    if (S.lb && unit === 'lb') f += ' (' + fmtD(lo / LB, 2) + S.dash + fmtD(hi / LB, 2) + ' g/lb)';
    document.getElementById('factor').textContent = f;
    document.getElementById('meal4').textContent = '≈ ' + fmt(mid / 4) + ' ' + S.g;
    document.getElementById('meal3').textContent = '≈ ' + fmt(mid / 3) + ' ' + S.g;
    const msg = document.getElementById('resultMsg');
    msg.innerHTML = '';
    (older ? [S.note_older, S.note_weight] : [S.note_weight]).forEach(t => {{ const p = document.createElement('p'); p.textContent = t; msg.appendChild(p); }});
    document.getElementById('step2').classList.remove('active');
    document.getElementById('step3').classList.add('active');
    document.getElementById('dot2').classList.remove('active');
    document.getElementById('dot2').classList.add('done');
    document.getElementById('dot3').classList.add('active', 'done');
    window.scrollTo({{ top: 0, behavior: 'smooth' }});
}}
function restart() {{
    goal = null;
    ['age', 'weight'].forEach(id => document.getElementById(id).value = '');
    Object.keys(RANGES).forEach(k => document.getElementById('goal_' + k).classList.remove('selected'));
    document.getElementById('step3').classList.remove('active');
    document.getElementById('step1').classList.add('active');
    document.getElementById('dot1').classList.add('active');
    document.getElementById('dot1').classList.remove('done');
    ['dot2', 'dot3'].forEach(id => document.getElementById(id).classList.remove('active', 'done'));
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
