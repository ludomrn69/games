#!/usr/bin/env node
/*
  tools/check.js — Vérifs rapides du site (lancées en CI et en local : `node tools/check.js`).
   1. Syntaxe JS de tous les .js racine.
   2. Syntaxe du JS inline de chaque .html.
   3. Cohérence : chaque jeu listé dans index.html a son fichier <jeu>.html,
      est présent dans le cache du service worker (sw.js), et réciproquement.
   4. JSON valides (manifest, règles).
   5. Chaque jeu du catalogue est rangé dans une catégorie de l'accueil
      (sinon il tombe en « Autres » — bug Poker, corrigé en décembre 2026).
   6. Règles Firebase : aucun accès au niveau games/rooms (pas d'énumération
      des salons), écriture d'un salon liée à l'uid, chemins privés par uid.
*/
'use strict';
var fs = require('fs');
var path = require('path');
var cp = require('child_process');
var ROOT = path.resolve(__dirname, '..');
var errors = [];
function err(m) { errors.push(m); }
function read(f) { return fs.readFileSync(path.join(ROOT, f), 'utf8'); }
function checkSyntax(code, label) {
  var tmp = path.join(require('os').tmpdir(), 'chk_' + Math.random().toString(36).slice(2) + '.js');
  fs.writeFileSync(tmp, code);
  try { cp.execSync('node --check ' + JSON.stringify(tmp), { stdio: 'pipe' }); }
  catch (e) { err('Syntaxe JS : ' + label + '\n' + (e.stderr ? e.stderr.toString().split('\n').slice(0, 4).join('\n') : e.message)); }
  finally { try { fs.unlinkSync(tmp); } catch (_) {} }
}

var files = fs.readdirSync(ROOT);
// Les pages de jeu vivent dans games/ ; index.html reste à la racine.
var gamesDir = path.join(ROOT, 'games');
var gameHtmls = fs.existsSync(gamesDir)
  ? fs.readdirSync(gamesDir).filter(function (f) { return f.endsWith('.html'); })
  : [];

// 1) .js racine + modules d'IA dans ai/
files.filter(function (f) { return f.endsWith('.js'); }).forEach(function (f) { checkSyntax(read(f), f); });
var aiDir = path.join(ROOT, 'ai');
var aiJs = fs.existsSync(aiDir) ? fs.readdirSync(aiDir).filter(function (f) { return f.endsWith('.js'); }) : [];
aiJs.forEach(function (f) { checkSyntax(read(path.join('ai', f)), 'ai/' + f); });

// 2) JS inline des .html (index racine + pages dans games/)
function checkInline(code, label) {
  var re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g, m, i = 0;
  while ((m = re.exec(code))) { if (m[1].trim()) checkSyntax(m[1], label + ' (script inline #' + (++i) + ')'); }
}
checkInline(read('index.html'), 'index.html');
gameHtmls.forEach(function (f) { checkInline(read(path.join('games', f)), 'games/' + f); });
// Pages de jeu rangées dans des sous-dossiers de games/ : on vérifie au moins la
// syntaxe de leur JS inline. Ces pages autonomes ne sont pas listées dans le
// catalogue `key:` d'index.html, leur mise en cache est garantie par gen-sw-version.
var subGames = [];
if (fs.existsSync(gamesDir)) {
  fs.readdirSync(gamesDir).forEach(function (d) {
    var abs = path.join(gamesDir, d);
    if (fs.statSync(abs).isDirectory()) {
      fs.readdirSync(abs).filter(function (f) { return f.endsWith('.html'); }).forEach(function (f) {
        var rel = 'games/' + d + '/' + f;
        subGames.push(rel);
        checkInline(read(rel), rel);
      });
    }
  });
}

// 3) cohérence index.html / sw.js / fichiers
var index = read('index.html');
var gameKeys = [];
var kre = /key:\s*'([^']+)'/g, km;
while ((km = kre.exec(index))) gameKeys.push(km[1]);
if (gameKeys.length < 5) err('index.html : trop peu de jeux détectés (' + gameKeys.length + ')');

var sw = read('sw.js');
gameKeys.forEach(function (k) {
  if (!fs.existsSync(path.join(gamesDir, k + '.html'))) err('Jeu « ' + k +' » listé dans index.html mais games/' + k + '.html absent');
  if (sw.indexOf("'games/" + k + ".html'") < 0) err('Jeu « ' + k + ' » absent du cache service worker (sw.js ASSETS)');
});
// l'inverse : chaque games/<jeu>.html listé dans sw doit être dans index
gameHtmls.forEach(function (f) {
  var k = f.replace('.html', '');
  if (sw.indexOf("'games/" + f + "'") < 0) err('Fichier games/' + f + ' absent du cache service worker (sw.js)');
  if (gameKeys.indexOf(k) < 0) err('Fichier games/' + f + ' présent mais pas listé dans index.html (jeu orphelin ?)');
});
// moteurs partagés référencés par des pages doivent être en cache
['ai/monopoly-engine.js', 'ai/cluedo-engine.js'].forEach(function (eng) {
  if (fs.existsSync(path.join(ROOT, eng)) && sw.indexOf("'" + eng + "'") < 0) err(eng + ' présent mais absent du cache service worker');
});
// chaque moteur d'IA chargé via data-engine="X" doit exister ET être en cache (offline)
gameHtmls.forEach(function (f) {
  var m = /data-engine="([^"]+)"/.exec(read(path.join('games', f)));
  if (!m) return;
  var eng = m[1];
  if (!fs.existsSync(path.join(ROOT, eng))) err('games/' + f + ' charge data-engine="' + eng + '" mais ' + eng + ' est absent');
  else if (sw.indexOf("'" + eng + "'") < 0) err(eng + ' (moteur de games/' + f + ') absent du cache service worker (sw.js)');
});

// 4) JSON (on valide les fichiers présents)
['manifest.webmanifest', 'database.rules.json']
  .filter(function (f) { return fs.existsSync(path.join(ROOT, f)); })
  .forEach(function (f) {
    try { JSON.parse(read(f)); } catch (e) { err('JSON invalide : ' + f + ' — ' + e.message); }
  });

// 5) chaque jeu du catalogue est rangé dans une catégorie (CATS) de l'accueil
var catsMatch = /var CATS = \[([\s\S]*?)\n    \];/.exec(index);
if (!catsMatch) {
  err('index.html : bloc CATS introuvable (catégories de l\'accueil)');
} else {
  var catKeys = [];
  var ckre = /keys:\s*\[([^\]]*)\]/g, ckm;
  while ((ckm = ckre.exec(catsMatch[1]))) {
    ckm[1].split(',').forEach(function (s) {
      var m = /'([^']+)'/.exec(s);
      if (m) catKeys.push(m[1]);
    });
  }
  gameKeys.forEach(function (k) {
    if (catKeys.indexOf(k) < 0) err('Jeu « ' + k + ' » absent des catégories CATS de l\'accueil (il tomberait en « Autres »)');
  });
  catKeys.forEach(function (k) {
    if (gameKeys.indexOf(k) < 0) err('Catégorie CATS : clé « ' + k + ' » inconnue du catalogue GAMES');
  });
}

// 6) règles Firebase : garde-fous structurels (pas un émulateur — on vérifie
// que les invariants de sécurité restent écrits dans database.rules.json)
try {
  var rules = JSON.parse(read('database.rules.json')).rules.games;
  var rooms = rules.rooms || {};
  if (rooms['.read'] || rooms['.write']) {
    err('database.rules.json : accès au niveau games/rooms interdit (énumération des salons) — l\'accès doit rester au niveau $code');
  }
  var room = rooms.$code || {};
  if (!room['.read'] || room['.read'].indexOf('auth') < 0) {
    err('database.rules.json : lecture d\'un salon ($code) sans authentification');
  }
  var write = room['.write'] || '';
  ['auth.uid', "child('players')", "child('members')", "child('kicked')", "child('host')"].forEach(function (frag) {
    if (write.indexOf(frag) < 0) err('database.rules.json : écriture d\'un salon sans la condition ' + frag);
  });
  var priv = (((rules.private || {}).$code || {}).$uid) || {};
  if ((priv['.read'] || '').indexOf('auth.uid === $uid') < 0 || (priv['.write'] || '').indexOf('auth.uid === $uid') < 0) {
    err('database.rules.json : chemins privés games/private non liés à auth.uid');
  }
  if (!rules.$other || rules.$other['.validate'] !== false) {
    err('database.rules.json : $other doit rester fermé sous games');
  }
  // Le balayage client des salons exigerait l'accès parent interdit ci-dessus.
  ['index.html', 'lobby.js'].forEach(function (f) {
    if (/rooms'\)\s*\.orderByChild/.test(read(f))) {
      err(f + ' : requête sur la liste des salons (orderByChild) — incompatible avec les règles par salon');
    }
  });
} catch (e) {
  err('database.rules.json : structure inattendue (' + e.message + ')');
}

if (errors.length) { console.error('❌ ' + errors.length + ' problème(s) :\n\n' + errors.join('\n\n')); process.exit(1); }
console.log('✅ Vérifs OK : ' + (files.filter(function (f) { return f.endsWith('.js'); }).length + aiJs.length) + ' JS (dont ' + aiJs.length + ' modules ai/), ' + (gameHtmls.length + 1) + ' HTML, ' + gameKeys.length + ' jeux cohérents (index/sw/fichiers).');
