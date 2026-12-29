/* Suu ana sayfa: giriş sahnesi, bakım odası, büyüme çubuğu, üç sütun canlandırmaları, oyun rafı.
   Çizimler suu-pet.js'ten gelir. Yalnız ekranda görünen tuvaller çizilir. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var T = window.SUU_T || {}, SAY = T.say || {}, Pet = window.SuuPet, TAU = Math.PI * 2, root = document.documentElement;
  var calmQ = matchMedia('(prefers-reduced-motion: reduce)'), LANG = root.lang || 'tr';
  if (!Pet) return;
  root.classList.add('js');
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(v) { return 1 - Math.pow(1 - clamp(v, 0, 1), 3); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function store(k, v) { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch (e) { return null; } }

  /* ───────── Ses: yalnız dokunuşla çalar ───────── */
  var Fx = window.SuuFx = {
    on: store('suu-sound') !== '0', bank: {},
    play: function (n) {
      if (!Fx.on) return;
      var l = Fx.bank[n] || (Fx.bank[n] = []), a = l.filter(function (s) { return s.paused || s.ended; })[0];
      if (!a) { if (l.length > 3) return; a = new Audio('/assets/home/snd/' + n + '.mp3'); l.push(a); }
      a.volume = .45; try { a.currentTime = 0; } catch (e) { }
      var p = a.play(); if (p && p.catch) p.catch(function () { });
    },
    paint: function () { $$('[data-sound]').forEach(function (b) { b.setAttribute('aria-pressed', Fx.on); }); }
  };
  $$('[data-sound]').forEach(function (b) { b.addEventListener('click', function () { Fx.on = !Fx.on; store('suu-sound', Fx.on ? '1' : '0'); Fx.paint(); Fx.play('pet_pop'); }); });
  Fx.paint();

  /* ───────── Tek saat, çok tuval ───────── */
  var views = [], raf = 0, clock = 0, last = 0;
  var seen = new IntersectionObserver(function (l) {
    l.forEach(function (e) { var v = e.target._view; v.vis = e.isIntersecting; if (v.vis) { v.dirty = true; if (v.first) { v.first(); v.first = null; } } });
    kick();
  }, { rootMargin: '80px' });
  function view(el, draw, first) {
    if (!el) return null;
    var v = { el: el, c: el.getContext('2d'), draw: draw, first: first, vis: false, dirty: true, w: 0, h: 0 };
    el._view = v; views.push(v); seen.observe(el);
    new ResizeObserver(function () { fit(v); v.dirty = true; kick(); }).observe(el); fit(v);
    return v;
  }
  function fit(v) {
    var r = [v.el.clientWidth, v.el.clientHeight], d = Math.min(2, devicePixelRatio || 1);
    if (v.w === r[0] && v.h === r[1]) return;
    v.w = r[0]; v.h = r[1]; v.d = d; v.el.width = Math.round(r[0] * d); v.el.height = Math.round(r[1] * d);
  }
  function kick() { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016, live = false; last = now; clock += dt;
    if (!root.classList.contains('arcade-open')) views.forEach(function (v) {
      if (!v.vis || !v.w || (calmQ.matches && !v.dirty)) return;
      v.dirty = false; live = true; v.c.setTransform(v.d, 0, 0, v.d, 0, 0); v.c.clearRect(0, 0, v.w, v.h);
      v.draw(v.c, v.w, v.h, calmQ.matches ? .6 : clock, dt, v);
    }); else live = true;
    raf = live || views.some(function (v) { return v.vis && v.dirty; }) ? requestAnimationFrame(tick) : 0;
  }
  document.addEventListener('visibilitychange', kick);
  function touch() { views.forEach(function (v) { if (v.vis) v.dirty = true; }); kick(); }

  function speak(el, text, by) {
    el.textContent = text; if (by) el.dataset.by = by;
    if (!calmQ.matches) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  }

  /* ───────── Parçacıklar ───────── */
  var HUE = ['#2F7BF6', '#1DB45F', '#F2446E', '#F8AE12', '#7C5CF5', '#ffffff'];
  function Dust() {
    var l = [];
    return {
      list: l,
      add: function (o) { if (l.length < 220 && !calmQ.matches) l.push(o); },
      confetti: function (x, y, n, pw) { for (var i = 0; i < n; i++) { var a = -Math.PI * (.12 + .76 * Math.random()), v = pw * (.45 + .75 * Math.random()); this.add({ k: 'c', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: pw * 1.5, life: 2.4, t: 0, r: 5 + Math.random() * 5, hue: HUE[i % 6], spin: Math.random() * 9 }); } },
      spark: function (x, y, a, v, hue) { this.add({ k: 'c', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: v * 1.1, life: 1.5, t: 0, r: 7 + Math.random() * 6, hue: hue, spin: Math.random() * 9 }); },
      hearts: function (x, y, n, s) { for (var i = 0; i < n; i++) this.add({ k: 'h', x: x + (Math.random() - .5) * s, y: y + (Math.random() - .3) * s * .4, vx: (Math.random() - .5) * 26, vy: -48 - Math.random() * 46, g: 0, life: 1.5, t: -i * .09, r: 9 + Math.random() * 11 }); },
      splash: function (x, y, n, s) { for (var i = 0; i < n; i++) { var a = -Math.PI * (.1 + .8 * Math.random()), v = s * (1 + Math.random()); this.add({ k: 'd', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: s * 4.4, life: .9, t: 0, r: 3 + Math.random() * 5 }); } },
      bubble: function (x, y, r) { this.add({ k: 'b', x: x, y: y, vx: (Math.random() - .5) * 16, vy: -14 - Math.random() * 22, g: 0, life: 1.1 + Math.random() * .5, t: 0, r: r }); },
      draw: function (c, dt) {
        for (var i = l.length - 1; i >= 0; i--) {
          var p = l[i]; p.t += dt; if (p.t < 0) continue; if (p.t > p.life) { l.splice(i, 1); continue; }
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'c') p.vx *= 1 - dt * .9;
          var q = p.t / p.life, a = q > .7 ? (1 - q) / .3 : 1;
          if (p.k === 'h') Pet.heart(c, p.x + Math.sin(p.t * 5 + p.r) * 5, p.y, p.r * 2 * Math.min(1, p.t * 6), a);
          else if (p.k === 'c') { c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.spin + p.t * 5); c.scale(1, Math.cos(p.t * 8 + p.spin)); c.fillStyle = p.hue; c.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); c.restore(); }
          else if (p.k === 'd') { c.globalAlpha = a; c.fillStyle = '#6DB9FF'; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - q * .5), 0, TAU); c.fill(); c.globalAlpha = 1; }
          else { var r = p.r * (1 + .4 * q) * Math.min(1, p.t * 8); c.globalAlpha = a; c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(129,212,250,.95)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(p.x - r * .32, p.y - r * .34, r * .2, 0, TAU); c.fill(); c.globalAlpha = 1; }
        }
      }
    };
  }

  /* ───────── Bakım gereçleri (uygulamadaki çizimler) ───────── */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function food(c, x, y, w, bite) {
    if (bite >= 1) return;
    c.save(); c.translate(x, y); c.scale(w * (1 - bite * .55), w * (1 - bite * .55)); c.rotate(-35 * Math.PI / 180);
    var g = c.createLinearGradient(0, -.1, 0, .12);
    function bone() { rr(c, .08, -.045, .32, .09, .045); }
    c.lineJoin = 'round'; c.strokeStyle = '#C9B48A'; c.lineWidth = .05; bone(); c.stroke();
    [-.055, .055].forEach(function (v) { c.beginPath(); c.arc(.4, v, .07, 0, TAU); c.stroke(); });
    g.addColorStop(0, '#FFFDF5'); g.addColorStop(1, '#EADBB8'); c.fillStyle = g; bone(); c.fill();
    [-.055, .055].forEach(function (v) { c.beginPath(); c.arc(.4, v, .07, 0, TAU); c.fill(); });
    c.beginPath(); c.moveTo(.16, -.06); c.bezierCurveTo(.04, -.12, -.02, -.27, -.18, -.27); c.bezierCurveTo(-.36, -.27, -.46, -.13, -.46, 0); c.bezierCurveTo(-.46, .15, -.34, .27, -.17, .27); c.bezierCurveTo(-.02, .27, .04, .12, .16, .06); c.closePath();
    c.strokeStyle = '#8C4A1F'; c.stroke(); g = c.createLinearGradient(-.22, -.27, -.08, .27); g.addColorStop(0, '#F8B76B'); g.addColorStop(1, '#C4622D'); c.fillStyle = g; c.fill();
    c.fillStyle = 'rgba(180,86,31,.7)'; [[-.06, .12, .02], [-.3, .1, .018], [-.16, .02, .016], [-.36, -.04, .014]].forEach(function (s) { c.beginPath(); c.arc(s[0], s[1], s[2], 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.ellipse(-.25, -.13, .11, .055, 0, 0, TAU); c.fill();
    c.restore();
  }
  function ball(c, x, y, r, a) {
    c.save(); c.translate(x, y); c.rotate(a); var g = c.createRadialGradient(-r * .3, -r * .35, 0, 0, 0, r * 1.2); g.addColorStop(0, '#FF9DB8'); g.addColorStop(1, '#F2446E');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = r * .17; c.lineCap = 'round';
    c.beginPath(); c.arc(-r * 1.25, 0, r, -.75, .75); c.stroke(); c.beginPath(); c.arc(r * 1.25, 0, r, Math.PI - .75, Math.PI + .75); c.stroke(); c.restore();
  }
  function showerHead(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.strokeStyle = '#9FB3CC'; c.lineWidth = s * .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -s * 2); c.lineTo(0, -s * .12); c.stroke();
    c.fillStyle = '#C9D7E8'; c.beginPath(); c.moveTo(-s * .16, -s * .22); c.lineTo(s * .16, -s * .22); c.lineTo(s * .5, s * .08); c.lineTo(-s * .5, s * .08); c.closePath(); c.fill(); c.fillStyle = '#8FA6C2'; rr(c, -s * .52, s * .05, s * 1.04, s * .11, s * .05); c.fill();
    c.strokeStyle = 'rgba(110,190,255,.85)'; c.lineWidth = s * .05;
    for (var i = 0; i < 9; i++) { var fx = -s * .44 + s * .11 * i, p = (t * 2.6 + i * .37) % 1, y0 = s * .22 + p * s * 2.5; c.beginPath(); c.moveTo(fx * (1 + p * .5), y0); c.lineTo(fx * (1 + p * .5 + .04), y0 + s * .3); c.stroke(); }
    c.restore();
  }

  /* ───────── Seçili dost (oyunlar ve bölümler paylaşır) ───────── */
  var me = { species: 'cat', stage: 1, color: 'default', equip: {} };
  try { var old = JSON.parse(store('suu-pet') || 'null'); if (old && (old.species === 'cat' || old.species === 'dog')) { me.species = old.species; me.stage = clamp(+old.stage || 0, 0, 3); me.color = Pet.palettes[me.species][old.color] ? old.color : 'default'; me.equip = old.equip || {}; } } catch (e) { }
  window.SUU_LOOK = me;
  function keep() { store('suu-pet', JSON.stringify(me)); }
  function mine(o) { o.species = o.species || me.species; if (o.species === me.species) { o.color = me.color; o.equip = me.equip; } if (o.stage == null) o.stage = me.stage; return o; }
  function wardrobe() { return window.SuuArcade ? window.SuuArcade.load() : Promise.resolve(); }
  if (Object.keys(me.equip).length) wardrobe().then(touch);

  /* ───────── 1. Giriş sahnesi ───────── */
  (function () {
    var cv = $('#scenePets'), scene = $('#scene'); if (!cv) return;
    var say = $('#sceneSay'), again = $('#sceneAgain'), dust = Dust(), done = {}, fly = [], act = { cat: ['wave', 0], dog: ['idle', 0] }, until = { cat: 2.6, dog: 0 }, grown = 1, target = 1, geo = null, first = true;
    var ORDER = ['water', 'meal', 'move'], TONE = { water: ['#2F7BF6', '#8CC4FF', '#fff'], meal: ['#1DB45F', '#8DECB4', '#fff'], move: ['#F2446E', '#FFA3B8', '#fff'] }, turn = 0;
    function ring(id) { return $('[data-ring=' + id + ']'); }
    function next() { return ORDER.filter(function (k) { return !done[k]; })[0]; }
    /* Sıradaki düğme büyüyüp nefes alır, diğerleri geri çekilir. */
    function lead() { var n = next(); $$('[data-do]', scene).forEach(function (b) { b.classList.toggle('is-next', b.dataset.do === n); }); scene.classList.toggle('is-all', !n); }
    /* Dolan halkanın üstünden kendi renginde parıltı saçılır. */
    function shine(id) {
      if (calmQ.matches) return; var el = ring(id), m = el.getScreenCTM(), cb = cv.getBoundingClientRect(), L = el.getTotalLength(), big = geo.size; if (!m) return;
      for (var i = 0; i <= 26; i++) { var q = el.getPointAtLength(L * i / 26), x = q.x * m.a + m.e - cb.left, y = q.y * m.d + m.f - cb.top; dust.spark(x, y, Math.PI * (1 + i / 26) + (Math.random() - .5) * .5, big * (.7 + Math.random() * .8), TONE[id][i % 3]); }
    }
    function G() {
      var b = cv.getBoundingClientRect(), s = scene.getBoundingClientRect(), a = $('[data-hug=cat]').getBoundingClientRect(), d = $('[data-hug=dog]').getBoundingClientRect();
      geo = { ox: b.left, oy: b.top, foot: a.bottom - b.top, cat: a.left + a.width / 2 - b.left, dog: d.left + d.width / 2 - b.left, size: a.width };
    }
    function go(who, name, sec) { act[who] = [name, clock]; until[who] = clock + sec; }
    view(cv, function (c, w, h, t, dt) {
      if (!geo) G();
      grown += (target - grown) * Math.min(1, dt * 2.4); if (calmQ.matches) grown = target;
      ['cat', 'dog'].forEach(function (sp, i) {
        var name = act[sp][0], x = geo[sp], s = geo.size;
        if (name !== 'idle' && clock > until[sp]) { act[sp] = ['idle', clock]; name = 'idle'; }
        if (name === 'run' && !calmQ.matches) { var q = (clock - act[sp][1]) / 2.6; x += Math.sin(q * TAU) * s * .34; }
        Pet.draw(c, mine({ x: x - s / 2, y: geo.foot - s * .97, size: s, species: sp, stage: grown, t: t + i * .9, act: name, speed: 1, joy: name === 'cheer' ? 1 : 0, flip: name === 'run' && Math.cos((clock - act[sp][1]) / 2.6 * TAU) < 0 }));
      });
      for (var i = fly.length - 1; i >= 0; i--) {
        var f = fly[i]; f.t += dt / .62; if (f.t < 0) continue;
        var q2 = Math.min(1, f.t), px = mix(f.x, f.tx, q2), py = mix(f.y, f.ty, q2) - Math.sin(q2 * Math.PI) * h * .22, sz = f.s * (1 - .35 * q2);
        if (f.k === 'water') { c.fillStyle = '#3E9BFF'; c.beginPath(); c.moveTo(px, py - sz * .62); c.bezierCurveTo(px + sz * .5, py, px + sz * .42, py + sz * .5, px, py + sz * .5); c.bezierCurveTo(px - sz * .42, py + sz * .5, px - sz * .5, py, px, py - sz * .62); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(px - sz * .14, py + sz * .12, sz * .1, 0, TAU); c.fill(); }
        else if (f.k === 'meal') food(c, px, py, sz * 1.5, 0); else ball(c, px, py, sz * .42, q2 * 7);
        if (f.t >= 1) { fly.splice(i, 1); f.land(); }
      }
      dust.draw(c, dt);
    });
    new ResizeObserver(function () { geo = null; }).observe(scene);
    function press(b) {
      var id = b.dataset.do, mine = ++turn; if (!geo) G();
      var r = b.getBoundingClientRect(), cb = cv.getBoundingClientRect(), x = r.left + r.width / 2 - cb.left, y = r.top - cb.top, s = geo.size, fresh = !done[id], el = ring(id), fed = 0;
      function later(fn, ms) { setTimeout(function () { if (mine === turn) fn(); }, ms); }
      Fx.play(id === 'water' ? 'game_pop' : id === 'meal' ? 'pet_pop' : 'pet_ball');
      done[id] = true; b.setAttribute('aria-pressed', 'true'); lead();
      if (!fresh) { el.style.transition = 'none'; el.style.setProperty('--p', 0); void el.getBoundingClientRect(); el.style.transition = ''; }
      el.style.setProperty('--p', 100); el.classList.remove('is-full');
      target = 1 + ORDER.filter(function (k) { return done[k]; }).length * .25;
      var last = fresh && !next();
      if (calmQ.matches) { speak(say, SAY[id], 'cat'); touch(); later(last ? party : ask, 1500); return; }
      /* Halka dolar dolmaz sevinç: konfeti, parıltı ve iki dost birlikte */
      setTimeout(function () { if (!done[id]) return; if (!geo) G(); void el.getBoundingClientRect(); el.classList.add('is-full'); shine(id); Fx.play('game_merge' + (3 + ORDER.indexOf(id))); }, 750);
      later(function () { go('cat', 'cheer', 1.9); go('dog', 'cheer', 1.9); dust.hearts(geo.cat, geo.foot - s * .85, 4, s * .6); dust.hearts(geo.dog, geo.foot - s * .85, 4, s * .6); }, 1150);
      later(last ? party : ask, last ? 1900 : 2500);
      function land(sp) {
        return function () {
          if (id === 'water') { dust.splash(geo[sp], geo.foot - s * .5, 12, s * .9); if (mine === turn) go(sp, 'chew', 1); }
          else if (id === 'meal') { if (mine === turn) go(sp, 'chew', 1); if (sp === 'cat') Fx.play('pet_crunch'); }
          else if (mine === turn) go(sp, 'cheer', 1);
          if (++fed === 1 && mine === turn) speak(say, SAY[id], id === 'meal' ? 'dog' : 'cat');
        };
      }
      ['cat', 'dog'].forEach(function (sp, i) { fly.push({ k: id, x: x, y: y, tx: geo[sp], ty: geo.foot - s * .45, t: -i * .12, s: s * .3, land: land(sp) }); });
      kick();
    }
    /* Dost sıradaki düğmeyi ister */
    function ask() {
      var n = next(); if (!n) return; var sp = n === 'meal' ? 'dog' : 'cat';
      speak(say, SAY['next_' + n], sp); go(sp, 'wave', 2.2); touch();
    }
    function party() {
      if (!done.water || !done.meal || !done.move) return;
      if (!geo) G();
      target = 2; go('cat', 'cheer', 4.5); go('dog', 'cheer', 4.5); Fx.play('game_win');
      dust.confetti(cv.clientWidth * .5, geo.foot - geo.size * 1.2, 90, 520); dust.confetti(geo.cat, geo.foot - geo.size * .6, 30, 400); dust.confetti(geo.dog, geo.foot - geo.size * .6, 30, 400);
      speak(say, SAY.done, 'cat'); again.hidden = false; touch();
    }
    $$('[data-do]', scene).forEach(function (b) { b.addEventListener('click', function () { press(b); }); });
    again.addEventListener('click', function () {
      done = {}; turn++; target = 1; again.hidden = true; lead(); Fx.play('pet_pop');
      $$('[data-do]', scene).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); $$('.val', scene).forEach(function (p) { p.style.removeProperty('--p'); p.classList.remove('is-full'); });
      speak(say, SAY.hello, 'cat'); go('cat', 'wave', 2); touch(); $('[data-do=water]', scene).focus({ preventScroll: true });
    });
    $$('[data-hug]', scene).forEach(function (b) {
      b.addEventListener('click', function () { var sp = b.dataset.hug; if (!geo) G(); Fx.play(sp === 'cat' ? 'pet_purr' : 'pet_bark'); dust.hearts(geo[sp], geo.foot - geo.size * .85, 7, geo.size * .7); go(sp, 'cheer', 1.7); speak(say, SAY.love, sp); touch(); var mine = ++turn; if (next()) setTimeout(function () { if (mine === turn) ask(); }, 2300); });
    });
    lead();
  })();

  /* ───────── 2. Bakım odası ───────── */
  var room = null;
  (function () {
    var cv = $('#careStage'), box = $('#care'); if (!cv) return;
    var say = $('#careSay'), dust = Dust(), food01 = .35, clean = .3, dirt = 4, cur = null, item = null, drag = false, bites = 0, joyT = 0, L = { x: 0, y: 0, s: 1 };
    function bar(id, v) { var p = Math.round(v * 100); $('#' + id + 'Val').textContent = p; var b = $('#' + id + 'Bar'); b.setAttribute('aria-valuenow', p); b.firstElementChild.style.setProperty('--v', v); }
    function begin(id, sec) { cur = { id: id, t: 0, sec: sec, f: {} }; box.dataset.act = id; $$('[data-care]', box).forEach(function (b) { if (b.dataset.care !== 'dress') b.classList.toggle('is-on', b.dataset.care === id); }); touch(); }
    function end() { cur = null; item = null; box.dataset.act = ''; $$('.act', box).forEach(function (b) { if (b.dataset.care !== 'dress') b.classList.remove('is-on'); }); }
    function settle() { if (!cur) return; if (cur.id === 'wash') dirt = 0; end(); }
    function once(k, fn) { if (!cur.f[k]) { cur.f[k] = 1; fn(); } }
    function cheer(sec) { joyT = clock + sec; }
    var v = view(cv, function (c, w, h, t, dt) {
      var s = Math.min(w * .62, h * .7), foot = h * .87, x = w / 2, act = clock < joyT ? 'cheer' : 'idle', flip = false, o = { t: t, dirt: dirt };
      L = { x: x, y: foot, s: s, w: w, h: h }; var mouth = [x, foot - s * .97 + s * .55];
      if (cur) {
        cur.t += dt; var q = cur.t / cur.sec;
        if (cur.id === 'feed') {
          if (!item) item = { x: w * .84, y: h * .83, home: [w * .84, h * .83], w: s * .34 };
          if (!drag && bites === 0 && cur.t > .7) { var f = ease((cur.t - .7) / .6); item.x = mix(item.sx || item.home[0], mouth[0] + s * .1, f); item.y = mix(item.sy || item.home[1], mouth[1], f) - Math.sin(f * Math.PI) * s * .16; if (f >= .995) chomp(); }
          if (drag) { cur.t = Math.min(cur.t, .6); if (Math.hypot(item.x - mouth[0], item.y - mouth[1]) < s * .2) chomp(); }
          if (bites > 0) {
            act = 'chew'; item.x = mouth[0] + s * .12; item.y = mouth[1] + s * .02; var n = Math.min(3, 1 + Math.floor((cur.t - cur.eat) / .5));
            if (n > bites) { bites = n; if (n <= 3) Fx.play('pet_crunch'); }
            if (cur.t - cur.eat > 1.5) { bites = 0; Fx.play('pet_mmm'); speak(say, SAY.meal); cheer(1.4); dust.hearts(x, foot - s * .8, 5, s * .6); end(); }
          } else { act = 'sniff'; }
        } else if (cur.id === 'wash') {
          act = 'stretch'; o.dirt = dirt * (1 - ease(q * 1.1)); once('s', function () { Fx.play('pet_shower'); speak(say, SAY.wash); });
          if (Math.random() < dt * 34) dust.bubble(x + (Math.random() - .5) * s * .8, foot - s * (.1 + Math.random() * .8), 5 + Math.random() * s * .05);
          if (q > .45) once('b', function () { Fx.play('pet_bubbles'); });
          if (q >= 1) { dirt = 0; o.dirt = 0; Fx.play('pet_yes'); cheer(1.4); end(); }
        } else if (cur.id === 'love') {
          act = 'wave'; o.hearts = 1; once('s', function () { Fx.play(me.species === 'cat' ? 'pet_purr' : 'pet_bark'); speak(say, SAY.love); dust.hearts(x, foot - s * .8, 10, s * .8); });
          if (q > .5) once('m', function () { dust.hearts(x, foot - s * .8, 7, s * .8); }); if (q >= 1) end();
        } else if (cur.id === 'play') {
          var dir = 1, span = w * .5 - s * .3, bx, by, r = s * .085; once('s', function () { Fx.play('pet_ball'); });
          if (q < .5) { var k = q / .5; bx = mix(x, x + span, ease(k)); by = foot - r - Math.abs(Math.cos(k * Math.PI * 2.5)) * s * .5 * (1 - k); x = mix(x, x + span * .62, clamp((k - .2) / .8, 0, 1)); act = 'run'; if (k > .55) once('b', function () { Fx.play('pet_ball'); }); }
          else { var k2 = (q - .5) / .5; x = mix(x + span * .62, x, Math.min(1, k2 * 1.15)); bx = x - s * .3; by = foot - s * .2; act = 'run'; flip = true; once('y', function () { Fx.play(me.species === 'cat' ? 'pet_meow' : 'pet_bark'); }); }
          o.after = function () { ball(c, bx, by, r, bx * .04); };
          if (q >= 1) { bar('food', food01 = Math.max(.1, food01 - .08)); speak(say, SAY.play); cheer(1.3); end(); }
        }
      }
      if (cur && cur.id === 'feed' && bites === 0 && item) guide(c, item, mouth, t);
      o.x = x - s / 2; o.y = foot - s * .97; o.size = s; o.act = act; o.speed = 1; o.flip = flip; if (act === 'cheer') o.joy = 1;
      Pet.draw(c, mine(o)); if (o.after) o.after();
      if (cur && cur.id === 'wash') showerHead(c, L.x, h * .2, s * .42, t);
      if (item) { if (bites === 0) { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(item.home[0], item.home[1] + item.w * .3, item.w * .62, item.w * .17, 0, 0, TAU); c.fill(); } food(c, item.x, item.y, item.w, bites === 0 ? 0 : bites / 3.2); }
      dust.draw(c, dt);
    });
    function guide(c, a, m, t) {
      c.save(); c.setLineDash([1, 13]); c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + m[0]) / 2, Math.min(a.y, m[1]) - 60, m[0], m[1]); c.stroke(); c.restore();
      var p = (t / 1.2) % 1; c.strokeStyle = 'rgba(255,190,40,' + (1 - p) + ')'; c.lineWidth = 4; c.beginPath(); c.arc(m[0], m[1], 10 + 18 * p, 0, TAU); c.stroke();
    }
    function chomp() { drag = false; bites = 1; cur.eat = cur.t; Fx.play('pet_crunch'); }
    function at(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointerdown', function (e) { if (!cur || cur.id !== 'feed' || bites || !item) return; var p = at(e); if (Math.hypot(p[0] - item.x, p[1] - item.y) > item.w) return; drag = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; var p = at(e); item.x = p[0]; item.y = p[1]; });
    function drop() { if (!drag) return; drag = false; item.sx = item.x; item.sy = item.y; cur.t = .7; }
    cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);

    var tray = $('#tray'), items = $('#trayItems'), slot = 'hat', dress = $('[data-care=dress]');
    function still(id) { /* hareket azaltılmışsa sonucu doğrudan göster */
      if (id === 'wash') dirt = 0; speak(say, SAY[id === 'feed' ? 'meal' : id]);
      Fx.play({ feed: 'pet_crunch', wash: 'pet_shower', love: 'pet_purr', play: 'pet_ball' }[id]); touch();
    }
    function run(id) {
      /* tek dokunuş yeter: çubuk hemen dolar, canlandırma ardından oynar */
      if (id === 'feed') bar('food', food01 = 1); else if (id === 'wash') bar('clean', clean = 1);
      if (calmQ.matches) return still(id);
      if (cur && cur.id === id) return; settle(); bites = 0; drag = false; item = null; joyT = 0;
      begin(id, { feed: 99, wash: 3, love: 2.2, play: 3.2 }[id]);
      var r = cv.getBoundingClientRect(); if (r.bottom < 200 || r.top < -r.height * .45) cv.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    $$('[data-care]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.care !== 'dress') return run(b.dataset.care);
        var open = tray.hidden; tray.hidden = !open; b.setAttribute('aria-expanded', open); b.classList.toggle('is-on', open); Fx.play('pet_pop'); if (open) { fill(); speak(say, SAY.dress); }
      });
    });
    $('#careHug').addEventListener('click', function () { run('love'); });

    function tile(label, on, fn) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.setAttribute('aria-pressed', on); b.addEventListener('click', fn); items.appendChild(b); return b; }
    function mark(b) { $$('button', items).forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }
    function fill() {
      items.textContent = ''; items.setAttribute('aria-labelledby', 'tab-' + slot);
      if (slot === 'color') {
        Object.keys(Pet.palettes[me.species]).forEach(function (id) {
          var b = tile(T.colors[id], me.color === id, function () { me.color = id; mark(b); keep(); Fx.play('pet_dress'); cheer(1.1); faces(); touch(); }), i = document.createElement('i');
          b.className = 'dye'; i.style.background = 'linear-gradient(135deg,' + Pet.palettes[me.species][id].light + ',' + Pet.palettes[me.species][id].body + ' 60%)'; b.appendChild(i);
        }); return;
      }
      if (!window.SUU_WARDROBE) { var s0 = slot; wardrobe().then(function () { if (slot === s0) fill(); }); return; }
      Object.keys(window.SUU_WARDROBE).filter(function (id) { return id.indexOf(slot + '_') === 0; }).forEach(function (id) {
        var b = tile(T.items[id] || id, me.equip[slot] === id, function () {
          var off = me.equip[slot] === id; if (off) delete me.equip[slot]; else me.equip[slot] = id;
          mark(off ? null : b); keep(); Fx.play('pet_dress'); speak(say, off ? SAY.off : SAY[slot]); if (!off) cheer(1.3); touch();
        }), c = document.createElement('canvas'); c.width = c.height = 132; c.setAttribute('aria-hidden', 'true'); b.appendChild(c); var x = c.getContext('2d'); Pet.product(x, id, 4, 4, 124);
      });
    }
    var tabs = $$('[role=tab]', tray);
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { slot = b.dataset.slot; tabs.forEach(function (o) { var on = o === b; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; }); fill(); });
      b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; if (document.dir === 'rtl') d = -d; var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); e.preventDefault(); });
    });
    new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { o.disconnect(); if (!tray.hidden) fill(); } }, { rootMargin: '500px' }).observe(tray);
    dress.classList.add('is-on');

    var faceViews = $$('[data-face]').map(function (el) { return view(el, function (c, w, h) { var sp = el.dataset.face; Pet.draw(c, { x: 0, y: h * .02, size: w, species: sp, stage: 'young', color: sp === me.species ? me.color : 'default', t: 0, shadow: false }); }); });
    function faces() { faceViews.forEach(function (f) { f.dirty = true; }); }
    function who(silent) {
      $$('[data-species]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.species === me.species); }); $('#careName').textContent = T.names[me.species];
      if (!silent) { if (!tray.hidden) fill(); faces(); touch(); }
    }
    $$('[data-species]').forEach(function (b) { b.addEventListener('click', function () { if (me.species === b.dataset.species) { run('love'); return; } settle(); bites = 0; drag = false; item = null; me.species = b.dataset.species; me.color = 'default'; keep(); who(); Fx.play(me.species === 'cat' ? 'pet_meow' : 'pet_bark'); cheer(1.3); speak(say, SAY.hello); }); });
    who(true); bar('food', food01); bar('clean', clean);
    room = { view: v };
  })();

  /* ───────── 3. Büyüme ───────── */
  (function () {
    var cv = $('#growStage'), r = $('#growRange'); if (!cv) return;
    /* Sayfa aşağı indikçe dostlar yavrudan bilgeye kendiliğinden büyür. Çubuğa ya da düğmeye dokunan
       kişi yönetimi alır; bölüm ekrandan çıkınca sıra yeniden kaydırmaya geçer. Seçili dostu yalnızca elle seçim değiştirir. */
    var dust = Dust(), auto = !calmQ.matches, goal = auto ? 0 : me.stage, shown = goal, step = Math.round(goal), top = step, joy = 0, marks = $$('[data-stage]');
    function paint(v) { r.value = v; r.style.setProperty('--f', v / 3 * 100 + '%'); var n = Math.round(v); r.setAttribute('aria-valuetext', T.stages[n]); marks.forEach(function (m, i) { m.setAttribute('aria-pressed', i === n); }); }
    function party() { joy = clock + 1.1; dust.confetti(cv.clientWidth * .5, cv.clientHeight * .6, 26, 330); }
    function set(v) { auto = false; me.stage = goal = clamp(v, 0, 3); paint(goal); var n = Math.round(goal); if (n !== step) { if (n > step) { Fx.play('game_merge' + (n + 2)); party(); } else Fx.play('pet_pop'); step = n; } keep(); touch(); }
    function follow() {
      if (calmQ.matches) return; var q = cv.getBoundingClientRect(), H = innerHeight;
      if (q.bottom < 0 || q.top > H) { if (q.top > H) top = 0; auto = true; }
      if (auto) goal = clamp((H * .8 - (q.top + q.height / 2)) / (H * .48), 0, 1) * 3;
    }
    r.addEventListener('input', function () { set(+r.value); });
    marks.forEach(function (m) { m.addEventListener('click', function () { set(+m.dataset.stage); }); });
    addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow); follow();
    view(cv, function (c, w, h, t, dt) {
      shown = calmQ.matches ? goal : shown + (goal - shown) * Math.min(1, dt * (auto ? 5 : 7));
      if (auto && !calmQ.matches) { if (Math.abs(shown - +r.value) > .004) paint(shown); step = Math.round(shown); if (step > top) { top = step; party(); } }
      var base = Math.min(h * .98, w * .56), foot = h * .96;
      [['cat', .3], ['dog', .7]].forEach(function (o, i) { var on = o[0] === me.species, s = base * mix(.62, .98, shown / 3) * (on ? 1 : .94); Pet.draw(c, mine({ x: w * o[1] - s / 2, y: foot - s * .97, size: s, species: o[0], stage: shown, t: t + i, act: clock < joy ? 'cheer' : 'idle', joy: clock < joy ? 1 : 0 })); });
      dust.draw(c, dt);
    });
    paint(goal);
  })();

  /* ───────── 4. Üç sütun ───────── */
  (function () {
    var tile = $('#waterTile'); if (!tile) return;
    var now = 1680, goal = 2650, shown = now, nf = new Intl.NumberFormat(LANG === 'ar' ? 'ar-u-nu-latn' : LANG), num = $('#tankNow'), joy = 0, dust = Dust();
    $('#tankGoal').textContent = nf.format(goal);
    function lvl() { $('#tankWater').style.setProperty('--lvl', 14 + 42 * Math.min(1, now / goal) + '%'); num.textContent = nf.format(now); }
    $('#tankAdd').addEventListener('click', function () {
      if (now >= goal) now = 1280;
      now = Math.min(goal, now + 200); lvl(); Fx.play(now >= goal ? 'game_win' : 'game_pop');
      if (now >= goal) { joy = clock + 3; dust.confetti(tile.clientWidth / 2, 170, 60, 420); } else dust.splash(tile.clientWidth / 2, $('#tankPet').clientHeight * .5, 16, 90); touch();
    });
    lvl();
    view($('#tankPet'), function (c, w, h, t, dt) {
      var s = Math.min(w * .52, h * .82), lv = (14 + 42 * Math.min(1, now / goal)) / 100, up = clock < joy; shown += (lv - shown) * Math.min(1, dt * 3); if (shown > 1 || calmQ.matches) shown = lv;
      var y = h * (1 - shown) + s * .34 + Math.sin(t * 1.7) * 5; c.save(); c.translate(w / 2, y); c.rotate(Math.sin(t * 1.2) * .05);
      Pet.draw(c, mine({ x: -s / 2, y: -s * .97, size: s, species: 'cat', t: t, act: up ? 'cheer' : 'idle', joy: up ? 1 : 0, shadow: false }));
      /* can simidi */
      c.lineWidth = s * .13; c.strokeStyle = '#FF6C8C'; c.beginPath(); c.ellipse(0, -s * .2, s * .4, s * .115, 0, 0, Math.PI); c.stroke(); c.strokeStyle = '#fff'; [.12, .36, .6, .84].forEach(function (a) { c.beginPath(); c.ellipse(0, -s * .2, s * .4, s * .115, 0, Math.PI * a, Math.PI * (a + .1)); c.stroke(); });
      c.restore(); dust.draw(c, dt);
    });
  })();
  (function () {
    var box = $('#scan'), kcal = $('#scanKcal'), timers = []; if (!box) return;
    function later(f, ms) { timers.push(setTimeout(f, ms)); }
    function run(tap) {
      timers.forEach(clearTimeout); timers = []; kcal.textContent = 695;
      if (calmQ.matches) { box.dataset.step = 0; return; }
      box.dataset.step = 1; if (tap) Fx.play('game_start');
      [2, 3, 4].forEach(function (n, i) { later(function () { box.dataset.step = n; if (tap) Fx.play('game_merge' + (i + 1)); }, 1900 + i * 420); });
      later(function () { box.dataset.step = 5; if (tap) Fx.play('game_win'); var t0 = performance.now(); (function up(now) { var k = ease((now - t0) / 900); kcal.textContent = Math.round(695 * k); if (k < 1) requestAnimationFrame(up); })(t0); }, 3300);
    }
    $('#scanAgain').addEventListener('click', function () { run(true); });
    new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { o.disconnect(); run(false); } }, { threshold: .35 }).observe(box);
  })();
  view($('#runTrack'), function (c, w, h, t) {
    var small = w < 560, foot = h - 26, s = small ? 118 : Math.min(190, h * .4), end = small ? w : w - Math.min(320, w * .3), i;
    c.fillStyle = '#1F8F62'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, foot - 22); for (i = 0; i <= 12; i++) c.lineTo(w * i / 12, foot - 24 + Math.sin(i * 1.1) * 5); c.lineTo(w, h); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.setLineDash([26, 24]); c.lineDashOffset = t * 170; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, h - 11); c.lineTo(w, h - 11); c.stroke(); c.setLineDash([]);
    for (i = 0; i < 9 && !small; i++) { var x0 = Math.min(600, end * .72), sx = x0 + (i * 173.3) % Math.max(40, end - x0 - 16), sy = (i * 67.7) % (h * .5) + 16; if (document.dir === 'rtl') sx = w - sx; c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(sx, sy, 1.4 + (i % 3) * .6, 0, TAU); c.fill(); }
    var rtl = document.dir === 'rtl', a = small ? w * .02 : end * .12, b = small ? w - s * .95 : end * .52;
    if (rtl && !small) { a = w - end * .12 - s; b = w - end * .52 - s; }
    Pet.draw(c, mine({ x: b, y: foot - s * .97, size: s, species: 'dog', t: t, act: 'run', speed: 1, flip: rtl })); Pet.draw(c, mine({ x: a, y: foot - s * .97, size: s, species: 'cat', t: t + .22, act: 'run', speed: 1, flip: rtl }));
  });

  /* ───────── 5. Oyun rafı ───────── */
  (function () {
    var sec = $('#oyunlar'); if (!sec || !window.SuuArcade) return;
    var Arc = window.SuuArcade;
    new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { o.disconnect(); Arc.load().then(touch); } }, { rootMargin: '900px' }).observe(sec);
    $$('[data-cover]').forEach(function (cv, i) {
      var v = view(cv, function (c, w, h, t) { v.dirty = !Arc.cover(cv, cv.dataset.cover, calmQ.matches ? 1.1 : t + i * .7) && !window.SuuGames; });
    });
    $$('[data-game]', sec).forEach(function (b) {
      function go(e) { if (e.target.closest('button') && e.currentTarget !== b) return; b.disabled = true; Fx.play('pet_pop'); Arc.open(b.dataset.game, b).then(function () { b.disabled = false; }, function () { b.disabled = false; }); }
      b.addEventListener('click', go); b.closest('.game').addEventListener('click', go);
    });
  })();

  /* ───────── 6. Sohbet, ekranlar, kapanış ───────── */
  view($('#aiPet'), function (c, w, h, t) { var s = Math.min(h * .88, w * .8); Pet.draw(c, mine({ x: w / 2 - s / 2, y: h - s, size: s, species: 'cat', t: t, act: 'think' })); });
  $$('.chat').forEach(function (el) { new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { o.disconnect(); el.classList.add('is-in'); } }, { threshold: .25 }).observe(el); });
  $$('[data-duo]').forEach(function (cv) { view(cv, function (c, w, h, t) { var s = Math.min(h * .92, w * .5); Pet.draw(c, mine({ x: w / 2 - s * 1.02, y: h - s * .99, size: s, species: 'cat', t: t, act: 'wave' })); Pet.draw(c, mine({ x: w / 2 + s * .02, y: h - s * .99, size: s, species: 'dog', t: t + .4, act: 'wave' })); }); });
  (function () {
    var strip = $('#strip'), btns = $$('[data-scroll]'); if (!strip) return;
    function state() { var p = Math.abs(strip.scrollLeft), m = strip.scrollWidth - strip.clientWidth; btns[0].disabled = p < 6; btns[1].disabled = p > m - 6; }
    btns.forEach(function (b) { b.addEventListener('click', function () { var f = $('.shot', strip), step = f.offsetWidth + 20; strip.scrollBy({ left: b.dataset.scroll * step * (document.dir === 'rtl' ? -1 : 1), behavior: calmQ.matches ? 'auto' : 'smooth' }); }); });
    strip.addEventListener('scroll', state, { passive: true }); new ResizeObserver(state).observe(strip); state();
  })();
})();
