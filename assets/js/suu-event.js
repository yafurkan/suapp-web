/* Suu — site etkinliği: ana sayfadaki hediye kutusu.
   Kutunun görünüp görünmeyeceği, kime ve ne sıklıkta çıkacağı yönetim panelinden gelir (worker /event).
   Etkinlik kapalıysa tek bir küçük istek yapılır, sayfaya hiçbir şey eklenmez.
   Önizleme: /?hediye=classic | newyear | heart (kurallara bakmaz, sayılmaz). */
(function () {
  'use strict';
  var API = 'https://suu-gift-codes.suuapp.workers.dev';
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  /* [etiket, kapat, başlık, alt satır, şimdi git, vazgeç] */
  var TEXT = {
    tr: ['Sana bir hediyemiz var!', 'Hediye kutusunu kapat', 'Seni 1 aylık hediye sayfasına yönlendiriyoruz', '1 ay Suu Premium. E-postanı yaz, kodun ekrana gelsin.', 'Şimdi git', 'Vazgeç'],
    en: ['We have a gift for you!', 'Close the gift box', 'Taking you to your 1-month gift', 'One month of Suu Premium. Enter your email and your code appears.', 'Go now', 'Not now'],
    ar: ['لدينا هدية لك!', 'إغلاق صندوق الهدية', 'ننقلك الآن إلى صفحة هدية الشهر', 'شهر من Suu Premium. اكتب بريدك الإلكتروني ويظهر رمزك على الشاشة.', 'اذهب الآن', 'ليس الآن'],
    ru: ['У нас для тебя подарок!', 'Закрыть подарок', 'Переходим к подарку на 1 месяц', 'Месяц Suu Premium. Укажи почту, и код появится на экране.', 'Перейти сейчас', 'Не сейчас'],
    de: ['Wir haben ein Geschenk für dich!', 'Geschenkbox schließen', 'Wir bringen dich zu deinem 1-Monats-Geschenk', 'Ein Monat Suu Premium. E-Mail eingeben, schon erscheint dein Code.', 'Jetzt öffnen', 'Nicht jetzt'],
    it: ['Abbiamo un regalo per te!', 'Chiudi il pacco regalo', 'Ti portiamo al tuo regalo di 1 mese', 'Un mese di Suu Premium. Scrivi la tua email e il codice appare sullo schermo.', 'Vai ora', 'Non ora'],
    uk: ['У нас для тебе подарунок!', 'Закрити подарунок', 'Переходимо до подарунка на 1 місяць', 'Місяць Suu Premium. Вкажи пошту, і код з’явиться на екрані.', 'Перейти зараз', 'Не зараз'],
    fr: ['On a un cadeau pour toi !', 'Fermer le cadeau', 'On t’emmène vers ton cadeau d’un mois', 'Un mois de Suu Premium. Saisis ton e-mail et ton code s’affiche.', 'J’y vais', 'Pas maintenant'],
    es: ['¡Tenemos un regalo para ti!', 'Cerrar el regalo', 'Te llevamos a tu regalo de 1 mes', 'Un mes de Suu Premium. Escribe tu correo y tu código aparece en pantalla.', 'Ir ahora', 'Ahora no']
  };
  var T = TEXT[lang]; if (!T || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  var PAGE = lang === 'tr' ? '/hediye-kod.html' : lang === 'en' ? '/gift-code.html' : '/gift-code-' + lang + '.html';
  var preview = new URLSearchParams(location.search).get('hediye');
  if (['classic', 'newyear', 'heart'].indexOf(preview) < 0) preview = '';

  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function put(s, k, v) { try { s.setItem(k, v); } catch (e) { } }
  function box(name) { try { return window[name]; } catch (e) { return null; } }
  var L = box('localStorage'), S = box('sessionStorage');
  function hit(k) {
    if (preview) return; var body = JSON.stringify({ k: k });
    try { if (navigator.sendBeacon && navigator.sendBeacon(API + '/event/hit', body)) return; } catch (e) { }
    try { fetch(API + '/event/hit', { method: 'POST', body: body, keepalive: true }).catch(function () { }); } catch (e) { }
  }
  function day(ms) { var d = new Date(ms); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); }

  /* Panelde seçilen kurallar. */
  function allowed(e) {
    if (!e || !e.on) return false;
    if (get(L, 'suu-gift-done')) return false;
    if (e.langs && e.langs.length && e.langs.indexOf(lang) < 0) return false;
    var phone = matchMedia('(max-width: 768px)').matches || /iPhone|Android.+Mobile/.test(navigator.userAgent);
    if (e.where === 'phone' && !phone || e.where === 'desktop' && phone) return false;
    if (/iPhone|iPad/.test(navigator.userAgent) && !e.ios || /Android/.test(navigator.userAgent) && !e.android) return false;
    var m = {}; try { m = JSON.parse(get(L, 'suu-gift') || '{}') || {}; } catch (x) { }
    if (m.r !== e.round) m = { r: e.round, b: Math.floor(Math.random() * 100), t: 0 };
    if (m.b >= e.share) { put(L, 'suu-gift', JSON.stringify(m)); return false; }
    var now = Date.now(), here = get(S, 'suu-gift');
    if (here === e.round + ':x') return false;
    if (here !== e.round + ':on') {
      if (m.t && (e.every === 'once' || e.every === 'daily' && day(m.t) === day(now) || e.every === 'weekly' && now - m.t < 6048e5)) return false;
    }
    return { mark: function () { m.t = now; put(L, 'suu-gift', JSON.stringify(m)); if (here !== e.round + ':on') { put(S, 'suu-gift', e.round + ':on'); hit('seen'); } } };
  }

  var CSS = '.gft{position:fixed;inset-inline-start:22px;bottom:16px;z-index:80;width:150px;height:158px;animation:gft-in .7s cubic-bezier(.2,1.5,.4,1) both}' +
    '@keyframes gft-in{from{transform:translateY(130%)}}' +
    '.gft canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}' +
    '.gft__b{position:absolute;inset:34px 8px 0;padding:0;border:0;background:none;border-radius:26px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.gft__b:focus-visible,.gft__x:focus-visible,.gfs button:focus-visible{outline:3px solid #2F7BF6;outline-offset:3px}' +
    '.gft__s{position:absolute;inset-inline-start:0;bottom:calc(100% - 26px);width:max-content;max-width:210px;margin:0;padding:.6rem .95rem;border-radius:18px;background:#fff;color:#12203A;font:800 .98rem/1.25 Nunito,"Noto Sans Arabic",system-ui,sans-serif;box-shadow:0 10px 26px -8px rgba(12,34,80,.42);pointer-events:none;transition:opacity .3s,transform .3s}' +
    '.gft__s::after{content:"";position:absolute;inset-inline-start:62px;bottom:-6px;width:16px;height:16px;background:inherit;border-radius:4px;transform:rotate(45deg)}' +
    /* Telefonda sayfanın başındayken kutu, sahnedeki kedinin balonunun üstüne gelir; kaydırılana kadar o balon susar. */
    '@media(max-width:768px){body:has(.gft.is-top) .scene__say{visibility:hidden}}' +
    '.gft.is-quiet .gft__s{opacity:0;transform:translateY(8px) scale(.94)}.gft:hover .gft__s{opacity:1;transform:none}' +
    '.gft__x{position:absolute;inset-inline-end:-8px;top:44px;width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}' +
    '.gft__x i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#fff;color:#41506B;box-shadow:0 3px 10px rgba(12,34,80,.3)}' +
    '@media(max-width:768px){.gft{inset-inline-start:10px;bottom:calc(78px + env(safe-area-inset-bottom,0px));width:112px;height:118px}.gft__b{inset:24px 4px 0}.gft__s{font-size:.86rem;white-space:nowrap;max-width:none;bottom:calc(100% - 18px)}.gft__s::after{inset-inline-start:44px}.gft__x{top:26px;inset-inline-end:-14px}}' +
    '.gft-off .gft{visibility:hidden}@media print{.gft{display:none}}' +
    '.gfs{--ink:#12203A;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;color:var(--ink);background:linear-gradient(#8CC9FF,#D9EFFF 58%,#F3FAFF);font-family:Nunito,"Noto Sans Arabic",system-ui,sans-serif}' +
    '.gfs[open]{animation:gfs-in .3s ease both}@keyframes gfs-in{from{opacity:0}}.gfs::backdrop{background:none}' +
    '.gfs svg.g{position:absolute;left:0;bottom:0;width:100%;height:46%}.gfs .g1{fill:#B9E6C9}.gfs .g2{fill:#6CC98A}.gfs .g3{fill:#4FB574}' +
    '.gfs[data-look=newyear]{--ink:#fff;background:linear-gradient(#0E1747,#28307C 55%,#5057A8)}.gfs[data-look=newyear] .g1{fill:#8FA3E0}.gfs[data-look=newyear] .g2{fill:#E9F1FF}.gfs[data-look=newyear] .g3{fill:#CFDDF8}' +
    '.gfs[data-look=heart]{background:linear-gradient(#FFB6D0,#FFE1EC 58%,#FFF5F8)}.gfs[data-look=heart] .g1{fill:#FFD0E0}.gfs[data-look=heart] .g2{fill:#FF9DBF}.gfs[data-look=heart] .g3{fill:#FF86AF}' +
    '.gfs canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}' +
    '.gfs__w{position:absolute;inset-inline:0;top:0;height:39%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:16px 20px 0;text-align:center;opacity:0;transform:translateY(14px) scale(.96);transition:opacity .35s .45s,transform .5s .45s cubic-bezier(.2,1.5,.4,1)}' +
    '.gfs.is-open .gfs__w{opacity:1;transform:none}' +
    '.gfs h2{margin:0;max-width:20ch;font-family:inherit;font-weight:900;font-size:clamp(1.7rem,min(5.4vw,6.6vh),3.5rem);line-height:1.08;letter-spacing:-.02em;color:inherit;text-wrap:balance}[dir=rtl] .gfs h2{letter-spacing:0;line-height:1.3}' +
    '.gfs p{margin:.7rem 0 0;max-width:34ch;font-weight:700;font-size:clamp(1rem,.94rem + .4vw,1.25rem);line-height:1.4;color:inherit;text-wrap:balance}' +
    '.gfs__a{position:absolute;inset-inline:0;bottom:calc(clamp(18px,4.5vh,44px) + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:6px;z-index:2}' +
    '.gfs__go{position:relative;overflow:hidden;min-height:58px;min-width:220px;padding:.7rem 1.8rem;border:0;border-radius:20px;background:linear-gradient(#4F95FF,#1F62E6);box-shadow:0 5px 0 #1747AE,0 16px 26px -12px rgba(10,40,110,.6),inset 0 1.5px 0 rgba(255,255,255,.4);color:#fff;font-weight:900;font-size:1.2rem;line-height:1.1;font-family:inherit;cursor:pointer}' +
    '.gfs__go i{position:absolute;inset:0;background:rgba(255,255,255,.24);transform:scaleX(0);transform-origin:left}[dir=rtl] .gfs__go i{transform-origin:right}.gfs__go span{position:relative}' +
    '.gfs__go:active{transform:translateY(4px);box-shadow:0 1px 0 #1747AE}' +
    '.gfs__no{min-height:44px;padding:0 1.2rem;border:0;background:none;color:#0E3B22;font-weight:800;font-size:1rem;line-height:1;font-family:inherit;cursor:pointer}.gfs[data-look=newyear] .gfs__no{color:#1B2560}.gfs[data-look=heart] .gfs__no{color:#6B1236}' +
    '@media(max-height:520px){.gfs__w{height:38%}.gfs p{display:none}.gfs__a{flex-direction:row;justify-content:center}}' +
    '@media(prefers-reduced-motion:reduce){.gft,.gfs[open]{animation:none}.gfs__w,.gft__s{transition:none}}';

  function add(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return 1 - Math.pow(1 - k, 3); }

  function show(e, mark) {
    var P = window.SuuPals, B = window.SuuGiftBox, look = e.look, calm = P.calm();
    var css = el('style'); css.textContent = CSS; document.head.appendChild(css);
    var w = el('div', 'gft', '<canvas aria-hidden="true"></canvas><p class="gft__s"></p><button type="button" class="gft__b"></button><button type="button" class="gft__x"><i><svg width="13" height="13" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 2l8 8M10 2 2 10"/></svg></i></button>');
    var tap = w.querySelector('.gft__b'), x = w.querySelector('.gft__x'), say = w.querySelector('.gft__s');
    say.textContent = T[0]; say.setAttribute('aria-hidden', 'true'); tap.setAttribute('aria-label', T[0]); x.setAttribute('aria-label', T[1]);
    document.body.appendChild(w); mark();
    var top = function () { w.classList.toggle('is-top', scrollY < 150); }; top(); addEventListener('scroll', top, { passive: true });
    setTimeout(function () { w.classList.add('is-quiet'); }, matchMedia('(max-width:768px)').matches ? 6000 : 9000);

    /* Köşedeki kutu: sallanır, dost kapağı kaldırıp bakar, sonra saklanır. */
    var kinds = ['cat', 'dog'], first = P.look().species === 'dog' ? 1 : 0;
    var idle = P.Stage(w.querySelector('canvas'), function (c, W, H, t) {
      var k = t % 6.4, s = W * .72, who = kinds[(first + Math.floor(t / 6.4)) % 2];
      var up = calm ? 1 : k < 1.6 ? 0 : k < 4.8 ? ease((k - 1.6) / .5) : 1 - ease((k - 4.8) / .35);
      var sh = !calm && k > .7 && k < 1.6 ? Math.sin(k * 34) * .055 * Math.sin((k - .7) / .9 * Math.PI) : 0;
      var o = { x: W / 2, y: H - s * .1, size: s, look: look, tilt: sh, squash: !calm && k > 1.45 && k < 1.75 ? .07 * Math.sin((k - 1.45) / .3 * Math.PI) : 0, layer: 'back', lift: up * .72, lidR: -up * .2 };
      B.draw(c, o);
      if (up > .01) { var z = s * .74; c.save(); c.beginPath(); c.rect(0, 0, W, H - s * .3); c.clip(); P.pet(c, { x: W / 2 - z / 2, y: H - s * .1 - z * .97 - up * s * .3 + (1 - up) * s * .3, size: z, species: who, stage: 1, t: t, act: 'idle', joy: 1, shadow: false }); c.restore(); }
      o.layer = 'front'; B.draw(c, o);
    });
    idle.start();

    x.addEventListener('click', function () { put(S, 'suu-gift', (e.round || 0) + ':x'); idle.stop(); w.remove(); });
    tap.addEventListener('click', function () { hit('open'); idle.stop(); scene(e, w, function () { idle.start(); }); });
  }

  /* Açılış sahnesi: kutu ortaya uçar, sallanır, kapağı fırlar, dostlar dışarı atlar. */
  function scene(e, from, back) {
    var P = window.SuuPals, B = window.SuuGiftBox, look = e.look, calm = P.calm(), root = document.documentElement;
    var d = el('dialog', 'gfs', '<svg class="g" viewBox="0 0 1440 460" preserveAspectRatio="none" aria-hidden="true"><path class="g1" d="M0 110C180 0 380 0 560 90s360 90 540 10 260-70 340-30v390H0z"/><path class="g2" d="M0 190C240 152 480 144 720 144s480 8 720 46v270H0z"/><path class="g3" d="M0 330c260-40 480-50 720-50s460 10 720 50v130H0z"/></svg><canvas aria-hidden="true"></canvas><div class="gfs__w"><h2 id="gfsT"></h2><p id="gfsP"></p></div><div class="gfs__a"><button type="button" class="gfs__go"><i></i><span></span></button><button type="button" class="gfs__no"></button></div>');
    d.dataset.look = look; d.setAttribute('aria-labelledby', 'gfsT'); d.setAttribute('aria-describedby', 'gfsP');
    var go = d.querySelector('.gfs__go'), bar = go.querySelector('i'), left = false;
    d.querySelector('h2').textContent = T[2]; d.querySelector('p').textContent = T[3]; go.querySelector('span').textContent = T[4]; d.querySelector('.gfs__no').textContent = T[5];
    var r = from.getBoundingClientRect(), dust = P.Dust(), t0 = 0, popped = false, OPEN = calm ? 0 : 1.45, WAIT = calm ? 8 : 4.4;
    document.body.appendChild(d); root.classList.add('gft-off'); d.showModal(); go.focus({ preventScroll: true });

    var st = P.Stage(d.querySelector('canvas'), function (c, W, H, t, dt) {
      if (!popped && calm) pop(W, H);
      t0 += dt; var k = calm ? 9 : t0, s = Math.min(W * .4, H * .27, 300), gy = H * .775, cx = W / 2;
      B.air(c, look, W, H, t);
      var f = ease(k / .6), sx = r.left + r.width / 2, sy = r.bottom - 10, bx = sx + (cx - sx) * f, by = sy + (gy - sy) * f - Math.sin(Math.min(1, k / .6) * Math.PI) * H * .14, bs = r.width * .72 + (s - r.width * .72) * f;
      if (!popped && k >= OPEN) pop(W, H);
      var j = k - OPEN, q = Math.max(0, Math.min(1, (k - .65) / .8)), shake = j < 0 && k > .65 ? Math.sin(k * 40) * .085 * q : 0;
      var land = k > .55 && k < .85 ? .12 * Math.sin((k - .55) / .3 * Math.PI) : j > 0 && j < .35 ? -.1 * Math.sin(j / .35 * Math.PI) : 0;
      var o = { x: bx, y: by, size: bs, look: look, tilt: shake, squash: land, layer: 'back' };
      B.draw(c, o);
      if (j >= 0) kinds(c, 0, j, W, s, cx, gy, t, bs);
      o.layer = 'front';
      if (j >= 0) { var a = calm ? 0 : j; o.lidX = a * .9; o.lidY = -a * 3.6 + a * a * 4.2; o.lidR = a * 5; o.lidA = calm ? 0 : j > 1.1 ? 0 : 1; }
      B.draw(c, o);
      if (j >= 0) kinds(c, 1, j, W, s, cx, gy, t, bs);
      dust.draw(c, dt);
      if (popped && !left && !document.hidden) { var p = Math.max(0, (t0 - OPEN - .5) / WAIT); bar.style.transform = 'scaleX(' + Math.min(1, p) + ')'; if (p >= 1) leave(); }
    });
    /* Kutunun ağzından yana doğru yay çizerek atlarlar: önce kutunun arkasında, sonra önünde. */
    function kinds(c, over, j, W, s, cx, gy, t, bs) {
      ['cat', 'dog'].forEach(function (sp, i) {
        var u = calm ? 1 : Math.max(0, Math.min(1, (j - i * .16) / .75)); if ((u > .42 ? 1 : 0) !== over) return;
        var z = s * (.62 + .46 * u), dir = i ? 1 : -1, far = Math.min(s * 1.02, W / 2 - z * .5);
        var x = cx + dir * far * u, foot = gy + s * .06 * u - Math.sin(u * Math.PI) * s * .62 - (1 - u) * s * .12, act = u < 1 ? 'cheer' : j < 3 ? 'cheer' : 'wave';
        P.pet(c, { x: x - z / 2, y: foot - z * .97, size: z, species: sp, stage: 1, t: t + i * .6, act: calm ? 'idle' : act, joy: 1, shadow: u === 1 });
      });
    }
    function pop(W, H) {
      popped = true; d.classList.add('is-open'); if (calm) { setTimeout(function () { if (d.isConnected && !left) leave(); }, WAIT * 1000); return; }
      P.play('pet_pop'); dust.confetti(W / 2, H * .62, 90, Math.min(720, H * .8)); if (look === 'heart') dust.hearts(W / 2, H * .55, 14, 70);
    }
    function leave() {
      if (left) return; left = true; hit('go');
      location.href = PAGE + '?src=' + (preview ? 'onizleme' : 'box') + '&kutu=' + look;
    }
    function shut() { left = true; st.stop(); root.classList.remove('gft-off'); if (d.open) d.close(); d.remove(); window.removeEventListener('pageshow', again); back(); from.querySelector('.gft__b').focus({ preventScroll: true }); }
    function again(ev) { if (ev.persisted) shut(); }
    go.addEventListener('click', leave); d.querySelector('.gfs__no').addEventListener('click', shut);
    d.addEventListener('cancel', function (ev) { ev.preventDefault(); shut(); }); window.addEventListener('pageshow', again);
    st.start();
  }

  /* Karşılama perdesi bitmeden ve paneldeki bekleme dolmadan görünmez. */
  function calmDown(sec) {
    return new Promise(function (ok) {
      (function look() { if (document.documentElement.classList.contains('hello')) return setTimeout(look, 300); setTimeout(ok, sec * 1000); })();
    });
  }
  function run(e, mark) {
    calmDown(preview ? .3 : e.delay).then(function () {
      return Promise.all([window.SuuPals ? 0 : add('/assets/js/suu-pals.js?v=1'), window.SuuGiftBox ? 0 : add('/assets/js/suu-giftbox.js?v=1')]);
    }).then(function () { return window.SuuPals.ready(); }).then(function () { show(e, mark); }).catch(function () { });
  }
  if (preview) return run({ look: preview, round: 0 }, function () { });
  fetch(API + '/event').then(function (r) { return r.json(); }).then(function (e) { var ok = allowed(e); if (ok) run(e, ok.mark); }).catch(function () { });
})();
