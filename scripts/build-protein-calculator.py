#!/usr/bin/env python3
"""
Suu — Protein ihtiyacı hesaplayıcı sayfaları (TR / EN / RU / UK)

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
               "footer_home", "footer_priv", "dev", "city", "refs_h", "faq_h", "rel_h", "back", "recalc", "calc"]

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
    food_note="Değerler yaklaşıktır{r8}; paketli ürünlerde etiketi kontrol et. Örnek: 120 g protein; 150 g tavuk göğsü, 2 yumurta, 150 g süzme yoğurt, 200 g mercimek ve bir bardak süt ile toplanabilir.",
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
             ("Araç", "/su-hesaplayici.html", "Kiloya göre günlük su ihtiyacı")],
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
    food_note="Values are approximate{r8}; check the label on packaged foods. Example: 120 g of protein can come from 150 g chicken breast, 2 eggs, 150 g Greek yogurt, 200 g lentils and a glass of milk.",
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
    food_note="Значения приблизительные{r8}; для упакованных продуктов смотрите этикетку. Пример: 120 г белка можно набрать из 150 г куриной грудки, 2 яиц, 150 г творога, 200 г чечевицы и стакана молока.",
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
    food_note="Значення приблизні{r8}; для упакованих продуктів дивись етикетку. Приклад: 120 г білка можна набрати зі 150 г курячої грудки, 2 яєць, 150 г кисломолочного сиру, 200 г сочевиці та склянки молока.",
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
    return s.replace(".", ",") if lang in ("tr", "ru", "uk") else s


def render(lang: str, c: dict) -> str:
    url = f"{BASE}/{c['file']}"
    side = "left"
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
        f'                <tr><td><strong>{e(c["goals"][k][0])}</strong> — {e(c["goals"][k][1])}</td><td>{dec(GOAL_RANGE[k][0], lang)}–{dec(GOAL_RANGE[k][1], lang)}</td><td>{round(70 * GOAL_RANGE[k][0])}–{round(70 * GOAL_RANGE[k][1])} {e(g_unit)}</td></tr>'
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
        "g": g_unit, "gkg": c["goal_table"][1],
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
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300..900&display=swap" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">

    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        html, body {{ overflow-x: hidden; }}
        body {{ font-family: 'Inter', -apple-system, sans-serif; color: #222; background: #f8f5fc; line-height: 1.7; }}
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
                </div>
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
    document.getElementById('gRange').textContent = fmt(gLo) + '–' + fmt(gHi);
    let f = fmtD(lo, 1) + '–' + fmtD(hi, 1) + ' ' + S.gkg;
    if (S.lb && unit === 'lb') f += ' (' + fmtD(lo / LB, 2) + '–' + fmtD(hi / LB, 2) + ' g/lb)';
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
