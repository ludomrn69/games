/*
  common.js — GÉNÉRÉ par tools/gen-common.js — NE PAS ÉDITER À LA MAIN.

  Concaténation, dans l'ordre, des scripts de corps communs aux pages de jeu.
  Chargé par chaque page via une balise bloquante classique (plus de document.write) :
      <script src="/common.js"></script>
  Pour modifier : édite le fichier source concerné puis relance `node tools/gen-common.js`.
  Sources : nav.js, daily.js, stats.js, sfx.js, fx.js, a11y.js, presence.js, avatars.js, lobby.js, offline.js
*/

// ════════════════════ nav.js ════════════════════
/*
  nav.js — Barre de navigation minimaliste, PARTAGÉE par toutes les pages.
  Plus de login ni de menu Eli/Ludo : juste un retour vers l'accueil (tous les
  jeux) et une bascule clair/sombre (mémorisée dans localStorage 'games-theme').
*/
(function () {
  var THEME_KEY = 'games-theme';

  // Appliquer le thème le plus tôt possible (les pages le pré-appliquent aussi
  // via un petit script inline pour éviter le flash).
  function applyTheme(t) {
    if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    // Synchronise la couleur de la barre d'adresse mobile (meta posée par head.js).
    try {
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', t === 'dark' ? '#0e0b12' : '#FDF6EC');
    } catch (e) {}
  }
  // Préférence explicite si l'utilisateur a déjà basculé, sinon on suit le thème
  // du téléphone (prefers-color-scheme). Dès qu'on bascule, une valeur explicite
  // est stockée et prend le dessus sur le système.
  function hasExplicitTheme() {
    try { var t = localStorage.getItem(THEME_KEY); return t === 'dark' || t === 'light'; } catch (e) { return false; }
  }
  function systemTheme() {
    try { return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'; } catch (e) { return 'light'; }
  }
  function currentTheme() {
    try { var t = localStorage.getItem(THEME_KEY); if (t === 'dark' || t === 'light') return t; } catch (e) {}
    return systemTheme();
  }

  function injectStyles() {
    if (document.getElementById('nav-styles')) return;
    var css =
      '.site-nav{position:fixed;top:0;left:0;right:0;height:52px;z-index:1000;display:flex;align-items:center;' +
        'justify-content:space-between;padding:0 14px;background:var(--nav-bg);backdrop-filter:blur(10px);' +
        '-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--gold-light);}' +
      '.nav-home{display:flex;align-items:center;gap:7px;text-decoration:none;color:var(--ink);font-weight:700;' +
        'font-family:"DM Sans",sans-serif;font-size:0.98rem;}' +
      '.nav-home .logo{font-size:1.2rem;}' +
      '.nav-theme{background:none;border:1.5px solid var(--gold-light);border-radius:30px;width:38px;height:34px;' +
        'cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:1rem;color:var(--ink);' +
        'transition:all .18s;}' +
      '.nav-theme:hover{border-color:var(--gold);}';
    var s = document.createElement('style');
    s.id = 'nav-styles'; s.textContent = css;
    document.head.appendChild(s);
  }

  function build() {
    injectStyles();
    if (document.querySelector('.site-nav')) return;
    var nav = document.createElement('nav');
    nav.className = 'site-nav';

    var home = document.createElement('a');
    home.className = 'nav-home';
    home.href = '/index.html';
    home.innerHTML = '<span class="logo">🎲</span><span>Les jeux</span>';

    var toggle = document.createElement('button');
    toggle.className = 'nav-theme';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Basculer le thème');
    function refreshIcon() { toggle.textContent = currentTheme() === 'dark' ? '☀️' : '🌙'; }
    refreshIcon();
    // Tant que l'utilisateur n'a pas fait de choix explicite, on suit le thème du
    // téléphone en temps réel (bascule auto quand l'OS passe en nuit/jour).
    try {
      var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
      if (mq) {
        var onSys = function () { if (!hasExplicitTheme()) { applyTheme(systemTheme()); refreshIcon(); } };
        if (mq.addEventListener) mq.addEventListener('change', onSys);
        else if (mq.addListener) mq.addListener(onSys);
      }
    } catch (e) {}
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      applyTheme(next); refreshIcon();
    });

    // Bouton son (bip + vibration quand c'est ton tour) — mémorisé.
    var snd = document.createElement('button');
    snd.className = 'nav-theme'; snd.type = 'button'; snd.style.marginLeft = '6px';
    snd.setAttribute('aria-label', 'Activer/couper le son');
    function soundIsOn() { try { return localStorage.getItem('games.sound') !== '0'; } catch (e) { return true; } }
    function refreshSnd() { snd.textContent = soundIsOn() ? '🔔' : '🔕'; }
    refreshSnd();
    snd.addEventListener('click', function () {
      var on = (window.Lobby && Lobby.toggleSound) ? Lobby.toggleSound() : (function () { var v = !soundIsOn(); try { localStorage.setItem('games.sound', v ? '1' : '0'); } catch (e) {} return v; })();
      refreshSnd();
    });

    var right = document.createElement('div'); right.style.display = 'flex'; right.style.alignItems = 'center';
    right.appendChild(snd); right.appendChild(toggle);
    nav.appendChild(home);
    nav.appendChild(right);
    document.body.insertBefore(nav, document.body.firstChild);
  }

  // ── Lien du manifest (installation « ajouter à l'écran d'accueil ») ─────────
  function injectManifest() {
    try {
      if (!document.querySelector('link[rel="manifest"]')) {
        var l = document.createElement('link'); l.rel = 'manifest'; l.href = '/manifest.webmanifest';
        document.head.appendChild(l);
      }
    } catch (e) {}
  }

  // ── Service worker : disponibilité hors-ligne après une première visite ────
  // + toast « nouvelle version » : quand un SW mis à jour prend la main (le site
  // a changé depuis le chargement), on propose de recharger tout de suite.
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    try {
      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('/sw.js').catch(function () {});
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController) { hadController = true; return; } // 1ʳᵉ installation : rien à dire
        showUpdateToast();
      });
    } catch (e) {}
  }
  function showUpdateToast() {
    if (document.getElementById('sw-update-toast')) return;
    var t = document.createElement('div');
    t.id = 'sw-update-toast';
    t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9500;display:flex;align-items:center;gap:10px;' +
      'background:var(--ink);color:var(--cream);padding:10px 12px 10px 18px;border-radius:30px;font-family:"DM Sans",sans-serif;' +
      'font-size:0.88rem;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,0.3);max-width:92vw';
    t.innerHTML = '✨ Nouvelle version du site disponible' +
      '<button style="border:none;border-radius:30px;padding:6px 14px;cursor:pointer;font-family:inherit;font-weight:700;font-size:0.82rem;' +
      'background:linear-gradient(135deg,var(--terracotta),var(--gold));color:#fff;white-space:nowrap">↻ Recharger</button>';
    t.querySelector('button').onclick = function () { location.reload(); };
    document.body.appendChild(t);
  }

  applyTheme(currentTheme());
  injectManifest();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build, { once: true });
  } else { build(); }
  window.addEventListener('load', registerSW);
})();
;

// ════════════════════ daily.js ════════════════════
/*
  daily.js — « Défi du jour » PARTAGÉ par les jeux de puzzle solo.

  100 % HORS-LIGNE : la grille du jour ne dépend que de la DATE locale (aucune
  requête réseau), les stats (séries, meilleurs temps) vivent en localStorage, et
  le partage passe par navigator.share / presse-papiers. Rien ici ne peut casser
  le mode avion.

  Mécanique façon LinkedIn : la difficulté MONTE dans la semaine — lundi très
  facile → dimanche très difficile (voir LEVELS). Tout le monde a la même grille
  le même jour (graine = hash de gameKey + date).
*/
(function (root) {
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function ymdOf(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  var DAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
  // Niveau par jour (lundi=0 … dimanche=6) : ça monte en difficulté dans la semaine.
  var LEVELS = ['easy', 'easy', 'normal', 'normal', 'normal', 'hard', 'hard'];

  function read(g) { try { return JSON.parse(localStorage.getItem('daily.' + g + '.v1')) || {}; } catch (e) { return {}; } }
  function write(g, v) { try { localStorage.setItem('daily.' + g + '.v1', JSON.stringify(v)); } catch (e) {} }

  var Daily = {
    // Jour courant : { ymd, dow (0=lundi..6=dimanche), label 'mer. 30/06', day 1..7 }.
    today: function () {
      var d = new Date(), dow = (d.getDay() + 6) % 7;
      return { ymd: ymdOf(d), dow: dow, label: DAYS[dow] + ' ' + two(d.getDate()) + '/' + two(d.getMonth() + 1), day: dow + 1 };
    },
    level: function () { return LEVELS[Daily.today().dow]; },
    levelLabel: function () { return { easy: 'Facile', normal: 'Moyen', hard: 'Difficile' }[Daily.level()]; },
    // Graine déterministe (jeu + date) → même grille pour tous, change chaque jour.
    seed: function (gameKey) {
      var s = (gameKey || 'x') + '|' + Daily.today().ymd, h = 2166136261;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return (h >>> 0) || 1;
    },
    // ── Stats locales (localStorage) ──
    stateOf: function (g) {
      var s = read(g), t = Daily.today();
      return { streak: s.streak || 0, last: s.last || null, best: (s.times && s.times[t.ymd]) || null, doneToday: s.last === t.ymd, plays: s.plays || 0 };
    },
    doneToday: function (g) { return read(g).last === Daily.today().ymd; },
    // À appeler quand le défi du jour est RÉUSSI. Gère la série (jours consécutifs)
    // et garde le meilleur temps. Idempotent : rejouer le même jour n'inflate rien.
    record: function (g, timeMs) {
      var s = read(g), t = Daily.today();
      if (s.last !== t.ymd) {
        var y = new Date(); y.setDate(y.getDate() - 1);
        s.streak = (s.last === ymdOf(y)) ? (s.streak || 0) + 1 : 1;
        s.last = t.ymd; s.plays = (s.plays || 0) + 1;
      }
      s.times = s.times || {};
      if (!s.times[t.ymd] || timeMs < s.times[t.ymd]) s.times[t.ymd] = timeMs;
      write(g, s); return Daily.stateOf(g);
    },
    share: function (text) {
      try { if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return 'share'; } } catch (e) {}
      try { if (navigator.clipboard) { navigator.clipboard.writeText(text); return 'copy'; } } catch (e) {}
      return 'none';
    }
  };
  root.Daily = Daily;
})(typeof window !== 'undefined' ? window : this);
;

// ════════════════════ stats.js ════════════════════
/*
  stats.js — Statistiques LOCALES par jeu (parties jouées, victoires, meilleur temps).

  100 % localStorage, donc HORS-LIGNE et privé à l'appareil. Distinct du « Défi du
  jour » (daily.js, qui gère séries et grilles datées) : ici on cumule TOUTES les
  parties d'un jeu (en ligne comme en solo), pour afficher un petit bilan sur son
  écran d'accueil (« 12 parties · 58 % ✓ · record 1:04 »).

  Alimenté AUTOMATIQUEMENT par les handlers centraux (lobby.js en ligne, offline.js
  en solo) à la fin de chaque partie — aucun code à ajouter dans les jeux.

  API : GameStats.of(gameKey) · GameStats.record(gameKey, {won, timeMs}) ·
        GameStats.summaryHTML(gameKey, fmtTime?) · GameStats.reset(gameKey)
*/
(function (root) {
  function key(g) { return 'stats.' + g + '.v1'; }
  function read(g) { try { return JSON.parse(localStorage.getItem(key(g))) || {}; } catch (e) { return {}; } }
  function write(g, v) { try { localStorage.setItem(key(g), JSON.stringify(v)); } catch (e) {} }

  var Stats = {
    of: function (g) {
      var s = read(g);
      return {
        plays: s.plays || 0, wins: s.wins || 0, bestMs: s.bestMs || null, lastAt: s.lastAt || null,
        winRate: s.plays ? Math.round((s.wins || 0) / s.plays * 100) : 0
      };
    },
    // À la fin d'une partie. `won` = le joueur a gagné ; `timeMs` = son temps (jeux
    // chronométrés) — le meilleur temps n'est retenu que sur une VICTOIRE. Idempotence
    // gérée par l'appelant (un seul enregistrement par partie terminée).
    record: function (g, r) {
      r = r || {};
      var s = read(g);
      s.plays = (s.plays || 0) + 1;
      if (r.won) s.wins = (s.wins || 0) + 1;
      if (r.timeMs && r.won && (!s.bestMs || r.timeMs < s.bestMs)) s.bestMs = r.timeMs;
      s.lastAt = Date.now();
      write(g, s);
      return Stats.of(g);
    },
    reset: function (g) { try { localStorage.removeItem(key(g)); } catch (e) {} },
    // Petit encart HTML (chip) pour l'accueil d'un jeu. Vide tant qu'aucune partie.
    summaryHTML: function (g, fmtTime) {
      var s = Stats.of(g);
      if (!s.plays) return '';
      var parts = [s.plays + (s.plays > 1 ? ' parties' : ' partie'), s.winRate + '% ✓'];
      if (s.bestMs && fmtTime) { try { parts.push('record ' + fmtTime(s.bestMs)); } catch (e) {} }
      return '<div style="margin:-4px 0 16px;font-size:.82rem;color:var(--ink-light)">📊 ' + parts.join(' · ') + '</div>';
    }
  };
  root.GameStats = Stats;
})(typeof window !== 'undefined' ? window : this);
;

// ════════════════════ sfx.js ════════════════════
/*
  sfx.js — Sons PARTAGÉS, discrets, 100 % HORS-LIGNE.

  Les sons sont SYNTHÉTISÉS à la volée (Web Audio, oscillateurs) : aucun fichier
  audio à télécharger → fonctionne parfaitement en avion. Tout respecte la bascule
  localStorage 'games.sound' (même réglage que le bip de tour). Rien ici ne touche
  au réseau.

  API : Sfx.play('win'|'lose'|'place'|'click'|'coin'|'flip'|'score'|'error'|'turn'|'big')
*/
(function (root) {
  var ctx = null;
  function on() { try { return localStorage.getItem('games.sound') !== '0'; } catch (e) { return true; } }
  function ac() {
    if (!ctx) { try { ctx = new (root.AudioContext || root.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  // Une note : { f, to (sweep), dur, type, delay, vol }.
  function tone(o) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (o.delay || 0);
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.to) { try { osc.frequency.exponentialRampToValueAtTime(o.to, t + o.dur); } catch (e) {} }
    var v = o.vol == null ? 0.2 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + o.dur + 0.03);
  }
  function seq(notes, type, vol, step) { notes.forEach(function (f, i) { tone({ f: f, dur: (step || 0.1) * 1.4, type: type, vol: vol, delay: i * (step || 0.1) }); }); }
  var SOUNDS = {
    click: function () { tone({ f: 320, dur: 0.05, type: 'square', vol: 0.10 }); },
    place: function () { tone({ f: 200, to: 130, dur: 0.09, type: 'sine', vol: 0.2 }); },
    flip:  function () { tone({ f: 520, to: 900, dur: 0.05, type: 'triangle', vol: 0.1 }); },
    deal:  function () { tone({ f: 440, to: 300, dur: 0.05, type: 'triangle', vol: 0.12 }); },
    coin:  function () { tone({ f: 988, dur: 0.06, type: 'square', vol: 0.12 }); tone({ f: 1319, dur: 0.1, type: 'square', vol: 0.12, delay: 0.06 }); },
    error: function () { tone({ f: 160, to: 90, dur: 0.18, type: 'sawtooth', vol: 0.16 }); },
    score: function () { tone({ f: 660, to: 990, dur: 0.04, type: 'square', vol: 0.07 }); },
    turn:  function () { tone({ f: 660, dur: 0.12, type: 'sine', vol: 0.2 }); tone({ f: 880, dur: 0.16, type: 'sine', vol: 0.2, delay: 0.12 }); },
    win:   function () { seq([523, 659, 784, 1047], 'triangle', 0.2, 0.1); },
    lose:  function () { seq([392, 330, 262], 'sawtooth', 0.14, 0.14); },
    big:   function () { seq([523, 659, 784, 1047, 1319], 'square', 0.16, 0.07); }
  };

  root.Sfx = {
    on: on,
    play: function (name) { if (!on()) return; var s = SOUNDS[name]; if (s) { try { s(); } catch (e) {} } },
    tone: tone
  };
})(typeof window !== 'undefined' ? window : this);
;

// ════════════════════ fx.js ════════════════════
/*
  fx.js — Petits EFFETS partagés (game feel), 100 % HORS-LIGNE.

  Complète sfx.js (les sons) avec le reste du « juice » :
   • tap universel : chaque <button> du site fait un petit clic + micro-vibration
     (branché UNE fois ici, aucun jeu à modifier) — respecte la bascule son ;
   • Fx.sfx(name) / Fx.vib(pattern) : raccourcis sûrs (no-op si indisponible) ;
   • Fx.count(el, from, to) : compteur animé (score, argent) — généralise celui
     de Balatro ;
   • Fx.pop(el|id) / Fx.shake(el|id) : rejoue une petite animation CSS (classes
     .fx-pop / .fx-shake de game.css) même si l'élément vient d'être re-rendu ;
   • Fx.float(emoji, opts) : émoji flottant (réactions en ligne, célébrations) ;
   • Fx.die(n, px) : HTML d'un dé À POINTS (classe .pipdie de game.css).

  Aucun réseau, aucune dépendance : tout est neutralisé proprement en headless
  (bancs d'essai) comme en avion.
*/
(function (root) {
  'use strict';
  var doc = (typeof document !== 'undefined') ? document : null;

  function soundOn() { try { return localStorage.getItem('games.sound') !== '0'; } catch (e) { return true; } }
  function sfx(name) { try { if (soundOn() && root.Sfx) root.Sfx.play(name); } catch (e) {} }
  function vib(pattern) { try { if (soundOn() && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }

  // ── Tap universel sur les boutons (délégation, une seule écoute globale) ────
  // Clic très discret ; les sons « métier » (pose, pioche, gain…) restent joués
  // par chaque jeu au bon moment. Capture : on sonne même si le jeu stoppe la
  // propagation. Les boutons désactivés ne sonnent pas.
  if (doc) {
    doc.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var b = t.closest('button, .lb-btn, .btn-primary, .card-tap');
      if (!b || b.disabled) return;
      sfx('click'); vib(8);
    }, true);
  }

  function elOf(x) { return (typeof x === 'string' && doc) ? doc.getElementById(x) : x; }

  // Rejoue une animation CSS même si la classe est déjà posée (reflow forcé).
  function replay(el, cls) {
    el = elOf(el); if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  // ── Compteur animé (score / argent qui « monte ») ───────────────────────────
  function count(el, from, to, opts) {
    el = elOf(el); if (!el) return;
    opts = opts || {};
    var ms = opts.ms || 500;
    var fmt = opts.fmt || function (v) { try { return v.toLocaleString('fr'); } catch (e) { return String(v); } };
    if (typeof requestAnimationFrame !== 'function' || from === to) { el.textContent = fmt(to); return; }
    var start = null;
    function step(ts) {
      if (start == null) start = ts;
      var p = Math.min(1, (ts - start) / ms);
      var v = Math.round(from + (to - from) * p * (2 - p)); // ease-out
      el.textContent = fmt(v);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(to);
    }
    requestAnimationFrame(step);
  }

  // ── Émoji flottant (réaction d'un joueur, petite célébration locale) ────────
  // opts : { name (étiquette sous l'émoji), x (0..1 de la largeur), size (rem) }
  function float(emoji, opts) {
    if (!doc || !doc.body) return;
    opts = opts || {};
    var el = doc.createElement('div');
    el.className = 'fx-float';
    el.setAttribute('aria-hidden', 'true'); // purement décoratif
    var x = (opts.x != null) ? opts.x : (0.14 + Math.random() * 0.72);
    el.style.left = Math.round(x * 100) + 'vw';
    el.style.bottom = '12vh';
    if (opts.size) el.style.fontSize = opts.size + 'rem';
    el.textContent = emoji;
    if (opts.name) {
      var nm = doc.createElement('span');
      nm.className = 'fx-float-name';
      nm.textContent = opts.name;
      el.appendChild(nm);
    }
    doc.body.appendChild(el);
    setTimeout(function () { try { el.remove(); } catch (e) {} }, 2600);
  }

  // ── Vol d'un élément (carte, jeton, billet…) d'un point A à un point B ──────
  // Fx.flyTo(from, to, html, opts) : pose un clone visuel en position fixe sur
  // `from` puis le fait GLISSER jusqu'à `to` (éléments ou ids). Le jeu reste
  // maître de son état : c'est purement décoratif (retiré tout seul).
  // opts : { ms, scale, rotate, fade, delay, onDone }
  function flyTo(from, to, html, opts) {
    if (!doc || !doc.body || typeof requestAnimationFrame !== 'function') return;
    from = elOf(from); to = elOf(to);
    if (!from || !to) return;
    opts = opts || {};
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if ((!a.width && !a.height) || (!b.width && !b.height)) return; // élément caché
    var el = doc.createElement('div');
    el.className = 'fx-fly';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    el.style.left = (a.left + a.width / 2) + 'px';
    el.style.top = (a.top + a.height / 2) + 'px';
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    var ms = opts.ms || 620;
    el.style.transition = 'transform ' + ms + 'ms cubic-bezier(0.25, 0.7, 0.3, 1), opacity ' + ms + 'ms ease-in';
    function go() {
      doc.body.appendChild(el);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        el.style.transform = 'translate(-50%, -50%) translate(' + dx + 'px, ' + dy + 'px) ' +
          'rotate(' + (opts.rotate != null ? opts.rotate : 18) + 'deg) scale(' + (opts.scale != null ? opts.scale : 0.55) + ')';
        if (opts.fade !== false) el.style.opacity = '0.1';
      }); });
      setTimeout(function () {
        try { el.remove(); } catch (e) {}
        if (opts.onDone) { try { opts.onDone(); } catch (e) {} }
      }, ms + 80);
    }
    if (opts.delay) setTimeout(go, opts.delay); else go();
  }

  // Angle stable pour une carte de défausse : pseudo-aléa DÉTERMINISTE dérivé
  // d'une clé (id de carte…) — l'éventail ne « refrétille » pas à chaque rendu.
  function fanAngle(key, max) {
    var h = 0, s = String(key);
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    var r = ((h % 1000) + 1000) % 1000 / 1000; // 0..1 stable
    var m = max || 7;
    return Math.round((r * 2 - 1) * m * 10) / 10; // -max..+max, 0.1° près
  }

  // ── Dé à points (HTML) ──────────────────────────────────────────────────────
  // Position des points allumés (grille 3×3, indices 0..8) pour chaque valeur.
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function die(n, px, extraClass) {
    var on = PIPS[n] || [];
    var cells = '';
    for (var i = 0; i < 9; i++) cells += '<i' + (on.indexOf(i) >= 0 ? ' class="on"' : '') + '></i>';
    var style = px ? ' style="--dpx:' + px + 'px"' : '';
    return '<span class="pipdie' + (extraClass ? ' ' + extraClass : '') + '"' + style + ' aria-label="dé : ' + n + '">' + cells + '</span>';
  }

  root.Fx = {
    sfx: sfx,
    vib: vib,
    count: count,
    pop: function (el) { replay(el, 'fx-pop'); },
    shake: function (el) { replay(el, 'fx-shake'); },
    replay: replay,
    float: float,
    flyTo: flyTo,
    fanAngle: fanAngle,
    die: die
  };
})(typeof window !== 'undefined' ? window : this);
;

// ════════════════════ a11y.js ════════════════════
/*
  a11y.js — Accessibilité TRANSVERSE, appliquée automatiquement à toutes les
  pages de jeu (chargé via common.js). Aucun jeu n'a besoin d'être modifié :
  un décorateur passe sur le DOM (initial + re-rendus, via MutationObserver) et
  pose les attributs ARIA manquants.

   • Modales : role="dialog" + aria-modal + aria-labelledby (sur .modal-title).
   • Régions vivantes : toast (#lb-toast) et bandeau de tour (.turnbar) annoncés
     aux lecteurs d'écran (aria-live) — l'info « à qui de jouer » n'est plus
     purement visuelle.
   • Boutons icône : tout bouton SANS texte lisible (émoji/symbole seul) reçoit
     un aria-label — copié depuis son `title`, sinon depuis la table des
     composants connus (règles « ? », rejouer « ↻ », historique « 📜 »…).

  Débit : le décorateur est déclenché par MutationObserver mais REGROUPÉ (au
  plus une passe toutes les 400 ms) — négligeable même sur les jeux qui
  re-rendent tout leur écran à chaque état.
*/
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  // Libellés de secours pour les boutons icône connus qui n'auraient pas de title.
  var CLASS_LABELS = [
    ['game-rules-btn', 'Règles du jeu'],
    ['game-restart-btn', 'Nouvelle partie'],
    ['game-stats-btn', 'Statistiques de la partie'],
    ['lb-react-fab', 'Réagir avec un émoji'],
    ['lb-absent-bot', 'Remplacer le joueur absent par un ordi']
  ];

  // Un « texte lisible » = au moins une lettre ou un chiffre. Un bouton dont le
  // contenu est un émoji/symbole seul (« ? », « ↻ », « 📜 », « ✕ ») n'en a pas.
  function hasReadableText(el) {
    return /[\p{L}\p{N}]/u.test(el.textContent || '');
  }

  function labelButtons(rootEl) {
    var btns = rootEl.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (hasReadableText(b)) continue;
      var label = b.getAttribute('title');
      if (!label) {
        for (var c = 0; c < CLASS_LABELS.length; c++) {
          if (b.classList.contains(CLASS_LABELS[c][0])) { label = CLASS_LABELS[c][1]; break; }
        }
      }
      if (label) b.setAttribute('aria-label', label);
    }
  }

  var _dlgSeq = 0;
  function decorateModals(rootEl) {
    var modals = rootEl.querySelectorAll('.modal:not([role]), .uno-overlay:not([role])');
    for (var i = 0; i < modals.length; i++) {
      var m = modals[i];
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      var title = m.querySelector('.modal-title, .uno-overlay-title');
      if (title) {
        if (!title.id) title.id = 'a11y-dlg-' + (++_dlgSeq);
        m.setAttribute('aria-labelledby', title.id);
      }
    }
  }

  function decorateLive() {
    var toast = document.getElementById('lb-toast');
    if (toast && !toast.getAttribute('role')) { toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); }
    var absent = document.getElementById('lb-absent');
    if (absent && !absent.getAttribute('role')) absent.setAttribute('role', 'status');
    var bars = document.querySelectorAll('.turnbar:not([aria-live]), .uno-turn-banner:not([aria-live])');
    for (var i = 0; i < bars.length; i++) bars[i].setAttribute('aria-live', 'polite');
  }

  function pass() {
    try {
      labelButtons(document);
      decorateModals(document);
      decorateLive();
    } catch (e) {}
  }

  // ── Clavier TRANSVERSE (toutes les pages) ─────────────────────────────────
  // • Contour de focus visible pour la navigation au clavier.
  // • Modales : Échap ferme, Tab reste piégé dedans, focus posé à l'ouverture.
  // • Entrée/Espace activent un contrôle personnalisé (role="button" non natif) —
  //   utile pour les cases de plateau rendues focalisables (voir window.Kbd).
  function injectFocusCSS() {
    if (document.getElementById('a11y-kbd-css')) return;
    var s = document.createElement('style');
    s.id = 'a11y-kbd-css';
    s.textContent =
      ':focus-visible{outline:3px solid var(--gold,#C6985A);outline-offset:2px;border-radius:6px}' +
      '.kbd-cell{cursor:pointer}.kbd-cell:focus-visible{outline:3px solid var(--terracotta,#C4745A);outline-offset:-3px;z-index:3}';
    (document.head || document.documentElement).appendChild(s);
  }
  function isVisible(n) { return !!(n && !n.disabled && (n.offsetWidth || n.offsetHeight || n.getClientRects().length)); }
  function activeModals() {
    var sel = '.modal.active, .lb-modal.active, .uno-overlay.active';
    return Array.prototype.filter.call(document.querySelectorAll(sel), isVisible);
  }
  function focusablesIn(el) {
    return Array.prototype.filter.call(
      el.querySelectorAll('button, [href], input, select, textarea, [tabindex]'),
      function (n) { return n.tabIndex >= 0 && isVisible(n); });
  }
  function closeModal(m) {
    if (m.id && typeof window.closeModal === 'function') { try { window.closeModal(m.id); return; } catch (e) {} }
    m.classList.remove('active');
  }
  function onKeydown(e) {
    var mods = activeModals(), top = mods[mods.length - 1];
    if (top) {
      if (e.key === 'Escape') { closeModal(top); e.preventDefault(); return; }
      if (e.key === 'Tab') {
        var f = focusablesIn(top); if (!f.length) return;
        var first = f[0], last = f[f.length - 1], a = document.activeElement;
        if (e.shiftKey && (a === first || !top.contains(a))) { last.focus(); e.preventDefault(); }
        else if (!e.shiftKey && (a === last || !top.contains(a))) { first.focus(); e.preventDefault(); }
      }
      return;
    }
    // Hors modale : Entrée/Espace « cliquent » un contrôle personnalisé focalisé.
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('role') === 'button' &&
          !/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(t.tagName || '')) {
        t.click(); e.preventDefault();
      }
    }
  }
  var _openModals = (typeof WeakSet !== 'undefined') ? new WeakSet() : null;
  function focusOpenedModals() {
    activeModals().forEach(function (m) {
      if (_openModals && _openModals.has(m)) return;
      if (_openModals) _openModals.add(m);
      var target = m.querySelector('[autofocus]') || focusablesIn(m)[0];
      if (target) { try { target.focus(); } catch (e) {} }
    });
    if (_openModals) {
      // Oublier les modales refermées (pour re-focaliser à la prochaine ouverture).
      var open = activeModals();
      Array.prototype.forEach.call(document.querySelectorAll('.modal, .lb-modal, .uno-overlay'), function (m) {
        if (open.indexOf(m) < 0) _openModals.delete(m);
      });
    }
  }
  function setupKeyboard() {
    injectFocusCSS();
    document.addEventListener('keydown', onKeydown, true);
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(focusOpenedModals).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }

  // ── window.Kbd.grid : navigation fléchée sur un plateau de cases ───────────
  // Les jeux au plateau (Morpion, Puissance 4, Reversi…) re-rendent leur grille à
  // chaque coup. Un jeu appelle Kbd.grid(container, '.xx-cell', cols) une fois ;
  // le helper (délégation) gère ⬆︎⬇︎⬅︎➡︎ + Entrée/Espace, rend les cases focalisables
  // et restaure le focus sur la même case après un re-rendu.
  window.Kbd = window.Kbd || {};
  window.Kbd.grid = function (container, selector, cols) {
    if (!container || container._kbdGrid) return; // une seule fois
    container._kbdGrid = true;
    var focusIdx = 0;
    function cells() { return Array.prototype.slice.call(container.querySelectorAll(selector)); }
    function decorate() {
      var cs = cells();
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        c.classList.add('kbd-cell');
        if (!c.hasAttribute('tabindex')) c.tabIndex = 0;
        if (!c.getAttribute('role')) c.setAttribute('role', 'button');
      }
      return cs;
    }
    function focusCell(i) {
      var cs = decorate(); if (!cs.length) return;
      focusIdx = Math.max(0, Math.min(cs.length - 1, i));
      try { cs[focusIdx].focus(); } catch (e) {}
    }
    container.addEventListener('keydown', function (e) {
      var cs = decorate(); if (!cs.length) return;
      var cur = cs.indexOf(document.activeElement);
      if (cur < 0) cur = focusIdx;
      var n = typeof cols === 'function' ? cols() : cols;
      var d = 0;
      if (e.key === 'ArrowRight') d = 1;
      else if (e.key === 'ArrowLeft') d = -1;
      else if (e.key === 'ArrowDown') d = n;
      else if (e.key === 'ArrowUp') d = -n;
      else if (e.key === 'Home') { focusCell(0); e.preventDefault(); return; }
      else if (e.key === 'End') { focusCell(cs.length - 1); e.preventDefault(); return; }
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { if (cur >= 0) { cs[cur].click(); e.preventDefault(); } return; }
      else return;
      focusCell(cur + d); e.preventDefault();
    });
    // Après un re-rendu (innerHTML), rendre les nouvelles cases focalisables et,
    // si le focus était dans la grille, le remettre sur la même position.
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(function () {
        var had = container.contains(document.activeElement);
        var cs = decorate();
        if (had && cs[focusIdx]) { try { cs[focusIdx].focus(); } catch (e) {} }
      }).observe(container, { childList: true });
    }
    decorate();
  };

  // Passe initiale + regroupée sur mutation (les jeux re-rendent par innerHTML).
  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; pass(); }, 400);
  }
  function start() {
    pass();
    setupKeyboard();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
;

// ════════════════════ presence.js ════════════════════
/*
  presence.js — Présence multijoueur robuste, PARTAGÉE par tous les jeux.

  Différence avec l'ancien site (Eli/Ludo) : la liste des joueurs est DYNAMIQUE.
  On ne connaît pas les joueurs à l'avance — on scanne `players` du salon.

  Mécanique :
   1. Heartbeat : tant qu'on est connecté, on rafraîchit players/<moi>/ts
      (timestamp serveur) toutes les 5 s. Un joueur réellement en ligne a donc
      toujours un ts récent.
   2. onDisconnect : players/<moi>/online repasse à false dès que la socket ferme.
   3. Reaper : toutes les ~8 s on scanne les joueurs. Ceux dont le ts est périmé
      sont repassés hors ligne — et carrément RETIRÉS du salon si la partie n'a
      pas commencé (status 'waiting'), pour que la salle d'attente reste propre.
*/
(function () {
  var HEARTBEAT_MS = 5000;
  var REAP_MS      = 8000;
  var STALE_MS     = 45000; // online ignoré si ts plus vieux que 45 s

  var serverOffset = 0;
  function serverNow() { return Date.now() + serverOffset; }

  var curRoom = null;   // référence du salon (games/rooms/<CODE>)
  var curPid  = null;
  var meRef   = null;   // players/<curPid>
  var beatTimer = null, reapTimer = null;
  var connectedBound = false, offsetBound = false;

  function beat() {
    if (!meRef) return;
    meRef.update({ online: true, ts: firebase.database.ServerValue.TIMESTAMP });
  }

  window.GamePresence = {
    // roomRef : référence Firebase du salon ; pid : identifiant du joueur courant
    start: function (roomRef, pid) {
      if (!roomRef || !pid) return;
      if (typeof firebase === 'undefined' || !firebase.database) return;
      if (curRoom === roomRef && curPid === pid) return;

      // On changeait de joueur/salon : on solde proprement l'ancien.
      if (meRef) {
        if (beatTimer) { clearInterval(beatTimer); beatTimer = null; }
        try { meRef.child('online').onDisconnect().cancel(); } catch (e) {}
        try { meRef.child('online').set(false); } catch (e) {}
      }

      curRoom = roomRef;
      curPid  = pid;
      meRef   = roomRef.child('players/' + pid);

      if (!offsetBound) {
        offsetBound = true;
        try {
          firebase.database().ref('.info/serverTimeOffset').on('value', function (s) {
            serverOffset = s.val() || 0;
          });
        } catch (e) {}
      }

      if (!connectedBound) {
        connectedBound = true;
        try {
          firebase.database().ref('.info/connected').on('value', function (snap) {
            if (snap.val() === true && meRef) {
              meRef.child('online').onDisconnect().set(false);
              beat();
            }
          });
        } catch (e) {}
      } else {
        try { meRef.child('online').onDisconnect().set(false); } catch (e) {}
      }

      beat();
      beatTimer = setInterval(beat, HEARTBEAT_MS);

      if (!reapTimer) {
        reapTimer = setInterval(function () {
          if (!curRoom) return;
          // Un seul reaper à la fois : l'HÔTE (sinon chaque client transactionne
          // tout le salon toutes les 8 s — bande passante et conflits inutiles).
          // Si l'hôte lui-même semble parti (offline ou ts périmé), tout le monde
          // reprend la main — la transaction absorbe les courses éventuelles.
          var r = window.room;
          if (r && r.host && r.host !== curPid) {
            var h = r.players && r.players[r.host];
            if (h && h.online !== false && (serverNow() - (h.ts || 0)) <= STALE_MS) return;
          }
          // Transaction : on traite tous les fantômes d'un coup et on SUPPRIME le
          // salon s'il ne reste plus personne (évite les coquilles vides en base).
          curRoom.transaction(function (room) {
            if (!room) return room;
            var players = room.players || {};
            var waiting = (room.status || 'waiting') === 'waiting';
            var changed = false;
            Object.keys(players).forEach(function (p) {
              var d = players[p];
              if (!d) return;
              var stale = serverNow() - (d.ts || 0) > STALE_MS;
              if (!stale) return;
              if (waiting && p !== curPid) {
                // Salle d'attente : on retire le fantôme pour garder la liste nette.
                delete players[p]; changed = true;
              } else if (d.online === true) {
                players[p].online = false; changed = true;
              }
            });
            if (waiting && !Object.keys(players).length) return null; // salon vide → supprimé
            if (!changed) return; // rien à modifier → on abandonne (pas d'écriture)
            return room;
          });
        }, REAP_MS);
      }
    },

    // Annule proprement (quand on quitte le salon volontairement).
    stop: function () {
      if (beatTimer) { clearInterval(beatTimer); beatTimer = null; }
      if (meRef) {
        try { meRef.child('online').onDisconnect().cancel(); } catch (e) {}
      }
      meRef = null; curRoom = null; curPid = null;
    }
  };
})();
;

// ════════════════════ avatars.js ════════════════════
/*
  avatars.js — Palette d'avatars PARTAGÉE par tous les jeux.

  Un joueur choisit un émoji (son avatar visible) dans le lobby ; le site lui
  attribue en plus une COULEUR (pions, bordures, scores) prise dans une palette
  en évitant les doublons dans le salon. Repris de l'esprit de
  « quizz cremailleres/src/config.js ».
*/
(function () {
  // Couleurs assez contrastées entre elles (max ~12 joueurs).
  var COLORS = [
    '#C4745A', '#5B7EC7', '#8B9E7E', '#C6985A', '#B0689B',
    '#4FA3A5', '#D98E48', '#7E6BC4', '#CC6677', '#5C9E5C',
    '#3E7CB1', '#A05A8A'
  ];

  // Émojis proposés dans la grille (animaux + quelques têtes rigolotes).
  var EMOJIS = [
    '🦊', '🐼', '🐧', '🦁', '🐸', '🐰', '🦄', '🐵',
    '🐯', '🐨', '🐷', '🐙', '🦉', '🐝', '🦋', '🐬',
    '🦕', '🐢', '🦔', '🐳', '🦓', '🦒', '🐺', '🐲',
    '🦩', '🐌', '🐡', '🦦', '🦥', '🐹', '🐔', '🦅',
    '🐈', '🐶', '🦂', '🦞', '🐊', '🦛', '🦘', '🦨',
    '👽', '🤖', '🎃', '👻', '🦖', '🐞', '🦀', '🐠'
  ];

  // Renvoie une couleur libre dans le salon (sinon une au hasard).
  function pickColor(players) {
    var used = {};
    Object.keys(players || {}).forEach(function (k) {
      var c = players[k] && players[k].color;
      if (c) used[c] = true;
    });
    var free = COLORS.filter(function (c) { return !used[c]; });
    if (free.length) return free[Math.floor(Math.random() * free.length)];
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }

  // Premier émoji non pris dans le salon (pour pré-sélectionner dans la grille).
  function firstFreeEmoji(players) {
    var used = {};
    Object.keys(players || {}).forEach(function (k) {
      var e = players[k] && players[k].emoji;
      if (e) used[e] = true;
    });
    var free = EMOJIS.filter(function (e) { return !used[e]; });
    return free.length ? free[0] : EMOJIS[0];
  }

  window.Avatars = {
    COLORS: COLORS,
    EMOJIS: EMOJIS,
    pickColor: pickColor,
    firstFreeEmoji: firstFreeEmoji
  };
})();
;

// ════════════════════ lobby.js ════════════════════
/*
  lobby.js — Moteur de SALON partagé par tous les jeux (remplace l'ancien couple
  games-common.js + auth.js). AUCUN login.

  Ce qu'il fournit, une fois pour toutes, à chaque page de jeu :
   • Écran ACCUEIL  : « Créer une partie » ou « Rejoindre avec un code ».
   • Écran IDENTITÉ : prénom + choix d'un émoji (avatar), mémorisés sur l'appareil.
   • Écran SALLE D'ATTENTE : code du salon + partage, liste des joueurs (avatar,
     pastille en ligne), bouton « Prêt ». La partie démarre AUTOMATIQUEMENT quand
     tous les joueurs en ligne sont prêts (et qu'on a atteint le minimum).

  Un jeu s'enregistre via GameRoom({...}) :
     gameKey     : identifiant unique du jeu        (ex. 'puissance4')   [requis]
     name        : titre affiché                     (ex. 'Puissance 4')  [requis]
     emoji       : émoji du jeu                       (ex. '🔴')          [option]
     tagline     : sous-titre court                                       [option]
     minPlayers  : joueurs minimum pour démarrer      (défaut 2)
     maxPlayers  : joueurs maximum                    (défaut 8)
     rules       : tableau de chaînes (règles rapides, écran accueil)     [option]
     onState     : handler 'value' du jeu — reçoit le snapshot du salon   [requis]
     onStart     : (orderedPlayers, room) → objet de champs à fusionner   [option]
                   dans le salon au lancement (board, turn, deck…)
     beforeJoin  : appelé avant d'entrer en salle d'attente               [option]
     afterJoin   : appelé après être entré en salle d'attente             [option]
     onLeave     : nettoyage spécifique au jeu quand on quitte            [option]

  Variables globales partagées (lues/écrites par les pages de jeu) :
     window.roomRef (= window.gameRef alias), window.myPid, window.room
  Helpers de lecture : window.Room.* (voir plus bas).
*/
(function () {
  var ROOT = window.GAMES_ROOT || 'games';
  var ID_KEY = 'games.identity.v1';
  var PID_KEY = 'games.pid';
  var CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // lettres + chiffres, sans I/O/0/1 (lisibilité)
  var CODE_LEN = 5;

  function cfg() { return window.ROOM || {}; }
  function db() { return firebase.database(); }

  // ── Identité de l'appareil ────────────────────────────────────────────────
  function getPid() {
    // Auth anonyme active → l'uid cryptographique fait office d'identité (impossible
    // à usurper dans la console). Sinon, identité stable localStorage (comportement actuel).
    if (window.GAMES_UID) return window.GAMES_UID;
    var p = null;
    try { p = localStorage.getItem(PID_KEY); } catch (e) {}
    if (!p) {
      p = 'p_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
      try { localStorage.setItem(PID_KEY, p); } catch (e) {}
    }
    return p;
  }
  function getIdentity() {
    try { var raw = localStorage.getItem(ID_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return null;
  }
  function saveIdentity(id) {
    try { localStorage.setItem(ID_KEY, JSON.stringify(id)); } catch (e) {}
  }

  // ── Écrans / modales / toast ──────────────────────────────────────────────
  window.showScreen = function (id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
    var el = document.getElementById(id);
    if (el) el.classList.add('active');
    // Le bouton flottant « revoir le plateau » ne survit pas à un changement d'écran
    // (sauf quand c'est lui qui affiche le plateau de jeu).
    if (id !== 's-playing') { var pb = document.getElementById('lb-peek'); if (pb) pb.style.display = 'none'; }
  };
  window.openModal = function (id) { var m = document.getElementById(id); if (m) m.classList.add('active'); };
  window.closeModal = function (id) { var m = document.getElementById(id); if (m) m.classList.remove('active'); };
  window.lbToast = function (msg) {
    var t = document.getElementById('lb-toast');
    if (!t) { t = document.createElement('div'); t.id = 'lb-toast'; t.className = 'lb-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._timer); t._timer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Échappement HTML PARTAGÉ : les jeux font « var escapeHtml = window.esc; »
  // au lieu de redéfinir la même fonction dans chaque page.
  window.esc = esc;

  // ── Helpers de lecture du salon (utilisés par les jeux) ───────────────────
  window.Room = {
    players: function () { return (window.room && window.room.players) || {}; },
    // tous les joueurs du salon, triés par siège (ordre d'arrivée)
    list: function () {
      var ps = window.Room.players();
      return Object.keys(ps).map(function (k) { var o = Object.assign({ pid: k }, ps[k]); return o; })
        .sort(function (a, b) { return (a.seat || 0) - (b.seat || 0); });
    },
    // pids participant à la manche en cours (figés au lancement), dans l'ordre des tours
    order: function () { return (window.room && window.room.order) || []; },
    get: function (pid) { return window.Room.players()[pid] || null; },
    name: function (pid) { var p = window.Room.get(pid); return p ? p.name : '?'; },
    emoji: function (pid) { var p = window.Room.get(pid); return p ? p.emoji : '❓'; },
    color: function (pid) { var p = window.Room.get(pid); return (p && p.color) || 'var(--gold)'; },
    me: function () { return window.Room.get(window.myPid); },
    isMe: function (pid) { return pid === window.myPid; },
    // pid suivant dans l'ordre des tours (cyclique)
    next: function (pid) {
      var ord = window.Room.order(); if (!ord.length) return pid;
      var i = ord.indexOf(pid); return ord[(i + 1) % ord.length];
    },
    // petite pastille avatar (HTML) : émoji sur fond coloré
    avatarHTML: function (pid, size) {
      var p = window.Room.get(pid) || {}; size = size || 42;
      return '<span class="lb-avatar" style="width:' + size + 'px;height:' + size + 'px;font-size:' +
        Math.round(size * 0.55) + 'px;--av-color:' + (p.color || 'var(--gold)') + '">' + (p.emoji || '❓') + '</span>';
    }
  };

  // ── Alerte « c'est ton tour » (son + vibration), partagée ─────────────────
  // Un jeu n'a rien à faire : masterOnState (en ligne) et offline.js (hors-ligne)
  // appellent turnAlertFor(room) à chaque changement d'état ; le bip + la vibration
  // ne se déclenchent qu'au PASSAGE à ton tour. Désactivable (localStorage games.sound).
  var _lastMine = false, _audioCtx = null;
  function soundOn() { try { return localStorage.getItem('games.sound') !== '0'; } catch (e) { return true; } }
  function beep() {
    if (!soundOn()) return;
    if (window.Sfx) return Sfx.play('turn'); // même son, synthèse mutualisée (sfx.js)
    try {
      _audioCtx = _audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (_audioCtx.state === 'suspended') _audioCtx.resume();
      var o = _audioCtx.createOscillator(), g = _audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = 880; o.connect(g); g.connect(_audioCtx.destination);
      var t = _audioCtx.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); o.start(t); o.stop(t + 0.34);
    } catch (e) {}
  }
  window.Lobby = window.Lobby || {};
  window.Lobby.toggleSound = function () { var on = !soundOn(); try { localStorage.setItem('games.sound', on ? '1' : '0'); } catch (e) {} if (on) beep(); return on; };
  window.Lobby.soundOn = soundOn;
  window.Lobby.turnAlertFor = function (room) {
    var mine = !!(room && room.status === 'playing' && !room.winner && room.turn === window.myPid);
    if (mine && !_lastMine) { beep(); try { if (soundOn() && navigator.vibrate) navigator.vibrate(180); } catch (e) {} }
    _lastMine = mine;
    updateTurnClock(room);
  };

  // ── Chrono de tour — pastille flottante, jeux EN LIGNE au tour par tour ───────
  // Compte à rebours local depuis le dernier changement de `turn`. À zéro, si un
  // JOUEUR HUMAIN traîne (ou s'est déconnecté), l'HÔTE joue un coup légal à sa
  // place via l'IA du jeu (cfg.bot) — la partie ne reste jamais bloquée.
  //   • EN LIGNE uniquement : en solo/local (mode avion) le chrono est masqué et
  //     rien n'est joué automatiquement → le hors-ligne n'est pas touché.
  //   • Réutilise le mécanisme « l'hôte pilote les ordis » : aucun double coup.
  var _clockTurn = null, _clockStart = 0, _clockInt = null, _timedOutTurn = null;
  var TURN_SECONDS_DEFAULT = 40;
  // Temps adapté à chaque jeu (secondes). Un jeu peut surcharger via cfg.turnSeconds.
  var TURN_SECONDS_BY_GAME = {
    morpion: 20, puissance4: 25, reversi: 35, dames: 45, mastermind: 40,
    uno: 30, skyjo: 35, president: 35, papayoo: 40, millebornes: 40, trio: 25, blackjack: 25,
    blokus: 45, ludo: 25, monopoly: 60, cluedo: 45, 'bataille-navale': 30
  };
  function turnSecondsFor() {
    // Réglage du SALON prioritaire (choisi par l'hôte en salle d'attente) :
    // nombre de secondes, ou 0 = chrono désactivé. Sinon défaut du jeu.
    var r = window.room;
    if (r && r.turnSeconds != null) return +r.turnSeconds;
    var c = cfg() || {};
    return c.turnSeconds || TURN_SECONDS_BY_GAME[c.gameKey] || TURN_SECONDS_DEFAULT;
  }
  function isOfflineMode() { try { var m = new URLSearchParams(location.search).get('mode'); return m === 'solo' || m === 'local'; } catch (e) { return false; } }
  function turnClockEl() {
    var el = document.getElementById('lb-turnclock');
    if (!el) { el = document.createElement('div'); el.id = 'lb-turnclock'; el.className = 'lb-turnclock'; document.body.appendChild(el); }
    return el;
  }
  function updateTurnClock(room) {
    var active = room && room.status === 'playing' && !room.winner && room.turn;
    // Au moins 2 HUMAINS dans la manche (exclut solo + ordis) et jeu EN LIGNE.
    var humans = active && room.order ? room.order.filter(function (pid) { return room.players[pid] && !room.players[pid].isBot; }) : [];
    var multi = humans.length >= 2 && !isOfflineMode();
    if (!active || !multi) { if (_clockInt) { clearInterval(_clockInt); _clockInt = null; } var e = document.getElementById('lb-turnclock'); if (e) e.style.display = 'none'; _clockTurn = null; return; }
    // Signature = joueur actif + phase : les jeux multi-étapes (Cluedo, Bataille
    // navale…) réarment le chrono à chaque étape — un absent est débloqué à
    // chaque phase, pas seulement au changement de `turn`.
    var clockSig = String(room.turn) + '|' + String(room.phase || '') + '|' + String(botActivePid(room) || '');
    if (clockSig !== _clockTurn) { _clockTurn = clockSig; _clockStart = Date.now(); _timedOutTurn = null; }
    if (_clockInt) clearInterval(_clockInt);
    var total = turnSecondsFor();
    // Chrono désactivé par l'hôte (turnSeconds = 0) → pas de pastille, pas d'auto-jeu.
    if (!total || total <= 0) { var e0 = document.getElementById('lb-turnclock'); if (e0) e0.style.display = 'none'; return; }
    var render = function () {
      var left = Math.max(0, total - Math.floor((Date.now() - _clockStart) / 1000));
      var el = turnClockEl(); el.style.display = 'block';
      var mine = room.turn === window.myPid;
      el.textContent = '⏱ ' + left + 's' + (mine ? ' — à toi' : '');
      el.className = 'lb-turnclock' + (left <= 10 ? ' urgent' : '') + (mine ? ' mine' : '');
      if (left <= 0) {
        clearInterval(_clockInt); _clockInt = null;
        if (_timedOutTurn !== _clockTurn) { _timedOutTurn = _clockTurn; timeoutActivePlayer(window.room); }
      }
    };
    render(); _clockInt = setInterval(render, 1000);
  }
  // Joue un coup pour le joueur actif humain qui a dépassé le temps (hôte seulement).
  function timeoutActivePlayer(room) {
    var c = cfg();
    if (!c || !c.bot || !room || room.status !== 'playing' || room.winner) return;
    if (room.host !== window.myPid) return;              // seul l'hôte pilote (comme les ordis)
    if (isOfflineMode()) return;                          // sécurité : jamais en mode avion
    var pid = botActivePid(room), p = pid && room.players && room.players[pid];
    if (!p || p.isBot) return;                            // uniquement à la place d'un HUMAIN
    var saved = window.myPid; window.myPid = pid;
    try { c.bot(JSON.parse(JSON.stringify(room)), pid); }
    catch (e) { console.error('timeout autoplay', e); }
    finally { window.myPid = saved; }
  }

  // ── Difficulté des ordis (partagée par tous les jeux) ─────────────────────
  // Niveau stocké dans le salon (room.difficulty) : 'easy' | 'normal' | 'hard'.
  // Les bots de chaque jeu lisent window.Bots.level(state) et adaptent soit leur
  // profondeur de recherche (Puissance 4, Morpion), soit leur taux d'« erreur »
  // (jeux à heuristique : ils jouent parfois un coup au hasard en facile).
  window.Bots = {
    LEVELS: ['easy', 'normal', 'hard'],
    LABELS: { easy: 'Facile', normal: 'Moyen', hard: 'Difficile' },
    level: function (state) {
      var d = (state && state.difficulty) || (window.room && window.room.difficulty) || 'normal';
      return (d === 'easy' || d === 'hard') ? d : 'normal';
    },
    // Choisit une valeur selon le niveau : pick(state, {easy:.., normal:.., hard:..}).
    pick: function (state, m) { var l = window.Bots.level(state); return (m[l] !== undefined) ? m[l] : m.normal; },
    // Probabilité, par niveau, de jouer un coup volontairement sous-optimal.
    // Chaque jeu définit SON erreur « plausible » (débutant crédible : prend sa
    // victoire immédiate, ne donne pas une pièce gratuite, joue central…) plutôt
    // qu'un coup absurde au hasard. Espacement net : DIFFICILE ne se trompe JAMAIS
    // (force maximale), MOYEN se trompe parfois (1 coup sur 5), FACILE souvent (plus
    // d'1 coup sur 2) → trois niveaux franchement différents.
    blunderP: function (state) { return window.Bots.pick(state, { easy: 0.55, normal: 0.2, hard: 0 }); },
    // true s'il faut jouer un coup au hasard ce tour-ci (selon le niveau).
    shouldBlunder: function (state) { return Math.random() < window.Bots.blunderP(state); },

    // ── Vitesse des ORDIS ──────────────────────────────────────────────────
    // Délai avant chaque coup d'ordi. Par défaut « humaine » (≈ 1,3 s) pour
    // qu'on SUIVE la partie ; réglable dans le salon (room.botSpeed) et en jeu.
    // Repli sur une préférence locale (appareil) puis « humaine ».
    SPEEDS: ['chill', 'human', 'brisk', 'fast'],
    SPEED_LABELS: { chill: '🐢 Posée', human: '🚶 Humaine', brisk: '🏃 Vive', fast: '⚡ Rapide' },
    SPEED_MS: { chill: 2200, human: 1300, brisk: 750, fast: 320 },
    speedPref: function () { try { return localStorage.getItem('games.botSpeed'); } catch (e) { return null; } },
    setSpeedPref: function (s) { try { localStorage.setItem('games.botSpeed', s); } catch (e) {} },
    speed: function (state) {
      var s = (state && state.botSpeed) || (window.room && window.room.botSpeed) || window.Bots.speedPref() || 'human';
      return window.Bots.SPEED_MS[s] != null ? s : 'human';
    },
    speedDelay: function (state) { return window.Bots.SPEED_MS[window.Bots.speed(state)]; }
  };

  // ── Firebase / salon ──────────────────────────────────────────────────────
  function setRoom(code) {
    window.roomCode = code;
    window.roomRef = db().ref(ROOT + '/rooms/' + code);
    window.gameRef = window.roomRef; // alias pour faciliter le portage des jeux
  }
  function genCode() {
    var s = '';
    for (var i = 0; i < CODE_LEN; i++) s += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    return s;
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  window.GameRoom = function (config) {
    window.ROOM = config || {};
    function begin() {
      window.myPid = getPid();
      // Auth anonyme lente (> repli 2,5 s) : dès que l'uid arrive, on l'adopte
      // comme identité tant qu'on n'est pas entré dans un salon. Les règles
      // Firebase lient l'écriture d'un salon à l'uid (players/<uid>) : garder
      // le pid localStorage de repli rendrait toute écriture en ligne refusée.
      if (window.GAMES_USE_AUTH && window.whenGamesAuth) {
        window.whenGamesAuth(function (uid) {
          if (uid && window.myPid !== uid && !window._roomEntered) window.myPid = uid;
        });
      }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
      } else { init(); }
    }
    // Auth anonyme active mais uid pas encore prêt : on attend l'uid pour que le
    // salon soit créé/rejoint sous la bonne identité (repli 2,5 s si l'auth traîne).
    // HORS-LIGNE (avion) : l'auth ne viendra jamais → on démarre TOUT DE SUITE
    // (sinon écran vide 2,5 s avant l'accueil), l'identité repli = pid localStorage.
    var offline = (typeof navigator !== 'undefined' && navigator.onLine === false);
    if (window.GAMES_USE_AUTH && !window.GAMES_UID && window.whenGamesAuth && !offline) {
      var done = false, go = function () { if (done) return; done = true; begin(); };
      window.whenGamesAuth(go);
      setTimeout(go, 2500);
    } else { begin(); }
  };

  function init() {
    renderHome();
    var params = new URLSearchParams(location.search);
    var code = (params.get('room') || '').trim().toUpperCase();
    if (code) joinRoomByCode(code, true);
    else window.showScreen('s-home');
    // Bandeau hors-ligne + boutons en ligne : suivent l'état réseau en direct.
    var refreshHomeIfActive = function () {
      var h = document.getElementById('s-home');
      if (h && h.classList.contains('active')) renderHome();
    };
    window.addEventListener('online', refreshHomeIfActive);
    window.addEventListener('offline', refreshHomeIfActive);
  }

  // Encart « Défi du jour » (jeux de puzzle solo) — grille du jour + série.
  function dailyHomeHTML(c) {
    var t = window.Daily.today(), st = window.Daily.stateOf(c.gameKey);
    // Couleur de la pastille selon la difficulté du jour (repère visuel clair).
    var lvl = window.Daily.level ? window.Daily.level() : 'normal';
    var lvlColor = lvl === 'easy' ? 'var(--sage)' : lvl === 'hard' ? 'var(--terracotta)' : 'var(--gold)';
    var badges;
    if (st.doneToday) {
      badges = '<span class="lb-daily-badge" style="background:var(--sage);color:#fff">✅ Fait aujourd\'hui' +
        (st.best && window.Puzzle ? ' · ' + window.Puzzle.fmtTime(st.best) : '') + '</span>';
    } else {
      badges = '<span class="lb-daily-badge" style="background:' + lvlColor + ';color:#fff">' +
        'Difficulté : ' + esc(window.Daily.levelLabel()) + '</span>';
    }
    if (st.streak > 0) badges += '<span class="lb-daily-badge" style="background:var(--white);color:var(--terracotta);border:1.5px solid var(--gold-light)">série ' + st.streak + ' 🔥</span>';
    return '<button class="lb-btn" style="margin-bottom:10px;background:linear-gradient(135deg,var(--terracotta),var(--gold));color:#fff" onclick="Lobby.goDaily()">🗓️ Défi du jour — ' + esc(t.label) + '</button>' +
      '<div class="lb-daily-badges" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 18px">' + badges + '</div>';
  }

  // ── Écran ACCUEIL d'un jeu ────────────────────────────────────────────────
  function renderHome() {
    var host = document.getElementById('s-home');
    if (!host) return;
    var c = cfg();
    var min = c.minPlayers || 2, max = c.maxPlayers || 8;
    var range = (min === max) ? (min + ' joueurs') : (min + ' à ' + max + ' joueurs');
    var rules = (c.rules || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
    // Hors-ligne (avion) : créer/rejoindre une partie EN LIGNE est impossible. On
    // grise ces boutons et on affiche un bandeau qui oriente vers Solo/Local.
    var offline = (typeof navigator !== 'undefined' && navigator.onLine === false);
    var hasOff = !!(c.offline && (c.offline.solo || c.offline.local));
    var offBanner = offline
      ? ('<div class="lb-offline-note">✈️ <b>Tu es hors-ligne.</b> ' +
          (hasOff ? 'Créer ou rejoindre une partie en ligne demande une connexion — joue en <b>Solo</b> ou en <b>Local</b> ci-dessous.'
                  : 'Ce jeu se joue en ligne : reviens quand tu auras du réseau.') + '</div>')
      : '';
    var onDis = offline ? ' disabled title="Indisponible hors-ligne"' : '';
    host.innerHTML =
      '<div class="lb-wrap">' +
        (c.emoji ? '<div class="lb-emoji-big">' + c.emoji + '</div>' : '') +
        '<h1 class="lb-title">' + esc(c.name || 'Jeu') + '</h1>' +
        '<p class="lb-sub">' + esc(c.tagline || '') + (c.tagline ? ' · ' : '') + range + '</p>' +
        offBanner +
        ((c.offline && c.offline.daily && window.Daily) ? dailyHomeHTML(c) : '') +
        (window.GameStats ? GameStats.summaryHTML(c.gameKey, window.Puzzle ? Puzzle.fmtTime : null) : '') +
        '<button class="lb-btn" onclick="Lobby.createRoom()"' + onDis + '>Créer une partie</button>' +
        '<div style="margin:18px 0 8px;color:var(--ink-light);font-size:0.85rem">ou rejoindre avec un code</div>' +
        '<input id="lb-join-code" class="lb-input code" maxlength="5" placeholder="CODE" autocomplete="off" autocapitalize="characters" inputmode="text"' + (offline ? ' disabled' : '') + '>' +
        '<button class="lb-btn ghost" onclick="Lobby.joinFromInput()"' + onDis + '>Rejoindre</button>' +
        (c.offline ? ('<div style="margin:18px 0 6px;color:var(--ink-light);font-size:0.85rem">ou sans connexion ✈️</div>' +
          (c.offline.solo ? '<button class="lb-btn ghost" onclick="Lobby.goOffline(\'solo\')">' + (c.offline.soloNoBots ? '⏱ Solo (chrono)' : '🤖 Solo (contre l\'ordi)') + '</button>' : '') +
          (c.offline.local ? '<button class="lb-btn ghost" onclick="Lobby.goOffline(\'local\')">🎲 Mode table (même appareil)</button>' : '')) : '') +
        (rules ? '<div class="lb-code-card" style="text-align:left;margin-top:24px"><div class="lb-code-label">Règles rapides</div><ul style="list-style:none;margin-top:6px;display:flex;flex-direction:column;gap:6px;font-size:0.86rem;color:var(--ink-light)">' + rules + '</ul></div>' : '') +
        '<a class="lb-link" href="/index.html">← Tous les jeux</a>' +
      '</div>';
    var inp = document.getElementById('lb-join-code');
    if (inp) {
      inp.addEventListener('input', function () { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') joinFromInput(); });
    }
  }

  function joinFromInput() {
    if (navigator.onLine === false) { lbToast('Hors-ligne — joue en Solo ✈️ ou Local 📱'); return; }
    var inp = document.getElementById('lb-join-code');
    var code = (inp && inp.value || '').trim().toUpperCase();
    if (code.length < CODE_LEN) { lbToast('Entre les 5 caractères du code'); return; }
    joinRoomByCode(code, false);
  }

  // ── Créer un salon ────────────────────────────────────────────────────────
  function createRoom(attempt) {
    attempt = attempt || 0;
    if (navigator.onLine === false) { lbToast('Hors-ligne — joue en Solo ✈️ ou Local 📱'); return; }
    var c = cfg();
    var code = genCode();
    setRoom(code);
    window.roomRef.transaction(function (cur) {
      if (cur) return; // code déjà pris (rarissime) → la transaction abandonne
      return { game: c.gameKey, status: 'waiting', host: window.myPid, createdAt: firebase.database.ServerValue.TIMESTAMP };
    }, function (err, committed) {
      if (err) { lbToast('Connexion impossible'); return; }
      if (!committed) {
        // Code déjà pris : on retente automatiquement avec un nouveau code.
        if (attempt < 5) { createRoom(attempt + 1); return; }
        lbToast('Réessaie'); return;
      }
      // refléter le code dans l'URL (lien partageable, survit au rafraîchissement)
      try { history.replaceState(null, '', location.pathname + '?room=' + code); } catch (e) {}
      ensureIdentityThenEnter();
    });
  }

  // ── Rejoindre un salon par code ───────────────────────────────────────────
  function joinRoomByCode(code, fromUrl) {
    db().ref(ROOT + '/rooms/' + code).once('value').then(function (snap) {
      var room = snap.val();
      // Sous-salon de SOIRÉE : l'URL porte &create=<jeu> — le premier arrivé crée
      // le salon (transaction : un seul gagne), les autres le rejoignent normalement.
      var wantCreate = null;
      try { wantCreate = new URLSearchParams(location.search).get('create'); } catch (e) {}
      if (!room && wantCreate && wantCreate === cfg().gameKey) {
        setRoom(code);
        window.roomRef.transaction(function (cur2) {
          if (cur2) return; // déjà créé par un autre joueur → on abandonne, puis on rejoint
          return { game: cfg().gameKey, status: 'waiting', host: window.myPid, createdAt: firebase.database.ServerValue.TIMESTAMP };
        }, function () { ensureIdentityThenEnter(); });
        return;
      }
      if (!room) { lbToast('Salon introuvable'); if (fromUrl) window.showScreen('s-home'); return; }
      // Mauvais jeu pour cette page → on redirige vers la bonne page de jeu.
      if (room.game && room.game !== cfg().gameKey) {
        location.href = '/games/' + room.game + '.html?room=' + code; return;
      }
      var players = room.players || {};
      // « déjà dedans » : présent dans players, OU membre de la manche en cours
      // (room.order) — couvre la reconnexion après une coupure qui aurait effacé
      // le nœud joueur (on peut alors revenir au lieu d'être exclu).
      var iAmIn = !!players[window.myPid] || (room.order || []).indexOf(window.myPid) >= 0;
      var onlineCount = Object.keys(players).filter(function (k) { return players[k].online; }).length;
      var max = cfg().maxPlayers || 8;
      // Partie déjà lancée et je n'en suis pas → on entre en SPECTATEUR (lecture
      // seule) au lieu de refuser : on regarde, et on rejoint à la prochaine manche.
      if (!iAmIn && room.status !== 'waiting') { startSpectate(code, fromUrl); return; }
      if (!iAmIn && onlineCount >= max) { lbToast('Salon complet'); if (fromUrl) window.showScreen('s-home'); return; }
      setRoom(code);
      if (!fromUrl) { try { history.replaceState(null, '', location.pathname + '?room=' + code); } catch (e) {} }
      ensureIdentityThenEnter();
    }).catch(function () { lbToast('Connexion impossible'); });
  }

  // ── Mode SPECTATEUR ────────────────────────────────────────────────────────
  // On écoute le salon SANS y écrire (pas de nœud joueur, pas de présence) : le
  // jeu se rend normalement, nos clics n'aboutissent pas (ce n'est jamais notre
  // tour). Un bandeau l'explique ; on peut réagir avec les émojis. Dès le retour
  // en salle d'attente, on devient un joueur normal (masterOnState).
  function startSpectate(code, fromUrl) {
    setRoom(code);
    window._roomEntered = true;
    window.isSpectator = true;
    if (!fromUrl) { try { history.replaceState(null, '', location.pathname + '?room=' + code); } catch (e) {} }
    showSpectatorBadge();
    if (!window.listenersOn) { window.roomRef.on('value', masterOnState); window.listenersOn = true; }
    armReactions();
    lbToast('Partie en cours — tu regardes en spectateur');
  }
  function showSpectatorBadge() {
    var b = document.getElementById('lb-spectator');
    if (!b) {
      b = document.createElement('div');
      b.id = 'lb-spectator'; b.className = 'lb-spectator';
      b.innerHTML = '👁 <b>Spectateur</b> — tu entreras à la prochaine partie';
      document.body.appendChild(b);
    }
    b.style.display = 'flex';
  }
  function removeSpectatorBadge() { var b = document.getElementById('lb-spectator'); if (b) b.style.display = 'none'; }

  // ── Identité (prénom + émoji) ──────────────────────────────────────────────
  function ensureIdentityThenEnter() {
    var id = getIdentity();
    if (id && id.name && id.emoji) { enterRoom(); }
    else renderIdentity();
  }

  function renderIdentity(forChange) {
    var host = document.getElementById('s-identity');
    if (!host) return;
    var id = getIdentity() || {};
    var players = (window.room && window.room.players) || {};
    var chosen = id.emoji || (window.Avatars && Avatars.firstFreeEmoji(players)) || '🦊';
    var grid = (window.Avatars ? Avatars.EMOJIS : []).map(function (e) {
      return '<button type="button" class="lb-emoji' + (e === chosen ? ' selected' : '') + '" data-emoji="' + e + '">' + e + '</button>';
    }).join('');
    host.innerHTML =
      '<div class="lb-wrap">' +
        '<h1 class="lb-title" style="font-size:clamp(1.6rem,6vw,2.2rem)">Qui es-tu ?</h1>' +
        '<p class="lb-sub">Choisis un émoji et entre ton prénom</p>' +
        '<div class="lb-emoji-grid" id="lb-emoji-grid">' + grid + '</div>' +
        '<input id="lb-name" class="lb-input" maxlength="14" placeholder="Ton prénom" autocomplete="off" value="' + esc(id.name || '') + '">' +
        '<button class="lb-btn" onclick="Lobby.submitIdentity()">C’est parti</button>' +
        (forChange ? '<button class="lb-link" onclick="Lobby.cancelChange()">Annuler</button>' : '') +
      '</div>';
    var g = document.getElementById('lb-emoji-grid');
    g.addEventListener('click', function (e) {
      var b = e.target.closest('.lb-emoji'); if (!b) return;
      g.querySelectorAll('.lb-emoji').forEach(function (x) { x.classList.remove('selected'); });
      b.classList.add('selected'); g._chosen = b.dataset.emoji;
    });
    g._chosen = chosen;
    var nm = document.getElementById('lb-name');
    nm.addEventListener('keydown', function (e) { if (e.key === 'Enter') submitIdentity(); });
    window.showScreen('s-identity');
    setTimeout(function () { nm.focus(); }, 120);
  }

  function submitIdentity() {
    var nm = document.getElementById('lb-name');
    var g = document.getElementById('lb-emoji-grid');
    var name = (nm && nm.value || '').trim();
    var emoji = (g && g._chosen) || '🦊';
    if (!name) { lbToast('Entre ton prénom'); nm && nm.focus(); return; }
    saveIdentity({ name: name, emoji: emoji });
    if (window._changingIdentity) {
      window._changingIdentity = false;
      // mettre à jour le joueur déjà présent dans le salon
      if (window.roomRef && window.myPid) window.roomRef.child('players/' + window.myPid).update({ name: name, emoji: emoji });
      window.showScreen('s-lobby');
    } else {
      enterRoom();
    }
  }

  // ── Garde « anti-fantôme » (salle d'attente SEULEMENT) ────────────────────
  // En attente : si on ferme l'onglet, notre nœud joueur disparaît (liste nette).
  // En PARTIE : surtout pas — le nœud joueur porte l'état du jeu (main, score…) ;
  // une coupure réseau le détruirait et exclurait le joueur définitivement. On
  // annule donc le remove() au démarrage, et presence.js se contente de basculer
  // online=false à la déconnexion. (cancel() annule aussi les onDisconnect des
  // chemins ENFANTS → on ré-arme celui de presence juste après.)
  var _ghostArmed = false;
  function armGhostGuard() {
    if (_ghostArmed || !window.roomRef || !window.myPid) return;
    try { window.roomRef.child('players/' + window.myPid).onDisconnect().remove(); _ghostArmed = true; } catch (e) {}
  }
  function disarmGhostGuard() {
    if (!_ghostArmed || !window.roomRef || !window.myPid) return;
    _ghostArmed = false;
    try {
      window.roomRef.child('players/' + window.myPid).onDisconnect().cancel();
      window.roomRef.child('players/' + window.myPid + '/online').onDisconnect().set(false);
    } catch (e) {}
  }

  // ── Entrer dans la salle d'attente ────────────────────────────────────────
  function enterRoom() {
    var c = cfg();
    var id = getIdentity();
    window._roomEntered = true;
    if (c.beforeJoin) try { c.beforeJoin(); } catch (e) {}
    window.roomRef.transaction(function (cur) {
      if (!cur) cur = { game: c.gameKey, status: 'waiting', host: window.myPid, createdAt: Date.now() };
      cur.players = cur.players || {};
      var mine = cur.players[window.myPid] || {};
      var seat = (mine.seat != null) ? mine.seat : Object.keys(cur.players).length;
      var color = mine.color || (window.Avatars ? Avatars.pickColor(cur.players) : 'var(--gold)');
      cur.players[window.myPid] = {
        name: id.name, emoji: id.emoji, color: color, seat: seat,
        online: true, ready: mine.ready || false,
        joinedAt: mine.joinedAt || Date.now()
      };
      return cur;
    }, function (err, committed, snap) {
      var status = (snap && snap.val() && snap.val().status) || 'waiting';
      // anti-fantôme : seulement tant qu'on ATTEND (voir armGhostGuard).
      if (status === 'waiting') armGhostGuard();
      if (window.GamePresence) GamePresence.start(window.roomRef, window.myPid);
      // Si la partie n'a pas (encore) commencé, on montre la salle d'attente ;
      // sinon on laisse le jeu router vers son écran de jeu (reconnexion en cours).
      if (status === 'waiting') window.showScreen('s-lobby');
      if (!window.listenersOn) { window.roomRef.on('value', masterOnState); window.listenersOn = true; }
      armReactions();
      if (c.afterJoin) try { c.afterJoin(); } catch (e) {}
    });
  }

  // ── Anti-rafale « heartbeat » ──────────────────────────────────────────────
  // presence.js rafraîchit players/*/ts toutes les 5 s PAR JOUEUR : chaque
  // écriture redéclenchait un re-render COMPLET du jeu chez tous les clients
  // (à 8 joueurs ≈ 1,6 re-render/s en continu). On calcule une signature de
  // l'état SANS les champs de présence (ts) : si seule la présence a bougé,
  // le jeu n'est re-rendu qu'au plus une fois toutes les 10 s — assez pour la
  // détection d'absence (seuil 20 s), sans jank ni bande passante inutile.
  var _stateSig = null, _lastGameRender = 0, TS_RENDER_MS = 10000;
  function shouldSkipGameRender(room) {
    var sig;
    try { sig = JSON.stringify(room, function (k, v) { return k === 'ts' ? undefined : v; }); }
    catch (e) { sig = null; }
    var now = Date.now();
    var tsOnly = sig !== null && sig === _stateSig;
    _stateSig = sig;
    if (tsOnly && (now - _lastGameRender) < TS_RENDER_MS) return true;
    _lastGameRender = now;
    return false;
  }

  // ── Handler central : route les écrans + relaie au jeu ────────────────────
  function masterOnState(snap) {
    var room = snap.val() || {};
    window.room = room;
    var status = room.status || 'waiting';
    var skipRender = shouldSkipGameRender(room);

    // Exclu par l'hôte : mon pid est marqué dans room.kicked et je ne suis plus
    // dans la liste → je quitte proprement (les vrais ordis n'ont pas de client).
    if (room.kicked && room.kicked[window.myPid] && room.host !== window.myPid && !window.isSpectator) {
      handleKicked();
      return;
    }

    // Mode SPECTATEUR : on regarde une partie en cours sans y participer. Dès
    // que le salon repasse en attente (rejouer), on devient un vrai joueur.
    if (window.isSpectator) {
      if (status === 'waiting') {
        window.isSpectator = false;
        removeSpectatorBadge();
        ensureIdentityThenEnter();
        return;
      }
      if (!skipRender && cfg().onState) try { cfg().onState(snap); } catch (e) { console.error(e); }
      try { refreshReactUI(room); } catch (e) {}
      try { updateTurnClock(room); } catch (e) {}
      return; // ni pilotage d'ordis, ni stats, ni bip de tour
    }

    maybeMigrateHost(room);

    // Je reviens alors qu'on m'a « remplacé par un ordi » (bandeau d'absence) :
    // je reprends la main — mon client retire le drapeau. Les vrais ordis
    // (bot_*) n'ont pas de client, ils ne passent jamais ici.
    if (room.players && room.players[window.myPid] && room.players[window.myPid].isBot) {
      try { window.roomRef.child('players/' + window.myPid + '/isBot').remove(); } catch (e) {}
    }

    if (status === 'waiting') {
      // En attente : la salle d'attente est gérée ici. On y revient si on était
      // sur l'écran de jeu (fin de partie) ou encore sur l'accueil (auto-join).
      armGhostGuard(); // retour au lobby (rejouer) → la garde anti-fantôme reprend
      if (isActive('s-playing') || isActive('s-home')) window.showScreen('s-lobby');
      if (isActive('s-lobby') && !skipRender) renderLobby(room);
      maybeAutoStart(room);
    } else {
      disarmGhostGuard(); // partie lancée : le nœud joueur ne doit plus s'effacer
    }
    // Dans tous les cas on laisse le jeu réagir (il gère son écran 's-playing') —
    // sauf si SEULE la présence (ts) a bougé depuis le dernier rendu (anti-rafale).
    if (!skipRender && cfg().onState) try { cfg().onState(snap); } catch (e) { console.error(e); }
    // Puis l'hôte fait jouer les ordis dont c'est le tour (no-op s'il n'y en a pas).
    try { driveBots(room); } catch (e) { console.error(e); }
    try { refreshBotSpeedUI(); } catch (e) {}
    try { refreshGameStatsUI(room); } catch (e) {}
    try { refreshReactUI(room); } catch (e) {}
    try { window.Lobby.turnAlertFor(room); } catch (e) {}
    try { playEndFx(room); } catch (e) {}
    try { recordStatsFor(room); } catch (e) {}
  }

  // ── Son + vibration de FIN DE PARTIE (en ligne) ────────────────────────────
  // Le mode hors-ligne le fait déjà (offline.js) ; ici on couvre les salons en
  // ligne : fanfare si j'ai gagné, descente sinon — une seule fois par partie.
  var _endFxDone = false;
  function playEndFx(room) {
    var ended = !!(room.winner || room.status === 'ended' || room.status === 'finished');
    if (!ended) { _endFxDone = false; hideSoireeBack(); return; }
    if (window._soireeCode) showSoireeBack(); // manche de Soirée finie → bouton retour
    if (_endFxDone) return;
    _endFxDone = true;
    recordWinHistory(room);
    if (!room.winner || !window.Sfx) return;
    if (room.winner === window.myPid) {
      Sfx.play('win');
      if (window.Fx) Fx.vib([60, 40, 120]);
    } else if (room.players && room.players[window.myPid]) {
      Sfx.play('lose');
    }
  }

  // ── Palmarès du SALON : l'hôte archive le vainqueur de chaque partie. La salle
  // d'attente affiche alors « dernières parties » + série en cours — le sel des
  // revanches entre copains. (Nom/émoji figés à l'écriture : robuste aux départs.)
  function recordWinHistory(room) {
    if (room.host !== window.myPid || isOfflineMode() || !window.roomRef) return;
    var w = room.winner || ((room.finishOrder || [])[0]) || null;
    if (!w || !room.players || !room.players[w]) return;
    var entry = { p: w, n: room.players[w].name || '?', e: room.players[w].emoji || '🏆', t: Date.now() };
    window.roomRef.child('winHistory').transaction(function (arr) {
      arr = arr || [];
      var last = arr[arr.length - 1];
      if (last && last.t && Date.now() - last.t < 4000) return; // double écriture (re-render) → abandon
      arr.push(entry);
      return arr.slice(-10);
    });
  }
  function winHistoryHTML(room) {
    var h = room.winHistory || [];
    if (!h.length) return '';
    var streak = 1;
    for (var i = h.length - 2; i >= 0 && h[i].p === h[h.length - 1].p; i--) streak++;
    var chips = h.slice(-5).map(function (x) {
      return '<span title="' + esc(x.n) + '" style="font-size:1.05rem">' + (x.e || '🏆') + '</span>';
    }).join('');
    return '<div style="margin:0 auto 14px;max-width:340px;background:var(--white);border-radius:14px;padding:8px 14px;box-shadow:var(--shadow);font-size:0.82rem;color:var(--ink-light)">' +
      '🏆 Dernières parties : ' + chips +
      (streak >= 2 ? '<div style="margin-top:2px;font-weight:800;color:var(--terracotta)">🔥 ' + esc(h[h.length - 1].n) + ' en a gagné ' + streak + ' d\'affilée !</div>'
        : '<div style="margin-top:2px">dernier vainqueur : <b>' + esc(h[h.length - 1].n) + '</b></div>') +
      '</div>';
  }

  // ── Manche de SOIRÉE (tournoi multi-jeux, voir games/soiree.html) ──────────
  // La page de jeu est ouverte avec ?soiree=CODE : à la fin de la manche, un
  // bouton ramène tout le monde au salon Soirée qui comptabilise les points.
  try { window._soireeCode = new URLSearchParams(location.search).get('soiree') || null; } catch (e) { window._soireeCode = null; }
  function showSoireeBack() {
    var b = document.getElementById('lb-soiree-back');
    if (!b) {
      b = document.createElement('button');
      b.id = 'lb-soiree-back'; b.className = 'lb-peek-btn';
      b.style.display = 'block'; b.style.bottom = '74px';
      b.textContent = '🎉 Retour à la Soirée — manche suivante';
      b.onclick = function () { location.href = '/games/soiree.html?room=' + encodeURIComponent(window._soireeCode); };
      document.body.appendChild(b);
    }
    b.style.display = 'block';
  }
  function hideSoireeBack() { var b = document.getElementById('lb-soiree-back'); if (b) b.style.display = 'none'; }

  // ── Stats par jeu (localStorage) : enregistrées une fois par partie terminée ──
  var _statsEndRecorded = false;
  function recordStatsFor(room) {
    if (!window.GameStats) return;
    if (!room.players || !room.players[window.myPid]) return; // spectateur : pas de stats
    var ended = room.status === 'ended' || room.status === 'finished' || !!room.winner;
    if (!ended) { _statsEndRecorded = false; return; }
    if (_statsEndRecorded) return;
    _statsEndRecorded = true;
    var me = room.players && room.players[window.myPid];
    GameStats.record(cfg().gameKey, { won: room.winner === window.myPid, timeMs: (me && me.finishedAt) || null });
  }
  function isActive(id) { var el = document.getElementById(id); return el && el.classList.contains('active'); }

  // ── Migration d'hôte ──────────────────────────────────────────────────────
  // Le champ `host` est figé à la création du salon. Si l'hôte se déconnecte, on
  // le réattribue au premier joueur encore en ligne (plus petit siège). Un seul
  // client — l'héritier désigné — réécrit, pour éviter les courses.
  function maybeMigrateHost(room) {
    var players = room.players || {};
    var host = room.host;
    if (host && players[host] && players[host].online) return; // hôte valide → rien à faire
    var online = Object.keys(players).map(function (k) { return Object.assign({ pid: k }, players[k]); })
      .filter(function (p) { return p.online; })
      .sort(function (a, b) { return (a.seat || 0) - (b.seat || 0); });
    if (!online.length) return;
    var heir = online[0].pid;
    if (heir !== window.myPid || !window.roomRef) return; // seul l'héritier écrit
    window.roomRef.child('host').transaction(function (cur) {
      var ps = (window.room && window.room.players) || {};
      if (cur && ps[cur] && ps[cur].online) return; // déjà repris/valide → on abandonne
      return heir;
    });
  }

  // Rappel des « Règles rapides » DANS la salle d'attente (repliable). Les
  // retardataires qui rejoignent par lien ne voient jamais l'écran d'accueil ;
  // ils ont donc les règles sous la main ici aussi.
  function rulesRecallHTML(c) {
    if (!c.rules || !c.rules.length) return '';
    var items = c.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
    return '<details class="lb-rules-recall"><summary>📖 Règles rapides</summary><ul>' + items + '</ul></details>';
  }

  // ── Rendu de la salle d'attente ───────────────────────────────────────────
  function renderLobby(room) {
    var host = document.getElementById('s-lobby');
    if (!host) return;
    var c = cfg();
    var players = window.Room.list();
    var min = c.minPlayers || 2;
    var onlineReady = players.filter(function (p) { return p.online && p.ready; }).length;
    var onlineCount = players.filter(function (p) { return p.online; }).length;
    var me = window.Room.me();
    var iReady = me && me.ready;

    var isHost = me && room.host === window.myPid;
    var rows = players.map(function (p) {
      var st = !p.online ? '<span class="lb-dot"></span>Hors ligne'
        : p.ready ? '<span class="lb-dot ready"></span>Prêt·e'
        : '<span class="lb-dot online"></span>Connecté·e';
      // L'hôte peut retirer un AUTRE joueur humain (petit ✕). Les ordis se gèrent
      // avec le compteur « Ordis » plus bas.
      var canKick = isHost && p.pid !== window.myPid && !p.isBot;
      return '<div class="lb-player">' + window.Room.avatarHTML(p.pid, 42) +
        '<span class="lb-player-name">' + esc(p.name) + (p.pid === window.myPid ? ' <span class="lb-player-tag">(toi)</span>' : '') + '</span>' +
        '<span class="lb-player-status">' + st + '</span>' +
        (canKick ? '<button class="lb-kick" title="Retirer ' + esc(p.name) + ' du salon" aria-label="Retirer ' + esc(p.name) + ' du salon" onclick="Lobby.kickPlayer(\'' + p.pid + '\')">✕</button>' : '') +
        '</div>';
    }).join('');

    var waitMsg = onlineCount < min
      ? ('En attente de joueurs… (' + onlineCount + '/' + min + ' minimum)')
      : (iReady ? 'En attente des autres joueurs…' : 'Clique sur « Prêt » quand tu es prêt·e');

    // Réglages spécifiques au jeu (ex. nombre de manches), insérés dans le salon.
    var extra = '';
    if (c.lobbyExtraHTML) { try { extra = c.lobbyExtraHTML(room) || ''; } catch (e) {} }
    // Réglages « ordis » (ajouter des bots + difficulté), pour les jeux qui les supportent.
    var botCtl = botControlsHTML(room) + turnClockControlsHTML(room);

    host.innerHTML =
      '<div class="lb-wrap">' +
        '<p class="lb-kicker">Salle d’attente</p>' +
        '<h1 class="lb-title" style="font-size:clamp(1.6rem,6vw,2.2rem)">' + esc(c.name || 'Jeu') + '</h1>' +
        '<div class="lb-code-card"><div class="lb-code-label">Code du salon</div><div class="lb-code">' + esc(window.roomCode || '') + '</div>' +
          '<div class="lb-code-actions"><button class="lb-btn small ghost" onclick="Lobby.showRoomQR()">📷 QR code</button><button class="lb-btn small ghost" onclick="Lobby.shareRoom()">Partager le lien</button></div></div>' +
        winHistoryHTML(room) +
        '<div class="lb-players">' + rows + '</div>' +
        botCtl +
        extra +
        '<div class="lb-wait-msg">' + esc(waitMsg) + '</div>' +
        '<button class="lb-btn" id="lb-ready-btn" onclick="Lobby.toggleReady()"' + (onlineCount < min ? ' disabled' : '') + '>' +
          (iReady ? 'Annuler' : 'Je suis prêt·e ✓') + '</button>' +
        // Hôte : « Lancer maintenant » quand le minimum est là mais que tout le
        // monde n'a pas encore cliqué Prêt (sinon le démarrage auto s'en charge).
        ((isHost && onlineCount >= min && onlineReady < onlineCount)
          ? '<button class="lb-btn ghost small" style="margin-top:10px" onclick="Lobby.forceStart()">▶ Lancer maintenant (' + onlineReady + '/' + onlineCount + ' prêts)</button>'
          : '') +
        rulesRecallHTML(c) +
        '<button class="lb-link" onclick="Lobby.changeIdentity()">Changer de nom / émoji</button>' +
        '<button class="lb-link" onclick="Lobby.leaveRoom()">Quitter le salon</button>' +
      '</div>';
  }

  function toggleReady() {
    var me = window.Room.me();
    if (!me) return;
    window.roomRef.child('players/' + window.myPid + '/ready').set(!me.ready);
  }

  // ── Ordis dans un salon EN LIGNE (ajout/retrait + difficulté) ─────────────
  // Visible seulement pour les jeux au tour par tour (cfg.bot). L'hôte ajoute des
  // ordis (joueurs synthétiques isBot) ; ils sont « prêts » d'office et c'est
  // l'hôte qui jouera leurs tours (voir driveBots). Aucun impact si on n'en ajoute pas.
  var BOT_EMOJIS = ['🤖', '👾', '🐲', '🦾', '🛸', '⚙️'];
  function splitPlayers(room) {
    var ps = (room && room.players) || {}, humans = [], bots = [];
    Object.keys(ps).forEach(function (k) { (ps[k].isBot ? bots : humans).push(Object.assign({ pid: k }, ps[k])); });
    return { humans: humans, bots: bots };
  }
  function botControlsHTML(room) {
    var c = cfg();
    if (!c.bot) return ''; // jeu sans ordi
    var max = c.maxPlayers || 8;
    var sp = splitPlayers(room);
    var maxBots = Math.max(0, max - sp.humans.length);
    var isHost = room.host === window.myPid;
    var curBots = sp.bots.length;
    var level = window.Bots.level(room);

    var countBtns = '';
    for (var n = 0; n <= maxBots; n++) {
      countBtns += '<button type="button" class="lb-set-btn' + (n === curBots ? ' active' : '') + '"' +
        (isHost ? ' onclick="Lobby.setBotCount(' + n + ')"' : ' disabled') + '>' + n + '</button>';
    }
    var diffBtns = window.Bots.LEVELS.map(function (lv) {
      return '<button type="button" class="lb-set-btn' + (lv === level ? ' active' : '') + '"' +
        (isHost ? ' onclick="Lobby.setDifficulty(\'' + lv + '\')"' : ' disabled') + '>' + window.Bots.LABELS[lv] + '</button>';
    }).join('');

    var speed = window.Bots.speed(room);
    var speedBtns = window.Bots.SPEEDS.map(function (sp2) {
      return '<button type="button" class="lb-set-btn' + (sp2 === speed ? ' active' : '') + '"' +
        (isHost ? ' onclick="Lobby.setBotSpeed(\'' + sp2 + '\')"' : ' disabled') + '>' + window.Bots.SPEED_LABELS[sp2] + '</button>';
    }).join('');

    var hint = isHost ? '' : '<div class="lb-set-hint">Réglé par l’hôte</div>';
    var showBotOpts = curBots > 0 || !isHost;
    return '<div class="lb-botset">' +
      '<div class="lb-set"><div class="lb-set-label">🤖 Ordis</div><div class="lb-set-row">' + countBtns + '</div></div>' +
      (showBotOpts ? '<div class="lb-set"><div class="lb-set-label">Niveau</div><div class="lb-set-row">' + diffBtns + '</div></div>' : '') +
      (showBotOpts ? '<div class="lb-set"><div class="lb-set-label">Vitesse des ordis</div><div class="lb-set-row">' + speedBtns + '</div></div>' : '') +
      hint + '</div>';
  }
  function setDifficulty(level) {
    if (window.Bots.LEVELS.indexOf(level) < 0) return;
    if (window.roomRef) window.roomRef.child('difficulty').set(level);
  }

  // ── Chrono de tour : réglage du SALON (hôte) ───────────────────────────────
  // Jeux au tour par tour en ligne. « Auto » = défaut adapté au jeu (voir
  // TURN_SECONDS_BY_GAME) ; « Off » (0) = personne n'est jamais pressé.
  var TURN_CHOICES = [
    { v: null, label: 'Auto' }, { v: 30, label: '30 s' }, { v: 60, label: '60 s' },
    { v: 90, label: '90 s' }, { v: 0, label: 'Off' }
  ];
  function turnClockControlsHTML(room) {
    var c = cfg();
    if (!c.bot) return ''; // même population que le chrono lui-même
    var isHost = room.host === window.myPid;
    var cur = (room.turnSeconds == null) ? null : +room.turnSeconds;
    var btns = TURN_CHOICES.map(function (ch) {
      var active = (ch.v === null) ? cur === null : cur === ch.v;
      return '<button type="button" class="lb-set-btn' + (active ? ' active' : '') + '"' +
        (isHost ? ' onclick="Lobby.setTurnSeconds(' + (ch.v === null ? 'null' : ch.v) + ')"' : ' disabled') + '>' + ch.label + '</button>';
    }).join('');
    return '<div class="lb-botset"><div class="lb-set"><div class="lb-set-label">⏱ Chrono de tour (en ligne)</div>' +
      '<div class="lb-set-row">' + btns + '</div></div></div>';
  }
  function setTurnSeconds(v) {
    if (!window.roomRef) return;
    if (v === null || v === undefined) window.roomRef.child('turnSeconds').remove();
    else window.roomRef.child('turnSeconds').set(Math.max(0, Math.min(300, +v || 0)));
  }
  function setBotSpeed(sp) {
    if (window.Bots.SPEEDS.indexOf(sp) < 0) return;
    window.Bots.setSpeedPref(sp);                 // préférence appareil (repli hors-ligne)
    if (window.roomRef) window.roomRef.child('botSpeed').set(sp);
  }

  // ── Contrôle de vitesse des ordis EN JEU (curseur flottant) ────────────────
  // Visible pendant la partie dès qu'il y a des ordis : un petit CURSEUR qu'on
  // glisse (Posée → Humaine → Vive → Rapide). Fonctionne en ligne (room.botSpeed)
  // et hors-ligne (préférence appareil + shim roomRef).
  function refreshBotSpeedUI() {
    var c = cfg(), room = window.room;
    var hasBots = !!(c.bot && room && room.players && Object.keys(room.players).some(function (k) { return room.players[k] && room.players[k].isBot; }));
    var playing = !!(room && room.status === 'playing' && !room.winner);
    var el = document.getElementById('lb-botspeed');
    if (!hasBots || !playing || !isActive('s-playing')) { if (el) el.style.display = 'none'; return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'lb-botspeed'; el.className = 'lb-botspeed';
      el.title = 'Vitesse des ordis (glisse le curseur)';
      el.innerHTML = '<span class="lb-botspeed-ic">🤖</span>' +
        '<input type="range" id="lb-botspeed-range" min="0" max="' + (window.Bots.SPEEDS.length - 1) + '" step="1" aria-label="Vitesse des ordis">' +
        '<span class="lb-botspeed-lbl" id="lb-botspeed-lbl"></span>';
      el.querySelector('#lb-botspeed-range').addEventListener('input', function () { onBotSpeedSlide(+this.value); });
    }
    // Emplacement : la RANGÉE des boutons d'en-tête (à côté de « 📊 ? ↻ »), pour
    // ne plus flotter par-dessus le jeu. Repli en pastille flottante si le jeu
    // n'a pas d'en-tête standard (pas de bouton « ? »).
    var rulesBtn = document.querySelector('#s-playing .game-rules-btn');
    var host = rulesBtn && rulesBtn.parentNode;
    if (host) {
      el.className = 'lb-botspeed lb-botspeed--docked';
      if (el.parentNode !== host) host.insertBefore(el, host.firstChild); // en tête de rangée
    } else {
      el.className = 'lb-botspeed';
      if (el.parentNode !== document.body) document.body.appendChild(el);
    }
    el.style.display = 'inline-flex';
    var rng = document.getElementById('lb-botspeed-range');
    if (document.activeElement !== rng) rng.value = window.Bots.SPEEDS.indexOf(window.Bots.speed(room)); // pas de saut pendant le glissé
    var lbl = document.getElementById('lb-botspeed-lbl'); if (lbl) lbl.textContent = window.Bots.SPEED_LABELS[window.Bots.speed(room)];
  }
  function onBotSpeedSlide(i) {
    var order = window.Bots.SPEEDS, sp = order[Math.max(0, Math.min(order.length - 1, i))];
    setBotSpeed(sp);
    var lbl = document.getElementById('lb-botspeed-lbl'); if (lbl) lbl.textContent = window.Bots.SPEED_LABELS[sp];
  }
  function cycleBotSpeed() { // compat : gardé au cas où appelé ailleurs
    var order = window.Bots.SPEEDS, cur = window.Bots.speed(window.room);
    onBotSpeedSlide((order.indexOf(cur) + 1) % order.length);
  }

  // ── Réactions emoji EN LIGNE (👏 😂 😮 …) ───────────────────────────────────
  // Pendant une partie en ligne : un petit bouton flottant ouvre une rangée
  // d'émojis ; toucher un émoji le fait FLOTTER sur l'écran de tous les joueurs
  // (et des spectateurs). Éphémère : écrit sous rooms/<code>/rx, l'émetteur
  // efface son nœud après quelques secondes — rien ne s'accumule dans la base.
  var REACT_EMOJIS = ['👏', '😂', '😮', '😭', '🔥', '❤️'];
  var _rxOn = false, _rxHandler = null, _rxLastSend = 0;
  function myName() {
    var p = window.Room && Room.me && Room.me();
    if (p && p.name) return p.name;
    var id = getIdentity();
    return (id && id.name) || 'Spectateur';
  }
  function armReactions() {
    if (_rxOn || !window.roomRef || isOfflineMode()) return;
    _rxOn = true;
    var born = Date.now();
    _rxHandler = function (snap) {
      var v = snap.val() || {};
      if (!v.e || REACT_EMOJIS.indexOf(v.e) < 0) return;
      if ((v.t || 0) < born - 15000) return; // réaction d'avant notre arrivée
      if (window.Fx) Fx.float(v.e, { name: v.n || '' });
      if (window.Sfx && v.n !== myName()) Sfx.play('flip');
    };
    try { window.roomRef.child('rx').on('child_added', _rxHandler); } catch (e) { _rxOn = false; }
  }
  function disarmReactions() {
    if (!_rxOn || !window.roomRef) { _rxOn = false; return; }
    try { window.roomRef.child('rx').off('child_added', _rxHandler); } catch (e) {}
    _rxOn = false; _rxHandler = null;
  }
  function sendReaction(emoji) {
    if (REACT_EMOJIS.indexOf(emoji) < 0 || !window.roomRef || isOfflineMode()) return;
    var now = Date.now();
    if (now - _rxLastSend < 700) return; // anti-rafale
    _rxLastSend = now;
    try {
      var ref = window.roomRef.child('rx').push({ e: emoji, n: myName(), t: now });
      setTimeout(function () { try { ref.remove(); } catch (e) {} }, 6000);
    } catch (e) {}
    var row = document.getElementById('lb-react-row');
    if (row) row.classList.remove('open');
  }
  // Bouton flottant + rangée d'émojis : visibles en partie EN LIGNE dès qu'il y a
  // au moins 2 humains dans le salon (spectateur compris — il peut réagir).
  function refreshReactUI(room) {
    room = room || window.room;
    var el = document.getElementById('lb-react');
    var playing = !!(room && room.status === 'playing');
    var humans = 0;
    if (room && room.players) Object.keys(room.players).forEach(function (k) { if (!room.players[k].isBot) humans++; });
    var show = playing && !isOfflineMode() && (humans >= 2 || window.isSpectator) && isActive('s-playing');
    if (!show) { if (el) el.style.display = 'none'; return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'lb-react'; el.className = 'lb-react';
      var btns = REACT_EMOJIS.map(function (e2) {
        return '<button type="button" class="lb-react-emo" onclick="Lobby.sendReaction(\'' + e2 + '\')">' + e2 + '</button>';
      }).join('');
      el.innerHTML = '<div class="lb-react-row" id="lb-react-row">' + btns + '</div>' +
        '<button type="button" class="lb-react-fab" title="Réagir" onclick="document.getElementById(\'lb-react-row\').classList.toggle(\'open\')">😊</button>';
      document.body.appendChild(el);
    }
    el.style.display = 'flex';
    armReactions();
  }

  // ── Stats de la partie EN COURS (bouton 📊 à côté de Règles/Rejouer) ────────
  // Bouton injecté automatiquement dans l'en-tête de chaque jeu (à côté du « ? »)
  // pendant la partie. Le contenu vient de cfg().stats(room) si le jeu en fournit,
  // sinon d'un résumé GÉNÉRIQUE (joueurs, tour, chrono, scores détectés).
  function refreshGameStatsUI(room) {
    room = room || window.room;
    var playing = !!(room && room.status === 'playing');
    var btn = document.getElementById('game-stats-btn');
    if (!playing || !isActive('s-playing')) { if (btn) btn.style.display = 'none'; return; }
    if (!btn) {
      var rulesBtn = document.querySelector('#s-playing .game-rules-btn');
      if (!rulesBtn || !rulesBtn.parentNode) return; // jeu sans en-tête standard : on s'abstient
      btn = document.createElement('button');
      btn.id = 'game-stats-btn'; btn.className = 'game-rules-btn game-stats-btn';
      btn.type = 'button'; btn.title = 'Statistiques de la partie'; btn.textContent = '📊';
      btn.addEventListener('click', openGameStats);
      rulesBtn.parentNode.insertBefore(btn, rulesBtn); // juste avant « ? »
    }
    btn.style.display = '';
  }
  function fmtDur(ms) {
    if (!ms || ms < 0) return '—';
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60); s %= 60;
    return m + ' min ' + (s < 10 ? '0' : '') + s + ' s';
  }
  function genericStats(room) {
    var order = room.order || Object.keys(room.players || {});
    var esc = window.esc || function (x) { return x; };
    var NICE = { score: 'Score', penalty: 'Pénalité', heads: '🐮 Têtes', cash: '💰 Argent', money: '💰 Argent', points: 'Points', pts: 'Points', wins: 'Victoires', chips: '🪙 Jetons', trains: '🚃 Wagons', total: 'Total', lives: '❤️ Vies', tricks: 'Plis' };
    var rows = order.map(function (pid) {
      var p = (room.players && room.players[pid]) || {};
      var nm = (window.Room && Room.name) ? Room.name(pid) : pid;
      var em = (window.Room && Room.emoji) ? Room.emoji(pid) : '👤';
      var stats = [];
      Object.keys(NICE).forEach(function (k) { if (typeof p[k] === 'number') stats.push(NICE[k] + ' : <b>' + p[k] + '</b>'); });
      if (Array.isArray(p.hand)) stats.push('Cartes en main : <b>' + p.hand.length + '</b>');
      var meta = (p.isBot ? ' <span style="opacity:.6">(ordi)</span>' : '') + ((room.turn && room.turn === pid) ? ' <span style="color:var(--terracotta)">● à jouer</span>' : '');
      return '<div style="display:flex;flex-direction:column;gap:2px;padding:7px 0;border-bottom:1px solid var(--gold-light)">' +
        '<div style="font-weight:800">' + em + ' ' + esc(nm) + meta + '</div>' +
        (stats.length ? '<div style="font-size:.82rem;color:var(--ink-light)">' + stats.join(' · ') + '</div>' : '') + '</div>';
    }).join('');
    var t0 = room.startedAt || room.startTime || room.createdAt || null;
    var meta = [];
    meta.push('Joueurs : <b>' + order.length + '</b>');
    if (t0) meta.push('Durée : <b>' + fmtDur(Date.now() - t0) + '</b>');
    if (room.round != null) meta.push('Manche : <b>' + room.round + '</b>');
    if (room.difficulty) meta.push('Niveau ordis : <b>' + (window.Bots.LABELS[room.difficulty] || room.difficulty) + '</b>');
    return '<div style="font-size:.85rem;color:var(--ink-light);margin-bottom:8px">' + meta.join(' · ') + '</div>' + rows;
  }
  function openGameStats() {
    var room = window.room; if (!room) return;
    var c = cfg(), html;
    try { html = (typeof c.stats === 'function') ? c.stats(room) : genericStats(room); }
    catch (e) { html = genericStats(room); }
    var modal = document.getElementById('game-stats-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'game-stats-modal'; modal.className = 'modal';
      modal.innerHTML = '<div class="modal-card" style="max-width:420px;width:100%;text-align:left">' +
        '<div class="modal-title" style="text-align:center">📊 Stats de la partie</div>' +
        '<div id="game-stats-body" style="max-height:60vh;overflow:auto"></div>' +
        '<button class="btn-primary" style="width:auto;padding:.6rem 1.4rem;margin:14px auto 0;display:block" onclick="document.getElementById(\'game-stats-modal\').classList.remove(\'active\')">Fermer</button>' +
        '</div>';
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('active'); });
      document.body.appendChild(modal);
    }
    document.getElementById('game-stats-body').innerHTML = html;
    modal.classList.add('active');
  }
  function setBotCount(n) {
    var c = cfg(), max = c.maxPlayers || 8;
    window.roomRef.transaction(function (cur) {
      if (!cur || cur.status !== 'waiting') return cur;
      if (cur.host !== window.myPid) return cur; // seul l'hôte gère les ordis
      cur.players = cur.players || {};
      var humans = [], bots = [];
      Object.keys(cur.players).forEach(function (k) { (cur.players[k].isBot ? bots : humans).push(k); });
      var want = Math.max(0, Math.min(n, max - humans.length));
      bots.sort(function (a, b) { return (cur.players[a].seat || 0) - (cur.players[b].seat || 0); });
      // Retirer le surplus (sièges les plus hauts d'abord).
      while (bots.length > want) { delete cur.players[bots.pop()]; }
      // Ajouter ce qu'il manque.
      var seat = Object.keys(cur.players).reduce(function (m, k) { return Math.max(m, cur.players[k].seat || 0); }, -1);
      var idx = 1;
      while (bots.length < want) {
        while (cur.players['bot_' + idx]) idx++;
        var pid = 'bot_' + idx;
        seat += 1;
        var color = (window.Avatars ? Avatars.pickColor(cur.players) : 'var(--gold)');
        cur.players[pid] = {
          name: 'Ordi ' + idx, emoji: BOT_EMOJIS[(idx - 1) % BOT_EMOJIS.length], color: color,
          seat: seat, online: true, ready: true, isBot: true, joinedAt: Date.now()
        };
        bots.push(pid); idx++;
      }
      if (cur.difficulty == null && want > 0) cur.difficulty = 'normal';
      return cur;
    });
  }

  // ── Pilote des ordis (salon EN LIGNE) ─────────────────────────────────────
  // Seul l'hôte exécute les tours des ordis : il appelle cfg.bot() avec l'identité
  // de l'ordi le temps de l'action (les fonctions de jeu lisent window.myPid).
  // Idempotent et sans risque : un coup avorté (re-run de transaction) est un
  // no-op rejoué au tour suivant ; aucun bot ajouté ⇒ ce code ne fait rien.
  var botDrive = { sig: null, t: 0 };
  function botActivePid(room) {
    var c = cfg();
    if (c.offlineTurn) { try { return c.offlineTurn(room); } catch (e) { return room.turn; } }
    return room.turn;
  }
  function driveBots(room) {
    var c = cfg();
    if (!c.bot || !room || room.status !== 'playing') return;
    if (room.winner || room.status === 'ended' || room.status === 'finished') return;
    if (room.host !== window.myPid) return; // seul l'hôte pilote
    var pid = botActivePid(room);
    var p = pid && room.players && room.players[pid];
    if (!p || !p.isBot) return;
    var sig = pid + '|' + (room.turn || '') + '|' + (room.phase || '') + '|' + (room.status || '');
    var now = Date.now();
    if (sig === botDrive.sig && (now - botDrive.t) < 6000) return; // anti-rafale / déjà programmé
    botDrive = { sig: sig, t: now };
    setTimeout(function () {
      var r = window.room;
      if (!r || r.host !== window.myPid || r.status !== 'playing' || r.winner) return;
      var a = botActivePid(r), pp = a && r.players && r.players[a];
      if (!pp || !pp.isBot) return;
      var saved = window.myPid;
      window.myPid = a;
      try { c.bot(JSON.parse(JSON.stringify(r)), a); }
      catch (e) { console.error('bot', e); }
      finally { window.myPid = saved; }
    }, window.Bots.speedDelay(room));
  }

  // ── Démarrage automatique quand tout le monde est prêt ────────────────────
  function maybeAutoStart(room) {
    var c = cfg();
    var min = c.minPlayers || 2;
    var players = room.players || {};
    var online = Object.keys(players).map(function (k) { return Object.assign({ pid: k }, players[k]); })
      .filter(function (p) { return p.online; });
    if (online.length < min) return;
    if (!online.every(function (p) { return p.ready; })) return;

    window.roomRef.transaction(function (cur) {
      if (!cur || cur.status !== 'waiting' || !cur.players) return cur;
      var on = Object.keys(cur.players).map(function (k) { return Object.assign({ pid: k }, cur.players[k]); })
        .filter(function (p) { return p.online; });
      if (on.length < min) return cur;
      if (!on.every(function (p) { return p.ready; })) return cur;
      on.sort(function (a, b) { return (a.seat || 0) - (b.seat || 0); });
      // pids participant à la manche, dans l'ordre des tours
      cur.order = on.map(function (p) { return p.pid; });
      // Membres de la manche (map pid → true) : les règles Firebase s'en
      // servent pour autoriser l'écriture aux seuls joueurs, y compris en
      // reconnexion si le nœud players/<pid> a disparu entre-temps.
      cur.members = {};
      on.forEach(function (p) { cur.members[p.pid] = true; });
      cur.status = 'playing';
      on.forEach(function (p) { cur.players[p.pid].ready = false; });
      // état initial fourni par le jeu
      if (c.onStart) {
        var extra = c.onStart(on, cur);
        if (extra) for (var k in extra) if (extra.hasOwnProperty(k)) cur[k] = extra[k];
      }
      return cur;
    });
  }

  // ── « Lancer maintenant » (hôte) ──────────────────────────────────────────
  // Démarre la partie sans attendre que TOUT le monde ait cliqué « Prêt » (utile
  // quand un copain traîne / est AFK). Même logique que maybeAutoStart, sans la
  // condition « tous prêts ». Le minimum de joueurs reste requis.
  function forceStart() {
    var c = cfg(), min = c.minPlayers || 2;
    if (!window.roomRef) return;
    window.roomRef.transaction(function (cur) {
      if (!cur || cur.status !== 'waiting' || !cur.players) return cur;
      if (cur.host !== window.myPid) return cur;            // seul l'hôte force
      var on = Object.keys(cur.players).map(function (k) { return Object.assign({ pid: k }, cur.players[k]); })
        .filter(function (p) { return p.online; });
      if (on.length < min) return cur;                       // minimum toujours requis
      on.sort(function (a, b) { return (a.seat || 0) - (b.seat || 0); });
      cur.order = on.map(function (p) { return p.pid; });
      // Membres de la manche : voir maybeAutoStart (règles Firebase).
      cur.members = {};
      on.forEach(function (p) { cur.members[p.pid] = true; });
      cur.status = 'playing';
      on.forEach(function (p) { cur.players[p.pid].ready = false; });
      if (c.onStart) {
        var extra = c.onStart(on, cur);
        if (extra) for (var k in extra) if (extra.hasOwnProperty(k)) cur[k] = extra[k];
      }
      return cur;
    });
  }

  // ── Exclure un joueur (hôte) ──────────────────────────────────────────────
  // Retire un joueur du salon. Pour un HUMAIN, on pose aussi un drapeau
  // rooms/<code>/kicked/<pid> : son client le détecte (masterOnState) et quitte —
  // et il ne peut pas se rajouter en boucle depuis le même appareil. Pour un ordi,
  // simple retrait (ils sont pilotés par l'hôte, aucun client à prévenir).
  function kickPlayer(pid) {
    if (!window.roomRef || !pid) return;
    var room = window.room || {};
    if (room.host !== window.myPid || pid === window.myPid) return; // hôte, pas soi-même
    var p = room.players && room.players[pid];
    if (!p) return;
    if (p.isBot) { window.roomRef.child('players/' + pid).remove(); return; }
    window.roomRef.child('kicked/' + pid).set(Date.now());
    window.roomRef.child('players/' + pid).remove();
    lbToast(esc(p.name) + ' a été retiré du salon');
  }
  // Côté joueur exclu : on coupe l'écoute et on rentre à l'accueil.
  function handleKicked() {
    if (window.listenersOn) { try { window.roomRef.off('value', masterOnState); } catch (e) {} window.listenersOn = false; }
    try { disarmReactions(); } catch (e) {}
    if (window.GamePresence) try { GamePresence.stop(); } catch (e) {}
    try { lbToast('Tu as été retiré du salon par l’hôte'); } catch (e) {}
    setTimeout(function () { location.href = '/index.html'; }, 1500);
  }

  // ── Retour à la salle d'attente (rejouer) — appelé par les jeux ───────────
  // keep : tableau de clés de players/<pid> à conserver (ex. ['wins','score']).
  function resetToLobby(keep) {
    keep = keep || [];
    window.roomRef.transaction(function (cur) {
      if (!cur) return cur;
      cur.status = 'waiting';
      cur.order = null;
      var ps = cur.players || {};
      Object.keys(ps).forEach(function (k) {
        // Le remplacement « humain absent → ordi » ne vaut que pour la manche :
        // au retour au salon, seuls les VRAIS ordis (bot_*) gardent le drapeau.
        var isBot = !!ps[k].isBot && /^bot_/.test(k);
        // on ne garde de l'ancien que name/emoji/color/seat/online/ts + les clés demandées.
        // Les ordis restent « prêts » (l'hôte les pilote) pour ne pas bloquer le redémarrage.
        var base = { name: ps[k].name, emoji: ps[k].emoji, color: ps[k].color, seat: ps[k].seat,
          online: isBot ? true : ps[k].online, ts: ps[k].ts, ready: isBot, joinedAt: ps[k].joinedAt };
        if (isBot) base.isBot = true;
        keep.forEach(function (kk) { if (ps[k][kk] !== undefined) base[kk] = ps[k][kk]; });
        ps[k] = base;
      });
      return cur;
    });
  }

  // ── Partage ────────────────────────────────────────────────────────────────
  function shareRoom() {
    var url = location.origin + location.pathname + '?room=' + window.roomCode;
    var data = { title: cfg().name || 'Jeu', text: 'Rejoins ma partie ! Code : ' + window.roomCode, url: url };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) { navigator.clipboard.writeText(url).then(function () { lbToast('Lien copié !'); }, function () { lbToast(url); }); return; }
    lbToast(url);
  }

  // ── QR code du salon (scanner pour rejoindre, 100 % hors-ligne) ───────────
  // L'encodeur (qrcode.js) est chargé À LA DEMANDE (léger, rarement utilisé) et
  // précaché par le service worker → marche aussi sans réseau. Le QR encode le
  // lien du salon : les copains le scannent pour rejoindre sans taper le code.
  function ensureQR(cb) {
    if (window.QR) return cb();
    var s = document.createElement('script');
    s.src = '/qrcode.js';
    s.onload = function () { cb(); };
    s.onerror = function () { lbToast('QR indisponible'); };
    document.head.appendChild(s);
  }
  function showRoomQR() {
    if (!window.roomCode) return;
    var url = location.origin + location.pathname + '?room=' + window.roomCode;
    ensureQR(function () {
      var modal = document.getElementById('lb-qr-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'lb-qr-modal'; modal.className = 'lb-modal';
        modal.innerHTML = '<div class="lb-qr-card">' +
          '<div class="lb-qr-title">Scanne pour rejoindre</div>' +
          '<div class="lb-qr-img" id="lb-qr-img"></div>' +
          '<div class="lb-qr-code" id="lb-qr-code"></div>' +
          '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
            '<button class="lb-btn small ghost" onclick="Lobby.shareRoom()">Partager le lien</button>' +
            '<button class="lb-btn small" onclick="closeModal(\'lb-qr-modal\')">Fermer</button></div>' +
          '</div>';
        modal.addEventListener('click', function (e) { if (e.target === modal) closeModal('lb-qr-modal'); });
        document.body.appendChild(modal);
      }
      try { document.getElementById('lb-qr-img').innerHTML = QR.svg(url, { ecl: 'M', border: 3 }); }
      catch (e) { lbToast('QR indisponible'); return; }
      document.getElementById('lb-qr-code').textContent = window.roomCode;
      openModal('lb-qr-modal');
    });
  }

  // ── Changer d'identité / quitter ──────────────────────────────────────────
  function changeIdentity() { window._changingIdentity = true; renderIdentity(true); }
  function cancelChange() { window._changingIdentity = false; window.showScreen('s-lobby'); }

  // Bascule vers un mode hors-ligne (solo / local) — voir offline.js.
  function goOffline(m) { location.href = location.pathname + '?mode=' + m; }
  function goDaily() { location.href = location.pathname + '?mode=solo&daily=1'; }

  // ── « Revoir le plateau » (après une fin de partie) ───────────────────────
  // Affiche l'écran de jeu (le plateau/la main reste rendu derrière) et propose un
  // bouton flottant pour revenir à l'écran de résultats. Partagé par tous les jeux :
  //   Lobby.peekBoard(function () { showScreen('s-results'); render(...); })
  function peekBoard(restore) {
    window.showScreen('s-playing');
    var b = document.getElementById('lb-peek');
    if (!b) {
      b = document.createElement('button'); b.id = 'lb-peek'; b.className = 'lb-peek-btn';
      document.body.appendChild(b);
    }
    b.textContent = '↩ Revenir aux résultats';
    b.onclick = function () { b.style.display = 'none'; try { restore && restore(); } catch (e) {} };
    b.style.display = 'block';
  }
  function hidePeek() { var b = document.getElementById('lb-peek'); if (b) b.style.display = 'none'; }

  // ── Nettoyage TTL des vieux salons : RETIRÉ côté client ───────────────────
  // Lister games/rooms pour balayer les salons abandonnés exigerait une
  // lecture/écriture au niveau parent dans les règles Firebase, donc la
  // possibilité pour toute session anonyme d'énumérer et de supprimer les
  // salons des autres. Les règles ne donnent plus accès qu'à un salon précis
  // (via son code) et à ses seuls joueurs. Les salons vides sont supprimés au
  // départ du dernier joueur (leaveRoom, reaper de presence.js) ; les
  // coquilles abandonnées se nettoient dans la console Firebase.
  // Fonction conservée en no-op pour ne pas casser d'éventuels appels.
  function sweepOldRooms() {}

  function leaveRoom() {
    var c = cfg();
    if (window.roomRef && window.myPid) {
      _ghostArmed = false;
      try { window.roomRef.child('players/' + window.myPid).onDisconnect().cancel(); } catch (e) {}
      // On se retire ; si on était le dernier, le salon est supprimé (pas de
      // coquille vide qui traîne dans la base).
      window.roomRef.transaction(function (cur) {
        if (!cur) return cur;
        if (cur.players) delete cur.players[window.myPid];
        var rest = cur.players ? Object.keys(cur.players) : [];
        // salon vide, ou ne contenant plus que des ordis → supprimé (pas de coquille).
        if (!rest.length || rest.every(function (k) { return cur.players[k].isBot; })) return null;
        return cur;
      });
    }
    if (window.listenersOn) { window.roomRef.off('value', masterOnState); window.listenersOn = false; }
    disarmReactions();
    if (window.GamePresence) GamePresence.stop();
    if (c.onLeave) try { c.onLeave(); } catch (e) {}
    location.href = '/index.html';
  }

  // ── Gestion d'un joueur absent en cours de partie (helpers d'UI partagés) ──
  // Un jeu au tour par tour appelle, depuis son onState :
  //   Lobby.absentBanner(holderOuNull, onSkip)
  // où holder = le joueur dont c'est le tour s'il est absent (sinon null), et
  // onSkip = la transaction (propre au jeu) qui fait avancer le tour.
  function isOffline(state, pid) {
    var p = (state && state.players && state.players[pid]);
    if (!p) return false;
    if (p.online === false) return true;            // déconnexion propre (onDisconnect)
    if (p.online && p.ts) return (Date.now() - p.ts) > 20000; // en ligne mais ts périmé (perte réseau)
    return false; // en ligne sans ts (mode hors-ligne : pas de heartbeat) → présent
  }
  function absentBanner(holder, onSkip) {
    var el = document.getElementById('lb-absent');
    // Un joueur déjà remplacé par un ordi n'est plus « absent » : l'hôte joue
    // pour lui (driveBots) — le bandeau n'a plus lieu d'être.
    var hp = holder && window.room && window.room.players && window.room.players[holder];
    if (!holder || (hp && hp.isBot)) { if (el) el.classList.remove('show'); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'lb-absent'; el.className = 'lb-absent';
      el.innerHTML = '<span class="lb-absent-txt"></span>' +
        '<button class="lb-absent-btn" type="button">Passer son tour</button>' +
        '<button class="lb-absent-btn lb-absent-bot" type="button" title="Un ordi joue à sa place jusqu\'à son retour">🤖 Remplacer</button>';
      document.body.appendChild(el);
    }
    var name = (window.Room && Room.name) ? Room.name(holder) : holder;
    el.querySelector('.lb-absent-txt').textContent = '⏳ ' + name + ' semble absent·e';
    el.querySelector('.lb-absent-btn').onclick = function () { el.classList.remove('show'); try { onSkip && onSkip(); } catch (e) {} };
    // « Remplacer par un ordi » : seulement si le jeu a une IA (cfg.bot). L'ordi
    // joue TOUS ses tours suivants ; s'il revient, son client retire le drapeau
    // (voir masterOnState) et il reprend la main.
    var botBtn = el.querySelector('.lb-absent-bot');
    if (botBtn) {
      botBtn.style.display = cfg().bot ? '' : 'none';
      botBtn.onclick = function () {
        el.classList.remove('show');
        if (window.roomRef) window.roomRef.child('players/' + holder + '/isBot').set(true);
      };
    }
    el.classList.add('show');
  }

  // ── API publique appelée par les onclick injectés et par les jeux ─────────
  // FUSION (surtout pas d'écrasement) : window.Lobby porte déjà toggleSound,
  // soundOn et turnAlertFor, posés plus haut — un objet littéral les perdrait
  // (bip de tour, chrono et coup automatique sur timeout morts en silence).
  Object.assign(window.Lobby, {
    createRoom: createRoom,
    joinRoomByCode: joinRoomByCode,
    joinFromInput: joinFromInput,
    submitIdentity: submitIdentity,
    toggleReady: toggleReady,
    forceStart: forceStart,
    kickPlayer: kickPlayer,
    setBotCount: setBotCount,
    setDifficulty: setDifficulty,
    setBotSpeed: setBotSpeed,
    setTurnSeconds: setTurnSeconds,
    sendReaction: sendReaction,
    refreshBotSpeedUI: refreshBotSpeedUI,
    refreshGameStatsUI: refreshGameStatsUI,
    shareRoom: shareRoom,
    showRoomQR: showRoomQR,
    changeIdentity: changeIdentity,
    cancelChange: cancelChange,
    leaveRoom: leaveRoom,
    resetToLobby: resetToLobby,
    goOffline: goOffline,
    goDaily: goDaily,
    peekBoard: peekBoard,
    hidePeek: hidePeek,
    sweepOldRooms: sweepOldRooms,
    isOffline: isOffline,
    absentBanner: absentBanner
  });
})();
;

// ════════════════════ offline.js ════════════════════
/*
  offline.js — Moteur HORS-LIGNE (solo contre l'ordi + local « passe l'appareil »).

  Activé uniquement si l'URL contient ?mode=solo ou ?mode=local. Dans ce cas, il
  REMPLACE Firebase + le salon en ligne par un moteur 100 % en mémoire, et rejoue
  la logique EXISTANTE de chaque jeu (mêmes onStart/onState, mêmes transactions)
  — donc aucune règle n'est dupliquée ni divergente.

  Il ne fonctionne que pour les jeux AU TOUR PAR TOUR (un champ `turn` = joueur
  actif). Un jeu déclare son support via GameRoom({ offline:{solo,local}, bot }).
   • solo  : 1 humain + des ordis. À chaque tour d'ordi, on appelle cfg.bot().
   • local : plusieurs humains sur un appareil ; on bascule l'identité (myPid) sur
     le joueur actif et on affiche un écran « passe l'appareil ».

  Réutilise tels quels les utilitaires déjà fournis par lobby.js : window.Room,
  showScreen, openModal, closeModal, lbToast.
*/
(function () {
  var params = new URLSearchParams(location.search);
  var mode = params.get('mode');
  if (mode !== 'solo' && mode !== 'local') return; // mode EN LIGNE → on ne touche à rien
  var daily = params.get('daily') === '1' && mode === 'solo'; // Défi du jour (voir daily.js)
  var dailyRecorded = false, endFx = false; // endFx : son/confetti de fin joués une seule fois

  // ── firebase factice (au cas où le SDK n'a pas pu se charger, ex. en avion) ──
  if (typeof window.firebase === 'undefined') {
    window.firebase = { apps: [], initializeApp: function () {}, database: function () { return {}; } };
  }
  if (typeof window.firebase.database !== 'function') window.firebase.database = function () { return {}; };
  window.firebase.database.ServerValue = window.firebase.database.ServerValue || { TIMESTAMP: Date.now() };

  // ── état du moteur ──────────────────────────────────────────────────────────
  var cfg = null, room = null, players = [], totalPlayers = 2;
  var humanPids = [], humanPid = null, lastTurnShown = null;
  var offlineDifficulty = 'normal';
  var offlineExtraOpts = {}; // réglages propres au jeu choisis à l'écran de réglages (ex. { size: 6 })
  var statsRecorded = false; // stats par jeu : un seul enregistrement par partie
  var BOT_DELAY = 650;
  // ── Mode TABLE (local) : l'appareil est posé au milieu, tout le monde joue dessus ──
  window.OFFLINE_MODE = mode;         // 'solo' | 'local' — lisible par les jeux
  var tableHumans = 2;                // nombre d'humains autour de la table
  var faceToFace = false;             // 2 joueurs assis face à face → l'écran pivote à chaque tour
  var lastHuman = null;               // dernier humain à avoir eu l'écran (évite un « passe l'appareil » inutile)
  var TABLE_KEY = 'games.table.v1';
  function loadTable() { try { return JSON.parse(localStorage.getItem(TABLE_KEY)) || {}; } catch (e) { return {}; } }
  function saveTable(t) { try { localStorage.setItem(TABLE_KEY, JSON.stringify(t)); } catch (e) {} }
  function isOpenGame() { return !!(cfg && cfg.offline && cfg.offline.open); }

  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function snap() { var r = clone(room); return { val: function () { return r; } }; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function isBot(pid) { return !!(room && room.players[pid] && room.players[pid].isBot); }
  function ended() { return !!(room && (room.winner || room.status === 'ended' || room.status === 'finished')); }

  // ── Accès par chemin sur l'objet `room` en mémoire ──────────────────────────
  function getPath(parts) { var o = room; for (var i = 0; i < parts.length; i++) { if (o == null) return undefined; o = o[parts[i]]; } return o; }
  function setPath(parts, v) { var o = room; for (var i = 0; i < parts.length - 1; i++) { var k = parts[i]; if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; } o[parts[parts.length - 1]] = v; }
  function delPath(parts) { var o = room; for (var i = 0; i < parts.length - 1; i++) { if (o == null) return; o = o[parts[i]]; } if (o) delete o[parts[parts.length - 1]]; }
  var noDisc = { set: function () {}, remove: function () {}, cancel: function () {} };

  // ── ref enfant (set/update/remove/transaction/once) sur un chemin ───────────
  function childRef(parts) {
    return {
      set: function (v, cb) { setPath(parts, clone(v)); window.room = room; if (cb) cb(null); afterChange(); },
      update: function (obj, cb) { for (var k in obj) if (obj.hasOwnProperty(k)) setPath(parts.concat(String(k).split('/')), clone(obj[k])); window.room = room; if (cb) cb(null); afterChange(); },
      remove: function (cb) { delPath(parts); window.room = room; if (cb) cb(null); afterChange(); },
      transaction: function (fn, cb) { var res = fn(clone(getPath(parts))); if (res === undefined || res === null) { if (cb) cb(null, false); return; } setPath(parts, res); window.room = room; if (cb) cb(null, true); afterChange(); },
      child: function (sub) { return childRef(parts.concat(String(sub).split('/'))); },
      onDisconnect: function () { return noDisc; },
      on: function () {}, off: function () {},
      // Signature Firebase : once('value', cb) — on tolère aussi once(cb).
      once: function (ev, cb) {
        var f = (typeof ev === 'function') ? ev : cb;
        var s = { val: function () { return clone(getPath(parts)); } };
        if (typeof f === 'function') f(s);
        return Promise.resolve(s);
      }
    };
  }

  // ── roomRef factice (transaction + child) ────────────────────────────────────
  window.roomRef = window.gameRef = {
    transaction: function (fn, cb) {
      var res = fn(clone(room));
      if (res === undefined || res === null) { if (cb) cb(null, false, snap()); return; }
      room = res; window.room = room;
      if (cb) cb(null, true, snap());
      afterChange();
    },
    child: function (path) { return childRef(String(path).split('/')); },
    onDisconnect: function () { return noDisc; },
    on: function () {}, off: function () {},
    // Signature Firebase : once('value', cb) — on tolère aussi once(cb).
    once: function (ev, cb) { var f = (typeof ev === 'function') ? ev : cb; if (typeof f === 'function') f(snap()); return Promise.resolve(snap()); }
  };

  // ── Lobby factice ────────────────────────────────────────────────────────────
  window.Lobby = window.Lobby || {};
  window.Lobby.resetToLobby = function (keep) { replay(keep || []); };
  window.Lobby.createRoom = function () {};
  window.Lobby.joinFromInput = function () {};

  // ── GameRoom : on intercepte l'enregistrement du jeu ─────────────────────────
  window.GameRoom = function (c) {
    cfg = c || {};
    // Les helpers PARTAGÉS de lobby.js (pastille vitesse des ordis, stats en jeu…)
    // lisent la config via window.ROOM : on la renseigne aussi hors-ligne, sinon
    // ils croient que le jeu n'a pas d'ordis et ne s'affichent jamais.
    window.ROOM = cfg;
    window.myPid = null;
    injectStyles();
    // Défi du jour : on saute l'écran de réglages et on démarre la grille du jour.
    var enter = (daily && (cfg.offline || {}).daily && window.Daily) ? startDaily : renderSetup;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enter, { once: true });
    else enter();
  };

  // ── Défi du jour (solo) : graine + difficulté imposées par la DATE ───────────
  function startDaily() {
    var off = cfg.offline || {};
    if (!off.solo || !cfg.bot) { renderSetup(); return; } // repli si le solo n'est pas géré
    // Graine fixée au jour : onStart appelle Puzzle.seed() → on lui rend la graine du jour.
    if (window.Puzzle) { var ds = Daily.seed(cfg.gameKey); Puzzle.seed = function () { return ds; }; }
    offlineDifficulty = Daily.level();
    totalPlayers = 1;
    startGame(null);
  }
  function fmtDur(ms) { return window.Puzzle ? Puzzle.fmtTime(ms) : Math.max(0, Math.round(ms / 1000)) + 's'; }
  function recordDaily() {
    if (!window.Daily || dailyRecorded) return;
    var me = room.players[humanPid], won = room.winner === humanPid;
    if (!won) { showDailyShare(false, 0, Daily.stateOf(cfg.gameKey)); return; } // raté → propose de réessayer
    dailyRecorded = true;
    var t = (me && me.finishedAt) || (room.startedAt ? Date.now() - room.startedAt : 0);
    showDailyShare(true, t, Daily.record(cfg.gameKey, t));
  }
  function dailyShareText(t) {
    var d = Daily.today(), name = cfg.name || cfg.gameKey;
    return name + ' — défi du ' + d.label + ' (' + Daily.levelLabel() + ')\n✅ résolu en ' + fmtDur(t) +
      '\n' + location.origin + location.pathname;
  }
  function showDailyShare(won, t, st) {
    var old = document.getElementById('off-daily'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'off-daily';
    box.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:3000;background:var(--white);border:1.5px solid var(--gold);border-radius:18px;box-shadow:var(--shadow-hover);padding:14px 18px;max-width:340px;width:calc(100% - 28px);text-align:center;font-family:DM Sans,sans-serif';
    if (won) {
      box.innerHTML = '<div style="font-weight:800;color:var(--terracotta)">🗓️ Défi du jour réussi !</div>' +
        '<div style="margin:6px 0;font-size:.9rem">⏱ ' + esc(fmtDur(t)) + (st.streak ? ' · série ' + st.streak + ' 🔥' : '') + '</div>' +
        '<button id="off-daily-share" style="border:none;border-radius:30px;padding:.55rem 1.4rem;font-weight:800;cursor:pointer;background:linear-gradient(135deg,var(--terracotta),var(--gold));color:#fff">📤 Partager</button>';
      box.querySelector('#off-daily-share').onclick = function () { var r = Daily.share(dailyShareText(t)); if (window.lbToast) lbToast(r === 'copy' ? 'Résultat copié !' : r === 'share' ? '' : dailyShareText(t)); };
    } else {
      box.innerHTML = '<div style="font-weight:800;color:var(--terracotta)">🗓️ Défi du jour</div>' +
        '<div style="margin:6px 0;font-size:.9rem">Pas encore trouvé — réessaie, c\'est la même grille aujourd\'hui.</div>' +
        '<button style="border:none;border-radius:30px;padding:.55rem 1.4rem;font-weight:800;cursor:pointer;background:linear-gradient(135deg,var(--terracotta),var(--gold));color:#fff" onclick="location.reload()">↻ Réessayer</button>';
    }
    document.body.appendChild(box);
  }

  // ── Écran de configuration hors-ligne ───────────────────────────────────────
  function renderSetup() {
    var host = document.getElementById('s-home');
    if (!host) return;
    var min = cfg.minPlayers || 2, max = cfg.maxPlayers || 8;
    var off = cfg.offline || {};

    if (mode === 'solo' && (!off.solo || !cfg.bot)) { unsupported(host, 'Le mode solo n\'est pas disponible pour ce jeu.'); return; }
    if (mode === 'local' && !off.local) { unsupported(host, 'Le mode local n\'est pas disponible pour ce jeu.'); return; }

    // Nombre minimum d'adversaires ordi en solo. Par défaut 1 ; un jeu peut
    // autoriser 0 (vrai solo : le joueur seul, ex. Le juste prix) via
    // offline:{ soloMinBots: 0 }.
    var loBots = (off.soloMinBots != null) ? off.soloMinBots : 1;
    // Jeu SOLO PUR (puzzle au chrono : Sudoku, Zip, Patches…) : aucun adversaire
    // ordi, on cache le compteur d'adversaires et on parle de « Difficulté ».
    var noBots = mode === 'solo' && off.soloNoBots;
    var controls = '';
    if (mode === 'solo') {
      if (max > 2 && !noBots) controls = counterRow('Adversaires (ordi)', loBots, max - 1, loBots);
      // Difficulté (des ordis, ou de la grille pour un solo pur). Un jeu sans niveau
      // de difficulté (ex. 2048) peut la masquer via offline:{ noDiff:true }.
      if (max - 1 >= 1 && !(noBots && off.noDiff)) controls += diffRow(noBots ? 'Difficulté' : 'Niveau des ordis');
      if (!noBots && cfg.bot) controls += speedRow();   // vitesse des ordis (pas pour un solo-chrono pur)
    } else {
      // Mode TABLE : des humains (prénoms modifiables) + éventuellement des ordis.
      var tb = loadTable();
      var canBots = localCanBots();
      var loH = canBots ? 1 : min;
      var defH = Math.max(loH, Math.min(max, tb.n || Math.max(min, 2)));
      if (loH < max) controls = counterRow('Joueurs autour de la table', loH, max, defH, 'off-humans');
      else controls = '<div id="off-humans" data-fixed="' + max + '"></div>';
      controls += '<div class="off-set"><div class="off-set-label">Prénoms (touche l\'émoji pour le changer)</div><div id="off-names"></div></div>';
      if (canBots && max > 1) {
        controls += counterRow('Ordis en plus', 0, Math.max(0, max - 1), 0, 'off-bots', 'off-botn');
        controls += diffRow('Niveau des ordis');
      }
      controls += '<div class="off-set" id="off-seat-set"><div class="off-set-label">Placement</div><div class="off-set-row">' +
        '<button type="button" class="off-seat' + (tb.face ? '' : ' active') + '" data-seat="side">👥 Côte à côte</button>' +
        '<button type="button" class="off-seat' + (tb.face ? ' active' : '') + '" data-seat="face">🔄 Face à face</button></div>' +
        '<div class="off-set-hint">Face à face : l\'écran se retourne vers le joueur dont c\'est le tour.</div></div>';
    }
    // Réglages propres au jeu (ex. taille de grille du Sudoku). Chaque rangée porte
    // data-opt="<clé>" ; le bouton actif (.off-opt) donne data-val, reporté sur le salon.
    if (cfg.offlineExtraSetup) controls += cfg.offlineExtraSetup(cfg);
    var sub = mode === 'solo'
      ? (noBots ? 'Toi contre le chrono ⏱' : (loBots === 0 ? 'Toi contre le jeu' : 'Tu joues contre l\'ordi'))
      : (isOpenGame() ? 'L\'appareil au milieu de la table, chacun joue à son tour' : 'Chacun son tour, on se passe l\'appareil');
    // Reprise d'une partie interrompue (le plus utile en avion) : proposée en tête,
    // avant les réglages, si un snapshot valide existe pour ce jeu et ce mode.
    var saved = loadResume();
    var resumeBtn = saved
      ? '<button class="lb-btn" id="off-resume" style="background:linear-gradient(135deg,var(--terracotta),var(--gold));color:#fff">▶ Reprendre la partie</button>' +
        '<div style="margin:-6px 0 14px;font-size:.82rem;color:var(--ink-light)">' + resumeAgeLabel(saved.ts) + ' · <button id="off-resume-drop" style="background:none;border:none;color:var(--ink-light);text-decoration:underline;cursor:pointer;font:inherit;padding:0">effacer</button></div>'
      : '';
    host.innerHTML =
      '<div class="lb-wrap">' +
        (cfg.emoji ? '<div class="lb-emoji-big">' + cfg.emoji + '</div>' : '') +
        '<h1 class="lb-title">' + esc(cfg.name || 'Jeu') + '</h1>' +
        '<p class="lb-sub">' + (mode === 'solo' ? '🤖 Solo' : '🎲 Mode table') + ' · ' + sub + '</p>' +
        (window.GameStats ? GameStats.summaryHTML(cfg.gameKey, window.Puzzle ? Puzzle.fmtTime : null) : '') +
        resumeBtn +
        controls +
        '<button class="lb-btn" id="off-start">' + (saved ? 'Nouvelle partie' : 'Commencer') + '</button>' +
        '<a class="lb-link" href="' + location.pathname + '">↺ Passer en mode en ligne</a>' +
        '<a class="lb-link" href="/index.html">← Tous les jeux</a>' +
      '</div>';
    document.getElementById('off-start').onclick = startFromSetup;
    if (saved) {
      var rb = document.getElementById('off-resume');
      if (rb) rb.onclick = function () { resumeGame(loadResume()); };
      var rd = document.getElementById('off-resume-drop');
      if (rd) rd.onclick = function () { clearResume(); renderSetup(); };
    }
    // Sélecteur générique : un clic active un bouton dans SA rangée (compteur ou difficulté).
    host.querySelectorAll('.off-set-row').forEach(function (row) {
      row.addEventListener('click', function (e) {
        var b = e.target.closest('.off-num, .off-diff, .off-speed, .off-opt, .off-botn, .off-seat'); if (!b) return;
        row.querySelectorAll('.off-num, .off-diff, .off-speed, .off-opt, .off-botn, .off-seat').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        if (mode === 'local') refreshTableSetup();
        // Vitesse des ordis : mémorisée immédiatement (préférence appareil).
        if (b.classList.contains('off-speed') && window.Bots) window.Bots.setSpeedPref(b.dataset.speed);
      });
    });
    if (mode === 'local') refreshTableSetup();
    showScreen('s-home');
  }

  // ── Mode TABLE : prénoms + émojis des joueurs, ordis d'appoint, placement ────
  function localCanBots() { var off = (cfg && cfg.offline) || {}; return !!(off.solo && cfg.bot && !off.soloNoBots && !off.localNoBots); }
  function setupHumans() {
    var fixed = document.getElementById('off-humans');
    if (fixed && fixed.dataset && fixed.dataset.fixed) return +fixed.dataset.fixed;
    var a = document.querySelector('#off-humans .off-num.active');
    return a ? +a.dataset.val : (cfg.minPlayers || 2);
  }
  function setupBots() { var a = document.querySelector('#off-bots .off-botn.active'); return a ? +a.dataset.val : 0; }
  function tableDefaults(i, used) {
    var id0 = readIdentity(), E = (window.Avatars && Avatars.EMOJIS) || ['🦊', '🐼', '🐧', '🦁', '🐸', '🐰', '🦄', '🐵'];
    var name = (i === 0 && id0 && id0.name) ? id0.name : ('Joueur ' + (i + 1));
    var emoji = (i === 0 && id0 && id0.emoji && !used[id0.emoji]) ? id0.emoji : null;
    if (!emoji) for (var k = 0; k < E.length; k++) if (!used[E[k]]) { emoji = E[k]; break; }
    return { name: name, emoji: emoji || E[i % E.length] };
  }
  // Lit les rangées de prénoms affichées (ce que l'utilisateur a déjà tapé est conservé).
  function readNameRows() {
    var out = [];
    document.querySelectorAll('#off-names .off-name-row').forEach(function (r) {
      out.push({ name: (r.querySelector('.off-name').value || '').trim().slice(0, 14), emoji: r.querySelector('.off-emo').textContent });
    });
    return out;
  }
  function refreshTableSetup() {
    var box = document.getElementById('off-names'); if (!box) return;
    var n = setupHumans(), max = cfg.maxPlayers || 8;
    var tb = loadTable(), saved = tb.players || [], cur = readNameRows();
    var rows = [], used = {};
    for (var i = 0; i < n; i++) {
      var p = cur[i] || saved[i] || null;
      if (!p || !p.emoji || used[p.emoji]) { var d = tableDefaults(i, used); p = { name: (p && p.name) || d.name, emoji: d.emoji }; }
      used[p.emoji] = true; rows.push(p);
    }
    box.innerHTML = rows.map(function (p, i) {
      return '<div class="off-name-row"><button type="button" class="off-emo" data-i="' + i + '" aria-label="Changer l\'émoji">' + esc(p.emoji) + '</button>' +
        '<input class="off-name" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Joueur ' + (i + 1) + '" value="' + esc(/^Joueur \d+$/.test(p.name) ? '' : p.name) + '"></div>';
    }).join('');
    box.querySelectorAll('.off-emo').forEach(function (b) {
      b.onclick = function () {
        var E = (window.Avatars && Avatars.EMOJIS) || ['🦊', '🐼', '🐧', '🦁'];
        var taken = {}; box.querySelectorAll('.off-emo').forEach(function (x) { if (x !== b) taken[x.textContent] = true; });
        var k = E.indexOf(b.textContent);
        for (var j = 1; j <= E.length; j++) { var e = E[(k + j + E.length) % E.length]; if (!taken[e]) { b.textContent = e; break; } }
      };
    });
    // Ordis d'appoint : on masque les valeurs qui feraient dépasser le maximum.
    var bots = document.getElementById('off-bots');
    if (bots) {
      var room4 = Math.max(0, max - n), act = setupBots();
      bots.querySelectorAll('.off-botn').forEach(function (b) {
        var v = +b.dataset.val; b.style.display = (v <= room4) ? '' : 'none';
        b.classList.toggle('active', v === Math.min(act, room4));
      });
      var bs = bots.closest('.off-set'); if (bs) bs.style.display = room4 > 0 ? '' : 'none';
      var dr = document.querySelector('.off-diff'); dr = dr && dr.closest('.off-set');
      if (dr) dr.style.display = (room4 > 0 && setupBots() > 0) ? '' : 'none';
    }
    // Face à face : seulement à 2 humains (l'écran pivote de 180° à chaque tour).
    var seat = document.getElementById('off-seat-set');
    if (seat) seat.style.display = (n === 2) ? '' : 'none';
  }
  function unsupported(host, msg) {
    host.innerHTML = '<div class="lb-wrap"><div class="lb-emoji-big">🚫</div><h1 class="lb-title">' + esc(cfg.name || 'Jeu') + '</h1>' +
      '<p class="lb-sub">' + esc(msg) + '</p>' +
      '<a class="lb-btn" href="' + location.pathname + '">Jouer en ligne</a>' +
      '<a class="lb-link" href="/index.html">← Tous les jeux</a></div>';
    showScreen('s-home');
  }
  function counterRow(label, lo, hi, initial, id, cls) {
    var btns = '';
    for (var v = lo; v <= hi; v++) btns += '<button type="button" class="' + (cls || 'off-num') + (v === initial ? ' active' : '') + '" data-val="' + v + '">' + v + '</button>';
    return '<div class="off-set"><div class="off-set-label">' + label + '</div><div class="off-set-row"' + (id ? ' id="' + id + '"' : '') + '>' + btns + '</div></div>';
  }
  function diffRow(label) {
    var B = window.Bots || { LEVELS: ['easy', 'normal', 'hard'], LABELS: { easy: 'Facile', normal: 'Moyen', hard: 'Difficile' } };
    var def = 'normal';
    var btns = B.LEVELS.map(function (lv) {
      return '<button type="button" class="off-diff' + (lv === def ? ' active' : '') + '" data-diff="' + lv + '">' + B.LABELS[lv] + '</button>';
    }).join('');
    return '<div class="off-set"><div class="off-set-label">' + (label || 'Niveau des ordis') + '</div><div class="off-set-row">' + btns + '</div></div>';
  }
  function speedRow() {
    var B = window.Bots; if (!B || !B.SPEEDS) return '';
    var def = B.speedPref() || 'human';
    var btns = B.SPEEDS.map(function (sp) {
      return '<button type="button" class="off-speed' + (sp === def ? ' active' : '') + '" data-speed="' + sp + '">' + B.SPEED_LABELS[sp] + '</button>';
    }).join('');
    return '<div class="off-set"><div class="off-set-label">Vitesse des ordis</div><div class="off-set-row">' + btns + '</div></div>';
  }
  function startFromSetup() {
    var min = cfg.minPlayers || 2, max = cfg.maxPlayers || 8;
    var noBots = mode === 'solo' && cfg.offline && cfg.offline.soloNoBots;
    var active = document.querySelector('.off-num.active');
    var val = active ? +active.dataset.val : min;
    if (mode === 'solo') {
      totalPlayers = noBots ? 1 : ((max > 2) ? (1 + val) : 2);
      // En solo « 0 adversaire autorisé », le plancher tombe à 1 (joueur seul).
      var soloPure = (cfg.offline && cfg.offline.soloMinBots === 0);
      totalPlayers = Math.max(soloPure ? 1 : min, Math.min(max, totalPlayers));
    } else {
      // Mode TABLE : humains + ordis d'appoint, bornés par min/max du jeu.
      tableHumans = Math.max(1, Math.min(max, setupHumans()));
      var nb = Math.max(0, Math.min(max - tableHumans, setupBots()));
      if (tableHumans + nb < min) {
        if (window.lbToast) lbToast('Il faut au moins ' + min + ' joueurs' + (localCanBots() ? ' (ajoute un ordi)' : ''));
        return;
      }
      totalPlayers = tableHumans + nb;
      var seatBtn = document.querySelector('.off-seat.active');
      faceToFace = !!(seatBtn && seatBtn.dataset.seat === 'face' && tableHumans === 2);
      var rows = readNameRows();
      var fixedN = document.getElementById('off-humans'); fixedN = !!(fixedN && fixedN.dataset && fixedN.dataset.fixed);
      saveTable({ n: fixedN ? (loadTable().n || 0) : tableHumans, face: faceToFace, players: rows.concat((loadTable().players || []).slice(rows.length)) });
    }
    var d = document.querySelector('.off-diff.active');
    offlineDifficulty = (d && d.dataset.diff) || 'normal';
    // Réglages propres au jeu : chaque .off-set-row[data-opt] → salon[clé] = valeur.
    offlineExtraOpts = {};
    document.querySelectorAll('.off-set-row[data-opt]').forEach(function (row) {
      var b = row.querySelector('.off-opt.active'); if (!b) return;
      var v = b.dataset.val; offlineExtraOpts[row.dataset.opt] = (v !== '' && !isNaN(+v)) ? +v : v;
    });
    startGame(null);
  }

  // ── Démarrage / relance d'une partie ─────────────────────────────────────────
  function readIdentity() { try { var r = localStorage.getItem('games.identity.v1'); if (r) return JSON.parse(r); } catch (e) {} return null; }
  var BOT_EMOJI = ['🤖', '👾', '🐲', '🦾'];

  function startGame(savedKeep) {
    endFx = false; // ré-arme le son/confetti de fin pour cette nouvelle partie
    statsRecorded = false;
    // Nettoie un éventuel encart « Défi du jour réussi » resté d'une partie précédente
    // (position:fixed → il flottait sinon par-dessus la nouvelle grille = faux « gagné »).
    dailyRecorded = false;
    var _od = document.getElementById('off-daily'); if (_od) _od.remove();
    var id0 = readIdentity();
    var pmap = {}, ids = [], usedEmoji = {};
    var tablePlayers = (mode === 'local') ? (loadTable().players || []) : [];
    players = [];
    for (var i = 0; i < totalPlayers; i++) {
      var pid = 'p' + i;
      var bot = (mode === 'solo') ? (i > 0) : (i >= tableHumans);
      var name, emoji;
      var nBots = (mode === 'solo') ? totalPlayers - 1 : totalPlayers - tableHumans;
      var bi = (mode === 'solo') ? i : (i - tableHumans + 1);   // rang de l'ordi (1, 2, …)
      var trow = (mode === 'local' && !bot) ? tablePlayers[i] : null;
      if (bot) { name = nBots > 1 ? ('Ordi ' + bi) : 'Ordi'; emoji = BOT_EMOJI[(bi - 1) % BOT_EMOJI.length]; }
      else if (trow) { name = trow.name || ('Joueur ' + (i + 1)); emoji = (trow.emoji && !usedEmoji[trow.emoji]) ? trow.emoji : (window.Avatars ? Avatars.firstFreeEmoji(pmap) : '🦊'); }
      else if (i === 0 && id0 && id0.name) { name = id0.name; emoji = id0.emoji || (window.Avatars ? Avatars.firstFreeEmoji(pmap) : '🦊'); }
      else { name = 'Joueur ' + (i + 1); emoji = window.Avatars ? Avatars.firstFreeEmoji(pmap) : '🦊'; }
      usedEmoji[emoji] = true;
      var color = window.Avatars ? Avatars.pickColor(pmap) : 'var(--gold)';
      pmap[pid] = { name: name, emoji: emoji, color: color, seat: i, online: true, ready: false, isBot: bot };
      if (savedKeep && savedKeep[pid]) for (var k in savedKeep[pid]) pmap[pid][k] = savedKeep[pid][k];
      players.push({ pid: pid, name: name, emoji: emoji, color: color, seat: i, isBot: bot });
      ids.push(pid);
    }
    humanPids = players.filter(function (p) { return !p.isBot; }).map(function (p) { return p.pid; });
    humanPid = humanPids[0];

    room = { game: cfg.gameKey, status: 'playing', host: ids[0], players: pmap, order: ids, difficulty: offlineDifficulty };
    // Réglages propres au jeu (ex. { size: 6 }) posés sur le salon AVANT onStart, qui
    // les lit (ex. le Sudoku lit room.size pour générer une grille 6×6 ou 9×9).
    for (var ek in offlineExtraOpts) if (offlineExtraOpts.hasOwnProperty(ek)) room[ek] = offlineExtraOpts[ek];
    if (mode === 'local') { room.table = true; if (faceToFace) room.tableFace = true; }
    lastHuman = null; keepAwake();
    window.room = room; window.roomCode = (mode === 'solo' ? 'SOLO' : 'LOCAL');

    var onList = players.map(function (p) { return { pid: p.pid, name: p.name, emoji: p.emoji, color: p.color, seat: p.seat }; });
    var extra = cfg.onStart ? cfg.onStart(onList, room) : null;
    if (extra) for (var kk in extra) if (extra.hasOwnProperty(kk)) room[kk] = extra[kk];

    lastTurnShown = null;
    hidePass();
    afterChange();
  }

  function replay(keep) {
    var saved = {};
    (players || []).forEach(function (p) {
      var src = room && room.players && room.players[p.pid];
      if (!src) return;
      saved[p.pid] = {};
      (keep || []).forEach(function (k) { if (src[k] !== undefined) saved[p.pid][k] = src[k]; });
    });
    startGame(saved);
  }

  // ── Sauvegarde / reprise d'une partie hors-ligne (le plus utile en avion) ────
  //  Tout l'état durable d'un jeu de plateau/cartes vit dans `room` : le jeu se
  //  re-rend intégralement depuis `room` via onState (comme un client qui rejoint
  //  une partie en cours). On sérialise donc `room` dans localStorage à chaque
  //  changement ; « Reprendre » recharge ce snapshot. On EXCLUT les puzzles-chrono
  //  (soloNoBots : leur grille vit dans les variables locales de la page, pas dans
  //  `room`) et le défi du jour (grille imposée par la date).
  function resumeKey() { return 'games.resume.' + ((cfg && cfg.gameKey) || 'x') + '.' + mode; }
  function canResume() { return !!cfg && !(cfg.offline && cfg.offline.soloNoBots) && !daily; }
  function saveResume() {
    if (!canResume() || !room) return;
    if (ended() || room.status !== 'playing') { clearResume(); return; }
    try {
      localStorage.setItem(resumeKey(), JSON.stringify({
        v: 1, ts: Date.now(), room: room,
        totalPlayers: totalPlayers, offlineDifficulty: offlineDifficulty, extraOpts: offlineExtraOpts
      }));
    } catch (e) {}
  }
  function clearResume() { try { localStorage.removeItem(resumeKey()); } catch (e) {} }
  // Au-delà de ce délai, une partie interrompue n'est plus proposée (on l'efface) :
  // reprendre un truc vieux de plusieurs jours n'a plus de sens.
  var RESUME_MAX_AGE = 48 * 3600 * 1000; // 48 h
  function resumeAgeLabel(ts) {
    var m = Math.max(0, Math.round((Date.now() - (ts || 0)) / 60000));
    if (m < 1) return 'sauvegardée à l\'instant';
    if (m < 60) return 'interrompue il y a ' + m + ' min';
    var h = Math.round(m / 60);
    if (h < 24) return 'interrompue il y a ' + h + ' h';
    // Au-delà de 24 h, on parle en JOURS (plus lisible que « il y a 114 h »).
    var j = Math.round(h / 24);
    return 'interrompue il y a ' + j + ' jour' + (j > 1 ? 's' : '');
  }
  function loadResume() {
    if (!canResume()) return null;
    try {
      var raw = localStorage.getItem(resumeKey()); if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.room || d.room.game !== cfg.gameKey || d.room.status !== 'playing') return null;
      // Trop vieux (> 48 h) : on efface et on ne propose pas la reprise.
      if (d.ts && (Date.now() - d.ts) > RESUME_MAX_AGE) { clearResume(); return null; }
      return d;
    } catch (e) { return null; }
  }
  // Repart d'un snapshot sauvegardé : on reconstruit l'état moteur puis on laisse
  // afterChange re-rendre le jeu (et relancer l'ordi si c'est son tour).
  function resumeGame(saved) {
    if (!saved || !saved.room) { renderSetup(); return; }
    endFx = false;
    room = saved.room;
    var order = (room.order && room.order.length) ? room.order : Object.keys(room.players || {});
    totalPlayers = saved.totalPlayers || order.length;
    offlineDifficulty = saved.offlineDifficulty || room.difficulty || 'normal';
    offlineExtraOpts = saved.extraOpts || {};
    players = order.map(function (pid) {
      var p = (room.players || {})[pid] || {};
      return { pid: pid, name: p.name, emoji: p.emoji, color: p.color, seat: p.seat, isBot: !!p.isBot };
    });
    humanPids = players.filter(function (p) { return !p.isBot; }).map(function (p) { return p.pid; });
    humanPid = humanPids[0];
    tableHumans = humanPids.length; faceToFace = !!room.tableFace && tableHumans === 2;
    lastHuman = null; keepAwake();
    window.room = room;
    window.roomCode = (mode === 'solo' ? 'SOLO' : 'LOCAL');
    lastTurnShown = null;
    hidePass();
    afterChange();
  }

  // ── Après chaque changement d'état : router l'écran / faire jouer l'ordi ──────
  function safeOnState() { try { if (cfg.onState) cfg.onState(snap()); } catch (e) { console.error(e); } }

  // Joueur censé agir maintenant. Par défaut room.turn ; un jeu à phases (placement,
  // distribution, tours par couleur…) fournit cfg.offlineTurn(room).
  function activePidOf() {
    if (!room) return null;
    if (cfg && cfg.offlineTurn) { try { return cfg.offlineTurn(room); } catch (e) { return room.turn; } }
    return room.turn;
  }

  function afterChange() {
    if (!room) return;
    var active = activePidOf();
    if (mode === 'solo') {
      window.myPid = humanPid;
      safeOnState();
      try { if (window.Lobby && Lobby.turnAlertFor) Lobby.turnAlertFor(room); } catch (e) {}
      try { if (window.Lobby && window.Lobby.refreshBotSpeedUI) window.Lobby.refreshBotSpeedUI(); } catch (e) {}
      try { if (window.Lobby && window.Lobby.refreshGameStatsUI) window.Lobby.refreshGameStatsUI(room); } catch (e) {}
      if (!ended() && active && isBot(active)) setTimeout(botStep, (window.Bots && window.Bots.speedDelay) ? window.Bots.speedDelay(room) : BOT_DELAY);
      if (ended() && !endFx) { endFx = true; if (window.Sfx) Sfx.play(room.winner ? 'win' : 'lose'); }
      if (daily && ended()) setTimeout(recordDaily, 450); // Défi du jour : enregistre + partage
      // Stats par jeu (solo, hors défi du jour qui a son propre suivi) : une fois par partie.
      if (ended() && !daily && window.GameStats && !statsRecorded) {
        statsRecorded = true;
        try { GameStats.record(cfg.gameKey, { won: room.winner === humanPid, timeMs: (room.players[humanPid] || {}).finishedAt || null }); } catch (e) {}
      }
      if (ended()) clearResume(); else saveResume();
    } else {
      if (ended()) {
        hidePass(); lastTurnShown = null; setFlip(null);
        window.myPid = lastHuman || humanPids[0] || (room.order || [])[0]; safeOnState(); clearResume();
        if (!endFx) { endFx = true; if (window.Sfx) Sfx.play('win'); }
        return;
      }
      // Tour d'un ORDI (mode table avec ordis d'appoint) : l'écran reste sur le dernier
      // humain (on ne montre jamais la main d'un ordi), puis l'ordi joue après un délai.
      if (active && isBot(active)) {
        window.myPid = lastHuman || humanPids[0] || active;
        safeOnState();
        try { if (window.Lobby && window.Lobby.refreshBotSpeedUI) window.Lobby.refreshBotSpeedUI(); } catch (e) {}
        if (active !== lastTurnShown) { lastTurnShown = active; if (isOpenGame()) turnBanner(active); }
        setTimeout(botStep, (window.Bots && window.Bots.speedDelay) ? window.Bots.speedDelay(room) : BOT_DELAY);
        saveResume();
        return;
      }
      var fallback = room.turn || (room.order || [])[0];
      if (!active && isBot(fallback)) fallback = lastHuman || humanPids[0] || fallback;
      window.myPid = active || fallback;
      var changed = (active !== lastTurnShown);
      safeOnState();
      try { if (window.Lobby && window.Lobby.refreshGameStatsUI) window.Lobby.refreshGameStatsUI(room); } catch (e) {}
      // À chaque changement de joueur actif : réinit éventuelle de l'état local du jeu.
      if (changed && cfg.offlineEnter) { try { cfg.offlineEnter(room, window.myPid); } catch (e) {} }
      if (changed && active) {
        setFlip(active);
        // Jeu à information PUBLIQUE (plateau posé sur la table) : simple bandeau « au
        // tour de… ». Jeu à mains cachées : écran « passe l'appareil », sauf si c'est le
        // même humain qui reprend la main (il n'y a alors rien à cacher).
        if (isOpenGame() || humanPids.length < 2 || active === lastHuman) { hidePass(); turnBanner(active); }
        else showPass(active);
        lastTurnShown = active;
      }
      if (active) lastHuman = active;
      saveResume();
    }
  }

  function botStep() {
    if (!room || ended()) return;
    var active = activePidOf();
    if (!isBot(active)) return;
    window.myPid = active;
    try { cfg.bot(clone(room), active); } catch (e) { console.error('bot', e); }
    // L'action du bot déclenche une transaction → afterChange (remet myPid, relance si besoin).
  }

  // ── Écran « passe l'appareil » (mode local) ──────────────────────────────────
  function passEl() {
    var el = document.getElementById('off-pass');
    if (!el) {
      el = document.createElement('div'); el.id = 'off-pass';
      el.innerHTML = '<div class="off-pass-card"><div class="off-pass-av" id="off-pass-av"></div>' +
        '<div class="off-pass-title" id="off-pass-title"></div>' +
        '<div class="off-pass-sub">Passe l\'appareil à ce joueur, puis touche le bouton.</div>' +
        '<button class="lb-btn" id="off-pass-btn">C\'est à moi — jouer</button></div>';
      document.body.appendChild(el);
      el.querySelector('#off-pass-btn').onclick = hidePass;
    }
    return el;
  }
  // ── Mode TABLE : bandeau « au tour de… », écran retourné, écran toujours allumé ──
  var bannerT = null;
  function turnBanner(pid) {
    if (mode !== 'local' || !room || totalPlayers < 2) return;
    var p = (room.players && room.players[pid]) || {};
    var el = document.getElementById('off-turn');
    if (!el) { el = document.createElement('div'); el.id = 'off-turn'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.innerHTML = '<span class="off-turn-av" style="background:' + esc(p.color || 'var(--gold)') + '">' + esc(p.emoji || '🎲') + '</span>' +
      '<span>Au tour de <b>' + esc(p.name || '?') + '</b></span>';
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(bannerT); bannerT = setTimeout(function () { el.classList.remove('show'); }, 1700);
  }
  // Face à face (2 humains) : on retourne tout l'écran de jeu vers le joueur actif.
  function setFlip(pid) {
    var flip = !!(mode === 'local' && faceToFace && pid && humanPids.indexOf(pid) === 1);
    try { document.body.classList.toggle('off-flip', flip); } catch (e) {}
  }
  // Empêche la mise en veille de l'écran pendant la partie (tablette posée sur la table).
  var wake = null;
  function keepAwake() {
    try {
      if (!navigator.wakeLock || wake) return;
      navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () {});
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && room && !ended()) keepAwake(); });

  function showPass(pid) {
    if (mode !== 'local' || totalPlayers < 2) return;
    var p = (room.players && room.players[pid]) || {};
    var el = passEl();
    var av = el.querySelector('#off-pass-av');
    av.textContent = p.emoji || '🎲'; av.style.background = p.color || 'var(--gold)';
    el.querySelector('#off-pass-title').textContent = 'Au tour de ' + (p.name || '?');
    el.classList.add('show');
  }
  function hidePass() { var el = document.getElementById('off-pass'); if (el) el.classList.remove('show'); }

  // ── Styles injectés (indépendants des CSS de chaque jeu) ─────────────────────
  function injectStyles() {
    if (document.getElementById('off-styles')) return;
    var css =
      '.off-set{margin:6px 0 10px;}' +
      '.off-set-label{font-size:.8rem;color:var(--ink-light);margin-bottom:6px;}' +
      '.off-set-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:6px;}' +
      '.off-num,.off-diff,.off-speed,.off-opt{min-width:46px;padding:.5rem .8rem;border:1.5px solid var(--gold-light);border-radius:12px;background:var(--white);color:var(--ink);font-weight:700;font-family:"DM Sans",sans-serif;cursor:pointer;}' +
      '.off-num.active,.off-diff.active,.off-speed.active,.off-opt.active{background:linear-gradient(135deg,var(--terracotta),var(--gold));color:#fff;border-color:transparent;}' +
      '#off-pass{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;padding:24px;background:rgba(20,16,28,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);}' +
      '#off-pass.show{display:flex;}' +
      '.off-pass-card{background:var(--white);border-radius:22px;padding:32px 26px;text-align:center;max-width:340px;width:100%;box-shadow:var(--shadow-hover);}' +
      '.off-pass-av{width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2rem;margin:0 auto 12px;border:3px solid #fff;box-shadow:0 0 0 3px var(--gold-light);}' +
      '.off-pass-title{font-family:"Playfair Display",serif;font-weight:900;font-size:1.4rem;margin-bottom:4px;}' +
      '.off-pass-sub{color:var(--ink-light);font-size:.9rem;margin-bottom:18px;}' +
      '.off-botn,.off-seat{min-width:46px;padding:.5rem .8rem;border:1.5px solid var(--gold-light);border-radius:12px;background:var(--white);color:var(--ink);font-weight:700;font-family:"DM Sans",sans-serif;cursor:pointer;}' +
      '.off-botn.active,.off-seat.active{background:linear-gradient(135deg,var(--terracotta),var(--gold));color:#fff;border-color:transparent;}' +
      '.off-set-hint{font-size:.76rem;color:var(--ink-light);margin-top:-2px;}' +
      '#off-names{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:6px;}' +
      '.off-name-row{display:flex;align-items:center;gap:6px;background:var(--white);border:1.5px solid var(--gold-light);border-radius:14px;padding:4px 8px 4px 4px;}' +
      '.off-emo{width:38px;height:38px;flex:none;border:none;border-radius:50%;background:var(--cream);font-size:1.25rem;cursor:pointer;line-height:1;}' +
      '.off-name{flex:1;min-width:0;border:none;background:transparent;color:var(--ink);font:600 1rem "DM Sans",sans-serif;outline:none;padding:6px 0;}' +
      '#off-turn{position:fixed;top:56px;left:50%;z-index:8000;display:flex;align-items:center;gap:8px;padding:8px 18px 8px 8px;border-radius:40px;background:var(--white);color:var(--ink);border:1.5px solid var(--gold);box-shadow:var(--shadow-hover);font:500 1.05rem "DM Sans",sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,-14px) scale(.94);transition:opacity .22s,transform .22s;}' +
      '#off-turn.show{opacity:1;transform:translate(-50%,0) scale(1);}' +
      '.off-turn-av{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.15rem;}' +
      // Tablette posée sur la table : pas de zoom au double-tap, pas de rebond ni de sélection.
      'html,body{touch-action:manipulation;overscroll-behavior:none;-webkit-touch-callout:none;}' +
      '.screen{-webkit-user-select:none;user-select:none;} .screen input,.screen textarea{-webkit-user-select:text;user-select:text;}' +
      // Face à face : l\'écran de jeu, le bandeau et le « passe l\'appareil » pivotent de 180°.
      'body.off-flip #s-playing{rotate:180deg;}' +
      'body.off-flip #off-turn{top:auto;bottom:8px;transform:translate(-50%,14px) scale(.94) rotate(180deg);}' +
      'body.off-flip #off-turn.show{transform:translate(-50%,0) scale(1) rotate(180deg);}' +
      'body.off-flip .off-pass-card{rotate:180deg;}';
    var s = document.createElement('style'); s.id = 'off-styles'; s.textContent = css;
    document.head.appendChild(s);
  }
})();
;
