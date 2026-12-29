/* Suu — açılış. Damla düşer, üç halka çizilir, Pati ile Badem el sallar, su perdesi iner.
   <head> içindeki satır <html class="hello"> koymadıysa hiçbir şey yapmaz. Yaklaşık 2,6 sn;
   dokununca, Esc ile ya da "Atla" ile hemen biter. Betik yüklenmezse CSS perdeyi kendisi kaldırır. */
(function () {
  'use strict';
  var root = document.documentElement, box = document.getElementById('hello');
  if (!box) return;
  if (!root.classList.contains('hello') || !window.SuuPet) { root.classList.remove('hello'); box.remove(); return; }
  var c = box.querySelector('canvas'), x = c.getContext('2d'), Pet = window.SuuPet, T = window.SUU_T || {};
  var d = Math.min(2, devicePixelRatio || 1), W, H, t0 = 0, END = 2.75, out = 2.05, done = false, PI = Math.PI;
  function size() { W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; }
  size(); addEventListener('resize', size);
  function k(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }
  function ease(v) { return 1 - Math.pow(1 - v, 3); }
  function back(v) { var s = 1.9; v -= 1; return v * v * ((s + 1) * v + s) + 1; }
  function finish() {
    if (done) return; done = true;
    removeEventListener('resize', size); removeEventListener('keydown', esc);
    root.classList.remove('hello', 'hello-go'); box.remove();
  }
  function esc(e) { if (e.key === 'Escape') skip(); }
  /* Atla: perdeyi beklemeden indirir */
  function skip() { if (t0) { var t = (performance.now() - t0) / 1000; if (t < out) t0 -= (out - t) * 1000; } else finish(); }
  box.addEventListener('click', skip); addEventListener('keydown', esc);

  function frame(now) {
    if (done) return;
    if (!t0) { t0 = now; root.classList.add('hello-go'); }
    var t = (now - t0) / 1000;
    if (t >= END) { finish(); return; }
    requestAnimationFrame(frame);
    var cx = W / 2, cy = H * .47, R = Math.min(W * .4, H * .27, 250), i;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);

    /* su perdesi: sonunda dalgalı kenarıyla aşağı iner */
    var off = ease(k(t, out, END)) * (H + 90), g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#3E9BFF'); g.addColorStop(1, '#1B5FE0');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, H + 2);
    if (off < 1) { x.lineTo(0, -2); x.lineTo(W, -2); }
    else for (i = 0; i <= 40; i++) x.lineTo(W * i / 40, off - 60 + Math.sin(i * .5 + t * 9) * 16 + Math.sin(i * .23 - t * 6) * 12);
    x.lineTo(W, H + 2); x.closePath(); x.fill();
    x.save(); x.translate(0, off);

    /* damlanın halkaları ve sıçrayan su */
    for (i = 0; i < 3; i++) {
      var q = k(t, i * .1, .75 + i * .12);
      if (q > 0 && q < 1) { x.strokeStyle = 'rgba(255,255,255,' + (.5 * (1 - q)) + ')'; x.lineWidth = 5 * (1 - q) + 1; x.beginPath(); x.ellipse(cx, cy, R * 1.9 * ease(q), R * 1.9 * ease(q), 0, 0, PI * 2); x.stroke(); }
    }
    if (t < .8) for (i = 0; i < 12; i++) {
      var a = PI * (1.08 + .84 * i / 11), v = R * (1.25 + .6 * ((i * 7) % 5) / 5), dx = Math.cos(a) * v * t * 1.6, dy = Math.sin(a) * v * t * 2.6 + R * 4.2 * t * t, r = (4 + (i % 4) * 2.4) * (1 - t / .8);
      x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + dx, cy + dy, Math.max(0, r), 0, PI * 2); x.fill();
    }

    /* üç halka */
    x.lineCap = 'round';
    [['#FFFFFF', 1, .2], ['#7CF0B2', .8, .32], ['#FF9DB8', .6, .44]].forEach(function (o) {
      var p = ease(k(t, o[2], o[2] + .85)), rr = R * o[1];
      if (p <= 0) return;
      x.lineWidth = R * .145; x.strokeStyle = o[0]; x.globalAlpha = .2 * k(t, o[2], o[2] + .2);
      x.beginPath(); x.arc(cx, cy, rr, 0, PI * 2); x.stroke(); x.globalAlpha = 1;
      x.beginPath(); x.arc(cx, cy, rr, -PI / 2, -PI / 2 + PI * 2 * p * .999); x.stroke();
    });

    /* dostlar halkaların önüne zıplar */
    var s = R * 1.12;
    ['cat', 'dog'].forEach(function (sp, n) {
      var p = k(t, .62 + n * .14, 1.12 + n * .14); if (p <= 0) return;
      var y = cy + R * 1.12 + (1 - back(p)) * R * 1.5;
      x.save(); x.beginPath(); x.rect(0, -off, W, cy + R * 1.16 + off); x.clip();
      Pet.draw(x, { x: cx + (n ? R * .1 : -R * 1.22), y: y - s * .97, size: s, species: sp, stage: 'young', act: t > 1 + n * .14 ? 'wave' : 'cheer', joy: 1, t: t + n * .3, shadow: false, flip: false });
      x.restore();
    });
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath();
    var w = R * 2.5 * ease(k(t, .5, .95)); if (w > 1) { x.ellipse(cx, cy + R * 1.17, w / 2, R * .05, 0, 0, PI * 2); x.fill(); }

    /* marka adı */
    var z = k(t, .95, 1.4);
    if (z > 0) {
      x.save(); x.translate(cx, cy + R * 1.66); x.scale(.6 + .4 * back(z), .6 + .4 * back(z)); x.globalAlpha = Math.min(1, z * 2);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 ' + R * .56 + 'px Nunito, Inter, system-ui, sans-serif'; x.fillText('Suu', 0, 0); x.restore();
    }
    x.restore();
    if (t > out) box.querySelector('.hello__skip').style.opacity = 0;
  }
  /* Damla ekranın ortasına vardığında başla */
  var born = performance.now();
  setTimeout(function () { requestAnimationFrame(frame); }, Math.max(0, 560 - Math.min(560, born)));
})();
