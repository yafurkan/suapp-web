/* Suu phone tour v2 — coded, looping in-app walkthrough for the hero phone mockup.
   Ana ekran (halkaların ortasında pet) → besin: kamera → "Tabağını inceliyoruz" → sonuç
   (beslenme puanı, enerji dağılımı, fotoğrafta bulunanlar) → "Afiyet olsun!" → egzersiz:
   Antrenman → geri sayım → Metrikler / Hedef / Harita → ana ekran.
   Usage:
     <div id="suu-tour" style="width:300px;aspect-ratio:390/844"></div>
     <script src="/assets/js/suu-phone-tour.js"></script>
     <script>SuuPhoneTour.mount(el, { lang:'tr', plate:'/assets/tour/plate.webp', pet:'/assets/pet/' });</script>
   lang: tr en ar ru de it uk fr es hi (bilinmeyen → en). Ekran dışındayken durur; hareket azaltmada sabit ana ekran. */
(function () {
  var W = 390, H = 844;
  var F = '-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Segoe UI",Roboto,"Noto Sans Devanagari",sans-serif';
  var C = { blue: '#3b82f6', green: '#22c55e', pink: '#f7727f', cyan: '#00a8e8', red: '#f0443a', gray: '#9aa3b8', yellow: '#f3c343', purple: '#8b5cf6', orange: '#f59e0b', lime: '#c6f432', teal: '#14b8a6', gold: '#facc15', hot: '#ec4899' };
  var OUT = 'cubic-bezier(.22,1,.36,1)', IO = 'cubic-bezier(.65,0,.35,1)', SPRING = 'cubic-bezier(.34,1.56,.64,1)';
  var I = {
    drop: '<path d="M12 2.5C12 2.5 5 10.5 5 15a7 7 0 0 0 14 0c0-4.5-7-12.5-7-12.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    user: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3.5"/><path d="M6 19c1.5-3 4-4 6-4s4.5 1 6 4"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="4"/>',
    run: '<circle cx="14.5" cy="4" r="2"/><path d="M7 21l3.5-6 3 2.5V22M5 12l3.5-3.5 4.5 1 2.5 3.5 3 1M10.5 15l2.5-5.5"/>',
    walk: '<circle cx="13" cy="4" r="2"/><path d="M10 21l1.6-6.2 2.4 2.2V21M8.5 12.5l1.7-4h3.6l1.9 4.2M10.8 9.2L9 14"/>',
    bike: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5l4-7h5.5l3.5 7M9.5 9.5l3.5 7M14 5h2.5"/>',
    hike: '<circle cx="11" cy="4" r="2"/><path d="M8 21l1.6-6.2 2.4 2.2V21M6.5 12.5l1.7-4h3.6l1.9 4.2M8.8 9.2L7 14M17.5 9v12"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
    cup: '<path d="M4 9h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M3 21h16"/>',
    paw: '<circle cx="6.5" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="17.5" cy="10" r="2"/><path d="M7.5 17c0-3 2.2-5 4.5-5s4.5 2 4.5 5c0 1.6-1.6 2.5-4.5 2.5S7.5 18.6 7.5 17z"/>',
    share: '<path d="M12 3v11M8 7l4-4 4 4"/><path d="M6 11h-.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.6" cy="9" r="2.6"/><path d="M15.6 14.2c2.6-.2 4.5 1.4 4.9 4.8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.5"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    inf: '<path d="M7 9c-2.8 0-4.5 1.4-4.5 3s1.7 3 4.5 3c3.5 0 6.5-6 10-6 2.8 0 4.5 1.4 4.5 3s-1.7 3-4.5 3c-3.5 0-6.5-6-10-6z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18h6a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7h6"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .2 1.8 1 2.6 2 3 0-3-1-5.5.5-8z"/>',
    flag: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
    map: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1.2"/><circle cx="3.5" cy="12" r="1.2"/><circle cx="3.5" cy="18" r="1.2"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bookmark: '<path d="M6 3.5h12v17l-6-4-6 4z"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3"/>'
  };
  function icon(n, s, c, fill, sw) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + (fill ? c : 'none') + '" stroke="' + (fill ? 'none' : c) + '" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex:none">' + I[n] + '</svg>'; }
  function el(p, css, html, tag) { var e = document.createElement(tag || 'div'); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function abs(x, y, w, h) { return 'position:absolute;left:' + x + 'px;top:' + y + 'px;' + (w != null ? 'width:' + w + 'px;' : '') + (h != null ? 'height:' + h + 'px;' : ''); }
  function eo(p) { return 1 - Math.pow(1 - p, 3); }
  function hms(s) { s = Math.round(s); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(function (v) { return String(v).padStart(2, '0'); }).join(':'); }
  function mss(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

  function seeded(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var COAST = [[0, 840], [260, 790], [520, 770], [820, 715], [960, 720], [1250, 810], [1500, 900]];
  function coastX(y) { for (var i = 1; i < COAST.length; i++) if (y <= COAST[i][0]) { var a = COAST[i - 1], b = COAST[i], k = (y - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return 900; }
  var PARKS = [[185, 300, 515, 615], [555, 880, 705, 1250], [40, 880, 300, 1140], [360, 1130, 520, 1340]];
  function inPark(x, y, pad) { pad = pad || 0; return PARKS.some(function (p) { return x > p[0] - pad && x < p[2] + pad && y > p[1] - pad && y < p[3] + pad; }); }
  var ROUTE = 'M330 780 L330 660 C 330 620, 300 600, 280 570 C 250 520, 260 450, 320 420 C 380 390, 450 400, 480 360 L 540 290 C 580 250, 650 250, 700 300 L 736 400 C 740 520, 690 640, 690 760 C 690 860, 668 930, 680 1000 C 690 1100, 720 1180, 760 1260 L 700 1310 C 650 1330, 600 1300, 590 1250 L 540 1060 C 530 1000, 540 960, 520 900';
  /* Tur metinleri — sitenin 10 dili. Harita etiketleri (parks/sea/road) Android turu da kullanıyor. */
  var MAP_EN = { parks: ['Maçka Park', 'Yıldız Park', 'Abbasağa Park', 'Ihlamur Garden'], sea: 'BOSPHORUS', road: 'Dolmabahçe Ave.' };
  var TXT = {
    tr: { greet: 'Günaydın, Furkan!', water: 'Su', nutrition: 'Beslenme', exercise: 'Egzersiz', min: 'dk', onPace: 'ritimde', nutrSub: 'kahvaltı vakti', mealLogged: 'öğün kaydedildi', exLeft: 'akşama kadar {n} dk', amount: 'Miktar seç',
      hints: ['Dokun ekle · Basılı tut daha fazlası', 'Dokun · fotoğrafla ekle', 'Dokun · içecek seç', 'Dokun · antrenman başlat'], kcalLbl: 'kalori', carbShort: 'Karb', protein: 'Protein', fat: 'Yağ', daily: 'Günlük Özet', home: 'Ana Sayfa', you: 'Sen', lvl: 'Sv',
      addFood: 'Besin ekle', addDrink: 'İçecek ekle', addExercise: 'Egzersiz ekle',
      close: 'Kapat', analyzing: 'Tabağını inceliyoruz', helper: 'Yardımcın: {p}', looking: 'Fotoğrafına bakıyorum...', steps: ['Fotoğrafa bakılıyor', 'Yiyecekler tanınıyor', 'Porsiyonlar ölçülüyor', 'Besin değerleri hesaplanıyor'],
      love: 'Bayıldım! Vücudun sana teşekkür ediyor.', score: 'Beslenme puanı', good: 'İyi', items: '{n} kalem', energy: 'Enerji dağılımı', summary: 'Son derece dengeli, protein ve lif deposu sağlıklı bir kahvaltı tabağı.',
      found: 'Fotoğrafta bulunanlar', done: 'Analiz tamam', story: "Story'de Paylaş", save: 'Kaydet', library: 'Kütüphaneye Kaydet',
      foods: ['Haşlanmış yumurta', 'Çeri domates', 'Salatalık', 'Ispanak', 'Közlenmiş kırmızı biber', 'Örgü peyniri', 'Hindi füme', 'Yeşil zeytin'],
      bon: 'Afiyet olsun!', bonSub: 'Öğünün kaydedildi, birlikte takip ediyoruz',
      work: 'Antrenman', ready: 'Hazır mısın? Bugün birlikte hareket edelim!', buddy: 'Antrenman arkadaşın: {p}', sports: ['Yürüyüş', 'Koşu', 'Bisiklet', 'Doğa Yürüyüşü'], other: 'Diğer sporlar', allSports: 'Tüm sporlar',
      goal: 'Hedef seç', goals: ['Açık', 'Süre', 'Mesafe', 'Kalori'], start: 'Başla', profile: 'Profilim', getReady: 'Hazır ol', skip: 'Atlamak için dokun',
      tabs: ['Metrikler', 'Hedef', 'Bölümler'], activeKcal: 'Aktif kalori', speed: 'Hız', dist: 'Mesafe', time: 'Süre', lap: 'Tur', pause: 'Duraklat', map: 'Harita', letsGo: 'Hadi başlayalım!', section: 'Şu anki bölüm',
      goalFloat: '+{n} ml hedef', dec: ',', parks: ['Maçka Parkı', 'Yıldız Parkı', 'Abbasağa Parkı', 'Ihlamur Bahçesi'], sea: 'BOĞAZİÇİ', road: 'Dolmabahçe Cd.' },
    en: { greet: 'Good morning, Furkan!', water: 'Water', nutrition: 'Nutrition', exercise: 'Exercise', min: 'min', onPace: 'on pace', nutrSub: 'breakfast time', mealLogged: 'meal logged', exLeft: '{n} min to go today', amount: 'Choose amount',
      hints: ['Tap to add · Hold for more', 'Tap · add with a photo', 'Tap · pick a drink', 'Tap · start a workout'], kcalLbl: 'kcal', carbShort: 'Carbs', protein: 'Protein', fat: 'Fat', daily: 'Daily Summary', home: 'Home', you: 'You', lvl: 'Lv',
      addFood: 'Add food', addDrink: 'Add drink', addExercise: 'Add workout',
      close: 'Close', analyzing: 'Analysing your plate', helper: 'Your helper: {p}', looking: "I'm looking at your photo...", steps: ['Looking at the photo', 'Recognising foods', 'Measuring portions', 'Calculating nutrients'],
      love: 'Love it! Your body says thank you.', score: 'Nutrition score', good: 'Good', items: '{n} items', energy: 'Energy split', summary: 'Very balanced — a healthy breakfast plate packed with protein and fibre.',
      found: 'Found in the photo', done: 'Analysis done', story: 'Share to Story', save: 'Save', library: 'Save to Library',
      foods: ['Boiled egg', 'Cherry tomatoes', 'Cucumber', 'Spinach', 'Roasted red pepper', 'String cheese', 'Smoked turkey', 'Green olives'],
      bon: 'Enjoy your meal!', bonSub: "Meal saved — we're tracking it together",
      work: 'Workout', ready: "Ready? Let's move together today!", buddy: 'Workout buddy: {p}', sports: ['Walk', 'Run', 'Cycling', 'Hiking'], other: 'Other sports', allSports: 'All sports',
      goal: 'Set a goal', goals: ['Open', 'Time', 'Distance', 'Calories'], start: 'Start', profile: 'Profile', getReady: 'Get ready', skip: 'Tap to skip',
      tabs: ['Metrics', 'Goal', 'Splits'], activeKcal: 'Active calories', speed: 'Speed', dist: 'Distance', time: 'Time', lap: 'Lap', pause: 'Pause', map: 'Map', letsGo: "Let's go!", section: 'Current split',
      goalFloat: '+{n} ml goal', dec: '.' },
    de: { greet: 'Guten Morgen, Furkan!', water: 'Wasser', nutrition: 'Ernährung', exercise: 'Training', min: 'Min', onPace: 'im Plan', nutrSub: 'Frühstückszeit', mealLogged: 'Mahlzeit erfasst', exLeft: 'noch {n} Min heute', amount: 'Menge wählen',
      hints: ['Tippen zum Hinzufügen · Halten für mehr', 'Tippen · per Foto hinzufügen', 'Tippen · Getränk wählen', 'Tippen · Training starten'], kcalLbl: 'kcal', carbShort: 'KH', protein: 'Eiweiß', fat: 'Fett', daily: 'Tagesübersicht', home: 'Start', you: 'Du', lvl: 'Lv',
      addFood: 'Essen hinzufügen', addDrink: 'Getränk hinzufügen', addExercise: 'Training hinzufügen',
      close: 'Schließen', analyzing: 'Wir prüfen deinen Teller', helper: 'Dein Helfer: {p}', looking: 'Ich schaue mir dein Foto an...', steps: ['Foto wird geprüft', 'Lebensmittel werden erkannt', 'Portionen werden gemessen', 'Nährwerte werden berechnet'],
      love: 'Klasse! Dein Körper sagt Danke.', score: 'Ernährungs-Score', good: 'Gut', items: '{n} Positionen', energy: 'Energieverteilung', summary: 'Sehr ausgewogen – ein gesunder Frühstücksteller voller Eiweiß und Ballaststoffe.',
      found: 'Im Foto erkannt', done: 'Analyse fertig', story: 'In Story teilen', save: 'Speichern', library: 'In Bibliothek speichern',
      foods: ['Gekochtes Ei', 'Kirschtomaten', 'Gurke', 'Spinat', 'Geröstete Paprika', 'Fadenkäse', 'Geräucherte Pute', 'Grüne Oliven'],
      bon: 'Guten Appetit!', bonSub: 'Mahlzeit gespeichert – wir behalten sie gemeinsam im Blick',
      work: 'Training', ready: 'Bereit? Lass uns heute gemeinsam bewegen!', buddy: 'Trainingspartner: {p}', sports: ['Gehen', 'Laufen', 'Radfahren', 'Wandern'], other: 'Weitere Sportarten', allSports: 'Alle Sportarten',
      goal: 'Ziel wählen', goals: ['Offen', 'Zeit', 'Strecke', 'Kalorien'], start: 'Start', profile: 'Profil', getReady: 'Mach dich bereit', skip: 'Tippen zum Überspringen',
      tabs: ['Werte', 'Ziel', 'Abschnitte'], activeKcal: 'Aktive Kalorien', speed: 'Tempo', dist: 'Strecke', time: 'Zeit', lap: 'Runde', pause: 'Pause', map: 'Karte', letsGo: 'Los geht’s!', section: 'Aktueller Abschnitt',
      goalFloat: '+{n} ml Ziel', dec: ',' },
    it: { greet: 'Buongiorno, Furkan!', water: 'Acqua', nutrition: 'Alimentazione', exercise: 'Esercizio', min: 'min', onPace: 'in linea', nutrSub: 'ora di colazione', mealLogged: 'pasto registrato', exLeft: '{n} min entro sera', amount: 'Scegli quantità',
      hints: ['Tocca per aggiungere · Tieni premuto per altro', 'Tocca · aggiungi con una foto', 'Tocca · scegli una bevanda', 'Tocca · avvia un allenamento'], kcalLbl: 'kcal', carbShort: 'Carbo', protein: 'Proteine', fat: 'Grassi', daily: 'Riepilogo del giorno', home: 'Home', you: 'Tu', lvl: 'Lv',
      addFood: 'Aggiungi cibo', addDrink: 'Aggiungi bevanda', addExercise: 'Aggiungi esercizio',
      close: 'Chiudi', analyzing: 'Stiamo analizzando il piatto', helper: 'Il tuo aiutante: {p}', looking: 'Sto guardando la tua foto...', steps: ['Analisi della foto', 'Riconoscimento degli alimenti', 'Misurazione delle porzioni', 'Calcolo dei nutrienti'],
      love: 'Adoro! Il tuo corpo ti ringrazia.', score: 'Punteggio nutrizionale', good: 'Buono', items: '{n} elementi', energy: 'Ripartizione energetica', summary: 'Molto equilibrato: un piatto da colazione sano, ricco di proteine e fibre.',
      found: 'Trovati nella foto', done: 'Analisi completata', story: 'Nella Storia', save: 'Salva', library: 'Salva in libreria',
      foods: ['Uovo sodo', 'Pomodorini', 'Cetriolo', 'Spinaci', 'Peperone arrostito', 'Formaggio a treccia', 'Tacchino affumicato', 'Olive verdi'],
      bon: 'Buon appetito!', bonSub: 'Pasto salvato, lo seguiamo insieme',
      work: 'Allenamento', ready: 'Pronti? Oggi ci muoviamo insieme!', buddy: 'Compagno di allenamento: {p}', sports: ['Camminata', 'Corsa', 'Bici', 'Escursione'], other: 'Altri sport', allSports: 'Tutti gli sport',
      goal: 'Scegli un obiettivo', goals: ['Libero', 'Tempo', 'Distanza', 'Calorie'], start: 'Inizia', profile: 'Profilo', getReady: 'Preparati', skip: 'Tocca per saltare',
      tabs: ['Metriche', 'Obiettivo', 'Parziali'], activeKcal: 'Calorie attive', speed: 'Velocità', dist: 'Distanza', time: 'Tempo', lap: 'Giro', pause: 'Pausa', map: 'Mappa', letsGo: 'Iniziamo!', section: 'Parziale attuale',
      goalFloat: '+{n} ml obiettivo', dec: ',' },
    ru: { greet: 'Доброе утро, Furkan!', water: 'Вода', nutrition: 'Питание', exercise: 'Активность', min: 'мин', onPace: 'в ритме', nutrSub: 'время завтрака', mealLogged: 'приём пищи записан', exLeft: 'до вечера {n} мин', amount: 'Выбрать объём',
      hints: ['Нажмите — добавить · Удерживайте — больше', 'Нажмите · добавить по фото', 'Нажмите · выбрать напиток', 'Нажмите · начать тренировку'], kcalLbl: 'ккал', carbShort: 'Углев.', protein: 'Белки', fat: 'Жиры', daily: 'Итоги дня', home: 'Главная', you: 'Вы', lvl: 'Ур.',
      addFood: 'Добавить еду', addDrink: 'Добавить напиток', addExercise: 'Добавить тренировку',
      close: 'Закрыть', analyzing: 'Изучаем вашу тарелку', helper: 'Ваш помощник: {p}', looking: 'Смотрю на ваше фото...', steps: ['Изучаем фото', 'Распознаём продукты', 'Оцениваем порции', 'Считаем пищевую ценность'],
      love: 'Обожаю! Ваше тело говорит спасибо.', score: 'Оценка питания', good: 'Хорошо', items: '{n} позиций', energy: 'Распределение энергии', summary: 'Очень сбалансированно: полезный завтрак, богатый белком и клетчаткой.',
      found: 'Найдено на фото', done: 'Анализ готов', story: 'В Stories', save: 'Сохранить', library: 'Сохранить в библиотеку',
      foods: ['Варёное яйцо', 'Томаты черри', 'Огурец', 'Шпинат', 'Печёный перец', 'Сыр косичка', 'Копчёная индейка', 'Зелёные оливки'],
      bon: 'Приятного аппетита!', bonSub: 'Приём пищи сохранён — следим вместе',
      work: 'Тренировка', ready: 'Готовы? Сегодня двигаемся вместе!', buddy: 'Партнёр по тренировке: {p}', sports: ['Ходьба', 'Бег', 'Велосипед', 'Поход'], other: 'Другие виды спорта', allSports: 'Все виды',
      goal: 'Выберите цель', goals: ['Без цели', 'Время', 'Дистанция', 'Калории'], start: 'Старт', profile: 'Профиль', getReady: 'Приготовьтесь', skip: 'Нажмите, чтобы пропустить',
      tabs: ['Метрики', 'Цель', 'Отрезки'], activeKcal: 'Активные калории', speed: 'Скорость', dist: 'Дистанция', time: 'Время', lap: 'Круг', pause: 'Пауза', map: 'Карта', letsGo: 'Поехали!', section: 'Текущий отрезок',
      goalFloat: '+{n} мл к цели', dec: ',' },
    uk: { greet: 'Доброго ранку, Furkan!', water: 'Вода', nutrition: 'Харчування', exercise: 'Активність', min: 'хв', onPace: 'у ритмі', nutrSub: 'час сніданку', mealLogged: 'прийом їжі записано', exLeft: 'до вечора {n} хв', amount: 'Вибрати обсяг',
      hints: ['Торкнись — додати · Утримуй — більше', 'Торкнись · додати за фото', 'Торкнись · вибрати напій', 'Торкнись · почати тренування'], kcalLbl: 'ккал', carbShort: 'Вугл.', protein: 'Білки', fat: 'Жири', daily: 'Підсумок дня', home: 'Головна', you: 'Ти', lvl: 'Рів.',
      addFood: 'Додати їжу', addDrink: 'Додати напій', addExercise: 'Додати тренування',
      close: 'Закрити', analyzing: 'Розглядаємо твою тарілку', helper: 'Твій помічник: {p}', looking: 'Дивлюся на твоє фото...', steps: ['Розглядаємо фото', 'Розпізнаємо продукти', 'Оцінюємо порції', 'Рахуємо поживну цінність'],
      love: 'Обожнюю! Твоє тіло каже дякую.', score: 'Оцінка харчування', good: 'Добре', items: '{n} позицій', energy: 'Розподіл енергії', summary: 'Дуже збалансовано: корисна тарілка на сніданок, багата на білок і клітковину.',
      found: 'Знайдено на фото', done: 'Аналіз готовий', story: 'У Stories', save: 'Зберегти', library: 'Зберегти в бібліотеку',
      foods: ['Варене яйце', 'Томати черрі', 'Огірок', 'Шпинат', 'Печений перець', 'Сир-косичка', 'Копчена індичка', 'Зелені оливки'],
      bon: 'Смачного!', bonSub: 'Прийом їжі збережено — стежимо разом',
      work: 'Тренування', ready: 'Починаємо? Сьогодні рухаємося разом!', buddy: 'Партнер по тренуванню: {p}', sports: ['Ходьба', 'Біг', 'Велосипед', 'Похід'], other: 'Інші види спорту', allSports: 'Усі види',
      goal: 'Обери ціль', goals: ['Без цілі', 'Час', 'Відстань', 'Калорії'], start: 'Старт', profile: 'Профіль', getReady: 'Приготуйся', skip: 'Торкнись, щоб пропустити',
      tabs: ['Метрики', 'Ціль', 'Відрізки'], activeKcal: 'Активні калорії', speed: 'Швидкість', dist: 'Відстань', time: 'Час', lap: 'Коло', pause: 'Пауза', map: 'Мапа', letsGo: 'Поїхали!', section: 'Поточний відрізок',
      goalFloat: '+{n} мл до цілі', dec: ',' },
    fr: { greet: 'Bonjour, Furkan !', water: 'Eau', nutrition: 'Nutrition', exercise: 'Activité', min: 'min', onPace: 'dans le rythme', nutrSub: 'heure du petit-déj', mealLogged: 'repas enregistré', exLeft: "{n} min d'ici ce soir", amount: 'Choisir la quantité',
      hints: ['Touche pour ajouter · Maintiens pour plus', 'Touche · ajouter par photo', 'Touche · choisir une boisson', 'Touche · lancer une séance'], kcalLbl: 'kcal', carbShort: 'Glucides', protein: 'Protéines', fat: 'Lipides', daily: 'Résumé du jour', home: 'Accueil', you: 'Toi', lvl: 'Niv.',
      addFood: 'Ajouter un repas', addDrink: 'Ajouter une boisson', addExercise: 'Ajouter une séance',
      close: 'Fermer', analyzing: 'On analyse ton assiette', helper: 'Ton assistant : {p}', looking: 'Je regarde ta photo...', steps: ['Analyse de la photo', 'Reconnaissance des aliments', 'Mesure des portions', 'Calcul des nutriments'],
      love: "J'adore ! Ton corps te dit merci.", score: 'Score nutrition', good: 'Bon', items: '{n} éléments', energy: "Répartition de l'énergie", summary: 'Très équilibrée : une assiette de petit-déjeuner saine, riche en protéines et en fibres.',
      found: 'Trouvé sur la photo', done: 'Analyse terminée', story: 'Partager en story', save: 'Enregistrer', library: 'Enregistrer dans la bibliothèque',
      foods: ['Œuf dur', 'Tomates cerises', 'Concombre', 'Épinards', 'Poivron rouge grillé', 'Fromage tressé', 'Dinde fumée', 'Olives vertes'],
      bon: 'Bon appétit !', bonSub: 'Repas enregistré, on le suit ensemble',
      work: 'Séance', ready: "C'est parti ? Aujourd'hui, on bouge ensemble !", buddy: 'Partenaire de séance : {p}', sports: ['Marche', 'Course', 'Vélo', 'Randonnée'], other: 'Autres sports', allSports: 'Tous les sports',
      goal: 'Choisir un objectif', goals: ['Libre', 'Durée', 'Distance', 'Calories'], start: 'Démarrer', profile: 'Profil', getReady: 'Prépare-toi', skip: 'Touche pour passer',
      tabs: ['Mesures', 'Objectif', 'Sections'], activeKcal: 'Calories actives', speed: 'Vitesse', dist: 'Distance', time: 'Durée', lap: 'Tour', pause: 'Pause', map: 'Carte', letsGo: "C'est parti !", section: 'Section en cours',
      goalFloat: '+{n} ml objectif', dec: ',' },
    es: { greet: '¡Buenos días, Furkan!', water: 'Agua', nutrition: 'Nutrición', exercise: 'Ejercicio', min: 'min', onPace: 'a buen ritmo', nutrSub: 'hora del desayuno', mealLogged: 'comida registrada', exLeft: 'quedan {n} min hoy', amount: 'Elegir cantidad',
      hints: ['Toca para añadir · Mantén para más', 'Toca · añadir con una foto', 'Toca · elegir una bebida', 'Toca · empezar un entreno'], kcalLbl: 'kcal', carbShort: 'Carbos', protein: 'Proteína', fat: 'Grasa', daily: 'Resumen diario', home: 'Inicio', you: 'Tú', lvl: 'Nv',
      addFood: 'Añadir comida', addDrink: 'Añadir bebida', addExercise: 'Añadir ejercicio',
      close: 'Cerrar', analyzing: 'Estamos analizando tu plato', helper: 'Tu ayudante: {p}', looking: 'Estoy mirando tu foto...', steps: ['Revisando la foto', 'Reconociendo alimentos', 'Midiendo porciones', 'Calculando nutrientes'],
      love: '¡Me encanta! Tu cuerpo te da las gracias.', score: 'Puntuación nutricional', good: 'Buena', items: '{n} elementos', energy: 'Reparto de energía', summary: 'Muy equilibrado: un desayuno sano, lleno de proteína y fibra.',
      found: 'Encontrado en la foto', done: 'Análisis listo', story: 'A tu historia', save: 'Guardar', library: 'Guardar en la biblioteca',
      foods: ['Huevo duro', 'Tomates cherry', 'Pepino', 'Espinacas', 'Pimiento asado', 'Queso trenzado', 'Pavo ahumado', 'Aceitunas verdes'],
      bon: '¡Buen provecho!', bonSub: 'Comida guardada, la seguimos juntos',
      work: 'Entrenamiento', ready: '¿Empezamos? ¡Hoy nos movemos juntos!', buddy: 'Compañero de entreno: {p}', sports: ['Caminata', 'Carrera', 'Ciclismo', 'Senderismo'], other: 'Otros deportes', allSports: 'Todos los deportes',
      goal: 'Elige un objetivo', goals: ['Libre', 'Tiempo', 'Distancia', 'Calorías'], start: 'Empezar', profile: 'Perfil', getReady: 'Prepárate', skip: 'Toca para saltar',
      tabs: ['Métricas', 'Objetivo', 'Tramos'], activeKcal: 'Calorías activas', speed: 'Velocidad', dist: 'Distancia', time: 'Tiempo', lap: 'Vuelta', pause: 'Pausa', map: 'Mapa', letsGo: '¡Vamos!', section: 'Tramo actual',
      goalFloat: '+{n} ml objetivo', dec: ',' },
    ar: { greet: 'صباح الخير، Furkan!', water: 'الماء', nutrition: 'التغذية', exercise: 'التمارين', min: 'د', onPace: 'على المسار', nutrSub: 'وقت الفطور', mealLogged: 'تم تسجيل الوجبة', exLeft: 'بقي {n} د حتى المساء', amount: 'اختر الكمية',
      hints: ['اضغط للإضافة · اضغط مطولًا للمزيد', 'اضغط · أضف بالصورة', 'اضغط · اختر مشروبًا', 'اضغط · ابدأ تمرينًا'], kcalLbl: 'سعرة', carbShort: 'كارب', protein: 'بروتين', fat: 'دهون', daily: 'ملخص اليوم', home: 'الرئيسية', you: 'أنت', lvl: 'مس',
      addFood: 'أضف طعامًا', addDrink: 'أضف مشروبًا', addExercise: 'أضف تمرينًا',
      close: 'إغلاق', analyzing: 'نفحص طبقك', helper: 'مساعدك: {p}', looking: 'أنظر إلى صورتك...', steps: ['فحص الصورة', 'التعرّف على الأطعمة', 'قياس الحصص', 'حساب القيم الغذائية'],
      love: 'أحببته! جسمك يشكرك.', score: 'تقييم التغذية', good: 'جيد', items: '{n} عناصر', energy: 'توزيع الطاقة', summary: 'متوازن جدًا: طبق فطور صحي غني بالبروتين والألياف.',
      found: 'ما وُجد في الصورة', done: 'اكتمل التحليل', story: 'شارك في القصة', save: 'حفظ', library: 'احفظ في المكتبة',
      foods: ['بيض مسلوق', 'طماطم كرزية', 'خيار', 'سبانخ', 'فلفل أحمر مشوي', 'جبن مجدول', 'ديك رومي مدخن', 'زيتون أخضر'],
      bon: 'بالهناء والشفاء!', bonSub: 'تم حفظ وجبتك، نتابعها معًا',
      work: 'التمرين', ready: 'مستعد؟ لنتحرك معًا اليوم!', buddy: 'رفيق التمرين: {p}', sports: ['مشي', 'جري', 'دراجة', 'مشي جبلي'], other: 'رياضات أخرى', allSports: 'كل الرياضات',
      goal: 'اختر هدفًا', goals: ['مفتوح', 'الوقت', 'المسافة', 'السعرات'], start: 'ابدأ', profile: 'ملفي', getReady: 'استعد', skip: 'اضغط للتخطي',
      tabs: ['المقاييس', 'الهدف', 'المقاطع'], activeKcal: 'السعرات النشطة', speed: 'السرعة', dist: 'المسافة', time: 'المدة', lap: 'لفة', pause: 'إيقاف مؤقت', map: 'الخريطة', letsGo: 'هيا بنا!', section: 'المقطع الحالي',
      goalFloat: '+{n} مل للهدف', dec: '.' },
    hi: { greet: 'सुप्रभात, Furkan!', water: 'पानी', nutrition: 'पोषण', exercise: 'व्यायाम', min: 'मिनट', onPace: 'सही रफ़्तार पर', nutrSub: 'नाश्ते का समय', mealLogged: 'भोजन दर्ज हुआ', exLeft: 'शाम तक {n} मिनट', amount: 'मात्रा चुनें',
      hints: ['टैप करें · ज़्यादा के लिए दबाए रखें', 'टैप · फ़ोटो से जोड़ें', 'टैप · ड्रिंक चुनें', 'टैप · वर्कआउट शुरू करें'], kcalLbl: 'kcal', carbShort: 'कार्ब', protein: 'प्रोटीन', fat: 'वसा', daily: 'दिन का सारांश', home: 'होम', you: 'आप', lvl: 'Lv',
      addFood: 'खाना जोड़ें', addDrink: 'ड्रिंक जोड़ें', addExercise: 'वर्कआउट जोड़ें',
      close: 'बंद करें', analyzing: 'हम आपकी प्लेट देख रहे हैं', helper: 'आपका साथी: {p}', looking: 'आपकी फ़ोटो देख रहा हूँ...', steps: ['फ़ोटो देखी जा रही है', 'खाने पहचाने जा रहे हैं', 'हिस्से मापे जा रहे हैं', 'पोषण की गणना हो रही है'],
      love: 'बहुत बढ़िया! आपका शरीर धन्यवाद कहता है।', score: 'पोषण स्कोर', good: 'अच्छा', items: '{n} चीज़ें', energy: 'ऊर्जा का बँटवारा', summary: 'बहुत संतुलित — प्रोटीन और फ़ाइबर से भरपूर सेहतमंद नाश्ते की प्लेट।',
      found: 'फ़ोटो में मिला', done: 'विश्लेषण पूरा', story: 'स्टोरी में शेयर करें', save: 'सेव करें', library: 'लाइब्रेरी में सेव करें',
      foods: ['उबला अंडा', 'चेरी टमाटर', 'खीरा', 'पालक', 'भुनी लाल मिर्च', 'स्ट्रिंग चीज़', 'स्मोक्ड टर्की', 'हरे जैतून'],
      bon: 'भोजन का आनंद लें!', bonSub: 'आपका भोजन सेव हो गया, हम साथ में ट्रैक कर रहे हैं',
      work: 'वर्कआउट', ready: 'तैयार हैं? आज साथ में चलते हैं!', buddy: 'वर्कआउट साथी: {p}', sports: ['पैदल चलना', 'दौड़', 'साइकिलिंग', 'हाइकिंग'], other: 'दूसरे खेल', allSports: 'सभी खेल',
      goal: 'लक्ष्य चुनें', goals: ['खुला', 'समय', 'दूरी', 'कैलोरी'], start: 'शुरू करें', profile: 'प्रोफ़ाइल', getReady: 'तैयार हो जाइए', skip: 'छोड़ने के लिए टैप करें',
      tabs: ['मेट्रिक्स', 'लक्ष्य', 'हिस्से'], activeKcal: 'सक्रिय कैलोरी', speed: 'गति', dist: 'दूरी', time: 'समय', lap: 'लैप', pause: 'रोकें', map: 'मैप', letsGo: 'चलिए शुरू करते हैं!', section: 'मौजूदा हिस्सा',
      goalFloat: '+{n} ml लक्ष्य', dec: '.' }
  };
  Object.keys(TXT).forEach(function (k) { if (!TXT[k].parks) { TXT[k].parks = MAP_EN.parks; TXT[k].sea = MAP_EN.sea; TXT[k].road = MAP_EN.road; } });

  function streetMap(p, T) {
    var layer = el(p, 'position:absolute;inset:0;overflow:hidden;opacity:0;background:#232937;');
    var world = el(layer, 'position:absolute;left:0;top:0;width:1200px;height:1500px;transform-origin:0 0;will-change:transform;');
    var r = seeded(11), x, y, i, s = '<svg width="1200" height="1500" viewBox="0 0 1200 1500" style="display:block;overflow:visible;font-family:' + F + '">';
    s += '<defs><radialGradient id="suuCone" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#3aa0ff" stop-opacity=".55"/><stop offset="1" stop-color="#3aa0ff" stop-opacity="0"/></radialGradient></defs>';
    var VX = [], HY = [];
    for (x = 98; x < 1200; x += 116) VX.push(x);
    for (y = 97; y < 1500; y += 104) HY.push(y);
    VX.forEach(function (vx) { s += '<path d="M' + vx + ' 0V1500" stroke="#3a4152" stroke-width="10"/>'; });
    HY.forEach(function (hy) { s += '<path d="M0 ' + hy + 'H1200" stroke="#3a4152" stroke-width="10"/>'; });
    var green = [];
    for (x = -18; x < 1200; x += 116) for (y = -12; y < 1500; y += 104) {
      var bx = x + 6, by = y + 5, bw = 100, bh = 88;
      if (bx + bw > coastX(by + bh / 2) - 58 || inPark(bx + bw / 2, by + bh / 2, 40)) continue;
      var t = r();
      s += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="8" fill="#2b3140"/>';
      if (t < .3) {
        s += '<rect x="' + (bx + 6) + '" y="' + (by + 6) + '" width="' + (bw - 12) + '" height="' + (bh - 12) + '" rx="10" fill="#22402f"/>';
        s += '<path d="M' + (bx + 14) + ' ' + (by + bh / 2) + ' C ' + (bx + 40) + ' ' + (by + 12) + ', ' + (bx + 60) + ' ' + (by + bh - 12) + ', ' + (bx + bw - 14) + ' ' + (by + bh / 2) + '" fill="none" stroke="#3a6a50" stroke-width="2.5" stroke-dasharray="5 5"/>';
        green.push([bx + 6, by + 6, bx + bw - 6, by + bh - 6, 5]);
      } else if (t < .55) {
        s += '<rect x="' + (bx + 6) + '" y="' + (by + 6) + '" width="' + (bw - 12) + '" height="' + (bh - 12) + '" rx="5" fill="#353c4e"/>';
        s += '<rect x="' + (bx + 24) + '" y="' + (by + 22) + '" width="' + (bw - 48) + '" height="' + (bh - 44) + '" rx="8" fill="#22402f"/>';
        green.push([bx + 24, by + 22, bx + bw - 24, by + bh - 22, 2]);
      } else {
        var cols = 2 + (r() > .5 ? 1 : 0), cw = (bw - 12 - (cols - 1) * 5) / cols;
        for (var c = 0; c < cols; c++) {
          var hh = (bh - 17) / 2;
          for (var rr = 0; rr < 2; rr++) {
            if (r() < .22) { s += '<rect x="' + (bx + 6 + c * (cw + 5)).toFixed(1) + '" y="' + (by + 6 + rr * (hh + 5)).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="4" fill="#24402f"/>'; green.push([bx + 6 + c * (cw + 5), by + 6 + rr * (hh + 5), bx + 6 + c * (cw + 5) + cw, by + 6 + rr * (hh + 5) + hh, 1]); continue; }
            var sh = r() > .5 ? '#363d50' : '#323849';
            s += '<rect x="' + (bx + 6 + c * (cw + 5)).toFixed(1) + '" y="' + (by + 6 + rr * (hh + 5)).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="3" fill="' + sh + '"/>';
          }
        }
      }
    }
    s += '<path d="M200 330 Q 340 296 500 340 L 512 592 Q 360 624 188 602 Z" fill="#23402f"/>';
    s += '<path d="M560 900 Q 640 878 692 908 L 702 1232 Q 620 1254 558 1222 Z" fill="#23402f"/>';
    s += '<path d="M48 890 Q 170 866 296 896 L 292 1136 Q 160 1150 44 1130 Z" fill="#23402f"/><ellipse cx="170" cy="1010" rx="56" ry="30" fill="#1b2a52"/><ellipse cx="170" cy="1010" rx="56" ry="30" fill="none" stroke="#2a3d6e" stroke-width="3"/>';
    s += '<path d="M366 1138 Q 440 1124 516 1140 L 514 1334 Q 440 1346 362 1330 Z" fill="#23402f"/>';
    s += '<path d="M215 560 C 280 520, 250 440, 330 410 S 470 380, 495 350" fill="none" stroke="#3a6a50" stroke-width="3" stroke-dasharray="6 6"/>';
    s += '<path d="M572 1200 C 610 1120, 600 1000, 660 920" fill="none" stroke="#3a6a50" stroke-width="3" stroke-dasharray="6 6"/>';
    s += '<path d="M790 0 C 750 200, 712 380, 722 520 S 652 820, 672 960 S 752 1250, 852 1500" fill="none" stroke="#4b5468" stroke-width="14"/>';
    s += '<path id="suuCoastRd" d="M790 0 C 750 200, 712 380, 722 520 S 652 820, 672 960 S 752 1250, 852 1500" fill="none" stroke="#5a6377" stroke-width="2" stroke-dasharray="10 12"/>';
    s += '<path d="M840 0 C 800 200, 760 380, 770 520 S 700 820, 720 960 S 800 1250, 900 1500 L1200 1500 L1200 0 Z" fill="#1b2a52"/>';
    s += '<path d="M840 0 C 800 200, 760 380, 770 520 S 700 820, 720 960 S 800 1250, 900 1500" fill="none" stroke="#2a3d6e" stroke-width="4"/>';
    s += '<g data-waves>';
    for (i = 0; i < 22; i++) { y = 40 + i * 66 + r() * 20; x = coastX(y) + 50 + r() * (330 - (coastX(y) - 700)); s += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' q 10 -6 20 0 t 20 0 t 20 0 t 20 0" fill="none" stroke="#6f8fdc" stroke-opacity=".28" stroke-width="2" stroke-linecap="round" stroke-dasharray="26 34"/>'; }
    s += '</g>';
    s += '<g data-trees>';
    function trees(n, box) { for (var k = 0; k < n; k++) { var tx, ty, tries = 0; do { tx = box[0] + 18 + r() * (box[2] - box[0] - 36); ty = box[1] + 22 + r() * (box[3] - box[1] - 44); tries++; } while (tries < 5 && Math.abs(ty - 480) < 12); var tr = 6 + r() * 6; s += '<g transform="translate(' + tx.toFixed(0) + ' ' + ty.toFixed(0) + ')"><g class="suuT" style="transform-box:fill-box;transform-origin:center"><circle r="' + tr.toFixed(1) + '" fill="#2d5a41"/><circle cx="' + (-tr * .3).toFixed(1) + '" cy="' + (-tr * .3).toFixed(1) + '" r="' + (tr * .55).toFixed(1) + '" fill="#3c7556"/></g></g>'; } }
    trees(34, PARKS[0]); trees(20, PARKS[1]); trees(16, PARKS[2]); trees(12, PARKS[3]);
    green.forEach(function (g) { var n = g[4]; for (var k = 0; k < n; k++) { var tx = g[0] + 8 + r() * (g[2] - g[0] - 16), ty = g[1] + 8 + r() * (g[3] - g[1] - 16), tr = 4 + r() * 4; s += '<g transform="translate(' + tx.toFixed(0) + ' ' + ty.toFixed(0) + ')"><g class="suuT" style="transform-box:fill-box;transform-origin:center"><circle r="' + tr.toFixed(1) + '" fill="#2d5a41"/><circle cx="' + (-tr * .3).toFixed(1) + '" cy="' + (-tr * .3).toFixed(1) + '" r="' + (tr * .55).toFixed(1) + '" fill="#3c7556"/></g></g>'; } });
    for (y = 20; y < 1500; y += 34) { x = coastX(y) - 66; s += '<circle cx="' + x.toFixed(0) + '" cy="' + y + '" r="5" fill="#2d5a41"/>'; }
    s += '</g>';
    s += '<g data-ferry style="transform-box:fill-box"><path d="M-8 30 L-4 60 M8 30 L4 60" stroke="#8fb0ff" stroke-opacity=".35" stroke-width="2"/><path d="M-9 -16 L9 -16 L9 22 L0 30 L-9 22 Z" fill="#d9dee8"/><rect x="-5" y="-8" width="10" height="14" rx="2" fill="#9aa6bf"/></g>';
    function lab(x, y, t, c, sz, rot, ls) { return '<text x="' + x + '" y="' + y + '" fill="' + c + '" font-size="' + sz + '" font-weight="700" letter-spacing="' + (ls || 1.5) + '" text-anchor="middle"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '>' + t + '</text>'; }
    s += lab(345, 478, T.parks[0], '#7cc49a', 14, 0, .3) + lab(630, 1070, T.parks[1], '#7cc49a', 13, -84, .3);
    s += lab(1010, 720, T.sea, '#5b7fc7', 18, -78, 8) + lab(130, 210, 'NİŞANTAŞI', '#8a93a8', 12, 0, 2.5) + lab(170, 1070, T.parks[2], '#7cc49a', 13, 0, .3) + lab(440, 1240, T.parks[3], '#7cc49a', 12, 0, .3) + lab(470, 800, 'BEŞİKTAŞ', '#8a93a8', 13, 0, 3) + lab(560, 1400, 'ORTAKÖY', '#8a93a8', 12, 0, 2.5);
    s += '<text fill="#8a93a8" font-size="11" font-weight="700" letter-spacing=".5"><textPath href="#suuCoastRd" startOffset="38%">' + T.road + '</textPath></text>';
    s += '<g data-cars>';
    var CARC = ['#e8ebf1', '#f5c65a', '#ff8f7f', '#9fc3ff', '#e8ebf1'];
    for (i = 0; i < 26; i++) {
      var col = CARC[i % CARC.length];
      s += '<g data-car="' + i + '"><rect x="-7" y="-3.5" width="14" height="7" rx="2.5" fill="' + col + '"/><rect x="2" y="-2.5" width="3" height="5" rx="1" fill="#1b2130" fill-opacity=".55"/><circle cx="7.5" cy="-2" r="1.3" fill="#fff6c2"/><circle cx="7.5" cy="2" r="1.3" fill="#fff6c2"/></g>';
    }
    s += '</g>';
    s += '<path data-casing d="' + ROUTE + '" fill="none" stroke="#0b1a36" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>';
    s += '<path data-glow d="' + ROUTE + '" fill="none" stroke="#1e90ff" stroke-opacity=".35" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>';
    s += '<path data-route d="' + ROUTE + '" fill="none" stroke="#3aa0ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>';
    s += '<g data-marks></g>';
    s += '<g data-head><circle data-pulse r="11" fill="#1e90ff" fill-opacity=".35" style="transform-box:fill-box;transform-origin:center"/><path d="M0 0 L-24 -52 A 58 58 0 0 1 24 -52 Z" fill="url(#suuCone)"/><circle r="9" fill="#1e90ff" stroke="#fff" stroke-width="3"/></g>';
    world.innerHTML = s + '</svg>';
    var q = function (a) { return world.querySelector('[' + a + ']'); };
    var m = { layer: layer, world: world, route: q('data-route'), glow: q('data-glow'), casing: q('data-casing'), head: q('data-head'), marks: q('data-marks') };
    m.animate = function () {
      Array.prototype.forEach.call(world.querySelectorAll('[data-waves] path'), function (w, k) { w.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -60 }], { duration: 2600 + (k % 5) * 400, iterations: Infinity }); w.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }], { duration: 1800 + (k % 3) * 300, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); });
      Array.prototype.forEach.call(world.querySelectorAll('.suuT'), function (t, k) { t.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(1.07) rotate(4deg)' }], { duration: 1400 + (k % 7) * 180, delay: -(k * 137 % 1400), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); });
      q('data-ferry').animate([{ transform: 'translate(930px,1480px) rotate(-8deg)' }, { transform: 'translate(880px,760px) rotate(4deg)' }, { transform: 'translate(900px,40px) rotate(-6deg)' }], { duration: 26000, iterations: Infinity });
      var rr2 = seeded(5);
      Array.prototype.forEach.call(world.querySelectorAll('[data-car]'), function (car, k) {
        var dur = 7000 + rr2() * 7000, dly = -rr2() * dur, fw = k % 2 === 0, f;
        if (k < 8) {
          car.style.offsetPath = "path('" + (fw ? 'M790 0 C 750 200, 712 380, 722 520 S 652 820, 672 960 S 752 1250, 852 1500' : 'M852 1500 C 752 1250, 672 960, 672 960 S 652 820, 722 520 S 750 200, 790 0') + "')";
          car.style.offsetRotate = 'auto';
          car.style.transform = 'translateY(' + (fw ? 3.5 : 3.5) + 'px)';
          car.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], { duration: dur * 1.4, delay: dly, iterations: Infinity });
        } else if (k < 17) {
          var hy = [201, 721, 825, 1449, 201, 721, 825, 1449, 721][k - 8];
          var ly = hy + (fw ? 3 : -3), xe = coastX(hy) - 52;
          var A = 'translate(-40px,' + ly + 'px)', B = 'translate(' + xe + 'px,' + ly + 'px)';
          f = fw ? [{ transform: A, opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .94 }, { transform: B, opacity: 0 }]
                 : [{ transform: B + ' rotate(180deg)', opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .94 }, { transform: A + ' rotate(180deg)', opacity: 0 }];
          car.animate(f, { duration: dur, delay: dly, iterations: Infinity });
        } else {
          var seg = [[98, -40, 860], [562, -40, 860], [330, 640, 1540], [446, 640, 1110], [214, 640, 860], [98, -40, 860], [562, -40, 860], [330, 640, 1540], [446, 640, 1110]][k - 17];
          var lx = seg[0] + (fw ? -3 : 3);
          var T0 = 'translate(' + lx + 'px,' + seg[1] + 'px)', T1 = 'translate(' + lx + 'px,' + seg[2] + 'px)';
          f = fw ? [{ transform: T0 + ' rotate(90deg)', opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .92 }, { transform: T1 + ' rotate(90deg)', opacity: 0 }]
                 : [{ transform: T1 + ' rotate(-90deg)', opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .92 }, { transform: T0 + ' rotate(-90deg)', opacity: 0 }];
          car.animate(f, { duration: dur * (seg[2] - seg[1]) / 1100, delay: dly, iterations: Infinity });
        }
      });
      q('data-pulse').animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 1600, iterations: Infinity });
    };
    m.setHead = function (pt, a) { m.head.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + a.toFixed(1) + ')'); };
    m.addMark = function (pt, km, pc, right) {
      var NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'), inner = document.createElementNS(NS, 'g');
      g.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
      inner.setAttribute('style', 'transform-box:fill-box;transform-origin:center');
      var w = 96, x0 = right ? -w - 14 : 14;
      inner.innerHTML = '<rect x="' + x0 + '" y="-14" width="' + w + '" height="28" rx="14" fill="#0c121c" fill-opacity=".92"/><text x="' + (x0 + 12) + '" y="5" fill="#fff" font-size="12.5" font-weight="800">' + km + ' km <tspan fill="#6aa8ff">' + pc + '</tspan></text><circle r="7" fill="#fff" stroke="#1e90ff" stroke-width="3"/>';
      g.appendChild(inner); m.marks.appendChild(g);
      inner.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: SPRING });
    };
    return m;
  }


  function mount(container, o) {
    o = o || {};
    var T = TXT[o.lang] || TXT.en;
    var PET = o.pet || '/assets/pet/', PLATE = o.plate || '/assets/tour/plate.webp', NAME = 'Mia';
    var d0 = new Date(), XMAS = d0.getMonth() === 11 || (d0.getMonth() === 0 && d0.getDate() <= 6);
    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    container.style.overflow = 'hidden';
    var stage = el(container, 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;transform-origin:0 0;');
    function fit() { stage.style.transform = 'scale(' + (container.clientWidth / W) + ')'; }
    fit();
    var ro = window.ResizeObserver ? new ResizeObserver(fit) : null; ro && ro.observe(container);
    var dead = false, paused = false;
    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) { paused = !e[0].isIntersecting; }) : null; io && io.observe(container);
    var SRC = { idle: PET + 'cat-adult.webp', blink: PET + 'cat-adult-blink.webp', happy: PET + 'cat-adult-happy.webp' };
    [PLATE, SRC.idle, SRC.blink, SRC.happy].forEach(function (s) { var i = new Image(); i.src = s; });

    function wait(ms) { return new Promise(function (res) { var left = ms, last = performance.now(); (function f(now) { if (dead) return; now = now || performance.now(); if (!paused) left -= now - last; last = now; if (left <= 0) res(); else requestAnimationFrame(f); })(); }); }
    function tween(ms, fn) { return new Promise(function (res) { var t = 0, last = performance.now(); (function f(now) { if (dead) return; now = now || performance.now(); if (!paused) t += now - last; last = now; var p = Math.min(1, t / ms); fn(p); if (p < 1) requestAnimationFrame(f); else res(); })(); }); }
    function count(node, a, b, ms, fmt) { return tween(ms, function (p) { node.textContent = fmt(a + (b - a) * eo(p)); }); }
    function num(v, d) { return v.toFixed(d || 0).replace('.', T.dec); }
    function fade(n, v, ms, dl) { return n.animate([{ opacity: v ? 0 : 1 }, { opacity: v ? 1 : 0 }], { duration: ms || 300, delay: dl || 0, fill: 'forwards' }); }
    function pop(n, dl) { return n.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: dl || 0, easing: SPRING, fill: 'forwards' }); }

    function statusBar(p, t, col) {
      col = col || '#fff';
      el(p, abs(36, 14) + 'font-size:16px;font-weight:600;letter-spacing:-.01em;color:' + col + ';', t);
      el(p, abs(286, 15) + 'display:flex;align-items:center;gap:6px;',
        '<span style="color:#8a92a6;font-size:10px;letter-spacing:1px">••••</span>' + icon('wifi', 16, col, false, 2.4) +
        '<span style="background:#34c759;color:#fff;border-radius:4px;font-size:9.5px;font-weight:800;padding:1px 4px">100</span>');
    }
    function ringSvg(size, defs, sw) {
      var c = size / 2, s = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" style="display:block">';
      defs.forEach(function (d) {
        s += '<circle cx="' + c + '" cy="' + c + '" r="' + d.r + '" fill="none" stroke="' + d.track + '" stroke-width="' + (d.sw || sw) + '"/>';
        s += '<circle data-k="' + d.k + '" cx="' + c + '" cy="' + c + '" r="' + d.r + '" fill="none" stroke="' + d.col + '" stroke-width="' + (d.sw || sw) + '" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="0.999" transform="rotate(-90 ' + c + ' ' + c + ')" style="transition:stroke-dashoffset 1.1s ' + OUT + '"/>';
      });
      return s + '</svg>';
    }
    function setRing(c, f) { c.style.strokeDashoffset = String(1 - Math.max(.001, Math.min(1, f))); }

    /* ── pet: uygulamadaki Mia; Aralık'ta Noel şapkası + papyon ── */
    var pets = [];
    function petEl(p, x, y, w, mood) {
      var box = el(p, abs(x, y, w, w) + 'pointer-events:none;');
      var img = el(box, 'position:absolute;inset:0;width:100%;height:100%;display:block;', null, 'img');
      img.src = SRC[mood || 'idle']; img.alt = '';
      var deco = el(box, 'position:absolute;inset:0;');
      if (XMAS) deco.innerHTML = '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">' +
        '<path d="M46 66 L37 61 L37 71 Z M54 66 L63 61 L63 71 Z" fill="#e11d48"/><circle cx="50" cy="66" r="3.1" fill="#be123c"/>' +
        '<path d="M29 22 C 33 8, 50 1, 66 6 C 72 8, 75 12, 75 17 L 71 24 Z" fill="#e53935"/><path d="M62 5 C 70 6, 75 10, 75 16" fill="none" stroke="#c62828" stroke-width="2"/>' +
        '<rect x="25" y="17" width="51" height="10" rx="5" fill="#fff" transform="rotate(-7 50 22)"/><circle cx="75" cy="16" r="5.2" fill="#fff"/></svg>';
      var pt = { box: box, img: img, deco: deco, mood: mood || 'idle' };
      pt.set = function (m) { pt.mood = m; img.src = SRC[m]; deco.style.transform = m === 'happy' ? 'translateY(-4.4%)' : 'none'; };
      pt.set(pt.mood);
      pets.push(pt);
      return pt;
    }
    (function blink() {
      setTimeout(function () {
        if (dead) return;
        if (!paused) pets.forEach(function (pt) { if (pt.mood !== 'idle' || !pt.img.isConnected) return; pt.img.src = SRC.blink; setTimeout(function () { if (pt.mood === 'idle') pt.img.src = SRC.idle; }, 150); });
        blink();
      }, 2300 + Math.random() * 2200);
    })();
    function bubble(p, x, y, w, t, dark, tail) {
      var b = el(p, abs(x, y) + (w ? 'width:' + w + 'px;' : 'white-space:nowrap;') + 'padding:9px 14px;border-radius:18px;font-size:13.5px;font-weight:600;line-height:1.3;box-sizing:border-box;' +
        (dark ? 'background:#1d4a45;color:#fff;' : 'background:#fff;color:#111827;') + 'opacity:0;transform-origin:0 100%;', t);
      el(b, 'position:absolute;left:' + (tail === 'mid' ? 'calc(50% - 7px)' : '14px') + ';bottom:-6px;width:14px;height:10px;background:' + (dark ? '#1d4a45' : '#fff') + ';clip-path:polygon(0 0,100% 0,' + (tail === 'mid' ? '30% 100%' : '0 100%') + ');');
      return b;
    }

    function build() {
      pets = [];
      var R = el(stage, 'position:absolute;inset:0;overflow:hidden;background:#0e1524;font-family:' + F + ';color:#fff;-webkit-font-smoothing:antialiased;line-height:1.2;');
      var u = { root: R };
      /* Arapça: yerleşim aynı kalır, ama her metin kendi yönüyle dizilir (noktalama doğru yerde). */
      if (T === TXT.ar) { R.className = 'suuRtl'; el(R, null, '.suuRtl *{unicode-bidi:plaintext}', 'style'); }

      /* ═════════ ANA EKRAN ═════════ */
      var hm = el(R, 'position:absolute;inset:0;background:linear-gradient(180deg,#101a2e 0%,#0d1422 60%);');
      u.home = hm;
      statusBar(hm, '10:13');
      function snow(x, y, w) {
        var p = 'M0 9 Q ' + (w * .1) + ' 1 ' + (w * .22) + ' 4 Q ' + (w * .34) + ' -1 ' + (w * .46) + ' 4 Q ' + (w * .6) + ' 0 ' + (w * .72) + ' 4 Q ' + (w * .86) + ' 1 ' + w + ' 8 L ' + w + ' 12 L 0 12 Z';
        return el(hm, abs(x, y - 6, w, 12) + 'pointer-events:none;z-index:2;', '<svg width="' + w + '" height="12" viewBox="0 0 ' + w + ' 12" style="display:block;overflow:visible"><path d="' + p + '" fill="#f2f6ff"/></svg>');
      }
      el(hm, abs(14, 56, 52, 52) + 'border-radius:50%;background:linear-gradient(135deg,#4a5d88,#1a2233);box-shadow:0 0 0 3px rgba(235,240,255,.85);display:grid;place-items:center;font-weight:800;font-size:20px;', 'F');
      el(hm, abs(48, 90, 20, 20) + 'border-radius:50%;background:#1e3a8a;box-shadow:0 0 0 2px #0e1524;display:grid;place-items:center;z-index:3;', icon('snow', 12, '#bfdbfe', false, 2));
      el(hm, abs(132, 66, 40, 30) + 'border-radius:15px;background:#2a2350;display:grid;place-items:center;', icon('users', 18, '#9d8cff', false, 2.2));
      el(hm, abs(181, 66, 58, 30) + 'border-radius:15px;background:#13304f;display:flex;align-items:center;justify-content:center;gap:4px;color:#4ea5ff;font-weight:800;font-size:15px;', icon('sun', 16, '#4ea5ff', false, 2.2) + '2°');
      el(hm, abs(250, 64, 122, 34) + 'border-radius:17px;background:#3a2c17;display:flex;align-items:center;justify-content:center;gap:7px;font-weight:800;font-size:15px;color:#fff;',
        '<span style="font-size:13px">🔥</span><span style="color:#f5a524">2</span><i style="width:1px;height:16px;background:rgba(255,255,255,.18)"></i>' + T.lvl + ' 17' +
        '<span style="width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffe08a,#e2a91a);box-shadow:inset 0 0 0 2px #f7c948;color:#5a3d00;font-size:10px;font-weight:900;display:grid;place-items:center">17</span>');
      snow(132, 66, 40); snow(181, 66, 58); snow(258, 64, 106); snow(20, 58, 40);
      el(hm, abs(18, 116, 360) + 'font-size:24px;font-weight:800;letter-spacing:-.02em;white-space:nowrap;', T.greet);
      var rw = el(hm, abs(113, 162, 164, 164), ringSvg(164, [
        { k: 'su', r: 74, track: '#1b2c50', col: C.blue }, { k: 'kal', r: 59, track: '#12342a', col: C.green }, { k: 'egz', r: 45, track: '#3a2232', col: C.pink, sw: 9 }], 12));
      u.r = { su: rw.querySelector('[data-k=su]'), kal: rw.querySelector('[data-k=kal]'), egz: rw.querySelector('[data-k=egz]') };
      var disc = el(hm, abs(161, 210, 68, 68) + 'border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,#2a3f6e,#152341);');
      u.waterFill = el(disc, 'position:absolute;left:0;right:0;bottom:0;height:33%;background:linear-gradient(180deg,#2f6fe8,#1d4fc4);transition:height 1.1s ' + OUT + ';');
      u.homePet = petEl(disc, 4, 5, 60, 'idle');
      el(hm, abs(253, 290, 32, 32) + 'border-radius:50%;background:#0f1a33;box-shadow:inset 0 0 0 2px #3b82f6;display:grid;place-items:center;', icon('paw', 16, '#60a5fa', true));
      function leg(x, col, label, val, sub, subCol) {
        el(hm, abs(x, 340, 9, 9) + 'border-radius:50%;background:' + col + ';');
        el(hm, abs(x + 14, 333) + 'font-size:12.5px;font-weight:700;color:#c6cce0;', label);
        var v = el(hm, abs(x + 14, 350) + 'font-size:12.5px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums;', val);
        var sb = el(hm, abs(x + 14, 368) + 'font-size:10px;font-weight:700;white-space:nowrap;color:' + (subCol || '#aab2c6') + ';', sub);
        return { v: v, s: sb };
      }
      var L1 = leg(8, C.blue, T.water, '1277 / 3914 ml', '● ' + T.onPace, '#34d399');
      var L2 = leg(128, C.green, T.nutrition, '1840 / 3147 kcal', '○ ' + T.nutrSub);
      var L3 = leg(256, C.pink, T.exercise, '2 / 30 ' + T.min, '○ ' + T.exLeft.replace('{n}', 28));
      u.suVal = L1.v; u.suSub = L1.s; u.kalVal = L2.v; u.kalSub = L2.s; u.egzVal = L3.v; u.egzSub = L3.s;
      /* kaydırmalı halkalar: Su · Besin · İçecek · Egzersiz (döngüsel) */
      var SL = { '-2': [-262, 30, .6, 40, 0], '-1': [-133, 26, .78, 32, .82], '0': [0, 0, 1, 0, 1], '1': [133, 26, .78, -32, .82], '2': [262, 30, .6, -40, 0] };
      u.off = function (i, page) { var n = 4; return ((i - page + n + 2) % n) - 2; };
      u.slotT = function (k) { var q = SL[Math.max(-2, Math.min(2, k))]; return { transform: 'translate(' + q[0] + 'px,' + q[1] + 'px) perspective(700px) rotateY(' + q[3] + 'deg) scale(' + q[2] + ')', opacity: q[4] }; };
      var car = el(hm, abs(0, 378, 390, 140) + 'z-index:3;');
      u.page = 0;
      var lbl = 'font-size:14px;font-weight:800;max-width:96px;line-height:1.1;';
      u.cards = [
        ['radial-gradient(circle at 50% 30%,#3d7cf7,#2350d6)', 'rgba(44,104,239,.45)', icon('drop', 34, 'rgba(225,230,255,.9)', true) + '<span style="font-size:24px;font-weight:800">200 ml</span>'],
        ['radial-gradient(circle at 50% 30%,#2ecb68,#169447)', 'rgba(34,197,94,.45)', icon('camera', 36, '#fff', false, 2.3) + '<span style="' + lbl + '">' + T.addFood + '</span>'],
        ['radial-gradient(circle at 50% 30%,#1e93a8,#126577)', 'rgba(20,140,170,.4)', icon('cup', 34, 'rgba(220,240,245,.9)', false, 2.2) + '<span style="' + lbl + '">' + T.addDrink + '</span>'],
        ['radial-gradient(circle at 50% 30%,#f0607a,#c2344c)', 'rgba(240,96,122,.4)', icon('run', 34, '#fff', false, 2.3) + '<span style="' + lbl + '">' + T.addExercise + '</span>']
      ].map(function (c, i) {
        var bt = el(car, abs(135, 6, 120, 120) + 'border-radius:50%;background:' + c[0] + ';box-shadow:0 0 44px ' + c[1] + ',inset 0 -6px 0 rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;will-change:transform,opacity;', c[2]);
        var k0 = u.off(i, u.page), t0 = u.slotT(k0);
        bt.style.transform = t0.transform; bt.style.opacity = t0.opacity; bt.style.zIndex = 10 - Math.abs(k0);
        return bt;
      });
      u.dots = el(hm, abs(0, 556, 390) + 'display:flex;justify-content:center;gap:6px;');
      u.dotEls = [0, 1, 2, 3].map(function (i) { return el(u.dots, 'height:6px;border-radius:3px;background:' + (i === u.page ? '#e8ecf5' : '#4a5266') + ';width:' + (i === u.page ? 18 : 6) + 'px;transition:width .35s,background .35s;'); });
      u.hint = el(hm, abs(0, 574, 390) + 'text-align:center;font-size:12.5px;color:#c9cfdf;', T.hints[0]);
      el(hm, abs(0, 597, 390) + 'display:flex;justify-content:center;', '<span style="height:30px;padding:0 14px;border-radius:15px;background:#152036;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700">' + icon('sliders', 15, '#fff', false, 2) + T.amount + '</span>');
      var mc = el(hm, abs(19, 642, 353, 98) + 'border-radius:22px;background:#151d2f;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);');
      u.mac = [];
      [[T.kcalLbl, 1840, '/3147', C.green, '#1c3a2c', 3147], [T.carbShort, 210, '/393g', C.yellow, '#3a3420', 393], [T.protein, 74, '/157g', '#e0566b', '#3a1f28', 157], [T.fat, 66, '/105g', C.purple, '#2a2240', 105]].forEach(function (m, i) {
        var col = el(mc, abs(8 + i * 74, 8, 64) + 'display:flex;flex-direction:column;align-items:center;');
        var rs = el(col, 'position:relative;width:56px;height:56px;', ringSvg(56, [{ k: 'm', r: 24, track: m[4], col: m[3] }], 5));
        var v = el(rs, 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:14px;font-variant-numeric:tabular-nums;', '<span>' + m[1] + '</span><span style="font-size:8.5px;font-weight:500;color:#aab2c6">' + m[2] + '</span>');
        el(col, 'margin-top:6px;font-size:12px;font-weight:600;white-space:nowrap;', m[0]);
        u.mac.push({ ring: rs.querySelector('[data-k=m]'), val: v.firstChild, v0: m[1], max: m[5] });
      });
      el(hm, abs(321, 624, 50, 50) + 'border-radius:50%;background:radial-gradient(circle at 50% 35%,#ff5a4f,#e2382e);box-shadow:0 6px 24px rgba(240,68,58,.5);display:grid;place-items:center;z-index:8;', icon('plus', 26, '#fff', false, 3));
      var ai = el(hm, abs(321, 688, 50, 50) + 'border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,#4f8ff7,#1d4ed8);box-shadow:0 6px 24px rgba(30,120,240,.45);z-index:8;');
      petEl(ai, 2, 6, 46, 'idle');
      el(hm, abs(354, 722) + 'z-index:9;padding:1px 5px;border-radius:7px;background:#7c3aed;box-shadow:0 0 0 2px #0e1524;font-size:9px;font-weight:900;', 'AI');
      el(hm, abs(18, 748) + 'font-size:20px;font-weight:800;letter-spacing:-.01em;', T.daily);
      el(hm, abs(18, 782, 354, 80) + 'border-radius:22px;background:#151d2f;');
      var tb = el(hm, abs(110, 773, 170, 52) + 'border-radius:26px;background:rgba(22,30,48,.94);box-shadow:inset 0 0 0 1px rgba(80,110,190,.35);z-index:8;');
      el(tb, abs(4, 4, 82, 44) + 'border-radius:22px;background:rgba(255,255,255,.1);');
      el(tb, abs(4, 7, 82) + 'display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10.5px;font-weight:600;color:#3d9bff;white-space:nowrap;', icon('home', 21, '#3d9bff', false, 2.2) + T.home);
      el(tb, abs(86, 7, 80) + 'display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10.5px;font-weight:600;white-space:nowrap;', icon('user', 21, '#fff', false, 2) + T.you);

      /* ═════════ KAMERA ═════════ */
      var cam = el(R, 'position:absolute;inset:0;z-index:10;background:#000;transform:translateY(100%);');
      u.cam = cam;
      statusBar(cam, '10:14');
      el(cam, abs(0, 176, 390, 400) + 'background:url(' + PLATE + ') center/cover;');
      u.shutter = el(cam, abs(160, 706, 70, 70) + 'border-radius:50%;box-shadow:inset 0 0 0 4px #fff;display:grid;place-items:center;', '<i style="width:56px;height:56px;border-radius:50%;background:#fff;display:block"></i>');
      el(cam, abs(20, 60, 36, 36) + 'border-radius:50%;background:rgba(255,255,255,.12);display:grid;place-items:center;', icon('x', 18, '#fff', false, 2.6));
      u.flash = el(cam, 'position:absolute;inset:0;background:#fff;opacity:0;');

      /* ═════════ TABAĞINI İNCELİYORUZ ═════════ */
      var an = el(R, 'position:absolute;inset:0;z-index:11;opacity:0;background:radial-gradient(120% 70% at 50% 35%,#4a3139 0%,#33282e 55%,#232a2a 100%);');
      u.an = an;
      statusBar(an, '10:14');
      function closePill(p) { return el(p, abs(19, 55) + 'height:37px;padding:0 16px;border-radius:19px;background:rgba(20,12,16,.5);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);display:flex;align-items:center;font-size:15px;font-weight:600;', T.close); }
      closePill(an);
      el(an, abs(0, 108, 390) + 'text-align:center;font-size:22px;font-weight:800;letter-spacing:-.01em;', T.analyzing);
      el(an, abs(0, 140, 390) + 'display:flex;justify-content:center;', '<span style="height:22px;padding:0 11px;border-radius:11px;background:rgba(255,255,255,.1);display:inline-flex;align-items:center;gap:6px;color:#4ade80;font-size:12.5px;font-weight:700">' + icon('paw', 13, '#4ade80', true) + T.helper.replace('{p}', NAME) + '</span>');
      var card = el(an, abs(19, 192, 353, 343) + 'border-radius:18px;overflow:hidden;background:url(' + PLATE + ') center/cover;box-shadow:0 18px 50px rgba(0,0,0,.45);');
      u.scan = el(card, abs(0, 0, 353, 3) + 'background:#5eead4;box-shadow:0 0 14px 3px rgba(94,234,212,.75);opacity:0;');
      el(u.scan, abs(0, -40, 353, 40) + 'background:linear-gradient(180deg,rgba(94,234,212,0),rgba(94,234,212,.28));');
      [[9, 188, 'tl'], [342, 188, 'tr'], [9, 334, 'bl'], [342, 334, 'br']].forEach(function (b) {
        var t = b[2][0] === 't', l = b[2][1] === 'l';
        el(card, abs(b[0] - (l ? 0 : 26), b[1] - (t ? 0 : 26), 26, 26) + 'border:3px solid #fff;border-radius:' + (t && l ? '7px 0 0 0' : t ? '0 7px 0 0' : l ? '0 0 0 7px' : '0 0 7px 0') + ';' +
          (t ? 'border-bottom:0;' : 'border-top:0;') + (l ? 'border-right:0;' : 'border-left:0;') + 'box-sizing:border-box;');
      });
      u.sparks = [[113, 67, 22], [164, 62, 23], [194, 81, 17], [264, 55, 22]].map(function (s) {
        var g = el(card, abs(s[0], s[1], 0, 0) + 'opacity:0;');
        el(g, abs(-s[2], -s[2], s[2] * 2, s[2] * 2) + 'border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(94,234,212,.55);');
        el(g, abs(-9, -9, 18, 18), '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z"/></svg>');
        return g;
      });
      u.anPet = petEl(an, 28, 548, 66, 'idle');
      u.anBub = bubble(an, 118, 567, 0, T.looking);
      var sc = el(an, abs(19, 664, 353, 136) + 'border-radius:20px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);');
      u.steps = T.steps.map(function (t, i) {
        var row = el(sc, abs(16, 14 + i * 29, 325, 24) + 'display:flex;align-items:center;gap:12px;');
        var ic = el(row, 'position:relative;width:20px;height:20px;flex:none;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);');
        var tx = el(row, 'font-size:14px;font-weight:600;color:rgba(255,255,255,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', t);
        return { ic: ic, tx: tx };
      });

      /* ═════════ SONUÇ ═════════ */
      var rs = el(R, 'position:absolute;inset:0;z-index:12;opacity:0;background:radial-gradient(120% 55% at 50% 0%,#0f3d36 0%,#0d2229 55%,#0b1220 100%);');
      u.rs = rs;
      statusBar(rs, '10:14');
      closePill(rs);
      el(rs, abs(332, 54, 40, 40) + 'border-radius:50%;background:rgba(20,30,48,.75);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);display:grid;place-items:center;', icon('share', 19, '#fff', false, 2));
      var c1 = el(rs, abs(16, 102, 358, 332) + 'border-radius:24px;background:rgba(16,44,46,.72);box-shadow:inset 0 0 0 1px rgba(45,212,191,.18);opacity:0;');
      u.c1 = c1;
      u.rsPet = petEl(c1, 24, 12, 70, 'idle');
      u.rsBub = bubble(c1, 100, 12, 190, T.love, true);
      var gg = el(c1, abs(10, 94, 96, 96));
      var GR = 40, GC = 2 * Math.PI * GR, GA = GC * .75;
      gg.innerHTML = '<svg width="96" height="96" viewBox="0 0 96 96" style="display:block;transform:rotate(135deg)"><circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + GA + ' ' + GC + '"/>' +
        '<circle data-g cx="48" cy="48" r="40" fill="none" stroke="#10b981" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 ' + GC + '"/></svg>';
      u.gArc = gg.querySelector('[data-g]'); u.gLen = GA;
      u.score = el(gg, 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;', '<b style="font-size:30px;font-weight:900;color:#10b981;line-height:1">0</b><span style="margin-top:3px;font-size:9.5px;font-weight:600;color:#cbd5e1;text-align:center;line-height:1.15;max-width:64px">' + T.score + '</span>').firstChild;
      var kc = el(c1, abs(118, 108) + 'display:flex;align-items:baseline;gap:6px;', '<b style="font-size:44px;font-weight:900;letter-spacing:-.03em;font-variant-numeric:tabular-nums">0</b><span style="font-size:17px;color:#cbd5e1">kcal</span>');
      u.kcal = kc.firstChild;
      el(c1, abs(118, 164) + 'display:flex;align-items:center;gap:10px;', '<span style="padding:3px 10px;border-radius:10px;background:rgba(16,185,129,.16);color:#34d399;font-size:13px;font-weight:800">' + T.good + '</span><span style="font-size:14px;font-weight:700">' + T.items.replace('{n}', 8) + '</span>');
      el(c1, abs(14, 206) + 'font-size:13.5px;font-weight:700;color:#e2e8f0;', T.energy);
      var bar = el(c1, abs(14, 228, 330, 9) + 'display:flex;gap:3px;');
      u.seg = [[15, C.orange], [32, C.purple], [53, '#ef4444']].map(function (s) { var x = el(bar, 'height:100%;border-radius:5px;background:' + s[1] + ';flex:0 0 ' + s[0] + '%;transform-origin:0 0;transform:scaleX(0);'); x._f = s[0]; return x; });
      u.macro = [[17, 15, C.orange, T.carbShort], [36, 32, C.purple, T.protein], [27, 53, '#ef4444', T.fat]].map(function (m, i) {
        var g = el(c1, abs(14 + i * 113, 246, 110));
        var v = el(g, 'display:flex;align-items:baseline;gap:5px;white-space:nowrap;', '<i style="width:8px;height:8px;border-radius:50%;background:' + m[2] + ';align-self:center"></i><b style="font-size:16px;font-weight:900;color:' + m[2] + '">0g</b><span style="font-size:12px;color:#94a3b8">' + m[1] + '%</span>');
        el(g, 'margin-top:2px;font-size:12px;color:#94a3b8;', m[3]);
        return { b: v.querySelector('b'), g: m[0] };
      });
      u.sum = el(c1, abs(14, 290, 330) + 'font-size:12.5px;line-height:1.4;color:#cbd5e1;opacity:0;', T.summary);
      var c2 = el(rs, abs(16, 448, 358, 360) + 'border-radius:24px;background:rgba(20,28,42,.85);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);opacity:0;');
      u.c2 = c2;
      el(c2, abs(12, 12, 92) + 'font-size:14.5px;font-weight:800;line-height:1.2;', T.found);
      el(c2, abs(110, 16) + 'height:22px;padding:0 9px;border-radius:11px;background:rgba(16,185,129,.14);display:flex;align-items:center;gap:5px;color:#34d399;font-size:11.5px;font-weight:800;white-space:nowrap;', '<span style="width:14px;height:14px;border-radius:50%;background:#10b981;display:grid;place-items:center">' + icon('check', 10, '#0b1220', false, 3.4) + '</span>' + T.done);
      el(c2, abs(236, 12, 112, 30) + 'border-radius:15px;padding:1.5px;background:linear-gradient(90deg,#f472b6,#a855f7);box-sizing:border-box;', '<span style="display:flex;height:100%;border-radius:14px;background:#141c2a;align-items:center;justify-content:center;gap:5px;font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden">' + icon('plus', 11, '#fff', false, 3) + T.story + '</span>');
      var ph = el(c2, abs(10, 52, 338, 196) + 'border-radius:16px;overflow:hidden;');
      el(ph, 'position:absolute;inset:-20px;background:url(' + PLATE + ') center/cover;filter:blur(16px) brightness(.55);');
      var pi = el(ph, abs(70, 0, 198, 196) + 'background:url(' + PLATE + ') center/cover;');
      u.marks = [[.375, .598], [.207, .564], [.424, .886], [.465, .264], [.566, .569], [.773, .616], [.698, .812], [.734, .350]].map(function (m, i) {
        var d = el(pi, abs(m[0] * 198 - 11, m[1] * 196 - 11, 22, 22) + 'border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px #fff,0 3px 8px rgba(0,0,0,.35);display:grid;place-items:center;font-size:11px;font-weight:900;opacity:0;', String(i + 1));
        return d;
      });
      var KC = [155, 20, 10, 10, 25, 150, 45, 40];
      u.items = T.foods.map(function (f, i) {
        var col = i % 2, row = Math.floor(i / 2);
        return el(c2, abs(12 + col * 170, 258 + row * 26, 164) + 'display:flex;align-items:center;gap:6px;font-size:11.5px;opacity:0;white-space:nowrap;',
          '<span style="width:16px;height:16px;flex:none;border-radius:50%;background:#ef4444;display:grid;place-items:center;font-size:9px;font-weight:900">' + (i + 1) + '</span><span style="overflow:hidden;text-overflow:ellipsis;flex:1;color:#e2e8f0">' + f + '</span><span style="color:#94a3b8">' + KC[i] + '</span>');
      });
      el(rs, abs(0, 680, 390, 164) + 'background:linear-gradient(180deg,rgba(11,18,32,0),#0b1220 55%);pointer-events:none;');
      u.saveBtn = el(rs, abs(15, 712, 360, 52) + 'border-radius:26px;background:linear-gradient(100deg,#ff3b3b,#ff2d6f);box-shadow:0 10px 30px rgba(255,59,90,.4);display:flex;align-items:center;justify-content:center;gap:10px;font-size:18px;font-weight:800;opacity:0;', icon('plus', 22, '#fff', false, 3) + T.save);
      u.lib = el(rs, abs(0, 782, 390) + 'display:flex;justify-content:center;align-items:center;gap:7px;color:#22c55e;font-size:15px;font-weight:800;opacity:0;', icon('bookmark', 17, '#22c55e', true) + T.library);

      /* ═════════ AFİYET OLSUN ═════════ */
      var dn = el(R, 'position:absolute;inset:0;z-index:13;opacity:0;overflow:hidden;background:radial-gradient(60% 40% at 30% 20%,rgba(120,90,60,.25),transparent 70%),radial-gradient(70% 40% at 60% 95%,rgba(150,40,70,.3),transparent 70%),#1d2329;');
      u.dn = dn;
      statusBar(dn, '10:14');
      u.conf = el(dn, 'position:absolute;inset:0;');
      u.dnPet = petEl(dn, 140, 300, 112, 'happy');
      el(dn, abs(0, 478, 390) + 'text-align:center;font-size:31px;font-weight:900;letter-spacing:-.02em;', T.bon);
      el(dn, abs(30, 522, 330) + 'text-align:center;font-size:14.5px;color:#d1d5db;line-height:1.35;', T.bonSub);

      /* ═════════ ANTRENMAN ═════════ */
      var wk = el(R, 'position:absolute;inset:0;z-index:10;background:#232937;transform:translateY(100%);');
      u.wk = wk;
      u.st = streetMap(wk, T);
      u.st.layer.style.opacity = '1';
      u.dim = el(wk, 'position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,14,22,.35) 0%,rgba(10,14,22,.72) 32%,rgba(10,14,22,.9) 100%);');
      u.wkUi = el(wk, 'position:absolute;inset:0;');
      var W1 = u.wkUi;
      statusBar(W1, '10:14');
      function circBtn(p, x, n, bg) { return el(p, abs(x, 61, 36, 36) + 'border-radius:50%;background:' + (bg || 'rgba(30,35,45,.8)') + ';display:grid;place-items:center;', icon(n, 18, '#fff', false, 2.4)); }
      u.wkX = circBtn(W1, 11, 'x'); circBtn(W1, 303, 'info'); circBtn(W1, 342, 'globe');
      el(W1, abs(16, 136) + 'font-size:36px;font-weight:900;letter-spacing:-.02em;', T.work);
      u.wkPet = petEl(W1, 18, 186, 70, 'idle');
      u.wkBub = bubble(W1, 96, 188, 190, T.ready);
      el(W1, abs(100, 252) + 'font-size:12px;color:#a3acc0;white-space:nowrap;', T.buddy.replace('{p}', NAME));
      var tiles = [['walk', 'linear-gradient(150deg,#14b8a6,#0f766e)', 16, 287, 173, 124], ['run', 'linear-gradient(150deg,#6b2c37,#3b1d28)', 204, 287, 168, 124], ['bike', 'linear-gradient(150deg,#26338a,#18204f)', 17, 425, 170, 120], ['hike', 'linear-gradient(150deg,#344528,#1f2b1b)', 204, 425, 168, 120]];
      u.tiles = tiles.map(function (t, i) {
        var on = i === 0;
        var b = el(W1, abs(t[2], t[3], t[4], t[5]) + 'border-radius:22px;background:' + t[1] + ';box-sizing:border-box;' + (on ? 'box-shadow:inset 0 0 0 2.5px rgba(255,255,255,.9);' : 'box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);'));
        el(b, abs(14, 14, 36, 36) + 'border-radius:50%;background:' + (on ? '#fff' : 'rgba(255,255,255,.14)') + ';display:grid;place-items:center;', icon(t[0], 20, on ? '#0f172a' : '#fff', false, 2.2));
        el(b, abs(14, t[5] - 52, t[4] - 70) + 'font-size:15.5px;font-weight:900;line-height:1.15;', T.sports[i]);
        el(b, abs(t[4] - 52, t[5] - 52, 38, 38) + 'border-radius:50%;background:' + C.lime + ';display:grid;place-items:center;', icon('play', 16, '#0b1220', true));
        return b;
      });
      el(W1, abs(15, 562, 360, 58) + 'border-radius:18px;background:rgba(28,34,46,.88);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);',
        '<div style="' + abs(12, 11, 36, 36) + 'border-radius:50%;background:rgba(255,255,255,.08);display:grid;place-items:center">' + icon('grid', 18, '#fff', false, 2) + '</div>' +
        '<div style="' + abs(58, 11) + 'font-size:15px;font-weight:800">' + T.other + '</div><div style="' + abs(58, 31) + 'font-size:12px;color:#94a3b8">' + T.allSports + '</div>' +
        '<div style="' + abs(326, 20) + '">' + icon('chevR', 18, '#94a3b8', false, 2.4) + '</div>');
      var gc = el(W1, abs(15, 636, 360, 108) + 'border-radius:20px;background:rgba(28,34,46,.88);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);');
      el(gc, abs(14, 12) + 'font-size:14px;font-weight:700;color:#cbd5e1;', T.goal);
      ['inf', 'clock', 'route', 'flame'].forEach(function (n, i) {
        var on = i === 0;
        el(gc, abs(12 + i * 85, 38, 78, 56) + 'border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;font-weight:700;' +
          (on ? 'background:linear-gradient(135deg,#d9f99d,#84cc16);color:#0b1220;' : 'background:rgba(255,255,255,.06);color:#cbd5e1;'), icon(n, 19, on ? '#0b1220' : '#cbd5e1', false, 2.2) + '<span style="white-space:nowrap">' + T.goals[i] + '</span>');
      });
      u.startBtn = el(W1, abs(15, 756, 284, 52) + 'border-radius:26px;background:' + C.lime + ';box-shadow:0 0 34px rgba(198,244,50,.35);display:flex;align-items:center;justify-content:center;gap:12px;color:#0b1220;',
        icon('play', 20, '#0b1220', true) + '<span style="display:flex;flex-direction:column;line-height:1.05"><b style="font-size:18px;font-weight:900">' + T.start + '</b><span style="font-size:12px;font-weight:700;opacity:.75">' + T.sports[0] + '</span></span>');
      el(W1, abs(309, 756, 66, 52) + 'border-radius:26px;background:rgba(28,34,46,.92);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:9.5px;font-weight:700;white-space:nowrap;overflow:hidden;', icon('user', 19, '#fff', false, 2) + T.profile);

      /* geri sayım */
      var cd = el(wk, 'position:absolute;inset:0;opacity:0;background:radial-gradient(90% 60% at 50% 45%,rgba(16,90,70,.93),rgba(8,40,32,.96));');
      u.cd = cd;
      el(cd, abs(0, 224, 390) + 'display:flex;justify-content:center;align-items:center;gap:8px;font-size:18px;font-weight:800;', icon('walk', 20, '#fff', false, 2.2) + T.sports[0]);
      el(cd, abs(0, 252, 390) + 'text-align:center;font-size:14px;font-weight:800;color:' + C.lime + ';', T.goals[0]);
      var cr = el(cd, abs(91, 293, 208, 208), ringSvg(208, [{ k: 'c', r: 96, track: 'rgba(255,255,255,.1)', col: C.teal }], 13));
      u.cdRing = cr.querySelector('[data-k=c]'); u.cdRing.style.transition = 'none';
      u.cdNum = el(cr, 'position:absolute;inset:0;display:grid;place-items:center;font-size:116px;font-weight:900;letter-spacing:-.04em;', '3');
      u.cdPet = petEl(cd, 158, 512, 74, 'happy');
      el(cd, abs(0, 600, 390) + 'text-align:center;font-size:19px;font-weight:800;', T.getReady);
      el(cd, abs(0, 776, 390) + 'text-align:center;font-size:14px;font-weight:600;color:rgba(255,255,255,.85);', T.skip);

      /* canlı ekran: Metrikler / Hedef */
      var lv = el(wk, 'position:absolute;inset:0;opacity:0;background:linear-gradient(180deg,#0f3b33 0%,#0d2630 34%,#0b1324 68%);');
      u.lv = lv;
      statusBar(lv, '10:14');
      u.lvX = circBtn(lv, 11, 'x', 'rgba(5,10,18,.6)');
      el(lv, abs(0, 64, 390) + 'display:flex;justify-content:center;', '<span style="height:30px;padding:0 14px;border-radius:15px;background:rgba(255,255,255,.08);display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:800"><i style="width:9px;height:9px;border-radius:50%;background:#ef4444"></i>' + icon('walk', 16, '#fff', false, 2.2) + T.sports[0] + '</span>');
      circBtn(lv, 343, 'map', '#0b1220');
      var tabsRow = el(lv, abs(0, 106, 390) + 'display:flex;justify-content:center;gap:8px;');
      u.tabs = T.tabs.map(function (t, i) { return el(tabsRow, 'height:28px;padding:0 13px;border-radius:14px;display:flex;align-items:center;font-size:13px;font-weight:800;white-space:nowrap;transition:background .25s,color .25s;' + (i === 0 ? 'background:#fff;color:#0b1220;' : 'background:rgba(255,255,255,.08);color:#94a3b8;'), t); });
      u.setTab = function (k) { u.tabs.forEach(function (b, i) { b.style.background = i === k ? '#fff' : 'rgba(255,255,255,.08)'; b.style.color = i === k ? '#0b1220' : '#94a3b8'; }); };
      var mv = el(lv, abs(0, 140, 390, 520));
      u.mv = mv;
      u.mTime = el(mv, abs(24, 18) + 'font-size:60px;font-weight:800;letter-spacing:-.02em;color:' + C.gold + ';font-variant-numeric:tabular-nums;', '00:00:00');
      function line(y) { el(mv, abs(24, y, 342, 1) + 'background:rgba(255,255,255,.1);'); }
      line(92); line(172); line(248);
      var mk = el(mv, abs(24, 102) + 'display:flex;align-items:baseline;gap:8px;color:' + C.hot + ';', '<b style="font-size:44px;font-weight:800;font-variant-numeric:tabular-nums">0</b><span style="font-size:19px;font-weight:800">KCAL</span>');
      u.mKcal = mk.firstChild;
      el(mv, abs(24, 150) + 'font-size:12.5px;color:#94a3b8;', T.activeKcal);
      u.mSpeed = el(mv, abs(24, 180) + 'font-size:40px;font-weight:700;font-variant-numeric:tabular-nums;', num(0, 1) + ' km/h');
      el(mv, abs(24, 226) + 'font-size:12.5px;color:#94a3b8;', T.speed);
      u.mDist = el(mv, abs(24, 256) + 'font-size:40px;font-weight:700;font-variant-numeric:tabular-nums;', num(0, 2) + ' km');
      el(mv, abs(24, 302) + 'font-size:12.5px;color:#94a3b8;', T.dist);
      el(mv, abs(346, 196), icon('info', 18, '#64748b', false, 2)); el(mv, abs(346, 272), icon('info', 18, '#64748b', false, 2));
      var hv = el(lv, abs(0, 140, 390, 520) + 'opacity:0;');
      u.hv = hv;
      var hvw = el(hv, abs(0, 124, 390) + 'display:flex;justify-content:center;');
      u.hvBub = bubble(hvw, 0, 0, 0, T.letsGo, false, 'mid');
      u.hvBub.style.position = 'relative'; u.hvBub.style.transformOrigin = '50% 100%';
      var hr = el(hv, abs(81, 181, 228, 228), ringSvg(228, [{ k: 'h', r: 103, track: '#26371f', col: '#a3e635' }], 22));
      u.hRing = hr.querySelector('[data-k=h]');
      u.hvPet = petEl(hv, 158, 220, 74, 'happy');
      u.hDist = el(hv, abs(0, 304, 390) + 'text-align:center;font-size:30px;font-weight:900;font-variant-numeric:tabular-nums;', num(0, 2) + ' km');
      u.hSec = el(hv, abs(0, 432, 390) + 'text-align:center;font-size:13.5px;color:#94a3b8;font-variant-numeric:tabular-nums;', T.section + ' · 0% · 00:00:00');
      function ctl(p, x, n, label, big) {
        var s = big ? 67 : 52, b = el(p, abs(x - s / 2, big ? 719 : 727, s, s) + 'border-radius:50%;display:grid;place-items:center;' + (big ? 'background:' + C.gold + ';box-shadow:0 0 30px rgba(250,204,21,.4);' : 'background:#353b47;'), icon(n, big ? 28 : 22, big ? '#0b1220' : '#fff', n === 'pause', 2.2));
        el(p, abs(x - 60, big ? 792 : 786, 120) + 'text-align:center;font-size:12.5px;font-weight:700;white-space:nowrap;', label);
        return b;
      }
      ctl(lv, 91, 'flag', T.lap); ctl(lv, 195, 'pause', T.pause, true); u.mapBtn = ctl(lv, 298, 'map', T.map);

      /* harita paneli */
      u.mp = el(wk, 'position:absolute;inset:0;opacity:0;pointer-events:none;');
      statusBar(u.mp, '10:14');
      u.mpBack = el(u.mp, abs(11, 61, 36, 36) + 'border-radius:50%;background:rgba(15,20,30,.8);display:grid;place-items:center;', icon('chevD', 20, '#fff', false, 2.6));
      el(u.mp, abs(343, 61, 36, 36) + 'border-radius:50%;background:rgba(15,20,30,.8);display:grid;place-items:center;', icon('globe', 18, '#fff', false, 2.2));
      var mpn = el(u.mp, abs(11, 640, 368, 166) + 'border-radius:28px;background:rgba(32,36,46,.95);box-shadow:0 10px 40px rgba(0,0,0,.4);');
      u.pv = [[C.gold, T.time, '0:00'], ['#fff', T.speed, num(0, 1) + ' km/h'], ['#fff', T.dist, num(0, 2) + ' km']].map(function (s, i) {
        var g = el(mpn, abs(8 + i * 118, 16, 116) + 'text-align:center;');
        var v = el(g, 'font-size:22px;font-weight:800;color:' + s[0] + ';white-space:nowrap;font-variant-numeric:tabular-nums;', s[2]);
        el(g, 'margin-top:3px;font-size:12px;color:#94a3b8;', s[1]);
        return v;
      });
      [[64, 'flag', T.lap], [184, 'pause', T.pause, true], [304, 'list', T.metrics || T.tabs[0]]].forEach(function (b) {
        var s = b[3] ? 62 : 50;
        el(mpn, abs(b[0] - s / 2, b[3] ? 62 : 68, s, s) + 'border-radius:50%;display:grid;place-items:center;' + (b[3] ? 'background:' + C.gold + ';' : 'background:#41475a;'), icon(b[1], b[3] ? 26 : 20, b[3] ? '#0b1220' : '#fff', b[1] === 'pause', 2.2));
        el(mpn, abs(b[0] - 60, 134, 120) + 'text-align:center;font-size:12.5px;font-weight:700;white-space:nowrap;', b[2]);
      });

      /* parmak */
      u.finger = el(R, abs(0, 0, 0, 0) + 'z-index:50;opacity:0;pointer-events:none;');
      u.fdot = el(u.finger, abs(-22, -22, 44, 44) + 'border-radius:50%;background:rgba(255,255,255,.3);box-shadow:0 0 0 1.5px rgba(255,255,255,.75),0 6px 20px rgba(0,0,0,.35);');
      u.fx = 330; u.fy = 900;
      u.finger.style.transform = 'translate(330px,900px)';
      return u;
    }

    function setHome(u) {
      setRing(u.r.su, 1277 / 3914); setRing(u.r.kal, 1840 / 3147); setRing(u.r.egz, 2 / 30);
      u.mac.forEach(function (m) { setRing(m.ring, m.v0 / m.max); });
    }

    function run(u) {
      var R = u.root;
      function fingerTo(x, y, ms) { u.finger.animate([{ transform: 'translate(' + u.fx + 'px,' + u.fy + 'px)' }, { transform: 'translate(' + x + 'px,' + y + 'px)' }], { duration: ms, easing: IO, fill: 'forwards' }); u.fx = x; u.fy = y; return wait(ms); }
      function showFinger(v) { u.finger.animate([{ opacity: v ? 0 : 1 }, { opacity: v ? 1 : 0 }], { duration: 250, fill: 'forwards' }); }
      function tap(t) {
        u.fdot.animate([{ transform: 'scale(1)' }, { transform: 'scale(.78)', offset: .4 }, { transform: 'scale(1)' }], { duration: 320, easing: OUT });
        var rp = el(R, abs(u.fx - 22, u.fy - 22, 44, 44) + 'border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.8);z-index:49;pointer-events:none;');
        rp.animate([{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 520, easing: OUT }).onfinish = function () { rp.remove(); };
        if (t) t.animate([{ transform: 'scale(1)' }, { transform: 'scale(.93)', offset: .35 }, { transform: 'scale(1)' }], { duration: 360, easing: OUT });
        return wait(300);
      }
      function present(s) {
        u.home.getAnimations().forEach(function (a) { a.cancel(); });
        s.style.visibility = '';
        s.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 560, easing: OUT, fill: 'forwards' });
        u.home.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(.94)', filter: 'brightness(.6)' }], { duration: 560, easing: OUT, fill: 'forwards' });
        return wait(560);
      }
      function dismiss(list) {
        u.home.getAnimations().forEach(function (a) { a.cancel(); });
        var anims = list.map(function (s) { var a = s.animate([{ opacity: 1, transform: getComputedStyle(s).transform === 'none' ? 'none' : getComputedStyle(s).transform }, { opacity: 0, transform: 'translateY(60px) scale(.97)' }], { duration: 460, easing: IO, fill: 'forwards' }); a.onfinish = function () { s.style.visibility = 'hidden'; }; return a.finished; });
        anims.push(u.home.animate([{ transform: 'scale(.94)', filter: 'brightness(.6)' }, { transform: 'none', filter: 'brightness(1)' }], { duration: 520, easing: OUT, fill: 'forwards' }).finished);
        return Promise.all(anims).then(function () { return wait(150); });
      }
      function floatText(x, y, t, col) {
        var f = el(R, abs(x, y) + 'transform:translateX(-50%);font-size:15px;font-weight:800;color:' + col + ';z-index:40;white-space:nowrap;pointer-events:none;', t);
        f.animate([{ opacity: 0, transform: 'translate(-50%,6px)' }, { opacity: 1, transform: 'translate(-50%,-10px)', offset: .3 }, { opacity: 0, transform: 'translate(-50%,-34px)' }], { duration: 1300, easing: OUT }).onfinish = function () { f.remove(); };
      }
      function hop(pt) { pt.box.animate([{ transform: 'none' }, { transform: 'translateY(-9px) scale(1.04,.97)', offset: .35 }, { transform: 'translateY(0) scale(.98,1.02)', offset: .7 }, { transform: 'none' }], { duration: 620, easing: SPRING }); }
      function say(b) { b.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SPRING, fill: 'forwards' }); }
      async function swipe(to) {
        var fwd = to === (u.page + 1) % 4, x0 = fwd ? 300 : 90, x1 = fwd ? 90 : 300;
        await fingerTo(x0, 452, 450);
        u.fdot.animate([{ transform: 'scale(1)' }, { transform: 'scale(.82)' }], { duration: 160, fill: 'forwards' });
        await wait(120);
        u.finger.animate([{ transform: 'translate(' + x0 + 'px,452px)' }, { transform: 'translate(' + x1 + 'px,444px)' }], { duration: 420, easing: IO, fill: 'forwards' });
        u.fx = x1; u.fy = 444; u.page = to;
        u.cards.forEach(function (bt, i) {
          var k1 = u.off(i, to), k0 = k1 + (fwd ? 1 : -1);
          var p0 = u.slotT(k0), p1 = u.slotT(k1);
          bt.style.zIndex = 10 - Math.abs(k1);
          bt.animate([{ transform: p0.transform, opacity: p0.opacity }, { transform: p1.transform, opacity: p1.opacity }], { duration: 560, easing: OUT, fill: 'forwards' });
        });
        u.dotEls.forEach(function (d, i) { d.style.width = (i === to ? 18 : 6) + 'px'; d.style.background = i === to ? '#e8ecf5' : '#4a5266'; });
        u.hint.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = function () {
          u.hint.textContent = T.hints[to];
          u.hint.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: 'forwards' });
        };
        await wait(300);
        u.fdot.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 160, fill: 'forwards' });
        await wait(300);
      }
      function confetti(layer) {
        var cols = ['#f43f5e', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6'];
        for (var i = 0; i < 64; i++) {
          var w = 5 + Math.random() * 6, p = el(layer, abs(Math.random() * 390, -20, w, w * (Math.random() < .5 ? 2.4 : 1)) + 'border-radius:2px;background:' + cols[i % cols.length] + ';');
          var dx = (Math.random() - .5) * 120, dy = 340 + Math.random() * 520, rot = (Math.random() - .5) * 900;
          p.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg)', opacity: .9 }], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
        }
      }

      return (async function () {
        await wait(250);
        setHome(u);
        u.waterFill.style.height = Math.round(1277 / 3914 * 100) + '%';
        await wait(1000);
        /* su */
        showFinger(true); await fingerTo(195, 444, 800);
        await tap(u.cards[0]);
        var rp = el(u.home, abs(135, 384, 120, 120) + 'border-radius:50%;box-shadow:0 0 0 3px #3b82f6;pointer-events:none;z-index:4;');
        rp.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 700, easing: OUT }).onfinish = function () { rp.remove(); };
        floatText(195, 360, '+200 ml', '#6aa8ff');
        count(u.suVal, 1277, 1477, 800, function (v) { return Math.round(v) + ' / 3914 ml'; });
        setRing(u.r.su, 1477 / 3914); u.waterFill.style.height = Math.round(1477 / 3914 * 100) + '%';
        u.homePet.set('happy'); hop(u.homePet); setTimeout(function () { u.homePet.set('idle'); }, 1300);
        await wait(1100);
        /* besin */
        await swipe(1); await wait(400);
        await fingerTo(195, 444, 450); await tap(u.cards[1]);
        await present(u.cam);
        await fingerTo(195, 741, 600); await tap(u.shutter);
        u.flash.animate([{ opacity: 0 }, { opacity: .95, offset: .15 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
        showFinger(false);
        await wait(280);
        fade(u.an, true, 360);
        await wait(300);
        say(u.anBub);
        u.scan.animate([{ opacity: 0, transform: 'translateY(0)' }, { opacity: 1, transform: 'translateY(60px)', offset: .1 }, { opacity: 1, transform: 'translateY(340px)', offset: .5 }, { opacity: 1, transform: 'translateY(0)', offset: .95 }, { opacity: 0, transform: 'translateY(0)' }], { duration: 2400, iterations: 2, easing: 'ease-in-out' });
        u.sparks.forEach(function (s, i) { s.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .4 }, { opacity: .2, transform: 'scale(1.15)' }], { duration: 1300, delay: 250 + i * 330, iterations: 3, direction: 'alternate', easing: 'ease-in-out' }); });
        for (var i = 0; i < 4; i++) {
          var st = u.steps[i];
          st.tx.style.color = '#fff'; st.tx.style.fontWeight = '800';
          st.ic.style.boxShadow = 'inset 0 0 0 2px rgba(255,255,255,.18)';
          st.ic.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" style="display:block"><circle cx="10" cy="10" r="8.5" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="14 60"/></svg>';
          var sp = st.ic.firstChild.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 700, iterations: Infinity });
          await wait(780);
          sp.cancel();
          st.ic.style.boxShadow = 'none';
          st.ic.innerHTML = '<span style="position:absolute;inset:0;border-radius:50%;background:#10b981;display:grid;place-items:center">' + icon('check', 13, '#fff', false, 3.2) + '</span>';
          pop(st.ic.firstChild);
          st.tx.style.color = 'rgba(255,255,255,.75)'; st.tx.style.fontWeight = '600';
        }
        await wait(350);
        /* sonuç */
        fade(u.rs, true, 420);
        u.c1.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 120, easing: OUT, fill: 'forwards' });
        u.c2.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 260, easing: OUT, fill: 'forwards' });
        fade(u.saveBtn, true, 400, 500); fade(u.lib, true, 400, 600);
        await wait(420);
        say(u.rsBub); u.rsPet.set('happy'); hop(u.rsPet);
        tween(1200, function (p) { var e = eo(p); u.gArc.setAttribute('stroke-dasharray', (u.gLen * .87 * e).toFixed(1) + ' 999'); u.score.textContent = Math.round(87 * e); });
        count(u.kcal, 0, 455, 1100, function (v) { return String(Math.round(v)); });
        u.seg.forEach(function (s, i) { s.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 700, delay: 200 + i * 160, easing: OUT, fill: 'forwards' }); });
        u.macro.forEach(function (m, i) { count(m.b, 0, m.g, 900, function (v) { return Math.round(v) + 'g'; }); });
        fade(u.sum, true, 500, 700);
        await wait(700);
        u.marks.forEach(function (m, i) { pop(m, i * 130); });
        u.items.forEach(function (it, i) { it.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 300 + i * 90, easing: OUT, fill: 'forwards' }); });
        setTimeout(function () { u.rsPet.set('idle'); }, 1600);
        await wait(2100);
        showFinger(true); await fingerTo(195, 738, 650); await tap(u.saveBtn);
        /* afiyet olsun */
        fade(u.dn, true, 380);
        confetti(u.conf);
        await wait(250); hop(u.dnPet);
        await wait(2100);
        showFinger(false);
        await dismiss([u.cam, u.an, u.rs, u.dn]);
        count(u.kalVal, 1840, 2295, 900, function (v) { return Math.round(v) + ' / 3147 kcal'; });
        var add = [455, 17, 36, 27];
        u.mac.forEach(function (m, i) { var to = m.v0 + add[i]; count(m.val, m.v0, to, 900, function (v) { return String(Math.round(v)); }); setRing(m.ring, to / m.max); });
        setRing(u.r.kal, 2295 / 3147);
        u.kalSub.textContent = '✓ ' + T.mealLogged; u.kalSub.style.color = '#4ade80';
        u.homePet.set('happy'); hop(u.homePet); setTimeout(function () { u.homePet.set('idle'); }, 1300);
        await wait(1300);
        /* egzersiz */
        showFinger(true);
        await swipe(2); await wait(300);
        await swipe(3); await wait(400);
        await fingerTo(195, 444, 450); await tap(u.cards[3]);
        var M = u.st, P = M.route, L = P.getTotalLength(), p0 = P.getPointAtLength(0);
        var cam = { x: p0.x + 60, y: p0.y - 120, z: .55, cy: 430 };
        function applyCam() { M.world.style.transform = 'translate(' + (195 - cam.x * cam.z).toFixed(1) + 'px,' + (cam.cy - cam.y * cam.z).toFixed(1) + 'px) scale(' + cam.z.toFixed(3) + ')'; }
        applyCam(); M.setHead(p0, 0); M.animate();
        await present(u.wk);
        await wait(200); say(u.wkBub); hop(u.wkPet);
        await wait(1500);
        await fingerTo(157, 781, 650); await tap(u.startBtn);
        showFinger(false);
        /* geri sayım */
        fade(u.cd, true, 300);
        hop(u.cdPet);
        for (var n = 3; n >= 1; n--) {
          u.cdNum.textContent = String(n);
          u.cdNum.animate([{ transform: 'scale(1.35)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: SPRING });
          (function (k) { tween(780, function (p) { setRing(u.cdRing, ((3 - k) + p) / 3); }); })(n);
          await wait(800);
        }
        fade(u.lv, true, 350);
        fade(u.cd, false, 350, 150);
        fade(u.wkUi, false, 200, 300);
        await wait(300);
        /* metrikler — hızlandırılmış: 0 → 0,36 km */
        var S = { t: 0, km: 0 };
        function speed() { return 5.2 + Math.sin(S.t / 37) * .35; }
        function paint() {
          u.mTime.textContent = hms(S.t); u.mKcal.textContent = String(Math.round(S.t * .075));
          u.mSpeed.textContent = num(speed(), 1) + ' km/h'; u.mDist.textContent = num(S.km, 2) + ' km';
          var pc = Math.round(S.km % 1 * 100);
          u.hDist.textContent = num(S.km, 2) + ' km'; u.hSec.textContent = T.section + ' · ' + pc + '% · ' + hms(S.t);
          setRing(u.hRing, Math.max(.001, S.km % 1));
          u.pv[0].textContent = mss(S.t); u.pv[1].textContent = num(speed(), 1) + ' km/h'; u.pv[2].textContent = num(S.km, 2) + ' km';
        }
        u.hRing.style.transition = 'none';
        function run2(ms, t1, km1) { var t0 = S.t, k0 = S.km; return tween(ms, function (p) { S.t = t0 + (t1 - t0) * p; S.km = k0 + (km1 - k0) * p; paint(); }); }
        await run2(2600, 245, .36);
        /* hedef */
        showFinger(true); await fingerTo(195, 120, 600); await tap(u.tabs[1]);
        u.setTab(1);
        fade(u.mv, false, 220); fade(u.hv, true, 300, 120);
        hop(u.hvPet); say(u.hvBub);
        showFinger(false);
        await run2(2600, 420, .62);
        /* harita */
        showFinger(true); await fingerTo(298, 753, 600); await tap(u.mapBtn);
        showFinger(false);
        fade(u.dim, false, 400); fade(u.lv, false, 380); fade(u.mp, true, 380, 120);
        [P, M.glow, M.casing].forEach(function (q) { q.style.strokeDasharray = L; q.style.strokeDashoffset = L * .62; q.setAttribute('opacity', 1); });
        var pt0 = P.getPointAtLength(L * .38); M.setHead(pt0, 0);
        var c0 = { x: cam.x, y: cam.y, z: cam.z, cy: cam.cy };
        await tween(900, function (p) { var k = eo(p); cam.x = c0.x + (pt0.x - c0.x) * k; cam.y = c0.y + (pt0.y - c0.y) * k; cam.z = c0.z + (1 - c0.z) * k; cam.cy = c0.cy + (330 - c0.cy) * k; applyCam(); });
        var marked = false, t0 = S.t, k0 = S.km;
        await tween(5200, function (p) {
          var e = .38 + .62 * p;
          [P, M.glow, M.casing].forEach(function (q) { q.style.strokeDashoffset = L * (1 - e); });
          var pt = P.getPointAtLength(L * e), nx = P.getPointAtLength(Math.min(L, L * e + 8));
          var ang = (nx.x === pt.x && nx.y === pt.y) ? 0 : Math.atan2(nx.y - pt.y, nx.x - pt.x) * 180 / Math.PI + 90;
          M.setHead(pt, ang);
          cam.x += (pt.x - cam.x) * .1; cam.y += (pt.y - cam.y) * .1; applyCam();
          S.t = t0 + (698 - t0) * p; S.km = k0 + (1.02 - k0) * p; paint();
          if (!marked && S.km >= 1) { marked = true; M.addMark(pt, 1, "11'18\"", pt.x > 560); }
        });
        await wait(500);
        showFinger(true); await fingerTo(29, 79, 650); await tap(u.mpBack);
        fade(u.mp, false, 300); fade(u.lv, true, 350); fade(u.dim, true, 350);
        await wait(700);
        await fingerTo(29, 79, 200); await tap(u.lvX);
        showFinger(false);
        await dismiss([u.wk]);
        count(u.egzVal, 2, 14, 900, function (v) { return Math.round(v) + ' / 30 ' + T.min; });
        setRing(u.r.egz, 14 / 30);
        u.egzSub.textContent = '○ ' + T.exLeft.replace('{n}', 16);
        count(u.suVal, 3914, 4114, 900, function (v) { return '1477 / ' + Math.round(v) + ' ml'; });
        setRing(u.r.su, 1477 / 4114); u.waterFill.style.height = Math.round(1477 / 4114 * 100) + '%';
        floatText(80, 318, T.goalFloat.replace('{n}', 200), '#6aa8ff');
        u.homePet.set('happy'); hop(u.homePet); setTimeout(function () { u.homePet.set('idle'); }, 1300);
        await wait(1600);
        showFinger(true);
        await swipe(0); await wait(500);
        showFinger(false);
        await wait(700);
      })();
    }

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    (async function loop() {
      if (reduce) { var s = build(); requestAnimationFrame(function () { setHome(s); s.waterFill.style.height = '33%'; }); return; }
      while (!dead) {
        var u = build();
        u.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        await run(u);
        if (dead) return;
        u.root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
        await wait(420);
        u.root.remove();
      }
    })();

    return { destroy: function () { dead = true; ro && ro.disconnect(); io && io.disconnect(); stage.remove(); } };
  }

  window.SuuPhoneTour = { mount: mount, streetMap: streetMap, TXT: TXT };
})();
