/* Suu — mini oyun salonu.
   Oyunların kuralları uygulamadakiyle aynı kaynaktan derlenir (suu-games-core.js);
   bu dosya yalnız çizim fırçası, pencere, ses ve klavye tarafıdır. */
(function () {
  'use strict';
  var TAU = Math.PI * 2, T = window.SUU_T || {}, G = T.games || {}, Pet = window.SuuPet;
  var IDS = ['merge', 'run', 'jump', 'catch', 'math', 'memory'];
  var ACTS = ['idle', 'run', 'jump', 'cheer', 'sad', 'carry'];
  var base = (document.currentScript && document.currentScript.src || '').replace(/suu-games\.js.*$/, '');
  var ver = '?v=1', loading = null;
  var calmQ = matchMedia('(prefers-reduced-motion: reduce)');

  function addScript(name) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = base + name + ver; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }
  function load() {
    if (!loading) {
      loading = Promise.all([window.SUU_WARDROBE ? 0 : addScript('suu-wardrobe.js'), window.SuuGames ? 0 : addScript('suu-games-core.js')]);
      loading.catch(function () { loading = null; });
    }
    return loading;
  }
  function look() { return window.SUU_LOOK || { species: 'cat', stage: 'young', color: 'default', equip: {} }; }

  /* ───────── Fırça ───────── */
  var colors = {};
  function col(c, a) {
    var k = c + '|' + a, v = colors[k];
    if (!v) v = colors[k] = a >= 1 ? '#' + (c & 0xFFFFFF).toString(16).padStart(6, '0') : 'rgba(' + (c >> 16 & 255) + ',' + (c >> 8 & 255) + ',' + (c & 255) + ',' + a + ')';
    return v;
  }
  function Brush(ctx, me) {
    var fades = [], f = 1;
    function A(a) { return Math.round(Math.max(0, Math.min(1, a * f)) * 100) / 100; }
    function fill(c, a) { ctx.fillStyle = col(c, A(a)); }
    function line(c, a, w) { ctx.strokeStyle = col(c, A(a)); ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; }
    function rr(x, y, w, h, r) {
      w = Math.max(0, w); h = Math.max(0, h); r = Math.max(0, Math.min(r, w / 2, h / 2));
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    var b = {
      save: function () { ctx.save(); fades.push(f); },
      restore: function () { ctx.restore(); f = fades.length ? fades.pop() : 1; },
      reset: function () { fades.length = 0; f = 1; },
      move: function (x, y) { ctx.translate(x, y); },
      turn: function (a) { ctx.rotate(a); },
      zoom: function (x, y) { ctx.scale(x, y); },
      fade: function (a) { f *= a; },
      disc: function (x, y, r, c, a) { if (r > 0) { fill(c, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } },
      discR: function (x, y, r, l, d, a) {
        if (r <= 0) return;
        var g = ctx.createRadialGradient(x - r * .35, y - r * .42, 0, x - r * .35, y - r * .42, r * 1.45);
        g.addColorStop(0, col(l, A(a))); g.addColorStop(1, col(d, A(a)));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      },
      ring: function (x, y, r, w, c, a) { if (r > 0) { line(c, a, w); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); } },
      oval: function (x, y, rx, ry, c, a) { fill(c, a); ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); },
      box: function (x, y, w, h, r, c, a) { fill(c, a); rr(x, y, w, h, r); ctx.fill(); },
      boxV: function (x, y, w, h, r, from, to, a) {
        if (h <= 0) return;
        var g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, col(from, A(a))); g.addColorStop(1, col(to, A(a)));
        ctx.fillStyle = g; rr(x, y, w, h, r); ctx.fill();
      },
      frame: function (x, y, w, h, r, l, c, a) { line(c, a, l); rr(x, y, w, h, r); ctx.stroke(); },
      line: function (x1, y1, x2, y2, w, c, a) { line(c, a, w); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); },
      arc: function (x, y, r, from, sweep, w, c, a) { if (r > 0) { line(c, a, w); ctx.beginPath(); ctx.arc(x, y, r, from, from + sweep, sweep < 0); ctx.stroke(); } },
      poly: function (p, c, a) {
        fill(c, a); ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        for (var i = 2; i + 1 < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
        ctx.closePath(); ctx.fill();
      },
      blob: function (p, c, a) {
        var n = p.length >> 1, i, j;
        function X(k) { return p[(k % n) * 2]; } function Y(k) { return p[(k % n) * 2 + 1]; }
        fill(c, a); ctx.beginPath(); ctx.moveTo((X(n - 1) + X(0)) / 2, (Y(n - 1) + Y(0)) / 2);
        for (i = 0; i < n; i++) { j = i + 1; ctx.quadraticCurveTo(X(i), Y(i), (X(i) + X(j)) / 2, (Y(i) + Y(j)) / 2); }
        ctx.closePath(); ctx.fill();
      },
      text: function (s, x, y, size, c, edge, a) {
        a = A(a); if (!s || size <= 0 || a < .03) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(size / 40, size / 40);
        ctx.font = '900 40px Nunito, Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
        if (edge >= 0) { ctx.strokeStyle = col(edge, a); ctx.lineWidth = 9.6; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 2); }
        ctx.fillStyle = col(c, a); ctx.fillText(s, 0, 2); ctx.restore();
      },
      pet: function (x, y, s, act, t, hat) {
        var m = me || look(), eq = {}, k, name = ACTS[act] || 'idle', o;
        for (k in m.equip || {}) if (hat || k !== 'hat') eq[k] = m.equip[k];
        o = { x: x - s / 2, y: y - s * .97, size: s, species: m.species, stage: m.stage, color: m.color, equip: eq, t: t, act: 'idle' };
        if (name === 'run') { o.act = 'run'; o.speed = 1; }
        else if (name === 'cheer') { o.act = 'cheer'; o.joy = 1; }
        else if (name === 'sad') { o.act = 'worry'; o.mood = 'sad'; }
        else if (name === 'jump') o.pose = { jump: 0, sx: .95, sy: 1.06, tilt: 0, tail: 0, happy: true, open: true, shadow: false, wave: null };
        else if (name === 'carry') o.pose = { jump: 0, sx: 1, sy: 1, tilt: 2 * Math.sin(t * 5), tail: 18 * Math.sin(t * 9), happy: false, open: false, shadow: true, wave: null };
        Pet.draw(ctx, o);
      },
      product: function (slot, id, x, y, s) { Pet.product(ctx, id, x - s / 2, y - s / 2, s); }
    };
    return b;
  }

  /* ───────── Kapaklar (listede canlı durur) ───────── */
  function cover(canvas, id, t) {
    if (!window.SuuGames || !window.SUU_WARDROBE) return false;
    var r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (!w || !h) return false;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; canvas._b = null; }
    if (!canvas._b) canvas._b = Brush(canvas.getContext('2d'));
    var c = canvas.getContext('2d'), u = w / 100;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(u, 0, 0, u, 0, 0);
    canvas._b.reset(); window.SuuGames.cover(canvas._b, id, h / u, t);
    return true;
  }

  /* ───────── Oyun penceresi ───────── */
  var dlg, el = {}, S = null, raf = 0;
  function fx(n) { if (window.SuuFx) window.SuuFx.play(n); }
  function node(tag, cls, parent, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function btn(cls, parent, text, fn) { var e = node('button', cls, parent, text); e.type = 'button'; e.addEventListener('click', fn); return e; }
  var ICON = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>'
  };

  function build() {
    dlg = node('dialog', 'arcade', document.body); dlg.setAttribute('aria-labelledby', 'arcade-title');
    el.stage = node('div', 'arcade__stage', dlg);
    el.canvas = node('canvas', 'arcade__canvas', el.stage); el.canvas.setAttribute('aria-hidden', 'true');
    el.spots = node('div', 'arcade__spots', el.stage);
    el.hud = node('div', 'arcade__hud', el.stage);
    el.corner = btn('arcade__round', el.hud, '', function () { if (S && S.phase === 'play') { fx('pet_pop'); pause(); } else close(); });
    el.pill = node('div', 'arcade__score', el.hud); el.score = node('b', '', el.pill, '0'); el.under = node('small', '', el.pill);
    el.status = node('div', 'arcade__status', el.hud);
    el.cover = node('div', 'arcade__cover', el.stage);
    el.card = node('div', 'arcade__card', el.cover);
    el.art = node('canvas', 'arcade__art', el.card); el.art.setAttribute('aria-hidden', 'true');
    el.title = node('h2', 'arcade__title', el.card); el.title.id = 'arcade-title';
    el.big = node('p', 'arcade__big', el.card);
    el.how = node('p', 'arcade__how', el.card);
    el.go = btn('lip lip--mavi arcade__go', el.card, '', function () { S.phase === 'pause' ? resume() : begin(); });
    el.out = btn('arcade__link', el.card, G.close, close);
    el.live = node('p', 'sr-only', el.stage); el.live.setAttribute('aria-live', 'polite');

    dlg.addEventListener('cancel', function (e) { e.preventDefault(); if (S && S.phase === 'play') pause(); else close(); });
    dlg.addEventListener('close', function () { cancelAnimationFrame(raf); raf = 0; document.documentElement.classList.remove('arcade-open'); if (S && S.from) S.from.focus({ preventScroll: true }); S = null; });
    dlg.addEventListener('keydown', key); dlg.addEventListener('keyup', function (e) { if (S) S.keys[e.key] = false; });
    var c = el.canvas, finger = null;
    function at(e, fn) { var r = c.getBoundingClientRect(); window.SuuGames[fn]((e.clientX - r.left) / S.unit, (e.clientY - r.top) / S.unit); }
    c.addEventListener('pointerdown', function (e) { if (finger !== null || !S || S.phase !== 'play') return; finger = e.pointerId; try { c.setPointerCapture(finger); } catch (x) { } at(e, 'down'); e.preventDefault(); });
    c.addEventListener('pointermove', function (e) { if (S && S.phase === 'play' && (finger === e.pointerId || (finger === null && e.pointerType === 'mouse' && S.id !== 'math' && S.id !== 'memory'))) at(e, 'move'); });
    function lift(e) { if (finger !== e.pointerId) return; finger = null; if (S && S.phase === 'play') at(e, 'up'); }
    c.addEventListener('pointerup', lift); c.addEventListener('pointercancel', lift);
    document.addEventListener('visibilitychange', function () { if (document.hidden && S && S.phase === 'play') pause(); });
    addEventListener('resize', function () { if (!S) return; var w = S.w, h = S.h; measure(); if (Math.abs(w - S.w) < 2 && Math.abs(h - S.h) < 90) return; if (S.phase === 'play' || S.phase === 'pause') { fresh(); show('intro'); } else if (S.phase === 'intro') fresh(); });
  }

  function measure() {
    var r = el.stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    S.w = r.width; S.h = r.height; S.unit = r.width / 100; S.d = d;
    el.canvas.width = Math.round(r.width * d); el.canvas.height = Math.round(r.height * d);
    S.brush = Brush(el.canvas.getContext('2d'));
  }
  function best(id, v) { var k = 'suu-game-' + id; try { if (v != null) localStorage.setItem(k, v); return +localStorage.getItem(k) || 0; } catch (e) { return S && S.mem || 0; } }
  function fresh() {
    var n = el.hud.getBoundingClientRect(), r = el.stage.getBoundingClientRect(), top = (n.bottom - r.top + 10) / S.unit;
    S.best = best(S.id);
    window.SuuGames.create(S.id, top, 10 / S.unit, S.h / S.unit, S.best, calmQ.matches, (Date.now() & 0x3fffffff));
    S.kx = 50; S.hud = ''; paint(); hud();
  }
  function paint() {
    var c = el.canvas.getContext('2d'), k = S.unit * S.d;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.canvas.width, el.canvas.height); c.setTransform(k, 0, 0, k, 0, 0);
    S.brush.reset(); window.SuuGames.draw(S.brush);
  }
  function hud() {
    var g = window.SuuGames, sc = g.score(), lv = g.level(), li = g.lives(), tl = g.timeLeft(), secs = tl < 0 ? -1 : Math.ceil(tl), k = sc + '|' + lv + '|' + li + '|' + secs;
    if (k === S.hud) return; S.hud = k;
    if (el.score.textContent !== String(sc)) { el.score.textContent = sc; if (sc && !calmQ.matches) { el.score.classList.remove('bump'); void el.score.offsetWidth; el.score.classList.add('bump'); } }
    el.under.textContent = lv >= 0 ? (G.level || '{level}').replace('{level}', lv) : S.best ? G.best + ' ' + S.best : '';
    if (secs >= 0) { el.status.className = 'arcade__status is-time' + (secs <= 5 ? ' is-hurry' : ''); el.status.textContent = secs; el.status.setAttribute('aria-label', G.time + ' ' + secs); }
    else if (li >= 0) { el.status.className = 'arcade__status'; el.status.textContent = li > 5 ? '♥ ' + li : new Array(li + 1).join('♥'); }
    else { el.status.className = 'arcade__status is-empty'; el.status.textContent = ''; }
  }
  function show(ph) {
    S.phase = ph; var info = G[S.id];
    el.stage.dataset.phase = ph; el.cover.hidden = ph === 'play';
    el.corner.innerHTML = ph === 'play' ? ICON.pause : ICON.close; el.corner.setAttribute('aria-label', ph === 'play' ? G.paused : G.close);
    el.big.hidden = ph !== 'result';
    if (ph === 'intro') { el.title.textContent = info.title; el.how.textContent = info.how; el.go.textContent = G.start; }
    if (ph === 'pause') { el.title.textContent = G.paused; el.how.textContent = info.how; el.go.textContent = G.resume; }
    if (ph === 'result') { el.title.textContent = S.record ? G.record : G.over; el.big.textContent = S.last; el.how.textContent = (S.cheer ? G.cheer : G.retry) + (S.best > 0 ? ' ' + G.best + ': ' + Math.max(S.best, S.last) : ''); el.go.textContent = G.again; el.live.textContent = el.title.textContent + ' ' + G.score + ' ' + S.last; }
    el.spots.textContent = '';
    if (ph !== 'play') el.go.focus({ preventScroll: true }); else el.corner.focus({ preventScroll: true });
  }
  function begin() { fresh(); fx('game_start'); show('play'); S.last0 = 0; }
  function pause() { show('pause'); }
  function resume() { fx('pet_pop'); show('play'); S.last0 = 0; }
  function finish() {
    var g = window.SuuGames, sc = g.score(), sh = g.share();
    S.last = sc; S.record = sc > S.best && sc > 0; S.cheer = S.record || sh >= .5; S.mem = Math.max(S.best, sc);
    if (S.record) best(S.id, sc);
    fx(S.record ? 'game_win' : 'game_over'); show('result');
  }
  function frame(now) {
    if (!S) return; raf = requestAnimationFrame(frame);
    var dt = S.last0 ? Math.min(.1, (now - S.last0) / 1000) : 0; S.last0 = now; S.t += dt;
    if (S.phase === 'play') {
      var move = (S.keys.ArrowRight ? 1 : 0) - (S.keys.ArrowLeft ? 1 : 0);
      if (move) { S.kx = Math.max(4, Math.min(96, S.kx + move * dt * 95)); window.SuuGames.move(S.kx, S.h / S.unit * .7); }
      var cues = window.SuuGames.advance(dt);
      if (cues) cues.split(',').forEach(function (c) { fx('game_' + (c === 'merge' ? 'merge' + Math.max(1, Math.min(6, window.SuuGames.combo())) : c)); });
      paint(); hud(); spots(now);
      if (window.SuuGames.over()) finish();
    } else {
      if (S.phase === 'result') { paint(); art(S.cheer ? 'cheer' : 'worry'); }
      else if (S.phase === 'intro' && !calmQ.matches || !S.drawn) { S.drawn = true; art(S.phase === 'intro' ? 'cover' : 'idle'); }
      else if (S.phase === 'pause') art('idle');
    }
  }
  function art(kind) {
    if (kind === 'cover') { cover(el.art, S.id, S.t + 1.1); return; }
    var c = el.art, r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c._b = Brush(c.getContext('2d')); }
    var x = c.getContext('2d'), m = look(), s = Math.min(w, h * .93);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
    Pet.draw(x, { x: (w - s) / 2, y: h - s * .98, size: s, species: m.species, stage: m.stage, color: m.color, equip: m.equip, t: calmQ.matches ? 1 : S.t, act: kind, joy: kind === 'cheer' ? 1 : 0, mood: kind === 'worry' ? 'sad' : '' });
  }

  /* Klavye: ← → yönlendirir, boşluk bırakır; kart ve balonlar gerçek düğmedir. */
  function key(e) {
    if (!S || S.phase !== 'play') return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (S.id === 'math' || S.id === 'memory') { var l = [].slice.call(el.spots.children), i = l.indexOf(document.activeElement); if (l.length) l[(i + (e.key === 'ArrowRight' ? 1 : l.length - 1 + (i < 0 ? 1 : 0))) % l.length].focus({ preventScroll: true }); }
      else { S.keys[e.key] = true; S.keyed = true; }
      e.preventDefault();
    } else if (e.key === ' ' && S.id === 'merge') { var y = S.h / S.unit * .5; window.SuuGames.down(S.kx, y); window.SuuGames.up(S.kx, y); e.preventDefault(); }
    else if (e.key === 'p' || e.key === 'P') pause();
  }
  function spots(now) {
    if (S.id !== 'math' && S.id !== 'memory') return;
    if (now - (S.spotAt || 0) < 160) return; S.spotAt = now;
    var q = S.id === 'math' && window.SuuGames.asked(); if (q && q !== S.q) { S.q = q; el.live.textContent = q + ' = ?'; }
    var l = window.SuuGames.spots(), list = l ? l.split('|') : [], box = el.spots;
    while (box.children.length > list.length) box.removeChild(box.lastChild);
    list.forEach(function (s, i) {
      var p = s.split(','), b = box.children[i], label = p[2] || G.card;
      if (!b) b = btn('arcade__spot', box, '', function () { if (S && S.phase === 'play') { window.SuuGames.down(+b.dataset.x, +b.dataset.y); window.SuuGames.up(+b.dataset.x, +b.dataset.y); } });
      b.dataset.x = p[0]; b.dataset.y = p[1]; b.style.transform = 'translate(' + p[0] * S.unit + 'px,' + p[1] * S.unit + 'px)';
      if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label', label);
    });
  }

  function open(id, from) {
    if (IDS.indexOf(id) < 0) return Promise.resolve();
    return load().then(function () {
      if (!dlg) build();
      if (S) return;
      S = { id: id, phase: 'intro', t: 0, keys: {}, from: from, last: 0 };
      dlg.dataset.game = id; document.documentElement.classList.add('arcade-open');
      dlg.showModal(); measure(); fresh(); show('intro');
      raf = requestAnimationFrame(frame);
    });
  }
  function close() { if (dlg && dlg.open) dlg.close(); }

  window.SuuArcade = { load: load, open: open, close: close, cover: cover, ids: IDS, state: function () { return S && S.phase; }, Brush: Brush };
})();
