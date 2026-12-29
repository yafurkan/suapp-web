/* Suu — Pati ve Badem'in canlı çizimi.
   Uygulamadaki çizimin (pet_companion / pet_acts / pet_wardrobe) web karşılığı:
   aynı oranlar, aynı renkler, aynı hareketler. Kütüphane yok, yalnız canvas. */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, abs = Math.abs, max = Math.max, min = Math.min;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var PROP = {
    newborn: { hr: .37, bw: .34, bh: .26, by: .86, hy: .46, eye: 1.45, ear: .90 },
    young: { hr: .35, bw: .38, bh: .30, by: .81, hy: .45, eye: 1.25, ear: .95 },
    adult: { hr: .32, bw: .46, bh: .36, by: .78, hy: .42, eye: 1.10, ear: 1 },
    elder: { hr: .30, bw: .52, bh: .40, by: .76, hy: .41, eye: 1.02, ear: 1.05 }
  };
  var STAGES = ['newborn', 'young', 'adult', 'elder'];
  function stageProp(s) {
    if (typeof s !== 'number') return PROP[s] || PROP.young;
    var i = clamp(Math.floor(s), 0, 3), j = min(3, i + 1), k = clamp(s - i, 0, 1), a = PROP[STAGES[i]], b = PROP[STAGES[j]], o = {};
    for (var n in a) o[n] = a[n] + (b[n] - a[n]) * k;
    return o;
  }

  function pal(b, l, d, y, e, s) { return { body: b, light: l, dark: d, belly: y, ear: e, stripe: s }; }
  var PAL = {
    cat: {
      'default': pal('#F5B57E', '#FFD9B0', '#D68A4E', '#FFEFD5', '#FFC1CC', '#C97A45'),
      gray: pal('#A8B0B8', '#D0D6DC', '#6F7780', '#E8ECEF', '#FFC1CC', '#55606A'),
      black: pal('#454552', '#6A6A78', '#20202B', '#8A8A95', '#FF8FA3', '#12121B'),
      white: pal('#F5F2EC', '#FFFFFF', '#D8D2C6', '#FFFFFF', '#FFC1CC', '#C5BFB1')
    },
    dog: {
      'default': pal('#D49A6A', '#EFC498', '#A86F45', '#F7E2BD', '#B87A52', '#8B6342'),
      golden: pal('#E8B975', '#F8D9A4', '#C18A48', '#FEEDD0', '#C78F58', '#9B6A35'),
      brown: pal('#8B5E3C', '#AE8260', '#5E3D24', '#D4B08C', '#6E4828', '#3F2A15'),
      black: pal('#3A3A3F', '#5C5C65', '#1B1B22', '#7A7A82', '#5C5C65', '#10101A')
    }
  };
  var EYE = '#2C1B47';

  function rgba(hex, a) {
    return 'rgba(' + parseInt(hex.substr(1, 2), 16) + ',' + parseInt(hex.substr(3, 2), 16) + ',' + parseInt(hex.substr(5, 2), 16) + ',' + a + ')';
  }
  function oval(c, x, y, w, h) { c.beginPath(); c.ellipse(x, y, abs(w / 2), abs(h / 2), 0, 0, TAU); c.fill(); }
  function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }

  /* ───────── Hareketler ───────── */
  function P(o) {
    return {
      jump: o.jump || 0, sx: o.sx || 1, sy: o.sy || 1, tilt: o.tilt || 0, tail: o.tail || 0,
      happy: !!o.happy, open: !!o.open, shadow: o.shadow !== false, wave: o.wave == null ? null : o.wave
    };
  }
  function dance(p) {
    var j = 0, sx = 1, sy = 1, k;
    if (p < .12) { k = sin(p / .12 * PI); sx = 1 + .07 * k; sy = 1 - .08 * k; }
    else if (p < .52) { k = (p - .12) / .4; j = -.11 * sin(k * PI); sx = 1 - .04 * sin(k * PI); sy = 1 + .05 * sin(k * PI); }
    else if (p < .64) { k = sin((p - .52) / .12 * PI); sx = 1 + .08 * k; sy = 1 - .09 * k; }
    return P({ jump: j, sx: sx, sy: sy, tilt: 9 * sin(p * TAU), tail: 22 * sin(p * 2 * TAU), happy: p > .08 && p < .8, open: p > .16 && p < .6 });
  }
  function pose(act, t, speed) {
    var k, p;
    switch (act) {
      case 'sniff': return P({ jump: -.012 * abs(sin(t * TAU * 2.5)), tilt: 7 * sin(t * TAU * .6) + 2 * sin(t * TAU * 5), tail: 26 * sin(t * TAU * 3) });
      case 'chew': k = sin(t * TAU * 2.6); return P({ sx: 1 + .02 * abs(k), sy: 1 - .02 * abs(k), tilt: 4 * sin(t * TAU * .5), tail: 20 * sin(t * TAU * 2), happy: true, open: k > 0 });
      case 'think': return P({ tilt: 12 * sin(t * TAU * .28), tail: 14 * sin(t * TAU * .6) });
      case 'cheer': return dance((t / .9) % 1);
      case 'run':
        var s = clamp(speed == null ? .7 : speed, 0, 1); p = (t * (2 + 2.2 * s)) % 1;
        var air = abs(sin(PI * p)), land = p < .15 ? sin(p / .15 * PI) : 0;
        return P({ jump: -.07 * air * (.55 + .45 * s), sx: 1 + .07 * land, sy: 1 - .08 * land + .03 * air, tilt: 5 * sin(TAU * p), tail: 32 * sin(2 * TAU * p), happy: s < .35, open: s >= .55 });
      case 'worry': return P({ tilt: -9 + 2 * sin(t * 1.5), tail: -12 + 4 * sin(t * 1.2) });
      case 'stretch': k = sin(t * TAU * .45); return P({ sx: 1 - .05 * k, sy: 1 + .07 * k, tilt: 6 * sin(t * TAU * .22), tail: 18 * k, happy: k > .6 });
      case 'wave': k = sin(t * TAU * 1.7); return P({ jump: -.01 * abs(k), tilt: 7 + 3 * sin(t * TAU * .85), tail: 24 * sin(t * TAU * 2.2), happy: true, open: true, wave: -10 + 24 * k });
      default: return P({ tilt: 3 * sin(t * .8 * PI), tail: 10 * sin(t * PI) });
    }
  }

  /* ───────── Gardırop ───────── */
  var OPEN = { hat_flower: 1, hat_bunny: 1, hat_headphones: 1, hat_halo: 1, hat_party: 1 }, cache = {};
  function art(id) { return root.SUU_WARDROBE && root.SUU_WARDROBE[id]; }
  function argb(h) { return '#' + h.substr(2) + h.substr(0, 2); }
  function parse(key, sa, sb, k) {
    var q = sb ? Math.round(k * 40) : 0, ck = key + '|' + q;
    if (cache[ck]) return cache[ck];
    k = q / 40;
    var a = sa.split(' '), b = sb ? sb.split(' ') : null, i = 0, out = [];
    function num() { var x = +a[i], y = b ? +b[i] : x; i++; return (x + (y - x) * k) / 1000; }
    function paint() {
      var kind = a[i++], v = [], j, n, st = [];
      if (kind === 's') return argb(a[i++]);
      for (j = 0; j < (kind === 'l' ? 4 : 3); j++) v.push(num());
      n = +a[i++];
      for (j = 0; j < n; j++) { var o = num(); st.push([clamp(o, 0, 1), argb(a[i++])]); }
      return { v: v, st: st };
    }
    function path() {
      var p = new Path2D(), x;
      for (; i < a.length;) {
        x = a[i];
        if (x === 'M') { i++; p.moveTo(num(), num()); }
        else if (x === 'L') { i++; p.lineTo(num(), num()); }
        else if (x === 'Q') { i++; p.quadraticCurveTo(num(), num(), num(), num()); }
        else if (x === 'C') { i++; p.bezierCurveTo(num(), num(), num(), num(), num(), num()); }
        else if (x === 'Z') { i++; p.closePath(); }
        else break;
      }
      return p;
    }
    while (i < a.length) {
      var op = a[i++], w, pt;
      if (op === 'F') { pt = paint(); out.push([0, path(), pt]); }
      else if (op === 'S') { w = num(); pt = paint(); out.push([1, path(), pt, w]); }
      else if (op === 'K') out.push([2, path()]);
      else out.push([3]);
    }
    return (cache[ck] = out);
  }
  function style(c, p) {
    if (typeof p === 'string') return p;
    if (!p.g) {
      var v = p.v;
      p.g = v.length === 4 ? c.createLinearGradient(v[0], v[1], v[2], v[3]) : c.createRadialGradient(v[0], v[1], 0, v[0], v[1], max(v[2], .001));
      p.st.forEach(function (s) { p.g.addColorStop(s[0], s[1]); });
    }
    return p.g;
  }
  function ops(c, list) {
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o[0] === 0) { c.fillStyle = style(c, o[2]); c.fill(o[1]); }
      else if (o[0] === 1) { c.strokeStyle = style(c, o[2]); c.lineWidth = o[3]; c.lineCap = c.lineJoin = 'round'; c.stroke(o[1]); }
      else if (o[0] === 2) { c.save(); c.clip(o[1]); }
      else c.restore();
    }
  }
  function within(c, x, y, sx, sy, list) { c.save(); c.translate(x, y); c.scale(sx, sy); ops(c, list); c.restore(); }
  function wHead(c, id, x, y, R, k) { var a = art(id); if (a && a.f) within(c, x, y, R, R, parse(id, a.f, a.fw, k || 0)); }
  function wBody(c, id, b, key) { var a = art(id); if (a && a[key]) within(c, b.x, b.y, b.w / 2 / 1.29, b.h / 2, parse(id + key, a[key], null, 0)); }

  /** Ürünü tek başına, verilen kutuya sığdırarak çizer. */
  function product(c, id, x, y, size) {
    var a = art(id); if (!a) return;
    var b = a.b, k = size / max(b[2] - b[0], b[3] - b[1]), body = { x: 0, y: 1.125, w: 1.44, h: 1.125 };
    c.save();
    c.translate(x + size / 2 - (b[0] + b[2]) / 2 * k, y + size / 2 - (b[1] + b[3]) / 2 * k);
    c.scale(k, k);
    if (id.indexOf('top_') === 0) {
      // Yakanın içi boş görünsün: kafanın yeri giysiden oyulur.
      c.beginPath(); c.rect(-3, -1, 6, 4); c.arc(0, .12, .651, 0, TAU, true); c.clip('evenodd');
      wBody(c, id, body, 'f');
      if (a.n) within(c, 0, .12, .7, .7, parse(id + 'n', a.n, a.nw, 1));
    } else {
      if (a.k) wBody(c, id, body, 'k');
      ops(c, parse(id, a.f, a.fw, id.indexOf('collar_') === 0 ? .679 : 0));
    }
    c.restore();
  }

  /* ───────── Pet ───────── */
  function draw(c, o) {
    var s = o.size, t = o.t || 0, dog = o.species === 'dog', eq = o.equip || {}, pr = stageProp(o.stage == null ? 'young' : o.stage);
    var pl = PAL[dog ? 'dog' : 'cat'][o.color || 'default'] || PAL[dog ? 'dog' : 'cat']['default'];
    var ps = o.pose || pose(o.act || 'idle', t, o.speed);
    var breath = .5 + .5 * sin(t * TAU / 1.6), bl = t % 3.7, eyeO = o.eye != null ? o.eye : bl < .13 ? abs(bl - .065) / .065 : 1;
    var joy = o.joy != null ? o.joy : (o.act === 'cheer' || o.hearts > 0 ? 1 : 0), sad = o.mood === 'sad' || o.mood === 'thirsty';
    var w = s, h = s, cx = w / 2, bo = breath * w * .012, hl = joy * w * .045, wag = sin(breath * PI) * w * .035;
    var by = h * pr.by - bo - hl, foot = by + h * pr.bh * .45 + h * .03, R = w * pr.hr, hx = cx, hy = h * pr.hy - bo - hl;
    var i, sd, g;

    c.save();
    c.translate(o.x || 0, o.y || 0);
    if (o.flip) { c.translate(w, 0); c.scale(-1, 1); }
    if (ps.shadow && o.shadow !== false) {
      var lift = min(.5, max(0, -ps.jump) / .375), rx = w * .25 * (1 - lift);
      c.fillStyle = 'rgba(0,0,0,.12)'; oval(c, cx, foot, rx * 2, h * .04);
    }
    c.translate(0, ps.jump * h);
    if (ps.sx !== 1 || ps.sy !== 1) { c.translate(cx, foot); c.scale(ps.sx, ps.sy); c.translate(-cx, -foot); }
    var body = { x: cx, y: by, w: w * pr.bw, h: h * pr.bh };
    if (eq.collar) wBody(c, eq.collar, body, 'k');

    // Kuyruk
    c.save();
    var tx = cx + w * .16, ty = h * (pr.by + .04);
    if (ps.tail) { c.translate(tx, ty); c.rotate(ps.tail * PI / 180); c.translate(-tx, -ty); }
    c.strokeStyle = pl.body; c.lineWidth = w * (dog ? .075 : .085); c.lineCap = 'round';
    var ex = cx + w * .34 + wag * 1.5, ey = h * (pr.by - .22) - hl;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(cx + w * .38 + wag, h * pr.by - bo, ex, ey); c.stroke();
    if (dog) { c.fillStyle = pl.light; dot(c, ex, ey, w * .045); }
    c.restore();

    // Gövde, karın, patiler
    g = c.createLinearGradient(0, by - body.h / 2, 0, by + body.h / 2);
    g.addColorStop(0, pl.light); g.addColorStop(.5, pl.body); g.addColorStop(1, pl.dark);
    c.fillStyle = g; oval(c, cx, by, body.w, body.h);
    c.fillStyle = pl.belly; oval(c, cx, by + h * .03, body.w * .55, body.h * .65);
    c.fillStyle = pl.dark;
    for (sd = -1; sd < 2; sd += 2) oval(c, cx + sd * body.w * .18, by + body.h * .45, w * .11, h * .065);

    var neckK = clamp(body.w / 2 / R * 2.457 - 1.09, -.05, 1.05);
    if (eq.top) {
      wBody(c, eq.top, body, 'f');
      var ta = art(eq.top);
      if (ta && ta.n) within(c, hx, hy, R, R, parse(eq.top + 'n', ta.n, ta.nw, neckK));
    }

    // Kafa
    c.save();
    if (ps.tilt) { var ny = hy + R * .85; c.translate(hx, ny); c.rotate(ps.tilt * PI / 180); c.translate(-hx, -ny); }
    for (sd = -1; sd < 2; sd += 2) dog ? dogEar(c, hx, hy, R, pr.ear, pl, breath, sd) : catEar(c, hx, hy, R * pr.ear, pl, sd);
    g = c.createRadialGradient(hx - .2 * R, hy - .3 * R, 0, hx - .2 * R, hy - .3 * R, 1.9 * R);
    g.addColorStop(0, pl.light); g.addColorStop(.6, pl.body); g.addColorStop(1, pl.dark);
    c.fillStyle = g; dot(c, hx, hy, R);
    if (!dog && !(eq.hat && art(eq.hat) && !OPEN[eq.hat])) {
      c.strokeStyle = rgba(pl.stripe, .75); c.lineWidth = w * .018; c.lineCap = 'round'; c.beginPath();
      for (i = -1; i < 2; i++) { c.moveTo(hx + i * R * .18, hy - R * .78); c.lineTo(hx + i * R * .18, hy - R * .52); }
      c.stroke();
    }
    // Yanaklar
    for (sd = -1; sd < 2; sd += 2) {
      var qx = hx + sd * R * .62, qy = hy + R * .18;
      c.fillStyle = 'rgba(255,156,184,.667)'; oval(c, qx, qy, R * .4, R * .22);
      c.strokeStyle = 'rgba(255,156,184,.85)'; c.lineWidth = R * .025; c.lineCap = 'round'; c.beginPath();
      for (i = -1; i < 2; i++) { c.moveTo(qx + i * R * .08 - R * .03, qy - R * .03); c.lineTo(qx + i * R * .08 + R * .04, qy + R * .04); }
      c.stroke();
    }
    eyes(c, w, hx, hy, R, pr.eye, eyeO, joy, sad, ps.happy);
    if (o.mood === 'thirsty' && joy < .2 && !ps.happy) sweat(c, hx + R * .75, hy - R * .45, R, 1 - joy);
    var mx = hx, my = hy + R * (dog ? .4 : .3);
    if (dog) {
      g = c.createLinearGradient(0, my - R * .275, 0, my + R * .275); g.addColorStop(0, pl.belly); g.addColorStop(1, pl.belly);
      c.fillStyle = g; oval(c, mx, my, R * .85, R * .55);
      c.fillStyle = EYE; oval(c, mx, my - R * .1, R * .32, R * .22);
      c.fillStyle = 'rgba(255,255,255,.85)'; dot(c, mx - R * .05, my - R * .15, R * .04);
    } else {
      var n = R * .12; c.fillStyle = '#FF8FA3'; c.beginPath(); c.moveTo(mx, my + n * .6);
      c.bezierCurveTo(mx - n * 1.4, my - n * .4, mx - n * .6, my - n * 1.1, mx, my - n * .3);
      c.bezierCurveTo(mx + n * .6, my - n * 1.1, mx + n * 1.4, my - n * .4, mx, my + n * .6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; dot(c, mx - n * .3, my - n * .4, n * .18);
    }
    mouth(c, w, mx, my, R, dog, sad, joy, ps.open);
    if (eq.glasses) wHead(c, eq.glasses, hx, hy, R);
    if (eq.hat) wHead(c, eq.hat, hx, hy, R);
    c.restore();
    if (eq.collar) wHead(c, eq.collar, hx, hy, R, neckK);

    if (o.dirt > 0) dirt(c, o.dirt, dog, hx, hy, R, body, s);

    if (ps.wave != null) {
      c.save(); c.translate(cx - body.w * .3, by - body.h * .18); c.rotate(ps.wave * PI / 180);
      var px = -w * .13, py = -h * .17;
      c.strokeStyle = pl.body; c.lineWidth = w * .085; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(px, py); c.stroke();
      c.fillStyle = pl.light; dot(c, px, py, w * .056);
      c.fillStyle = rgba(pl.dark, .55);
      for (i = -1; i < 2; i++) dot(c, px + i * w * .022 - w * .008, py - w * .026, w * .011);
      c.restore();
    }
    if (o.hearts > 0 && o.hearts < 1) for (i = 0; i < 5; i++) {
      var ph = clamp(o.hearts - i * .08, 0, 1); if (ph <= 0 || ph >= 1) continue;
      heart(c, hx + (i / 4 - .5) * w * .55 + sin(ph * PI * 1.8) * w * .05, hy - ph * w * .6, w * .055 * (1 + ph * .25), 1 - ph * ph);
    }
    c.restore();
  }

  function catEar(c, x, y, r, pl, sd) {
    var ox = x + sd * r * .95, ix = x + sd * r * .35, b = y - r * .6, tx = x + sd * r * .95, ty = y - r * 1.4;
    c.fillStyle = pl.body; c.beginPath(); c.moveTo(ox, b);
    c.bezierCurveTo(ox + sd * r * .05, b - r * .4, tx + sd * r * .06, ty + r * .15, tx, ty);
    c.bezierCurveTo(tx - sd * r * .18, ty + r * .2, ix + sd * r * .05, b - r * .3, ix, b - r * .05); c.closePath(); c.fill();
    c.fillStyle = pl.ear; c.beginPath(); c.moveTo(ox - sd * r * .05, b - r * .05);
    c.bezierCurveTo(ox + sd * r * .02, b - r * .35, tx, ty + r * .3, tx - sd * r * .05, ty + r * .15);
    c.bezierCurveTo(tx - sd * r * .18, ty + r * .28, ix + sd * r * .05, b - r * .25, ix + sd * r * .05, b - r * .1); c.closePath(); c.fill();
  }
  function dogEar(c, x, y, R, es, pl, br, sd) {
    var sw = sin(br * PI) * R * .025 * sd, O = 1.12, E = .2 + .3 * es;
    function X(k, f) { return x + sd * R * k + (f || 0) * sw; }
    function Y(k) { return y + R * k; }
    c.fillStyle = pl.dark; c.beginPath(); c.moveTo(X(.42), Y(-.85));
    c.bezierCurveTo(X(.85), Y(-.95), X(O, 1), Y(-.5), X(O, 1), Y(-.05));
    c.bezierCurveTo(X(O - .05, 1), Y(E * .55), X(O - .22, 1), Y(E * .95), X(.7, .7), Y(E));
    c.bezierCurveTo(X(.5), Y(E * .9), X(.35), Y(.1), X(.3), Y(-.4));
    c.bezierCurveTo(X(.32), Y(-.6), X(.38), Y(-.75), X(.42), Y(-.85)); c.fill();
    c.fillStyle = rgba(pl.ear, .55); c.beginPath(); c.moveTo(X(.55), Y(-.6));
    c.bezierCurveTo(X(.85), Y(-.55), X(O * .85, 1), Y(-.2), X(O * .85, 1), Y(.05));
    c.bezierCurveTo(X(O * .78, 1), Y(E * .55), X(.6), Y(E * .7), X(.55), Y(-.6)); c.fill();
  }
  function eyes(c, w, hx, hy, R, es, eo, joy, sad, happy) {
    var y = hy + R * .08, ew = R * .34 * es, fh = R * .46 * es, sd, x;
    if (joy > .3 || happy) {
      for (sd = -1; sd < 2; sd += 2) {
        x = hx + sd * R * .36; var a = ew * 1.15;
        c.strokeStyle = EYE; c.lineWidth = w * .018; c.lineCap = 'round'; c.beginPath();
        c.moveTo(x - a / 2, y + fh * .18); c.quadraticCurveTo(x, y - fh * .32, x + a / 2, y + fh * .18); c.stroke();
        sparkle(c, x + sd * ew * .9, y - fh * .4, ew * .15);
      }
      return;
    }
    var ah = max(fh * eo * (1 - joy * .75 - (sad ? (1 - joy) * .5 : 0)), ew * .1);
    for (sd = -1; sd < 2; sd += 2) {
      x = hx + sd * R * .36;
      var gx = x - .1 * ew, gy = y - .15 * ah, g = c.createRadialGradient(gx, gy, 0, gx, gy, max(.01, .9 * min(ew, ah)));
      g.addColorStop(0, '#4B3A5E'); g.addColorStop(1, EYE); c.fillStyle = g; oval(c, x, y, ew, ah);
      if (eo > .6) {
        c.fillStyle = '#fff'; dot(c, x - ew * .18, y - ah * .22, ew * .26);
        c.fillStyle = 'rgba(255,255,255,.9)'; dot(c, x + ew * .22, y + ah * .18, ew * .1);
      }
    }
  }
  function sparkle(c, x, y, s) {
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * .3, y - s * .3); c.lineTo(x + s, y); c.lineTo(x + s * .3, y + s * .3);
    c.lineTo(x, y + s); c.lineTo(x - s * .3, y + s * .3); c.lineTo(x - s, y); c.lineTo(x - s * .3, y - s * .3); c.fill();
  }
  function sweat(c, x, y, r, a) {
    c.fillStyle = 'rgba(79,195,247,' + a + ')'; c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + r * .16, y + r * .18, x + r * .08, y + r * .34); c.quadraticCurveTo(x, y + r * .42, x - r * .08, y + r * .34);
    c.quadraticCurveTo(x - r * .16, y + r * .18, x, y); c.fill();
    c.fillStyle = 'rgba(255,255,255,' + a * .85 + ')'; dot(c, x - r * .04, y + r * .16, r * .045);
  }
  function mouth(c, w, x, cy, R, dog, sad, joy, open) {
    var y = cy + R * (dog ? .06 : .13), d = R * ((sad ? -.03 : .05) + joy * .1), m = R * (dog ? .2 : .14);
    c.lineCap = c.lineJoin = 'round';
    if (open) {
      var q = m * 1.1; c.beginPath(); c.moveTo(x - q, y); c.quadraticCurveTo(x, y + R * .42, x + q, y); c.closePath();
      c.fillStyle = '#7A2B45'; c.fill(); c.strokeStyle = EYE; c.lineWidth = w * .012; c.stroke();
      c.fillStyle = '#FF8FAB'; oval(c, x, y + R * .165, q, R * .11); return;
    }
    c.strokeStyle = EYE; c.lineWidth = w * .015; c.beginPath(); c.moveTo(x - m, y);
    c.bezierCurveTo(x - m * .5, y + d * 1.4, x - m * .15, y + d * 1.4, x, y + d * .5);
    c.bezierCurveTo(x + m * .15, y + d * 1.4, x + m * .5, y + d * 1.4, x + m, y); c.stroke();
    if (dog && joy > .3) {
      var ty = y + d * .55, tw = m * .85; c.fillStyle = '#FF7BA0'; c.beginPath(); c.moveTo(x - tw * .5, ty);
      c.quadraticCurveTo(x, ty + d * 1.6, x + tw * .5, ty); c.quadraticCurveTo(x + tw * .2, ty + d * .4, x, ty + d * .4);
      c.quadraticCurveTo(x - tw * .2, ty + d * .4, x - tw * .5, ty); c.fill();
    }
  }
  function heart(c, x, y, s, a) {
    c.fillStyle = 'rgba(255,79,135,' + clamp(a, 0, 1) + ')'; c.beginPath(); c.moveTo(x, y + s * .5);
    c.bezierCurveTo(x - s * 1.1, y - s * .2, x - s * .5, y - s, x, y - s * .25); c.bezierCurveTo(x + s * .5, y - s, x + s * 1.1, y - s * .2, x, y + s * .5); c.fill();
    c.fillStyle = 'rgba(255,255,255,' + clamp(a * .7, 0, 1) + ')'; dot(c, x - s * .25, y - s * .45, s * .15);
  }
  function dirt(c, n, dog, hx, hy, R, b, s) {
    var mid = (max(b.y - b.h / 2, hy + R) + b.y + b.h / 2) / 2, r = 11 * max(s / 200, .42);
    [[hx - R * .5, hy - R * .38], [hx + R * .66, hy + R * .44], [b.x - b.w * .22, mid], [hx + R * .1, hy - R * .72], [b.x + b.w * .24, mid + b.h * .08], [hx - R * .7, hy + R * .52]]
      .slice(0, n).forEach(function (p) {
        c.fillStyle = 'rgba(141,110,99,.85)'; oval(c, p[0], p[1], r * 2, r * 1.6); oval(c, p[0] + r * .85, p[1] - r * .5, r * .9, r * .8); oval(c, p[0] - r * .8, p[1] + r * .55, r * .8, r * .7);
        c.fillStyle = 'rgba(109,76,65,.6)'; oval(c, p[0] - r * .05, p[1] - r * .22, r * .5, r * .35);
      });
  }

  root.SuuPet = { draw: draw, pose: pose, product: product, heart: heart, palettes: PAL, stages: STAGES, art: art, sparkle: sparkle };
})(typeof window !== 'undefined' ? window : globalThis);
