/* Suu — yasal sayfaların dostları (gizlilik politikası, kullanım şartları).
   legal.js metni ve dili yönetir; bu dosya yalnız süsü çizer: üstteki sahne,
   okudukça koşan "başa dön" dostu ve sondaki kutlama. Hukuki metne dokunmaz.
   Çizimler suu-pet.js'ten, tuval saati suu-pals.js'ten gelir. */
(function () {
  'use strict';
  var P = window.SuuPals; if (!P) return;
  var terms = document.body.getAttribute('data-page') === 'terms';

  /* hi: ilk selam [gizlilik, şartlar] · tip: içindekiler ipucu · end/ask: sayfa sonu */
  var T = {
    tr: { hi: ['Gizliliğin önemli. Gel, birlikte okuyalım!', 'Gel, kuralları birlikte okuyalım!'], tip: 'İçindekiler’den istediğin bölüme atlayabilirsin.', love: 'Mırr… Bunu çok sevdim!', hug: 'Hayvanı sev', sound: 'Ses', end: 'Sonuna geldik, bravo!', ask: 'Aklına takılan bir şey varsa bize yaz.', mail: 'Bize yaz', cat: 'Pati', dog: 'Badem' },
    en: { hi: ['Your privacy matters. Let’s read this together!', 'Let’s read the rules together!'], tip: 'Use the contents list to jump to any section.', love: 'Aww… I loved that!', hug: 'Stroke the pet', sound: 'Sound', end: 'We made it to the end!', ask: 'Got a question? Write to us.', mail: 'Write to us', cat: 'Mittens', dog: 'Peanut' },
    ar: { hi: ['خصوصيتك مهمة. هيا نقرأ معًا!', 'هيا نقرأ القواعد معًا!'], tip: 'من قائمة المحتويات يمكنك الانتقال إلى أي قسم.', love: 'آه… أحببت ذلك كثيرًا!', hug: 'داعب الحيوان', sound: 'الصوت', end: 'وصلنا إلى النهاية، أحسنت!', ask: 'هل لديك سؤال؟ راسلنا.', mail: 'راسلنا', cat: 'مشمش', dog: 'لوز' },
    ru: { hi: ['Твоя приватность важна. Почитаем вместе!', 'Давай прочитаем правила вместе!'], tip: 'Через содержание можно перейти к любому разделу.', love: 'Ммм… Мне очень понравилось!', hug: 'Погладить питомца', sound: 'Звук', end: 'Мы дочитали до конца, ура!', ask: 'Остались вопросы? Напиши нам.', mail: 'Написать нам', cat: 'Мурка', dog: 'Шарик' },
    de: { hi: ['Deine Privatsphäre ist wichtig. Lesen wir zusammen!', 'Lesen wir die Regeln zusammen!'], tip: 'Über den Inhalt springst du zu jedem Abschnitt.', love: 'Hach… Das hat mir gefallen!', hug: 'Tier streicheln', sound: 'Ton', end: 'Geschafft, wir sind am Ende!', ask: 'Noch Fragen? Schreib uns.', mail: 'Schreib uns', cat: 'Mieze', dog: 'Bello' },
    it: { hi: ['La tua privacy conta. Leggiamo insieme!', 'Leggiamo le regole insieme!'], tip: 'Dall’indice puoi passare a qualsiasi sezione.', love: 'Che bello… Mi è piaciuto tanto!', hug: 'Accarezza l’animale', sound: 'Suono', end: 'Siamo arrivati alla fine!', ask: 'Hai una domanda? Scrivici.', mail: 'Scrivici', cat: 'Micio', dog: 'Fido' },
    uk: { hi: ['Твоя приватність важлива. Почитаймо разом!', 'Прочитаймо правила разом!'], tip: 'Через зміст можна перейти до будь-якого розділу.', love: 'Мрр… Мені дуже сподобалося!', hug: 'Погладити улюбленця', sound: 'Звук', end: 'Ми дочитали до кінця, ура!', ask: 'Є запитання? Напиши нам.', mail: 'Написати нам', cat: 'Мурка', dog: 'Шарик' },
    es: { hi: ['Tu privacidad importa. ¡Leamos juntos!', '¡Leamos las reglas juntos!'], tip: 'Desde el contenido puedes saltar a cualquier sección.', love: 'Ay… ¡Me encantó!', hug: 'Acariciar a la mascota', sound: 'Sonido', end: '¡Llegamos al final!', ask: '¿Tienes alguna duda? Escríbenos.', mail: 'Escríbenos', cat: 'Michi', dog: 'Cacahuete' },
    fr: { hi: ['Ta vie privée compte. Lisons ensemble !', 'Lisons les règles ensemble !'], tip: 'Le sommaire te mène à la section de ton choix.', love: 'Oh… J’ai adoré ça !', hug: 'Caresser l’animal', sound: 'Son', end: 'Nous voilà au bout, bravo !', ask: 'Une question ? Écris-nous.', mail: 'Écris-nous', cat: 'Minou', dog: 'Cacahuète' },
    hi: { hi: ['आपकी निजता अहम है। आइए साथ पढ़ें!', 'आइए नियम साथ पढ़ें!'], tip: 'विषय-सूची से किसी भी भाग पर जा सकते हैं।', love: 'आह… मुझे बहुत अच्छा लगा!', hug: 'पालतू को सहलाएँ', sound: 'ध्वनि', end: 'हम अंत तक पहुँच गए, शाबाश!', ask: 'कोई सवाल है? हमें लिखें।', mail: 'हमें लिखें', cat: 'मिनी', dog: 'मोती' }
  };
  function $(s, r) { return (r || document).querySelector(s); }
  function each(s, fn) { Array.prototype.forEach.call(document.querySelectorAll(s), fn); }
  function tx() { return T[document.documentElement.lang] || T.en; }

  /* ── Metinler: dil değişince legal.js haber verir ── */
  var say = $('#legalSay'), line = 'hi';
  function text(k) { var v = tx()[k]; return k === 'hi' ? v[terms ? 1 : 0] : v; }
  function speak(k) {
    line = k; if (!say) return; say.textContent = text(k);
    say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop');
  }
  function words() {
    var t = tx();
    if (say) say.textContent = text(line);
    each('[data-pal]', function (el) { el.textContent = t[el.getAttribute('data-pal')]; });
    each('[data-hug]', function (b) { b.setAttribute('aria-label', t.hug + ': ' + t[b.getAttribute('data-hug')]); });
    each('[data-sound]', function (b) { b.setAttribute('aria-label', t.sound); b.title = t.sound; });
  }
  document.addEventListener('suu:lang', words); words();

  /* ── Ses tercihi ana sayfayla ortaktır ── */
  function loud() { try { return localStorage.getItem('suu-sound') !== '0'; } catch (e) { return true; } }
  function paintSound() { each('[data-sound]', function (b) { b.setAttribute('aria-pressed', loud() ? 'true' : 'false'); }); }
  each('[data-sound]', function (b) {
    b.addEventListener('click', function () { try { localStorage.setItem('suu-sound', loud() ? '0' : '1'); } catch (e) { } paintSound(); P.play('pet_pop'); });
  });
  paintSound();

  /* Görünürken çalışan sahne: ekran dışındaki tuval pil yemez. */
  function whenSeen(el, on, off) {
    if (!window.IntersectionObserver) { on(); return; }
    new IntersectionObserver(function (l) { if (l[l.length - 1].isIntersecting) on(); else off(); }, { rootMargin: '60px' }).observe(el);
  }

  /* İki dostlu sahne. Yerleri görünmez düğmelerden okunur, böylece CSS tek kaynaktır. */
  function duo(box, opt) {
    var cv = $('canvas', box); if (!cv) return null;
    var dust = P.Dust(), now = 0, geo = null, act = {}, enter = opt.enter ? 1.5 : 0, started = null;
    function G() {
      var b = cv.getBoundingClientRect(); geo = {};
      ['cat', 'dog'].forEach(function (s) { var r = $('[data-hug=' + s + ']', box).getBoundingClientRect(); geo[s] = { x: r.left + r.width / 2 - b.left, foot: r.bottom - b.top, s: r.width }; });
    }
    function go(who, name, sec) { act[who] = { n: name, end: now + sec }; }
    var stage = P.Stage(cv, function (c, w, h, t, dt) {
      if (!geo) G(); now = t; if (started === null) started = t;
      var q = P.calm() || !enter ? 1 : Math.min(1, (t - started) / enter), e = 1 - Math.pow(1 - q, 2);
      ['cat', 'dog'].forEach(function (sp, i) {
        var g = geo[sp], s = g.s, a = act[sp], n = a && t < a.end ? a.n : opt.rest(sp, t), x = g.x, side = i ? 1 : -1;
        if (q < 1) { x += side * (1 - e) * (w * .5); n = 'run'; }
        P.pet(c, { x: x - s / 2, y: g.foot - s * .97, size: s, species: sp, stage: 'young', t: t + i * .9, act: n, speed: 1, joy: n === 'cheer' ? 1 : 0, flip: q < 1 && side > 0 });
      });
      dust.draw(c, dt);
    });
    if (window.ResizeObserver) new ResizeObserver(function () { geo = null; stage.paint(); }).observe(box);
    Array.prototype.forEach.call(box.querySelectorAll('[data-hug]'), function (b) {
      b.addEventListener('click', function () {
        var sp = b.getAttribute('data-hug'), g; if (!geo) G(); g = geo[sp];
        go(sp, 'cheer', 1.8); dust.hearts(g.x, g.foot - g.s * .8, 6, g.s * .6);
        P.play(sp === 'cat' ? 'pet_purr' : 'pet_bark'); if (opt.hug) opt.hug(sp); if (P.calm()) stage.paint();
      });
    });
    return {
      stage: stage, go: go,
      party: function () { if (!geo) G(); ['cat', 'dog'].forEach(function (s) { var g = geo[s]; go(s, 'cheer', 2.7); dust.confetti(g.x, g.foot - g.s * .8, 26, Math.min(300, g.s * 2.6)); }); }
    };
  }

  P.ready().then(function () {
    /* 1. Üst sahne: dostlar koşarak gelir, selam verir, okurken ara sıra düşünür. */
    var top = $('#legalScene');
    if (top) {
      var taps = 0, hero = duo(top, {
        enter: true,
        rest: function (sp, t) { var k = (t + (sp === 'dog' ? 5 : 0)) % 11; return t < 4.2 ? 'wave' : k > 7.5 ? 'think' : 'idle'; },
        hug: function (sp) { say.setAttribute('data-by', sp); speak(++taps % 2 ? 'love' : 'tip'); }
      });
      if (hero) whenSeen(top, hero.stage.start, hero.stage.stop);
      top.classList.add('is-on');
    }

    /* 2. "Başa dön": okudukça halkası dolar, sayfa kayarken dost koşar. */
    var up = $('#legalTop'), uc = up && $('canvas', up);
    if (uc) {
      var ring = $('.legal-top__val', up), moved = 0, dir = 1, lastY = scrollY, who = P.look().species, vis = false;
      var mini = P.Stage(uc, function (c, w, h, t) {
        var run = performance.now() - moved < 260 && !P.calm();
        P.pet(c, { x: 0, y: h * .02, size: w, species: who, stage: 'young', t: t, act: run ? 'run' : 'idle', speed: .8, flip: run && dir < 0, shadow: false });
      });
      var read = function () {
        var art = $('.legal-body').getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - art.top) / Math.max(1, art.height)));
        ring.style.strokeDasharray = (p * 100).toFixed(1) + ' 200';
        if (Math.abs(scrollY - lastY) > 1) { dir = scrollY > lastY ? 1 : -1; moved = performance.now(); } lastY = scrollY;
        var v = scrollY > 900; if (v !== vis) { vis = v; if (v) mini.start(); else mini.stop(); }
      };
      addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
    }

    /* 3. Sayfa sonu: ilk görüldüğünde bir kez kutlama. */
    var end = $('#legalEnd');
    if (end) {
      var fin = duo(end, { rest: function (sp, t) { return (t + (sp === 'dog' ? 3 : 0)) % 8 < 2.4 ? 'wave' : 'idle'; } }), did = false;
      if (fin) whenSeen(end, fin.stage.start, fin.stage.stop);
      if (fin && window.IntersectionObserver) new IntersectionObserver(function (l, ob) {
        if (did || !l[l.length - 1].isIntersecting) return; did = true; ob.disconnect(); setTimeout(fin.party, 250);
      }, { threshold: .55 }).observe(end);
    }
  }).catch(function () { });
})();
