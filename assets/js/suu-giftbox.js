/* Suu — hediye kutusu. Ana sayfadaki kutu, açılış sahnesi ve hediye sayfası aynı çizimi kullanır.
   Kutu iki katmandır: 'back' (gölge, kutunun içi) ve 'front' (gövde, kapak); dost ikisinin arasına çizilir. */
(function () {
  'use strict';
  if (window.SuuGiftBox) return;
  var TAU = Math.PI * 2;
  /* a açık, b gövde, c koyu; r kurdele açık/orta/koyu */
  var LOOK = {
    classic: { a: '#8FC0FF', b: '#3B7BF5', c: '#1F52D6', in: '#143A9E', r: ['#FFE795', '#F8AE12', '#D98A0A'] },
    newyear: { a: '#FF8B8B', b: '#E23A4B', c: '#B01C35', in: '#7C1024', r: ['#FFF0B8', '#F6C445', '#D6981C'] },
    heart: { a: '#FFB9D2', b: '#FF6FA3', c: '#E0447F', in: '#A82A5C', r: ['#FFFFFF', '#FFE3EE', '#F3B4CC'] }
  };
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function lin(c, x0, y0, x1, y1, cols) { var g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach(function (k, i) { g.addColorStop(i / (cols.length - 1), k); }); return g; }

  function loop(c, s, r, d) {
    c.save(); c.scale(d, 1);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * .06, -s * .2, s * .3, -s * .3, s * .32, -s * .14); c.bezierCurveTo(s * .34, -s * .01, s * .12, s * .03, 0, 0); c.closePath();
    c.fillStyle = lin(c, 0, -s * .22, s * .1, s * .02, [r[0], r[1], r[2]]); c.fill();
    c.beginPath(); c.moveTo(s * .07, -s * .035); c.bezierCurveTo(s * .11, -s * .12, s * .24, -s * .19, s * .25, -s * .11); c.bezierCurveTo(s * .25, -s * .05, s * .15, -s * .03, s * .07, -s * .035); c.closePath();
    c.fillStyle = r[2]; c.globalAlpha *= .5; c.fill(); c.restore();
  }
  function lid(c, s, L, look) {
    var w = s * 1.12, h = s * .21, r = L.r;
    loop(c, s, r, 1); loop(c, s, r, -1);
    rr(c, -w / 2, -s * .012, w, h, s * .06); c.fillStyle = lin(c, 0, 0, 0, h, [L.a, L.b]); c.fill();
    c.save(); c.clip();
    c.fillStyle = lin(c, -s * .09, 0, s * .09, 0, [r[0], r[1], r[2]]); c.fillRect(-s * .085, -s * .02, s * .17, h);
    c.fillStyle = 'rgba(255,255,255,.34)'; rr(c, -w / 2 + s * .05, s * .018, w - s * .1, s * .028, s * .014); c.fill();
    c.fillStyle = 'rgba(10,20,60,.14)'; c.fillRect(-w / 2, h - s * .045, w, s * .04); c.restore();
    if (look === 'newyear') [1, -1].forEach(function (d) {
      c.save(); c.scale(d, 1); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-w / 2 + s * .03, s * .045);
      [[-.5, .1], [-.36, .07], [-.24, .12], [-.12, .06]].forEach(function (p, i, a) { var n = a[i + 1] ? a[i + 1][0] : -.02; c.quadraticCurveTo((p[0] + n) / 2 * s, p[1] * s * (d > 0 ? 1.7 : 1.3), n * s, s * .05); });
      c.lineTo(-s * .06, -s * .025); c.quadraticCurveTo(-s * .3, -s * .055, -w / 2 + s * .03, -s * .01); c.closePath(); c.fill(); c.restore();
    });
    c.beginPath(); c.ellipse(0, -s * .012, s * .062, s * .052, 0, 0, TAU); c.fillStyle = lin(c, 0, -s * .06, 0, s * .04, [r[0], r[1]]); c.fill();
  }
  function motif(c, s, L, look) {
    var h = s * .62;
    if (look === 'heart') [[-.3, -.42, .08], [.32, -.2, .1], [-.27, -.14, .055], [.27, -.46, .05]].forEach(function (p) {
      var x = p[0] * s, y = p[1] * s, k = p[2] * s; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x, y + k * .5); c.bezierCurveTo(x - k * 1.1, y - k * .2, x - k * .5, y - k, x, y - k * .25); c.bezierCurveTo(x + k * .5, y - k, x + k * 1.1, y - k * .2, x, y + k * .5); c.fill();
    });
    else if (look === 'newyear') [[-.3, -.36, .075], [.31, -.17, .085], [.27, -.46, .045], [-.33, -.12, .045]].forEach(function (p) {
      c.save(); c.translate(p[0] * s, p[1] * s); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = s * .014; c.lineCap = 'round';
      for (var i = 0; i < 6; i++) { c.rotate(TAU / 6); var k = p[2] * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -k); c.moveTo(-k * .28, -k * .85); c.lineTo(0, -k * .58); c.lineTo(k * .28, -k * .85); c.stroke(); } c.restore();
    });
    else [[-.3, -.42, .034], [.31, -.2, .042], [-.25, -.15, .026], [.25, -.44, .024], [-.38, -.27, .022]].forEach(function (p) {
      var x = p[0] * s, y = p[1] * s, k = p[2] * s; c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(x, y - k * 1.5); c.bezierCurveTo(x + k * 1.2, y - k * .1, x + k, y + k, x, y + k); c.bezierCurveTo(x - k, y + k, x - k * 1.2, y - k * .1, x, y - k * 1.5); c.fill();
    });
    return h;
  }

  /* o: x (orta), y (zemin), size (gövde eni), look, tilt, squash, layer,
        lift (kapağın kalkışı, 0-1), lidX/lidY/lidR/lidA (kapak uçarken), tag (asılı logo) */
  function draw(c, o) {
    var s = o.size, look = LOOK[o.look] ? o.look : 'classic', L = LOOK[look], h = s * .62, q = o.squash || 0;
    c.save(); c.translate(o.x, o.y);
    if (o.layer !== 'front') {
      c.save(); c.scale(1, .16); c.beginPath(); c.arc(0, 0, s * .62, 0, TAU); c.fillStyle = 'rgba(18,40,90,.2)'; c.fill(); c.restore();
    }
    c.rotate(o.tilt || 0); c.scale(1 + q * .5, 1 - q);
    if (o.layer !== 'front') { rr(c, -s * .47, -h * 1.02, s * .94, h * .7, s * .05); c.fillStyle = L.in; c.fill(); }
    if (o.layer !== 'back') {
      rr(c, -s / 2, -h * .97, s, h * .97, s * .085); c.fillStyle = lin(c, -s / 2, -h, s / 2, 0, [L.a, L.b, L.c]); c.fill();
      c.save(); c.clip(); motif(c, s, L, look);
      c.fillStyle = lin(c, -s * .08, 0, s * .08, 0, [L.r[0], L.r[1], L.r[2]]); c.fillRect(-s * .08, -h, s * .16, h);
      c.fillStyle = lin(c, 0, -h, 0, -h * .7, ['rgba(10,20,70,.34)', 'rgba(10,20,70,0)']); c.fillRect(-s / 2, -h, s, h * .3);
      c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, -s * .45, -h * .74, s * .045, h * .58, s * .022); c.fill(); c.restore();
      if (o.tag && o.tag.complete && o.tag.naturalWidth) {
        var k = s * .15; c.save(); c.translate(s * .27, -h * .42); c.rotate(.12); c.beginPath(); c.arc(0, 0, k * 1.14, 0, TAU); c.fillStyle = '#fff'; c.fill();
        c.beginPath(); c.arc(0, 0, k, 0, TAU); c.clip(); c.drawImage(o.tag, -k, -k, k * 2, k * 2); c.restore();
      }
      var a = o.lidA === undefined ? 1 : o.lidA;
      if (a > 0) {
        c.save(); c.globalAlpha = a; c.translate((o.lidX || 0) * s, -h * 1.09 - (o.lift || 0) * s * .5 + (o.lidY || 0) * s); c.rotate(o.lidR || 0); lid(c, s, L, look); c.restore();
      }
    }
    c.restore();
  }

  /* Görünüme göre havada süzülenler: kar ya da kalp. Konum yalnız zamana bağlıdır. */
  function air(c, look, w, h, t) {
    if (look !== 'newyear' && look !== 'heart') return;
    var n = Math.min(70, Math.round(w * h / 11000));
    for (var i = 0; i < n; i++) {
      var a = (i * .618034) % 1, b = (i * .754878) % 1, v = .035 + .05 * b, p = (b + t * v * (look === 'heart' ? -1 : 1)) % 1; if (p < 0) p += 1;
      var x = a * w + Math.sin(t * .8 + i) * 14, y = p * (h + 40) - 20, k = 1.6 + 2.6 * ((i * .37) % 1);
      if (look === 'heart') window.SuuPet.heart(c, x, y, k * 3.4, .34 * Math.sin(p * Math.PI));
      else { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, k, 0, TAU); c.fill(); }
    }
  }
  window.SuuGiftBox = { draw: draw, air: air, looks: Object.keys(LOOK) };
})();
