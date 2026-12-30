/* Suu — paylaşım resmi sahneleri (WhatsApp, Instagram, X… bağlantı önizlemesi).
   Dostlar sitedekiyle aynı koddan çizilir (assets/js/suu-pet.js), kutu suu-giftbox.js'ten.
   render.mjs bu sayfayı açar, her resim için window.card(spec) çağırır ve fotoğrafını çeker.
   spec: { kind: blog|gift|site, lang, title, label, kick, cat, seed } */
(function () {
  'use strict';
  var W = 1200, H = 630, TAU = Math.PI * 2, cv = document.getElementById('cv'), c = cv.getContext('2d');
  var $ = function (i) { return document.getElementById(i); };

  /* Konu renkleri: gökyüzü (üst, orta, alt), tepeler, çimen, etiket */
  var SKY = {
    water: { s: ['#7CC4FF', '#BFE4FF', '#EAF7FF'], h: ['#A9DDEB', '#86CBE0'], g: '#5DB7D6', p: '#1F6FE0' },
    calories: { s: ['#FFC27A', '#FFE0B0', '#FFF5E2'], h: ['#F7D58C', '#EFC070'], g: '#8CC96B', p: '#C2500A' },
    exercise: { s: ['#86DDB0', '#C9F2D8', '#F0FCF3'], h: ['#A5E2B4', '#7FD198'], g: '#4DB978', p: '#15803D' },
    drinks: { s: ['#F2B8A0', '#FBDCCB', '#FFF3EA'], h: ['#E5BFA0', '#D3A482'], g: '#B98562', p: '#8A4B22' },
    health: { s: ['#FFB3CC', '#FFD9E5', '#FFF2F6'], h: ['#F6C1D3', '#EBA3BE'], g: '#7CCB9C', p: '#C22557' },
    compare: { s: ['#B9A8FF', '#DAD0FF', '#F4F0FF'], h: ['#C5BAF2', '#A999E4'], g: '#7FC79B', p: '#5B3FD0' },
    suu: { s: ['#8CC9FF', '#D0EAFF', '#F3FAFF'], h: ['#B9E6C9', '#98D9AE'], g: '#6CC98A', p: '#1F6FE0' }
  };
  var COLOR = { cat: ['default', 'default', 'gray', 'white', 'black'], dog: ['default', 'default', 'golden', 'brown'] };

  function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function lin(x0, y0, x1, y1, a) { var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function (k, i) { g.addColorStop(i / (a.length - 1), k); }); return g; }
  function oval(x, y, w, h, f) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); c.fill(); }
  function at(x, y, k, fn, rot) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k); fn(); c.restore(); }
  function shade(x, y, w) { oval(x, y, w, w * .13, 'rgba(18,40,90,.17)'); }
  function drop(x, y, k, f) { c.fillStyle = f; c.beginPath(); c.moveTo(x, y - k * 1.5); c.bezierCurveTo(x + k * 1.2, y - k * .1, x + k, y + k, x, y + k); c.bezierCurveTo(x - k, y + k, x - k * 1.2, y - k * .1, x, y - k * 1.5); c.fill(); }
  function rng(n) { return function () { n = (n + 0x6D2B79F5) | 0; var t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function cloud(x, y, w, a) {
    c.save(); c.globalAlpha = a; c.fillStyle = '#fff'; rr(x, y, w, w * .27, w * .14); c.fill();
    c.beginPath(); c.arc(x + w * .4, y + w * .03, w * .22, 0, TAU); c.fill(); c.beginPath(); c.arc(x + w * .66, y + w * .07, w * .16, 0, TAU); c.fill(); c.restore();
  }
  function hill(f, y, p) {
    c.fillStyle = f; c.beginPath(); c.moveTo(0, y + p[0]);
    c.bezierCurveTo(200, y + p[1], 380, y + p[2], 600, y + p[3]); c.bezierCurveTo(820, y + p[4], 1000, y + p[5], W, y + p[6]); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  }
  function rings(x, y, r, a) {
    c.save(); c.globalAlpha = a; c.lineWidth = r * .115; c.lineCap = 'butt';
    ['#2F7BF6', '#1DB45F', '#F2446E'].forEach(function (k, i) { c.strokeStyle = k; c.beginPath(); c.arc(x, y, r * (1 - i * .16), Math.PI, 0); c.stroke(); }); c.restore();
  }
  function world(P, gy, o) {
    c.fillStyle = lin(0, 0, 0, gy, P.s); c.fillRect(0, 0, W, H);
    var g = c.createRadialGradient(o.sun, 92, 0, o.sun, 92, 150); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(o.sun - 150, 0, 300, 260);
    g = c.createRadialGradient(o.sun - 12, 80, 0, o.sun, 92, 50); g.addColorStop(0, '#FFF6C9'); g.addColorStop(.7, '#FFD54F'); g.addColorStop(1, '#FFC12E'); oval(o.sun, 92, 96, 96, g);
    o.clouds.forEach(function (k) { cloud(k[0], k[1], k[2], k[3]); });
    hill(P.h[0], gy - 90, [40, -40, 20, 10, 0, -70, -20]); rings(o.cx, gy + 6, o.ring, .3); hill(P.h[1], gy - 44, [10, 30, -20, 6, 30, 0, 14]);
    c.fillStyle = P.g; c.beginPath(); c.moveTo(0, gy + 6); c.quadraticCurveTo(600, gy - 36, W, gy + 6); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  }
  function pet(x, foot, s, o) {
    window.SuuPet.draw(c, { x: x - s / 2, y: foot - s * .97, size: s, species: o.sp, color: o.color, stage: o.stage == null ? 2 : o.stage, t: o.t == null ? .72 : o.t, act: o.act || 'idle', joy: o.joy || 0, speed: 1, flip: !!o.flip, equip: o.equip || {}, eye: 1 });
  }

  /* ── Eşyalar: x orta, y zemin ── */
  function glass(x, y, s) {
    var h = s * 1.3, a = s * .5, b = s * .37; shade(x, y, s * 1.15);
    c.beginPath(); c.moveTo(x - a, y - h); c.lineTo(x - b, y - 10); c.quadraticCurveTo(x - b, y, x - b + 14, y); c.lineTo(x + b - 14, y); c.quadraticCurveTo(x + b, y, x + b, y - 10); c.lineTo(x + a, y - h); c.closePath();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.save(); c.clip();
    var wy = y - h * .74; c.fillStyle = lin(0, wy, 0, y, ['#7CC8FF', '#3B8DF5', '#1F62DE']); c.fillRect(x - a, wy, a * 2, h); oval(x, wy, a * 1.86, s * .15, '#A6DBFF');
    [[-.2, .3, .05], [.14, .46, .035], [.2, .2, .05], [-.06, .56, .03]].forEach(function (q) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(x + q[0] * s, y - q[1] * h, q[2] * s, 0, TAU); c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.34)'; c.beginPath(); c.moveTo(x - a * .82, y - h); c.lineTo(x - a * .58, y - h); c.lineTo(x - b * .5, y); c.lineTo(x - b * .76, y); c.fill(); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.ellipse(x, y - h, a, s * .08, 0, 0, TAU); c.stroke();
  }
  function plate(x, y, s, v) {
    shade(x, y, s * 1.7); oval(x, y - s * .13, s * 1.6, s * .42, '#D7DEEA'); oval(x, y - s * .17, s * 1.6, s * .42, lin(0, y - s * .4, 0, y, ['#fff', '#EEF2F8'])); oval(x, y - s * .18, s * 1.2, s * .28, '#E2E8F1');
    at(x, y - s * .2, s / 100, function () {
      /* yapraklar */ [[-44, -6, -.5], [-26, -18, -.2], [40, -8, .5], [22, -20, .2]].forEach(function (q) { at(q[0], q[1], 1, function () { oval(0, 0, 40, 22, '#4CB15F'); c.strokeStyle = '#8FDB94'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke(); }, q[2]); });
      if (v) { /* yumurta + domates */
        oval(-14, -12, 62, 34, '#fff'); oval(-14, -16, 27, 20, lin(0, -26, 0, -6, ['#FFD55E', '#F8A712']));
        [[30, -14], [44, -4], [24, 0]].forEach(function (q) { oval(q[0], q[1], 24, 23, lin(0, q[1] - 12, 0, q[1] + 12, ['#FF7B6B', '#E23A3A'])); oval(q[0] - 5, q[1] - 5, 6, 5, 'rgba(255,255,255,.7)'); });
      } else { /* somon + avokado */
        c.fillStyle = lin(0, -34, 0, 0, ['#FF9C7A', '#F26B4B']); rr(-44, -32, 58, 30, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3; [-30, -16, -2].forEach(function (k) { c.beginPath(); c.moveTo(k, -29); c.quadraticCurveTo(k + 8, -17, k, -5); c.stroke(); });
        at(34, -16, 1, function () { oval(0, 0, 40, 30, '#3F8F47'); oval(0, 0, 33, 24, '#D9EE9C'); oval(-3, 1, 14, 14, '#8A5A34'); }, -.35);
      }
    });
  }
  function apple(x, y, s) {
    shade(x, y, s); c.fillStyle = lin(x - s / 2, y - s, x + s / 2, y, ['#FF7F7F', '#E5383B', '#B81F33']); c.beginPath(); c.moveTo(x, y - s * .78); c.bezierCurveTo(x + s * .2, y - s, x + s * .62, y - s * .86, x + s * .48, y - s * .36); c.bezierCurveTo(x + s * .38, y, x + s * .12, y + s * .03, x, y - s * .03);
    c.bezierCurveTo(x - s * .12, y + s * .03, x - s * .38, y, x - s * .48, y - s * .36); c.bezierCurveTo(x - s * .62, y - s * .86, x - s * .2, y - s, x, y - s * .78); c.fill();
    c.strokeStyle = '#7A4A26'; c.lineWidth = s * .06; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - s * .76); c.quadraticCurveTo(x, y - s * .92, x + s * .07, y - s); c.stroke(); at(x + s * .2, y - s * .94, s / 100, function () { oval(0, 0, 34, 17, '#4CB15F'); }, -.4); oval(x - s * .25, y - s * .6, s * .13, s * .2, 'rgba(255,255,255,.6)');
  }
  function dumbbell(x, y, s) {
    shade(x, y, s * 1.5); var m = y - s * .3; c.fillStyle = lin(0, m - s * .06, 0, m + s * .06, ['#E6ECF5', '#8E9BB0']); rr(x - s * .5, m - s * .055, s, s * .11, 4); c.fill();
    [-1, 1].forEach(function (d) { [[.36, .6, .15, ['#5AA2FF', '#1F5FE0']], [.52, .44, .12, ['#3F8BFF', '#1546AD']]].forEach(function (q) { c.fillStyle = lin(0, m - s * q[1] / 2, 0, m + s * q[1] / 2, q[3]); rr(x + d * s * q[0] - s * q[2] / 2, m - s * q[1] / 2, s * q[2], s * q[1], s * .05); c.fill(); }); });
  }
  function mug(x, y, s, v) {
    var L = v ? ['#FFFFFF', '#E9EEF6', '#C9D3E2'] : ['#6FB2FF', '#2F7BF6', '#1C55CC'], h = s * .82; shade(x, y, s * 1.35);
    c.strokeStyle = L[1]; c.lineWidth = s * .12; c.beginPath(); c.ellipse(x + s * .5, y - h * .5, s * .2, h * .27, 0, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillStyle = lin(x - s / 2, 0, x + s / 2, 0, L); c.beginPath(); c.moveTo(x - s * .5, y - h); c.lineTo(x - s * .44, y - s * .16); c.quadraticCurveTo(x - s * .4, y, x - s * .24, y); c.lineTo(x + s * .24, y); c.quadraticCurveTo(x + s * .4, y, x + s * .44, y - s * .16); c.lineTo(x + s * .5, y - h); c.fill();
    oval(x, y - h, s, s * .24, L[0]); oval(x, y - h + 2, s * .86, s * .17, v ? '#C98A3C' : '#6B3D22'); oval(x - s * .1, y - h, s * .4, s * .07, v ? '#E2AE63' : '#8F5A36'); drop(x, y - h * .42, s * .11, v ? '#2F7BF6' : '#fff');
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = s * .06; c.lineCap = 'round'; [-.2, .02, .24].forEach(function (d, i) { var q = x + d * s, z = y - h - s * .2, l = i === 1 ? s * .5 : s * .36; c.beginPath(); c.moveTo(q, z); c.bezierCurveTo(q - s * .12, z - l * .33, q + s * .12, z - l * .66, q, z - l); c.stroke(); });
  }
  function bean(x, y, s, r) { at(x, y, s / 40, function () { oval(0, 0, 40, 27, lin(0, -13, 0, 13, ['#9C6238', '#5B3219'])); c.strokeStyle = '#3C1F0F'; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-6, -8, 6, 8, 17, 0); c.stroke(); }, r); }
  function heartCare(x, y, s) {
    c.save(); c.shadowColor = 'rgba(160,20,70,.28)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = lin(0, y - s * .7, 0, y + s * .5, ['#FF86AB', '#F2446E', '#D22A58']); c.beginPath(); c.moveTo(x, y + s * .5); c.bezierCurveTo(x - s * 1.1, y - s * .2, x - s * .5, y - s, x, y - s * .25); c.bezierCurveTo(x + s * .5, y - s, x + s * 1.1, y - s * .2, x, y + s * .5); c.fill(); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = s * .075; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s * .5, y - s * .1); [[-.24, -.1], [-.13, -.32], [.03, .16], [.14, -.1], [.48, -.1]].forEach(function (q) { c.lineTo(x + q[0] * s, y + q[1] * s); }); c.stroke();
  }
  function kit(x, y, s) {
    shade(x, y, s * 1.25); c.strokeStyle = '#C6CFDD'; c.lineWidth = s * .08; rr(x - s * .2, y - s * .86, s * .4, s * .3, s * .1); c.stroke(); c.fillStyle = lin(0, y - s * .72, 0, y, ['#fff', '#E6ECF5']); rr(x - s * .52, y - s * .72, s * 1.04, s * .72, s * .13); c.fill();
    c.fillStyle = '#F2446E'; rr(x - s * .07, y - s * .56, s * .14, s * .4, s * .03); c.fill(); rr(x - s * .2, y - s * .43, s * .4, s * .14, s * .03); c.fill();
  }
  function phone(x, y, s, rot) {
    shade(x, y, s * .8); at(x, y, 1, function () {
      var h = s * 1.5, w = s * .76; c.fillStyle = '#16233F'; rr(-w / 2, -h, w, h, s * .13); c.fill(); c.fillStyle = lin(0, -h, 0, 0, ['#EAF5FF', '#fff']); rr(-w / 2 + 8, -h + 8, w - 16, h - 16, s * .1); c.fill(); c.fillStyle = '#16233F'; rr(-s * .11, -h + 17, s * .22, s * .055, 9); c.fill();
      var cy = -h * .62; [['#2F7BF6', .25, .8], ['#1DB45F', .185, .64], ['#F2446E', .12, .9]].forEach(function (q) { c.lineWidth = s * .05; c.lineCap = 'round'; c.strokeStyle = q[0]; c.globalAlpha = .2; c.beginPath(); c.arc(0, cy, s * q[1], 0, TAU); c.stroke(); c.globalAlpha = 1; c.beginPath(); c.arc(0, cy, s * q[1], -Math.PI / 2, -Math.PI / 2 + TAU * q[2]); c.stroke(); });
      [['#2F7BF6', .8], ['#1DB45F', .6], ['#F2446E', .74]].forEach(function (q, i) { var z = -h * .335 + i * s * .125; oval(-w * .33, z + s * .03, s * .07, s * .07, q[0]); c.fillStyle = '#E3EAF4'; rr(-w * .24, z, w * .58, s * .06, 9); c.fill(); c.fillStyle = q[0]; rr(-w * .24, z, w * .58 * q[1], s * .06, 9); c.fill(); });
    }, rot);
  }

  /* ── Konu sahneleri: x sahnenin ortası, g zemin ── */
  var SCENE = {
    water: function (x, g, o) { glass(x + o.d * 118, g + 14, 148); pet(x - o.d * 72, g + 4, 330, o.p({ act: o.v ? 'wave' : 'cheer', joy: 1, t: o.v ? .15 : .3 })); [[-190, -300, 13], [176, -262, 15], [30, -350, 11], [214, -170, 9]].forEach(function (q) { drop(x + o.d * q[0], g + q[1], q[2], '#3B8DF5'); }); },
    calories: function (x, g, o) { pet(x - o.d * 62, g - 6, 334, o.p({ act: 'chew', equip: o.v ? { hat: 'hat_chef' } : {}, t: .1 })); plate(x + o.d * 92, g + 40, 158, o.v); if (!o.v) apple(x + o.d * 190, g - 14, 66); },
    exercise: function (x, g, o) {
      dumbbell(x + o.d * 172, g + 34, 116); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 9; c.lineCap = 'round'; [[-262, -190, 62], [-280, -140, 84], [-256, -90, 56]].forEach(function (q) { c.beginPath(); c.moveTo(x + o.d * q[0], g + q[1]); c.lineTo(x + o.d * (q[0] + q[2]), g + q[1]); c.stroke(); });
      pet(x - o.d * 20, g + 6, 340, o.p({ act: 'run', t: .11, equip: o.v ? { collar: 'collar_medal' } : { hat: 'hat_headphones' } })); [[-120, 16, 30], [-158, 8, 22], [-188, 14, 15]].forEach(function (q) { oval(x + o.d * q[0], g + q[1], q[2] * 1.3, q[2], 'rgba(255,255,255,.75)'); });
    },
    drinks: function (x, g, o) { pet(x - o.d * 84, g - 2, 326, o.p({ act: o.v ? 'idle' : 'wave', joy: 1, t: .15 })); mug(x + o.d * 104, g + 34, 142, o.v); if (!o.v) { bean(x - o.d * 206, g + 36, 38, .4); bean(x - o.d * 168, g + 52, 32, -.5); bean(x + o.d * 212, g + 44, 34, .9); } },
    health: function (x, g, o) { pet(x - o.d * 72, g + 2, 332, o.p({ act: 'wave', joy: 1, t: .15 })); kit(x + o.d * 118, g + 26, 146); heartCare(x + o.d * 130, g - 238, 82); window.SuuPet.heart(c, x - o.d * 214, g - 262, 26, .9); window.SuuPet.heart(c, x + o.d * 216, g - 158, 18, .8); },
    compare: function (x, g, o) {
      var t = o.v ? 12 : -12, top = g - 236; shade(x, g + 26, 200); c.fillStyle = lin(x - 90, 0, x + 90, 0, ['#FFD766', '#F1A81A', '#CC7F0A']); rr(x - 84, g + 2, 168, 26, 13); c.fill(); c.fillStyle = lin(x - 11, 0, x + 11, 0, ['#FFE392', '#F1A81A', '#CC7F0A']); rr(x - 10, top - 14, 20, 250, 9); c.fill();
      c.strokeStyle = '#F1A81A'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 146, top + t); c.lineTo(x + 146, top - t); c.stroke(); oval(x, top, 40, 40, '#FFD766'); drop(x, top + 2, 9, '#2F7BF6');
      [[-1, 'cat', t], [1, 'dog', -t]].forEach(function (q) {
        var px = x + q[0] * 146, e = top + q[2], f = g - 26 + q[2] * 2; c.strokeStyle = '#D98A0A'; c.lineWidth = 4; c.beginPath(); c.moveTo(px, e); c.lineTo(px - 92, f); c.moveTo(px, e); c.lineTo(px + 92, f); c.stroke();
        c.fillStyle = lin(0, f - 6, 0, f + 34, ['#FFD766', '#D98A0A']); c.beginPath(); c.moveTo(px - 100, f - 4); c.quadraticCurveTo(px, f + 62, px + 100, f - 4); c.closePath(); c.fill(); pet(px, f + 14, 202, { sp: q[1], color: o.pair[q[1]], act: q[0] < 0 ? 'wave' : 'idle', t: q[0] < 0 ? .15 : .5, joy: 1, flip: q[0] > 0 });
      });
    },
    suu: function (x, g, o) { phone(x + o.d * 122, g + 24, 200, o.d * .07); pet(x - o.d * 76, g + 6, 326, o.p({ act: 'wave', joy: 1, t: .15, equip: o.v ? { hat: 'hat_party' } : {} })); }
  };

  function confetti(r, n, x0, x1, y1) { var K = ['#2F7BF6', '#1DB45F', '#F2446E', '#F8AE12', '#7C5CF5', '#ffffff']; for (var i = 0; i < n; i++) { c.save(); c.translate(x0 + r() * (x1 - x0), r() * y1); c.rotate(r() * 6); c.fillStyle = K[i % 6]; var s = 9 + r() * 9; rr(-s / 2, -s / 3, s, s * .62, 2); c.fill(); c.restore(); } }
  function ticket(x, y, s) {
    at(x, y, s / 100, function () {
      c.shadowColor = 'rgba(20,40,90,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = lin(0, -28, 0, 28, ['#FFF3BF', '#FFC83D']); c.beginPath(); c.moveTo(-42, -28); c.arcTo(50, -28, 50, 28, 8); c.lineTo(50, -8); c.arc(50, 0, 8, -Math.PI / 2, Math.PI / 2, true); c.arcTo(50, 28, -50, 28, 8); c.arcTo(-50, 28, -50, -28, 8); c.lineTo(-50, 8); c.arc(-50, 0, 8, Math.PI / 2, -Math.PI / 2, true); c.arcTo(-50, -28, 50, -28, 8); c.fill(); c.shadowColor = 'transparent';
      drop(0, 2, 14, '#2F7BF6'); oval(-5, 5, 6, 6, 'rgba(255,255,255,.65)');
    }, -.07);
  }

  var DRAW = {
    gift: function () {
      world(SKY.suu, 520, { sun: 1080, cx: 600, ring: 350, clouds: [[40, 150, 170, .9], [956, 236, 150, .8], [232, 300, 90, .7]] });
      var r = rng(7); confetti(r, 16, 20, 250, 420); confetti(r, 16, 950, 1180, 420);
      var B = window.SuuGiftBox, g = 566, s = 196, x = 600, o = { x: x, y: g, size: s, look: 'classic', layer: 'back' }; B.draw(c, o);
      var glow = c.createRadialGradient(x, g - s * .8, 0, x, g - s * .8, 190); glow.addColorStop(0, 'rgba(255,236,150,.95)'); glow.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = glow; c.fillRect(x - 200, g - 360, 400, 300);
      ticket(x, g - s * .92, 158); o.layer = 'front'; o.lidA = 0; B.draw(c, o);
      pet(x - 222, g + 8, 296, { sp: 'cat', act: 'wave', t: .15, joy: 1 }); pet(x + 222, g + 8, 296, { sp: 'dog', act: 'wave', t: .15, joy: 1, flip: true });
    },
    site: function () {
      world(SKY.suu, 520, { sun: 1080, cx: 600, ring: 350, clouds: [[40, 150, 170, .9], [956, 236, 150, .8], [232, 300, 90, .7]] });
      phone(600, 588, 196, 0); pet(382, 574, 296, { sp: 'cat', act: 'wave', t: .15, joy: 1 }); pet(818, 574, 296, { sp: 'dog', act: 'wave', t: .15, joy: 1, flip: true }); glass(1000, 588, 92); apple(1098, 584, 74);
    },
    blog: function (q) {
      var r = rng(q.seed || 1), rtl = q.lang === 'ar', P = SKY[q.cat] || SKY.water, x = rtl ? 262 : 938, sp = r() < .5 ? 'cat' : 'dog', k = COLOR[sp][Math.floor(r() * COLOR[sp].length)], st = r() < .3 ? 1 : 2;
      var o = { d: r() < .5 ? 1 : -1, v: r() < .5 ? 1 : 0 };
      o.pair = { cat: COLOR.cat[Math.floor(r() * 5)], dog: COLOR.dog[Math.floor(r() * 4)] };
      o.p = function (e) { e.sp = sp; e.color = k; e.stage = st; e.flip = o.d < 0; return e; };
      var m = function (a, w) { return rtl ? W - a - w : a; };
      world(P, 500, { sun: rtl ? 90 : 1110, cx: x, ring: 262, clouds: [[m(720 + r() * 60, 150), 86 + r() * 40, 150, .9], [m(1050, 120), 236 + r() * 40, 120, .8], [m(-40, 190), 330, 190, .5]] });
      (SCENE[q.cat] || SCENE.water)(x, 520, o);
    }
  };

  /* Başlık, kutusuna sığan en iri punto ile yazılır. */
  function fit(el, max, min, w, h) {
    for (var s = max; s >= min; s -= 2) { el.style.fontSize = s + 'px'; if (el.scrollWidth <= w + 1 && el.offsetHeight <= h) return s; } return min;
  }
  window.card = function (q) {
    return document.fonts.ready.then(function () { return Promise.all(['900 40px Nunito', '800 40px Nunito', '900 40px NArab', '900 40px NDeva'].map(function (f) { return document.fonts.load(f, 'Aşعह'); })); }).then(function () { var l = $('logo'); return l.complete ? 0 : new Promise(function (ok, no) { l.onload = ok; l.onerror = no; }); }).then(function () {
      var h = document.documentElement; h.lang = q.lang; h.dir = q.lang === 'ar' ? 'rtl' : 'ltr'; document.body.className = q.kind === 'blog' ? 'blog' : 'mid';
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); DRAW[q.kind](q);
      $('title').textContent = q.title; $('kick').textContent = q.kick || ''; $('label').textContent = q.label || ''; var t = $('title'), tall = q.lang === 'ar' || q.lang === 'hi';
      if (q.kind === 'blog') { $('pill').style.background = (SKY[q.cat] || SKY.water).p; t.style.lineHeight = tall ? 1.32 : 1.1; return fit(t, 70, 34, 640, 352); }
      t.style.lineHeight = tall ? 1.25 : 1.04; return fit(t, q.kick ? 88 : 116, 44, 596, 130); // 596: kare kırpan önizlemede (630 px) yazı kesilmesin
    });
  };
})();
