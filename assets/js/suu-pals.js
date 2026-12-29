/* Suu — küçük sahneler için ortak parça: ziyaretçinin dostu, parçacıklar, tek tuvallik saat.
   İndirme sayfası (/app) ve bağış penceresi kullanır. Çizimler suu-pet.js'ten gelir. */
(function () {
  'use strict';
  if (window.SuuPals) return;
  var TAU = Math.PI * 2, calmQ = matchMedia('(prefers-reduced-motion: reduce)');
  var HUE = ['#2F7BF6', '#1DB45F', '#F2446E', '#F8AE12', '#7C5CF5', '#ffffff'];
  function rnd(a, b) { return a + (b - a) * Math.random(); }

  function add(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }

  /* Ana sayfada seçilen dost burada da aynı renk ve kıyafetle görünür. */
  var me = null;
  function look() {
    if (me) return me;
    me = { species: 'cat', stage: 1, color: 'default', equip: {} };
    try {
      var o = JSON.parse(localStorage.getItem('suu-pet') || 'null');
      if (o && (o.species === 'cat' || o.species === 'dog')) {
        me.species = o.species; me.stage = Math.max(0, Math.min(3, +o.stage || 0));
        me.color = window.SuuPet.palettes[o.species][o.color] ? o.color : 'default'; me.equip = o.equip || {};
      }
    } catch (e) { }
    return me;
  }
  function pet(c, o) {
    var m = look(); if (o.species === m.species) { o.color = m.color; o.equip = m.equip; }
    window.SuuPet.draw(c, o);
  }
  function ready() {
    return (window.SuuPet ? Promise.resolve() : add('/assets/js/suu-pet.js?v=1')).then(function () {
      if (Object.keys(look().equip).length && !window.SUU_WARDROBE) return add('/assets/js/suu-wardrobe.js').catch(function () { });
    });
  }

  function Dust() {
    var l = [];
    function put(o) { if (l.length < 200 && !calmQ.matches) l.push(o); }
    return {
      confetti: function (x, y, n, pw) { for (var i = 0; i < n; i++) { var a = -Math.PI * rnd(.12, .88), v = pw * rnd(.45, 1.2); put({ k: 'c', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: pw * 1.5, life: 2.4, t: 0, r: rnd(5, 10), hue: HUE[i % 6], spin: rnd(0, 9) }); } },
      hearts: function (x, y, n, s) { for (var i = 0; i < n; i++) put({ k: 'h', x: x + rnd(-.5, .5) * s, y: y + rnd(-.12, .28) * s, vx: rnd(-13, 13), vy: -s * rnd(.4, .8), g: 0, life: 1.5, t: -i * .09, r: s * rnd(.07, .15) }); },
      splash: function (x, y, n, s) { for (var i = 0; i < n; i++) { var a = -Math.PI * rnd(.1, .9), v = s * rnd(1, 2); put({ k: 'd', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: s * 4.4, life: .9, t: 0, r: s * rnd(.025, .07) }); } },
      draw: function (c, dt) {
        for (var i = l.length - 1; i >= 0; i--) {
          var p = l[i]; p.t += dt; if (p.t < 0) continue; if (p.t > p.life) { l.splice(i, 1); continue; }
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'c') p.vx *= 1 - dt * .9;
          var q = p.t / p.life, a = q > .7 ? (1 - q) / .3 : 1;
          if (p.k === 'h') { window.SuuPet.heart(c, p.x + Math.sin(p.t * 5 + p.r) * 4, p.y, p.r * 2 * Math.min(1, p.t * 6), a); continue; }
          c.save(); c.globalAlpha = a;
          if (p.k === 'c') { c.translate(p.x, p.y); c.rotate(p.spin + p.t * 5); c.scale(1, Math.cos(p.t * 8 + p.spin)); c.fillStyle = p.hue; c.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); }
          else { c.fillStyle = '#6DB9FF'; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - q * .5), 0, TAU); c.fill(); }
          c.restore();
        }
      }
    };
  }

  /* draw(c, w, h, t, dt). Yalnız start() ile stop() arasında ve sekme açıkken çalışır.
     Hareketi azalt açıksa tek kare çizer. */
  function Stage(el, draw) {
    var c = el.getContext('2d'), raf = 0, on = false, last = 0, clock = 0, w = 0, h = 0;
    function frame(dt) {
      var nw = el.clientWidth, nh = el.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!nw || !nh) return;
      if (nw !== w || nh !== h) { w = nw; h = nh; el.width = Math.round(w * d); el.height = Math.round(h * d); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); draw(c, w, h, calmQ.matches ? .6 : clock, dt);
    }
    function tick(now) { raf = 0; var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; clock += dt; frame(dt); kick(); }
    function kick() { if (on && !raf && !document.hidden && !calmQ.matches) raf = requestAnimationFrame(tick); }
    document.addEventListener('visibilitychange', function () { last = 0; kick(); });
    if (window.ResizeObserver) new ResizeObserver(function () { if (on) { frame(0); } }).observe(el);
    return {
      start: function () { on = true; last = 0; frame(0); kick(); },
      stop: function () { on = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
      paint: function () { frame(0); }
    };
  }

  /* Ses yalnız dokunuşla çalar; ana sayfadaki ses tercihi geçerlidir. */
  function play(n) {
    try { if (localStorage.getItem('suu-sound') === '0') return; } catch (e) { }
    var a = new Audio('/assets/home/snd/' + n + '.mp3'); a.volume = .45; var p = a.play(); if (p && p.catch) p.catch(function () { });
  }

  window.SuuPals = { ready: ready, look: look, pet: pet, Dust: Dust, Stage: Stage, play: play, calm: function () { return calmQ.matches; } };
})();
