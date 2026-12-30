/* Suu — hediye kodu sayfası: kutu sahnesi, form, sonuç, dost odası.
   Metinler ve ayarlar sayfadaki window.SUU_GIFT'ten gelir (content/gift/<dil>.json). */
(function () {
  'use strict';
  var CFG = window.SUU_GIFT, T = CFG.T, root = document.documentElement;
  var $ = function (i) { return document.getElementById(i); }, all = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  var qs = new URLSearchParams(location.search), look = qs.get('kutu') || 'classic', fromBox = qs.get('src') === 'box';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Sahne yüklenemezse form yine çalışır: bu işlevler boş kalır. */
  var show = { say: function () { }, act: function () { }, busy: function () { }, open: function () { }, step: function () { }, song: function () { } };

  /* Tema: sitenin geri kalanıyla aynı anahtar */
  var dark = matchMedia('(prefers-color-scheme: dark)'), tb = $('gcTheme');
  var MOON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 1.5v2.5M12 20v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M1.5 12H4M20 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg>';
  function theme() { var a = root.getAttribute('data-theme'); return a === 'dark' || a === 'light' ? a : dark.matches ? 'dark' : 'light'; }
  function paintTheme() {
    var d = theme() === 'dark'; tb.innerHTML = d ? SUN : MOON; tb.setAttribute('aria-label', d ? T.ui.themeLight : T.ui.themeDark);
    document.querySelector('meta[name="theme-color"]').content = d ? '#121B4A' : '#8CC9FF';
  }
  function themed() { paintTheme(); drawTs(); }
  tb.addEventListener('click', function () { var n = theme() === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', n); put('suu-theme', n); themed(); });
  if (dark.addEventListener) dark.addEventListener('change', themed);
  paintTheme();

  var snd = $('gcSound');
  function sound() { snd.setAttribute('aria-pressed', get('suu-sound') !== '0'); }
  snd.addEventListener('click', function () { put('suu-sound', get('suu-sound') === '0' ? '1' : '0'); sound(); show.song('pet_pop'); });
  sound();

  /* Form */
  var form = $('gcForm'), mail = $('gcEmail'), btn = $('gcSubmit'), btnT = $('gcSubmitText'), box = $('gcAlert');
  var radios = all('input[name=platform]'), openedAt = Date.now(), busy = false;
  function chosen() { var r = form.querySelector('input[name=platform]:checked'); return r ? r.value : ''; }
  function mailOk() { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim()); }
  function hush() { box.className = 'alert'; mail.removeAttribute('aria-invalid'); }
  function warn(msg, soft) {
    box.textContent = msg; box.className = 'alert show' + (soft ? ' warn' : '');
    box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
  }
  var told = '';
  function progress() {
    var p = !!chosen(), m = mailOk(); show.step(1, p); show.step(2, m);
    var now = p && m ? 'ready' : p ? 'email' : 'start';
    if (now !== told) { if (told) show.say(now); told = now; }
  }
  radios.forEach(function (r) { r.addEventListener('change', function () { hush(); show.song('pet_pop'); show.act('cheer', 1.2); progress(); }); });
  mail.addEventListener('input', function () { hush(); progress(); });

  /* Stok sorgusu başarısızsa hiçbir telefonu kapatmayız: kod varken kapıyı kapatmak olur. */
  fetch(CFG.api + '/stats', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.available) return;
    var left = radios.filter(function (r) {
      var out = d.available[r.value] === false || d.available[r.value] === 0; r.disabled = out;
      if (out) { r.checked = false; document.querySelector('[data-stock=' + r.value + ']').textContent = T.stock.out; } return !out;
    });
    if (left.length === 1 && !chosen()) left[0].checked = true;
    progress();
    if (!left.length) { btn.disabled = true; warn(T.errors.exhausted, true); }
  }).catch(function () { });

  /* Robot denetimi (Turnstile): kendi temasını sonradan değiştiremediği için yeniden çizilir. */
  var token = '', ts = null;
  function drawTs() {
    if (!window.turnstile || !CFG.key) return;
    if (ts !== null && ts !== undefined) { try { window.turnstile.remove(ts); } catch (e) { } }
    token = '';
    ts = window.turnstile.render('#gcTurnstile', {
      sitekey: CFG.key, language: CFG.lang, theme: theme(), size: 'flexible', callback: function (t) { token = t; },
      'expired-callback': function () { token = ''; }, 'error-callback': function () { token = ''; }
    });
  }
  window.gcTurnstileReady = drawTs;
  if (window.turnstile) drawTs();

  function working(on) { busy = on; btn.disabled = on; btn.classList.toggle('is-busy', on); btnT.textContent = on ? T.form.sending : T.form.submit; show.busy(on); if (on) show.say('sending'); }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; hush();
    var plat = chosen(), addr = mail.value.trim();
    if (!plat) { warn(T.errors.platform_required); show.act('worry', 2.4); var f = radios.filter(function (r) { return !r.disabled; })[0]; if (f) f.focus({ preventScroll: true }); return; }
    if (!mailOk()) { warn(addr ? T.errors.invalid_email : T.errors.consent_required); mail.setAttribute('aria-invalid', 'true'); show.act('worry', 2.4); mail.focus({ preventScroll: true }); return; }
    var ok = $('gcConsent').checked, body = {
      email: addr, platform: plat, lang: CFG.lang, partner: CFG.partner, partnerName: CFG.partnerName,
      marketingConsent: ok, consentText: ok ? T.form.consent : '', website: $('gcHp').value, elapsed: Date.now() - openedAt, turnstileToken: token
    };
    if (fromBox) body.from = 'box';
    working(true); var t0 = Date.now();
    fetch(CFG.api + '/claim', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (d) {
        /* Kutu en az bir an sallansın: yanıt anında gelse de açılış kaybolmaz. */
        setTimeout(function () { working(false); if (d.ok) won(d); else lost(d); }, calm ? 0 : Math.max(0, 1100 - (Date.now() - t0)));
      })
      .catch(function () { working(false); fail(T.errors.network, false); });
  });
  function fail(msg, soft) { warn(msg, soft); show.say('error'); show.act('worry', 3); if (ts !== null && window.turnstile) { try { window.turnstile.reset(ts); } catch (e) { } token = ''; } }
  function lost(d) {
    var k = d.error || 'server_error', again = k === 'already_claimed_email';
    if (again) { put('suu-gift-done', '1'); if (d.resent) k = 'already_claimed_email_resent'; }
    fail(T.errors[k] || T.errors.server_error, /^already_claimed|^exhausted|^daily_full/.test(k));
    if (again && d.resent) { show.say('again'); show.act('wave', 3); }
  }

  /* Sonuç */
  var code = '', copyB = $('gcCopy'), back = 0;
  function won(d) {
    put('suu-gift-done', '1'); code = d.code; $('gcCodeText').textContent = code; $('gcCodeText').classList.toggle('long', code.length > 18);
    var ios = d.platform === 'ios'; $('gcRedeem').href = d.redeemUrl; $('gcRedeemText').textContent = ios ? T.result.redeemIos : T.result.redeemAndroid;
    var m = $('gcMail'); m.textContent = d.emailSent ? T.result.mailOk : T.result.mailFail; m.className = 'mail' + (d.emailSent ? '' : ' bad');
    all('.store').forEach(function (a) { a.hidden = a.dataset.store !== d.platform; });
    $('gcFormCard').hidden = true; var res = $('gcResult'); res.hidden = false; res.focus({ preventScroll: true });
    var narrow = matchMedia('(max-width:920px)').matches;
    window.scrollTo({ top: narrow ? $('stage').getBoundingClientRect().top + scrollY - 90 : 0, behavior: calm ? 'auto' : 'smooth' });
    show.step(1, true); show.step(2, true);
    setTimeout(function () { show.step(3, true); show.open(); show.say('done'); }, calm ? 0 : 450);
  }
  function copied() { copyB.textContent = T.result.copied; clearTimeout(back); back = setTimeout(function () { copyB.textContent = T.result.copy; }, 2200); }
  function byHand() {
    var a = document.createElement('textarea'); a.value = code; a.style.cssText = 'position:fixed;opacity:0'; a.readOnly = true; document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); if (ok) copied();
  }
  $('gcCodeBox').addEventListener('click', function () {
    if (!code) return;
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(code).then(copied, byHand); else byHand();
  });

  /* Sahne */
  var Pals = window.SuuPals, Box = window.SuuGiftBox;
  if (!Pals || !Box) return;
  Pals.ready().then(function () {
    var stage = $('stage'), cv = $('gcStage'), bubble = $('gcSay'), hug = { cat: $('hugCat'), dog: $('hugDog') }, dust = Pals.Dust();
    var act = { cat: calm ? 'idle' : 'run', dog: calm ? 'idle' : 'run' }, until = { cat: 1.2, dog: 1.35 }, hi = {}, clock = 0, geo = null;
    var shaking = false, openAt = -1, tag = null, speaker = 'cat', W = 0, H = 0;
    if (stage.dataset.logo) { tag = new Image(); tag.onload = function () { if (calm) st.paint(); }; tag.src = stage.dataset.logo; }

    function G() {
      var b = cv.getBoundingClientRect(); geo = {};
      ['cat', 'dog'].forEach(function (k) { var r = hug[k].getBoundingClientRect(); geo[k] = { x: r.left + r.width / 2 - b.left, foot: r.bottom - b.top, s: r.width }; });
      geo.bx = (geo.cat.x + geo.dog.x) / 2; geo.by = geo.cat.foot; geo.bs = geo.cat.s * .84;
    }
    function go(k, a, sec) { if (calm) return; act[k] = a; until[k] = clock + sec; }
    function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }

    function ticket(c, x, y, s, a) {
      c.save(); c.translate(x, y); c.rotate(-.07 + Math.sin(clock * 2) * .04); c.globalAlpha = a;
      var w = s, h = s * .56, r = s * .08; c.beginPath(); c.moveTo(-w / 2 + r, -h / 2); c.arcTo(w / 2, -h / 2, w / 2, h / 2, r); c.lineTo(w / 2, -r); c.arc(w / 2, 0, r, -Math.PI / 2, Math.PI / 2, true); c.arcTo(w / 2, h / 2, -w / 2, h / 2, r);
      c.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); c.lineTo(-w / 2, r); c.arc(-w / 2, 0, r, Math.PI / 2, -Math.PI / 2, true); c.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); c.closePath();
      var g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#FFF3BF'); g.addColorStop(1, '#FFC83D'); c.fillStyle = g; c.shadowColor = 'rgba(20,40,90,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fill(); c.shadowColor = 'transparent';
      var d = s * .15; c.beginPath(); c.moveTo(0, -d * 1.25); c.bezierCurveTo(d * 1.1, -d * .1, d, d, 0, d); c.bezierCurveTo(-d, d, -d * 1.1, -d * .1, 0, -d * 1.25); c.fillStyle = '#2F7BF6'; c.fill();
      c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(-d * .35, d * .3, d * .2, 0, 7); c.fill(); c.restore();
    }

    var st = Pals.Stage(cv, function (c, w, h, t, dt) {
      if (!geo || w !== W || h !== H) { W = w; H = h; G(); }
      clock += dt; Box.air(c, look, w, h, t);
      var g = geo, s = g.bs, o = { x: g.bx, y: g.by, size: s, look: look, tag: tag }, since = openAt < 0 ? -1 : calm ? 9 : clock - openAt;
      if (!calm && clock < .6) { var d = clock / .6; o.y -= (1 - d * d) * (g.by + 40); }
      else if (!calm && clock < .95) o.squash = Math.sin((clock - .6) / .35 * Math.PI) * .16;
      if (shaking) { o.tilt = Math.sin(clock * 34) * .06; o.lift = .05 + .05 * Math.abs(Math.sin(clock * 17)); }
      else if (since < 0 && !calm) { var k = clock % 4.2; if (k > 3.4) { o.tilt = Math.sin((k - 3.4) * 26) * .035 * (4.2 - k) / .8; } }
      if (since >= 0) {
        var f = Math.min(1, since / .9); o.lidX = f * .95; o.lidY = -1.5 * f + 1.75 * f * f; o.lidR = f * 2.1; o.lidA = f < .7 ? 1 : Math.max(0, 1 - (f - .7) / .3);
        o.squash = since < .3 ? -Math.sin(since / .3 * Math.PI) * .1 : 0;
      }
      o.layer = 'back'; Box.draw(c, o);
      if (since >= 0) {
        var u = ease(since / 1.1), glow = c.createRadialGradient(g.bx, g.by - s * .7, 0, g.bx, g.by - s * .7, s * 1.1);
        glow.addColorStop(0, 'rgba(255,236,150,.8)'); glow.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = glow; c.globalAlpha = u; c.fillRect(g.bx - s * 1.2, g.by - s * 1.9, s * 2.4, s * 1.9); c.globalAlpha = 1;
        ticket(c, g.bx, g.by - s * (.3 + .68 * u) + (calm ? 0 : Math.sin(clock * 2.2) * s * .025 * u), s * (.5 + .34 * u), 1);
      }
      o.layer = 'front'; Box.draw(c, o);
      ['cat', 'dog'].forEach(function (k, i) {
        var p = g[k], q = p.s, a = act[k], off = 0;
        if (!calm && clock < until[k] && a === 'run' && clock < 1.4) off = (i ? 1 : -1) * Math.pow(1 - Math.min(1, clock / (i ? 1.35 : 1.2)), 2) * (w * .5 + q);
        else if (!hi[k] && !calm && clock >= until[k]) { hi[k] = 1; go(k, 'wave', 2.6); a = act[k]; }   /* geldi: el sallar */
        else if (a !== 'idle' && !shaking && clock > until[k]) a = act[k] = 'idle';
        if (shaking && !calm) a = 'run';
        Pals.pet(c, { x: p.x + off - q / 2, y: p.foot - q * .97, size: q, species: k, stage: 2, t: t + i * .9, act: a, speed: 1, joy: a === 'cheer' ? 1 : 0, flip: i === 1 });
      });
      dust.draw(c, dt);
    });

    function place() {
      if (bubble.hidden) return; if (!geo) G();
      var sw = stage.clientWidth, bw = bubble.offsetWidth, x = hug[speaker].offsetLeft + hug[speaker].offsetWidth / 2, l = Math.max(0, Math.min(sw - bw, x - bw / 2));
      bubble.style.left = l + 'px'; bubble.style.setProperty('--tx', Math.max(26, Math.min(bw - 26, x - l)) + 'px');
    }
    function talk(text, by) {
      speaker = by; bubble.textContent = text; bubble.hidden = false; place();
      if (!calm) { bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); }
    }
    show.say = function (k) { talk(T.say[k], k === 'email' || k === 'sending' || k === 'again' ? 'dog' : 'cat'); };
    show.act = function (a, sec) { go('cat', a, sec); go('dog', a, sec); };
    show.busy = function (on) { shaking = on; };
    show.song = Pals.play;
    show.step = function (i, on) { stage.querySelector('.val.r' + i).classList.toggle('on', on); };
    show.open = function () {
      if (!geo) G(); openAt = clock; if (calm) st.paint(); Pals.play('game_pop'); show.act('cheer', 4);
      var g = geo; dust.confetti(g.bx, g.by - g.bs * .7, 80, 460); if (look === 'heart') dust.hearts(g.bx, g.by - g.bs, 12, 80);
      setTimeout(function () { dust.confetti(g.cat.x, g.by - g.cat.s * .8, 26, 380); dust.confetti(g.dog.x, g.by - g.dog.s * .8, 26, 380); }, 500);
    };
    /* Sahne geç yüklendiyse o ana kadar yapılanlar halkalara işlenir. */
    show.step(1, !!chosen()); show.step(2, mailOk());

    var hush2 = 0;
    ['cat', 'dog'].forEach(function (k) {
      hug[k].addEventListener('click', function () {
        if (!geo) G(); var g = geo[k]; Pals.play(k === 'cat' ? 'pet_purr' : 'pet_bark'); dust.hearts(g.x, g.foot - g.s * .85, 7, g.s * .7); go(k, 'cheer', 1.8); talk(T.say.love, k);
        clearTimeout(hush2); hush2 = setTimeout(function () { if (!busy && speaker === k && bubble.textContent === T.say.love) show.say(openAt >= 0 ? 'done' : told || 'start'); }, 2600);
      });
    });
    new ResizeObserver(function () { geo = null; place(); if (calm) st.paint(); }).observe(stage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting) st.start(); else st.stop(); }).observe(cv); else st.start();
    setTimeout(function () { if (!busy && openAt < 0 && bubble.hidden) show.say(told || 'start'); }, calm ? 0 : 1500);

    /* Dost odası: ana sayfadaki seçimle aynı kayıt */
    var me = Pals.look(), rc = $('gcRoomPet'), dust2 = Pals.Dust(), rAct = 'idle', rUntil = 0, rClock = 0, name = $('gcPetName'), typed = false;
    var room = Pals.Stage(rc, function (c, w, h, t, dt) {
      rClock += dt; if (rClock > rUntil) rAct = 'idle'; var s = w * .68;
      c.fillStyle = getComputedStyle(root).getPropertyValue('--grass'); c.beginPath(); c.ellipse(w / 2, h * .87, w * .46, h * .1, 0, 0, 7); c.fill();
      Pals.pet(c, { x: (w - s) / 2, y: h * .88 - s * .97, size: s, species: me.species, stage: Math.max(1, me.stage), t: t, act: rAct, speed: 1, joy: rAct === 'cheer' ? 1 : 0 });
      dust2.draw(c, dt);
    });
    var KEYS = { cat: ['default', 'gray', 'black', 'white'], dog: ['default', 'golden', 'brown', 'black'] }, HEX = { cat: { 'default': '#F5B57E', gray: '#A8B0B8', black: '#454552', white: '#F5F2EC' }, dog: { 'default': '#D49A6A', golden: '#E8B975', brown: '#8B5E3C', black: '#3A3A3F' } };
    function save() { var o = {}; try { o = JSON.parse(get('suu-pet') || '{}') || {}; } catch (e) { } o.species = me.species; o.color = me.color; o.stage = me.stage; o.equip = me.equip; put('suu-pet', JSON.stringify(o)); }
    function redraw() { if (calm) { room.paint(); st.paint(); } }
    function dots() {
      var d = $('gcSwatches'); d.innerHTML = '';
      KEYS[me.species].forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', HEX[me.species][k]); b.setAttribute('aria-label', T.pet.colors[k === 'default' ? 'classic' : k]); b.setAttribute('aria-pressed', me.color === k);
        b.addEventListener('click', function () { me.color = k; all('button', d).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); rAct = 'cheer'; rUntil = rClock + 1.4; Pals.play('pet_pop'); save(); redraw(); }); d.appendChild(b);
      });
      all('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.species === me.species); }); if (!typed) name.value = T.pet.names[me.species];
    }
    all('.seg button').forEach(function (b) { b.addEventListener('click', function () { if (me.species === b.dataset.species) return; me.species = b.dataset.species; me.color = 'default'; rAct = 'wave'; rUntil = rClock + 2; Pals.play(me.species === 'cat' ? 'pet_purr' : 'pet_bark'); dots(); save(); redraw(); }); });
    name.addEventListener('input', function () { typed = true; });
    $('gcRoomHug').addEventListener('click', function () { var w = rc.clientWidth; dust2.hearts(w / 2, w * .3, 8, w * .5); rAct = 'cheer'; rUntil = rClock + 1.8; Pals.play(me.species === 'cat' ? 'pet_purr' : 'pet_bark'); });
    dots();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting) room.start(); else room.stop(); }).observe(rc); else room.start();
  }).catch(function () { });
})();
