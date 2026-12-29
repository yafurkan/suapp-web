/**
 * Suu — Donation Tracker Widget
 * Floating FAB + panel: Suu's cat and dog draw water from a well while the
 * bar under them fills to the live donation progress. Drawings come from
 * assets/js/suu-pet.js + suu-pals.js, requested only after the page has loaded.
 * Reads data from /donations.json — percentages only, no money figures:
 * amounts live in the local ledger (donations.private.json) and are turned
 * into percentages by scripts/build-donations.py.
 * Multilingual (TR/EN/AR/DE/IT/RU/UK/FR/ES/HI) — follows the page language.
 */
(function () {
    'use strict';

    var DATA_URL = '/donations.json';
    var STORAGE_KEY = 'suu-lang';

    // ---------- Public API ----------
    // The header logo badge (assets/js/suu-badge.js) opens the panel through
    // this, often before donations.json has landed — so queue early requests
    // and flush them once the panel exists.
    var api = window.SuuDonation = window.SuuDonation || {};
    var pendingOpen = false;
    api.ready = false;
    api.open = function () { pendingOpen = true; };
    api.close = function () { pendingOpen = false; };

    // ---------- Language detection ----------
    // Every page is written in one language, so <html lang> wins; the saved
    // choice and the browser only matter where the page language has no texts.
    var LANGS = ['tr', 'en', 'ar', 'ru', 'de', 'it', 'uk', 'fr', 'es', 'hi'];

    function detectLang() {
        var list = [document.documentElement.getAttribute('lang')];
        try { list.push(localStorage.getItem(STORAGE_KEY)); } catch (e) {}
        list = list.concat(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]);
        for (var i = 0; i < list.length; i++) {
            var code = String(list[i] || '').toLowerCase().slice(0, 2);
            if (LANGS.indexOf(code) !== -1) return code;
        }
        return 'tr';
    }

    function isRTL(lang) { return lang === 'ar'; }

    // ---------- Percent formatting ----------
    // No money anywhere: donations.json ships percentages only.
    var LOCALES = {
        tr: 'tr-TR', en: 'en-US', ru: 'ru-RU',
        ar: 'ar-SA', de: 'de-DE', it: 'it-IT', hi: 'hi-IN',
        uk: 'uk-UA', fr: 'fr-FR', es: 'es-ES'
    };

    function formatPercent(value, lang, decimals) {
        var p = Number(value) || 0;
        var locale = LOCALES[lang] || 'tr-TR';
        try {
            return new Intl.NumberFormat(locale, {
                style: 'percent',
                maximumFractionDigits: decimals || 0
            }).format(p / 100);
        } catch (e) {
            return p + '%';
        }
    }

    // Under 1% a whole number would read as "0%" — show one decimal instead.
    function percentDecimals(pct) { return (pct > 0 && pct < 1) ? 1 : 0; }

    function prefersReducedMotion() {
        try {
            return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (e) { return false; }
    }

    function formatDate(isoDate, lang) {
        if (!isoDate) return '';
        var parts = isoDate.split('-');
        if (parts.length < 2) return isoDate;
        var year = parts[0];
        var month = parseInt(parts[1], 10) - 1;
        if (month < 0 || month > 11) return isoDate;
        try {
            return new Intl.DateTimeFormat(LOCALES[lang] || 'tr-TR', { month: 'short', year: 'numeric', timeZone: 'UTC' })
                .format(new Date(Date.UTC(+year, month, 1)));
        } catch (e) {
            return isoDate;
        }
    }

    // ---------- DOM building ----------
    function buildFab(t, pctStr) {
        var btn = document.createElement('button');
        var teaser = t.fabLabel + (pctStr ? ' · ' + pctStr : '');
        btn.id = 'suu-donation-fab';
        btn.setAttribute('aria-label', teaser);
        btn.setAttribute('title', teaser);
        btn.innerHTML = (
            '<span class="suu-dw-fab-icon">' +
              '<svg class="suu-dw-fab-drop" viewBox="0 0 28 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
                '<defs>' +
                  '<linearGradient id="suu-fab-grad" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop offset="0%" stop-color="#6FB3FF"/>' +
                    '<stop offset="100%" stop-color="#2E6FB8"/>' +
                  '</linearGradient>' +
                '</defs>' +
                '<path d="M14 1 C14 1 2 14 2 22 a12 12 0 0 0 24 0 C26 14 14 1 14 1 Z" fill="url(#suu-fab-grad)"/>' +
                '<ellipse cx="10" cy="18" rx="2.4" ry="3.4" fill="rgba(255,255,255,0.45)"/>' +
              '</svg>' +
              // The visitor's pet takes the drop's place once it is drawn.
              '<canvas class="suu-dw-fab-pet" aria-hidden="true"></canvas>' +
              // Heart badge: says "this is charity", without saying "money".
              '<span class="suu-dw-fab-badge" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
                  '<path d="M12 21s-7.5-4.7-9.3-9.2C1.4 8.4 3.2 5 6.6 5c2 0 3.4 1.1 4.2 2.3l1.2 1.7 1.2-1.7C14 5.1 15.4 4 17.4 4c3.4 0 5.2 3.4 3.9 6.8C19.5 15.3 12 21 12 21z" fill="#e8536f"/>' +
                '</svg>' +
              '</span>' +
            '</span>' +
            '<span class="suu-dw-fab-text">' + escapeHtml(teaser) + '</span>'
        );
        return btn;
    }

    function buildPanel(t, data, lang) {
        var panel = document.createElement('div');
        panel.id = 'suu-donation-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-labelledby', 'suu-dw-title');
        panel.setAttribute('aria-hidden', 'true');
        if (isRTL(lang)) panel.setAttribute('dir', 'rtl');

        var pct = Math.max(0, Math.min(100, Number(data.progressPercent) || 0));
        var pctStr = formatPercent(pct, lang, percentDecimals(pct));

        panel.innerHTML = (
            '<div class="suu-dw-header">' +
              '<div class="suu-dw-header-text">' +
                '<h3 class="suu-dw-title" id="suu-dw-title">' + escapeHtml(t.title) + '</h3>' +
                '<p class="suu-dw-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
              '</div>' +
              '<button class="suu-dw-close" aria-label="' + escapeAttr(t.close) + '" type="button">×</button>' +
            '</div>' +

            '<div class="suu-dw-main">' +
              '<div class="suu-dw-scene">' +
                '<i class="suu-dw-sun" aria-hidden="true"></i><i class="suu-dw-cloud" aria-hidden="true"></i><i class="suu-dw-cloud suu-dw-cloud-2" aria-hidden="true"></i>' +
                '<svg class="suu-dw-hills" viewBox="0 0 340 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C50 5 100 8 160 34s120 10 180-14v70H0z"/></svg>' +
                '<svg class="suu-dw-arc" viewBox="0 0 280 150" aria-hidden="true"><path stroke="#2F7BF6" d="M14 146a126 126 0 0 1 252 0"/><path stroke="#1DB45F" d="M34 146a106 106 0 0 1 212 0"/><path stroke="#F2446E" d="M54 146a86 86 0 0 1 172 0"/></svg>' +
                '<svg class="suu-dw-grass" viewBox="0 0 340 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12C60 2 110 0 170 0s110 2 170 12v38H0z"/></svg>' +
                '<canvas class="suu-dw-stage" aria-hidden="true"></canvas>' +
                '<button type="button" class="suu-dw-tap" data-tap="cat" tabindex="-1" aria-hidden="true"></button>' +
                '<button type="button" class="suu-dw-tap" data-tap="well" aria-label="' + escapeAttr(t.pull || t.title) + '"></button>' +
                '<button type="button" class="suu-dw-tap" data-tap="dog" tabindex="-1" aria-hidden="true"></button>' +
                '<p class="suu-dw-say" aria-hidden="true" hidden>' + escapeHtml(t.petSay || '') + '</p>' +
              '</div>' +
              '<div class="suu-dw-progress-row">' +
                '<div class="suu-dw-percent">' + pctStr + '</div>' +
                '<div><strong>' + escapeHtml(t.progressLabel) + '</strong>' +
                (t.goalNote ? '<span>' + escapeHtml(t.goalNote) + '</span>' : '') + '</div>' +
              '</div>' +
              '<div class="suu-dw-bar" role="img" aria-label="' + escapeAttr(t.progressLabel + ': ' + pctStr) + '"><i></i></div>' +

              '<div class="suu-dw-actions">' +
                '<button class="suu-dw-btn suu-dw-btn-secondary suu-dw-receipts-toggle" type="button">' +
                  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
                    '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
                    '<path d="M14 2v6h6M8 13h8M8 17h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                  '</svg>' +
                  escapeHtml(t.receiptsBtn) +
                  ' (' + (data.receipts ? data.receipts.length : 0) + ')' +
                '</button>' +
              '</div>' +

              '<div class="suu-dw-footer">' +
                escapeHtml(t.transparencyNote) +
                // The separator travels with the date, so a narrow screen never
                // strands a lone "·" at the end of a line.
                (data.lastUpdated
                  ? ' <span class="suu-dw-nowrap">· ' + escapeHtml(t.lastUpdated) + ': ' +
                    escapeHtml(data.lastUpdated) + '</span>'
                  : '') +
              '</div>' +
            '</div>' +

            '<div class="suu-dw-receipts">' +
              '<div class="suu-dw-receipts-header">' +
                '<button class="suu-dw-back-btn" aria-label="' + escapeAttr(t.close) + '" type="button">←</button>' +
                '<span class="suu-dw-receipts-title">' + escapeHtml(t.receiptsTitle) + '</span>' +
              '</div>' +
              renderReceiptList(data.receipts, t, lang) +
            '</div>'
        );

        return panel;
    }

    function renderReceiptList(receipts, t, lang) {
        if (!receipts || !receipts.length) {
            return '<div class="suu-dw-no-receipts">' + escapeHtml(t.noReceipts) + '</div>';
        }
        // Sort newest first
        var sorted = receipts.slice().sort(function (a, b) {
            return (b.date || '').localeCompare(a.date || '');
        });
        var html = '<ul class="suu-dw-receipt-list">';
        for (var i = 0; i < sorted.length; i++) {
            var r = sorted[i];
            var charity = escapeHtml(r.charity || '');
            var date = escapeHtml(formatDate(r.date, lang));
            var share = (r.sharePercent != null) ? '+' + formatPercent(r.sharePercent, lang, 1) : '';
            var url = r.url ? escapeAttr(r.url) : '';
            html += '<li class="suu-dw-receipt-item">' +
                      '<div class="suu-dw-receipt-meta">' +
                        '<span class="suu-dw-receipt-charity">' + charity + '</span>' +
                        '<span class="suu-dw-receipt-date">' + date + '</span>' +
                      '</div>' +
                      (share ? '<span class="suu-dw-receipt-share" title="' + escapeAttr(t.shareLabel || '') + '">' + share + '</span>' : '') +
                      (url ? '<a class="suu-dw-receipt-link" href="' + url + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(t.view) + '</a>' : '') +
                    '</li>';
        }
        html += '</ul>';
        return html;
    }

    // ---------- Utilities ----------
    function escapeHtml(s) {
        if (s == null) return '';
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function escapeAttr(s) { return escapeHtml(s); }

    // ---------- Progress animation ----------
    // Runs every time the panel opens: the bar fills from empty and the number
    // counts up on the same easing curve, so they land together.
    var FILL_DURATION = 1400;

    function playProgress(panel, pct, lang) {
        var bar = panel.querySelector('.suu-dw-bar i');
        var label = panel.querySelector('.suu-dw-percent');
        var decimals = percentDecimals(pct);
        var target = formatPercent(pct, lang, decimals);

        if (prefersReducedMotion() || !window.requestAnimationFrame) {
            if (bar) bar.style.width = pct + '%';
            if (label) label.textContent = target;
            return;
        }

        if (bar) {
            bar.style.transition = 'none';
            bar.style.width = '0';
            // Reading a layout property flushes the reset, so the transition
            // restarts on every open instead of being collapsed into one frame.
            void panel.offsetWidth;
            bar.style.transition = '';
            bar.style.width = pct + '%';
        }

        if (!label) return;
        label.textContent = formatPercent(0, lang, decimals);
        var started = null;
        function step(now) {
            if (started === null) started = now;
            var p = Math.min(1, (now - started) / FILL_DURATION);
            // easeOutCubic — the CSS cubic-bezier(0.22, 1, 0.36, 1) twin.
            var eased = 1 - Math.pow(1 - p, 3);
            label.textContent = formatPercent(pct * eased, lang, decimals);
            if (p < 1) window.requestAnimationFrame(step);
            else label.textContent = target;
        }
        window.requestAnimationFrame(step);
    }

    // ---------- Pets ----------
    function addScript(src) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = src; s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
        });
    }
    var palsReady = null;
    function loadPals() {
        if (!palsReady) {
            palsReady = (window.SuuPals ? Promise.resolve() : addScript('/assets/js/suu-pals.js?v=1'))
                .then(function () { return window.SuuPals.ready(); });
        }
        return palsReady;
    }

    // The button wears the visitor's own pet (cat unless they picked the dog).
    function paintFab(fab) {
        var cv = fab.querySelector('.suu-dw-fab-pet');
        loadPals().then(function () {
            var P = window.SuuPals, sp = P.look().species, busy = 0;
            fab.classList.add('suu-dw-has-pet');
            var st = P.Stage(cv, function (c, w, h, t) {
                P.pet(c, { x: -w * 0.13, y: h * 0.0, size: w * 1.26, species: sp, stage: 'young', t: t, act: busy ? 'wave' : 'idle', shadow: false });
            });
            st.paint();
            function wake() { busy = 1; st.start(); }
            function rest() { busy = 0; st.stop(); st.paint(); }
            fab.addEventListener('mouseenter', wake);
            fab.addEventListener('mouseleave', rest);
            if (fab.classList.contains('suu-dw-fab-wide')) { wake(); window.setTimeout(rest, TEASER_HOLD); }
        }).catch(function () {});
    }

    // Cat and dog at the well. The bucket goes down, comes up full, both cheer.
    function buildScene(panel) {
        var P = window.SuuPals, TAU = Math.PI * 2, box = panel.querySelector('.suu-dw-scene');
        var cv = box.querySelector('.suu-dw-stage'), say = box.querySelector('.suu-dw-say');
        var dust = P.Dust(), clock = 0, pull = -1, landed = false, act = { cat: 'idle', dog: 'idle' }, until = { cat: 0, dog: 0 }, g = null;

        function go(who, name, sec) { act[who] = name; until[who] = clock + sec; }
        function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); }
        function oval(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }

        // k: 0 = bucket hangs above the rim, 1 = down in the water
        function well(c, x, y, s, k, full, sway) {
            var rw = s * 0.36, ry = s * 0.085, rim = y - s * 0.36, beam = y - s * 0.86, by = rim - s * 0.27 + k * s * 0.42;
            c.fillStyle = 'rgba(0,0,0,.12)'; oval(c, x, y + s * 0.03, rw * 1.25, ry * 0.9);
            c.fillStyle = '#A66A33'; rr(c, x - rw * 0.98, beam, s * 0.07, s * 0.56, 3); rr(c, x + rw * 0.98 - s * 0.07, beam, s * 0.07, s * 0.56, 3);
            c.fillStyle = '#5B6B86'; oval(c, x, rim, rw, ry * 1.25);
            c.fillStyle = '#23436F'; oval(c, x, rim + ry * 0.12, rw * 0.84, ry * 0.92);
            c.fillStyle = '#4FA8FF'; oval(c, x, rim + ry * 0.42, rw * 0.7, ry * 0.56);
            c.save();
            c.beginPath(); c.rect(x - s, y - s * 2, s * 2, s * 2 - s * 0.36 + ry * 0.55); c.clip();
            c.strokeStyle = '#E8CF9B'; c.lineWidth = Math.max(1.5, s * 0.022); c.beginPath(); c.moveTo(x, beam + s * 0.08); c.lineTo(x + sway, by - s * 0.1); c.stroke();
            c.strokeStyle = '#6E7F9C'; c.lineWidth = Math.max(1.4, s * 0.02); c.beginPath(); c.arc(x + sway, by, s * 0.1, Math.PI, 0); c.stroke();
            c.fillStyle = '#C98B4E'; c.beginPath(); c.moveTo(x + sway - s * 0.115, by); c.lineTo(x + sway + s * 0.115, by); c.lineTo(x + sway + s * 0.085, by + s * 0.17); c.lineTo(x + sway - s * 0.085, by + s * 0.17); c.closePath(); c.fill();
            c.fillStyle = '#8A5526'; c.fillRect(x + sway - s * 0.103, by + s * 0.06, s * 0.206, s * 0.025);
            c.fillStyle = full ? '#57B0FF' : '#7A4A22'; oval(c, x + sway, by, s * 0.115, s * 0.032);
            c.restore();
            // Stones
            c.save(); c.beginPath(); c.moveTo(x - rw, rim); c.ellipse(x, rim, rw, ry * 1.25, 0, Math.PI, 0, true); c.lineTo(x + rw * 0.95, y - ry * 0.3); c.ellipse(x, y - ry * 0.3, rw * 0.95, ry * 1.2, 0, 0, Math.PI); c.closePath();
            c.fillStyle = '#B9C6DA'; c.fill(); c.clip();
            for (var r = 0; r < 4; r++) for (var i = -4; i < 5; i++) {
                c.fillStyle = (i + r * 2) % 3 ? '#CBD6E6' : '#A4B4CD';
                rr(c, x + (i + (r % 2 ? 0.5 : 0)) * s * 0.17 - s * 0.078, rim + ry * 0.55 + r * s * 0.105 + ry * 0.75 * (1 - Math.pow(i / 4, 2)) - ry * 0.3, s * 0.156, s * 0.09, s * 0.025);
            }
            c.restore();
            c.strokeStyle = '#E4EBF5'; c.lineWidth = s * 0.045; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, rim, rw, ry * 1.25, 0, 0, Math.PI); c.stroke();
            // Beam, crank, roof
            c.fillStyle = '#C98B4E'; rr(c, x - rw * 1.1, beam + s * 0.05, rw * 2.2, s * 0.07, s * 0.03);
            var a = k * TAU * 2, hx = x + rw * 1.16, hy = beam + s * 0.085; c.strokeStyle = '#6E7F9C'; c.lineWidth = s * 0.035; c.beginPath(); c.moveTo(hx - s * 0.03, hy); c.lineTo(hx + Math.cos(a) * s * 0.03, hy + Math.sin(a + 1) * s * 0.1); c.stroke();
            c.fillStyle = '#F2446E'; c.beginPath(); c.arc(hx + Math.cos(a) * s * 0.03, hy + Math.sin(a + 1) * s * 0.1, s * 0.035, 0, TAU); c.fill();
            c.lineJoin = 'round'; c.lineWidth = s * 0.06; c.strokeStyle = c.fillStyle = '#F2446E'; c.beginPath(); c.moveTo(x, beam - s * 0.27); c.lineTo(x + rw * 1.32, beam + s * 0.02); c.lineTo(x - rw * 1.32, beam + s * 0.02); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x, beam - s * 0.27); c.lineTo(x - rw * 1.32, beam + s * 0.02); c.lineTo(x - rw * 0.5, beam + s * 0.02); c.closePath(); c.fill();
        }

        var stage = P.Stage(cv, function (c, w, h, t, dt) {
            clock += dt;
            var foot = h * 0.9, s = h * 0.54, off = Math.min(w * 0.33, h * 0.62), k = 0, full = true, sway = Math.sin(t * 1.7) * s * 0.02;
            g = { x: w / 2, foot: foot, s: s, off: off };
            if (pull >= 0) {
                pull += dt;
                if (pull < 0.8) { k = pull / 0.8; k = k * k; full = false; }
                else if (pull < 1.15) { k = 1; if (!landed) { landed = true; dust.splash(w / 2, foot - s * 0.42, 16, s * 0.8); } }
                else if (pull < 2.2) { k = 1 - (pull - 1.15) / 1.05; k = k * k * (3 - 2 * k); }
                else { pull = -1; dust.splash(w / 2, foot - s * 0.66, 10, s * 0.6); cheer(); }
                if (pull >= 0) sway = Math.sin(clock * 9) * s * 0.012;
            }
            ['cat', 'dog'].forEach(function (sp, i) {
                if (act[sp] !== 'idle' && clock > until[sp]) act[sp] = 'idle';
                P.pet(c, { x: w / 2 + (i ? off : -off) - s / 2, y: foot - s * 0.97, size: s, species: sp, stage: 1, t: t + i * 0.9, act: P.calm() ? 'idle' : act[sp], speed: 1, joy: act[sp] === 'cheer' ? 1 : 0 });
            });
            well(c, w / 2, foot, s * 0.98, k, full, sway);
            dust.draw(c, dt);
        });
        function cheer() {
            go('cat', 'cheer', 2); go('dog', 'cheer', 2);
            dust.hearts(g.x - g.off, g.foot - g.s * 0.8, 4, g.s * 0.7); dust.hearts(g.x + g.off, g.foot - g.s * 0.8, 4, g.s * 0.7);
            say.hidden = false; if (!P.calm()) { say.classList.remove('suu-dw-pop'); void say.offsetWidth; say.classList.add('suu-dw-pop'); }
        }
        function draw() { if (pull >= 0 || P.calm()) return; pull = 0; landed = false; go('cat', 'run', 2.2); go('dog', 'wave', 2.2); }
        box.addEventListener('click', function (e) {
            var b = e.target.closest('[data-tap]'); if (!b || !g) return;
            var who = b.getAttribute('data-tap');
            if (who === 'well') { P.play('game_pop'); draw(); return; }
            P.play(who === 'cat' ? 'pet_purr' : 'pet_bark');
            go(who, 'cheer', 1.7); dust.hearts(g.x + (who === 'cat' ? -g.off : g.off), g.foot - g.s * 0.8, 7, g.s * 0.8);
        });
        return {
            open: function () { pull = -1; say.hidden = !P.calm(); act.cat = act.dog = 'idle'; stage.start(); window.setTimeout(draw, 350); },
            close: function () { stage.stop(); }
        };
    }

    // ---------- FAB teaser ----------
    // The drop alone doesn't say what it opens. Once per session the button
    // widens into a pill ("Bağış Takibi · %9") and settles back, so the offer
    // is legible without shouting money at anyone.
    var TEASER_KEY = 'suu-dw-teased';
    var TEASER_DELAY = 900;
    var TEASER_HOLD = 4200;

    function playFabTeaser(fab) {
        if (prefersReducedMotion() || !window.setTimeout) return;
        try {
            if (sessionStorage.getItem(TEASER_KEY)) return;
            sessionStorage.setItem(TEASER_KEY, '1');
        } catch (e) {
            // Private mode / blocked storage: tease on this page anyway.
        }
        window.setTimeout(function () {
            fab.classList.add('suu-dw-fab-wide');
            window.setTimeout(function () {
                fab.classList.remove('suu-dw-fab-wide');
            }, TEASER_HOLD);
        }, TEASER_DELAY);
    }

    // ---------- Wire up interactions ----------
    function attachHandlers(fab, panel, pct, lang) {
        var mainView = panel.querySelector('.suu-dw-main');
        var receiptsView = panel.querySelector('.suu-dw-receipts');
        var receiptsToggle = panel.querySelector('.suu-dw-receipts-toggle');
        var backBtn = panel.querySelector('.suu-dw-back-btn');
        var closeBtn = panel.querySelector('.suu-dw-close');

        var scene = null, isOpen = false;

        function showReceipts(show) {
            if (show) {
                mainView.style.display = 'none';
                receiptsView.classList.add('suu-dw-show');
            } else {
                mainView.style.display = '';
                receiptsView.classList.remove('suu-dw-show');
            }
        }

        function openPanel() {
            panel.classList.add('suu-dw-open');
            panel.setAttribute('aria-hidden', 'false');
            fab.setAttribute('aria-expanded', 'true');
            fab.classList.remove('suu-dw-fab-wide');
            showReceipts(false);
            playProgress(panel, pct, lang);
            if (isOpen) return;
            isOpen = true;
            loadPals().then(function () {
                if (!isOpen) return;
                scene = scene || buildScene(panel);
                scene.open();
            }).catch(function () {});
        }
        function closePanel() {
            isOpen = false;
            if (scene) scene.close();
            panel.classList.remove('suu-dw-open');
            panel.setAttribute('aria-hidden', 'true');
            fab.setAttribute('aria-expanded', 'false');
        }

        fab.addEventListener('click', function () {
            if (panel.classList.contains('suu-dw-open')) closePanel();
            else openPanel();
        });

        // Hand the real controls to anything waiting on the API (logo badge).
        api.open = openPanel;
        api.close = closePanel;
        api.ready = true;
        if (pendingOpen) {
            pendingOpen = false;
            openPanel();
        }

        if (closeBtn) closeBtn.addEventListener('click', closePanel);
        if (receiptsToggle) receiptsToggle.addEventListener('click', function () { showReceipts(true); });
        if (backBtn) backBtn.addEventListener('click', function () { showReceipts(false); });

        // Close on outside click
        document.addEventListener('click', function (e) {
            if (!panel.classList.contains('suu-dw-open')) return;
            if (panel.contains(e.target) || fab.contains(e.target)) return;
            closePanel();
        });

        // Close on Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && panel.classList.contains('suu-dw-open')) closePanel();
        });
    }

    // ---------- Init ----------
    function init() {
        // Don't double-inject
        if (document.getElementById('suu-donation-fab')) return;

        var lang = detectLang();

        fetch(DATA_URL, { cache: 'no-cache' })
            .then(function (r) {
                if (!r.ok) throw new Error('donations.json fetch failed: ' + r.status);
                return r.json();
            })
            .then(function (data) {
                var t = (data.translations && data.translations[lang]) || (data.translations && data.translations.tr) || {};
                var pct = Math.max(0, Math.min(100, Number(data.progressPercent) || 0));
                var fab = buildFab(t, formatPercent(pct, lang, percentDecimals(pct)));
                var panel = buildPanel(t, data, lang);
                document.body.appendChild(fab);
                document.body.appendChild(panel);
                attachHandlers(fab, panel, pct, lang);
                playFabTeaser(fab);
                // After the page itself is done; the drop stands in until then.
                if (document.readyState === 'complete') paintFab(fab);
                else window.addEventListener('load', function () { paintFab(fab); });
            })
            .catch(function (err) {
                // Silent failure — widget is non-essential, don't break the page
                if (window.console) console.warn('[Suu Donation Widget]', err);
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
