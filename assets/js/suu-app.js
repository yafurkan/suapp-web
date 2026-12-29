/* Suu /app — masaüstü indirme sahnesi. Yalnız bilgisayarda yüklenir; telefonlar doğrudan mağazaya gider. */
(function () {
  'use strict';
  var Pals = window.SuuPals, T = window.SUU_APP, $ = function (s) { return document.getElementById(s); };
  if (!Pals || !T) return;
  Pals.ready().then(function () {
    var cv = $('pets'), scene = $('scene'), say = $('say'), rings = scene.querySelectorAll('.val');
    var dust = Pals.Dust(), geo = null, clock = 0, calm = Pals.calm(), born = calm ? -9 : 0;
    var hug = { cat: $('hug-cat'), dog: $('hug-dog') }, act = { cat: 'run', dog: 'run' }, until = { cat: 1.5, dog: 1.7 }, stage = 1, goal = 1, timer = 0, party = false;

    function G() {
      var b = cv.getBoundingClientRect(); geo = {};
      ['cat', 'dog'].forEach(function (k) { var r = hug[k].getBoundingClientRect(); geo[k] = { x: r.left + r.width / 2 - b.left, foot: r.bottom - b.top, s: r.width }; });
    }
    function go(k, name, sec) { act[k] = name; until[k] = clock + sec; }
    var show = Pals.Stage(cv, function (c, w, h, t, dt) {
      if (!geo) G();
      clock += dt; stage += (goal - stage) * Math.min(1, dt * 2.4); if (calm) stage = goal;
      ['cat', 'dog'].forEach(function (k, i) {
        var g = geo[k], s = g.s, arrive = until[k] && act[k] === 'run' ? Math.max(0, Math.min(1, (clock - born) / (i ? 1.7 : 1.5))) : 1;
        if (calm) { arrive = 1; act[k] = 'idle'; }
        else if (act[k] !== 'idle' && clock > until[k]) { if (act[k] === 'run') go(k, 'wave', 2.4); else act[k] = 'idle'; }
        var off = (1 - (1 - Math.pow(1 - arrive, 2))) * (i ? w - g.x + s : -g.x - s);
        Pals.pet(c, { x: g.x + off - s / 2, y: g.foot - s * .97, size: s, species: k, stage: stage, t: t + i * .9, act: act[k], speed: 1, joy: act[k] === 'cheer' ? 1 : 0, flip: act[k] === 'run' && i === 1 });
      });
      dust.draw(c, dt);
      if (!party && clock > 2.7) { party = true; if (!calm) hooray(); }
    });
    function hooray() {
      if (!geo) G(); go('cat', 'cheer', 2.7); go('dog', 'cheer', 2.7);
      var a = geo.cat, b = geo.dog; dust.confetti((a.x + b.x) / 2, a.foot - a.s * 1.5, 70, 480); dust.confetti(a.x, a.foot - a.s * .7, 24, 380); dust.confetti(b.x, b.foot - b.s * .7, 24, 380);
    }

    function speak(text, by) {
      say.textContent = text; say.dataset.by = by; say.hidden = false;
      if (!calm) { say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); }
    }
    /* Üç adım sırayla: kamerayı aç, kareye tut, görüşürüz. İki tur sonra ilk adımda kalır. */
    var step = 0;
    function talk() {
      var i = step % 3, who = i === 1 ? 'dog' : 'cat';
      speak(T.say[i], who); if (clock > 3 && act[who] === 'idle') go(who, 'wave', 2);
      if (++step < 7) timer = setTimeout(talk, 4600);
    }

    function pat(k) {
      if (!geo) G(); var g = geo[k];
      Pals.play(k === 'cat' ? 'pet_purr' : 'pet_bark'); dust.hearts(g.x, g.foot - g.s * .85, 7, g.s * .7); go(k, 'cheer', 1.8);
      goal = Math.min(3, goal + .5); speak(T.love, k); if (calm) show.paint();
      clearTimeout(timer); step = 0; timer = setTimeout(talk, 2800);
    }
    ['cat', 'dog'].forEach(function (k) { hug[k].addEventListener('click', function () { pat(k); }); });

    new ResizeObserver(function () { geo = null; if (calm) show.paint(); }).observe(scene);
    rings.forEach(function (r, i) { setTimeout(function () { r.style.setProperty('--p', 100); }, calm ? 0 : 900 + i * 420); });
    show.start(); timer = setTimeout(talk, calm ? 0 : 1300);
  }).catch(function () { });

  var snd = $('d-sound');
  function on() { try { return localStorage.getItem('suu-sound') !== '0'; } catch (e) { return true; } }
  function paint() { snd.setAttribute('aria-pressed', on()); }
  snd.addEventListener('click', function () { try { localStorage.setItem('suu-sound', on() ? '0' : '1'); } catch (e) { } paint(); Pals.play('pet_pop'); });
  paint();
})();
