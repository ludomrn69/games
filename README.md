# 🎲 Les jeux — site de jeux entre copains

Un petit site de jeux multijoueurs **sans compte / sans login**. On crée un
salon, on partage un **code** (ou le lien), chacun entre son **prénom + un émoji**
et c'est parti. Tout est statique (HTML/CSS/JS) + Firebase Realtime Database pour
la synchro temps réel.

## Comment ça marche
1. Page d'accueil → on choisit un jeu.
2. **Créer une partie** → un code à 5 caractères est généré.
3. On partage le code (ou le lien `…?room=CODE`, ou le QR code du salon) aux copains.
4. Chacun choisit un émoji + un prénom → salle d'attente.
5. Quand tout le monde clique **Prêt**, la partie démarre toute seule.

## Modes de jeu
- **En ligne** : plusieurs appareils, un code de salon partagé (défaut).
  Arriver en cours de partie fait entrer en **spectateur** (lecture seule +
  réactions émoji), avec entrée automatique à la manche suivante.
- **Mode table (même appareil)** ✈️ : la tablette posée au milieu, tout le
  monde joue sur le même écran, 100 % hors-ligne. Les mains secrètes sont
  masquées derrière l'écran « passe l'appareil ».
- **Solo (contre l'ordi)** ✈️ : un humain + des ordis, 100 % hors-ligne.

### Ordis & difficulté
- Dans **chaque salon** (en ligne et hors-ligne), on règle le **niveau des
  ordis** : **Facile / Moyen / Difficile**.
- En ligne, l'**hôte** peut **ajouter / retirer des ordis** pour compléter une
  partie (ils sont pilotés par l'hôte ; aucun impact si on n'en ajoute pas).
- Les IA des jeux de réflexion (Puissance 4, Morpion, Othello) utilisent une vraie
  recherche (négamax α-β + table de transposition + approfondissement itératif) ;
  en « difficile » elles jouent très fort. Les jeux à heuristique
  (Skyjo, Uno, Président, Ludo, Blokus, Cluedo, Bataille navale, Papayoo, Trio,
  6 qui prend…) ont une IA dédiée, plus ou moins faillible selon le niveau.
- Après une partie, **🔍 Revoir le plateau** affiche l'état final (coup gagnant,
  positions…) avant de revenir aux résultats.

## Les jeux


<!-- GAMES:START (généré par tools/gen-readme.js — ne pas éditer à la main) -->

| Jeu | Joueurs | Hors-ligne | Type |
|---|---|:---:|---|
| 🎉 Mode Soirée | 2–8 |  | tournoi multi-jeux |
| 📝 Petit bac | 2–12 |  | mots |
| 🔴 Puissance 4 | 2 | ✈️ | réflexion (IA forte) |
| ⚫ Reversi | 2 | ✈️ | réflexion (IA forte) |
| 🟤 Dames | 2 | ✈️ | réflexion (IA forte) |
| ✨ Dobble | 2–8 | ✈️ | rapidité |
| ⚡ Crack-list | 2–8 |  | mots |
| 🔍 Lynx | 2–12 |  | observation |
| 🎨 Pictionary | 2–12 | ✈️ | dessin |
| 🂡 Blackjack | 1–6 | ✈️ | cartes / 21 |
| ♠️ Poker | 2–6 | ✈️ | cartes / Texas Hold'em |
| 🃏 Uno | 2–8 | ✈️ | cartes |
| 🎴 Skyjo | 2–8 | ✈️ | cartes |
| 🧩 Blokus | 2–4 | ✈️ | placement |
| 🚢 Bataille navale | 2 | ✈️ | déduction |
| 🕵️ Codenames | 4–8 | ✈️ | mots / équipes |
| ⭕ Morpion | 2 | ✈️ | réflexion |
| 🕵️‍♂️ Undercover | 3–12 | ✈️ | déduction sociale |
| 🤵 Président | 3–8 | ✈️ | cartes |
| 🐴 Petits chevaux | 2–4 | ✈️ | plateau / dés |
| 💰 Le juste prix | 2–8 | ✈️ | déduction |
| 🖍️ Gartic Phone | 3–10 |  | dessin |
| 🏠 Monopoly | 2–6 | ✈️ | plateau |
| 🔎 Cluedo | 2–6 | ✈️ | déduction (plateau) |
| 🐔 Papayoo | 3–6 | ✈️ | plis |
| 🔢 Trio | 3–6 | ✈️ | mémoire |
| 🐮 6 qui prend ! | 2–10 | ✈️ | cartes simultanées |
| 🎯 Mastermind | 1–8 | ✈️ | déduction (IA solveur) |
| 🧠 The Mind | 2–6 | ✈️ | coopératif / timing |
| 🔢 2048 | 1–6 | ✈️ | solo + course |
| 9️⃣ Sudoku | 1–6 | ✈️ | solo + course (chrono) |
| 👑 Queens | 1–6 | ✈️ | solo + course (chrono) |
| 🌙 Tango | 1–6 | ✈️ | solo + course (chrono) |
| 🔗 Zip | 1–6 | ✈️ | solo + course (chrono) |
| 🧩 Patches | 1–6 | ✈️ | solo + course (chrono) |
| 🟥 Sutom | 1–6 | ✈️ | mot mystère (chrono) |
| 🃏 Solitaire | 1–6 | ✈️ | cartes solo (chrono) |
| 🃏 Balatro | 1 | ✈️ | roguelike poker (solo) |
| 🚗 Mille Bornes | 2–4 | ✈️ | cartes / course |
| 🐺 Loup-Garou | 4–12 | ✈️ | déduction sociale (IA) |
| ⏱️ Time's Up | 4–12 | ✈️ | équipes (4 min · + solo chrono) |
| 💰 La Bonne Paye | 2–6 | ✈️ | gestion / cartes |
| 💎 Diamants | 2–8 | ✈️ | stop-ou-encore |
| 🎲 Perudo | 2–6 | ✈️ | dés / bluff |
| 🚇 Mini Métro | 1 | ✈️ | gestion / réseau (solo) |
| 🚗 Mini Motorways | 1 | ✈️ | gestion / routes (solo) |
| 🙅 No Thanks! | 2–7 | ✈️ | stop-ou-encore |
| 🎲 Yam's | 1–6 | ✈️ | dés / combinaisons |
| 🗺️ OpenFront | 1 | ✈️ | stratégie / conquête (solo vs IA) |

<!-- GAMES:END -->

## Mise en route (une seule fois)

### 1. Activer l'authentification anonyme
Le site réutilise le projet Firebase **flechettes-d54b1**. Les salons en ligne
exigent désormais un `auth.uid` (anonyme, invisible pour le joueur) : il faut donc
activer l'authentification anonyme, sinon **toutes les écritures en ligne sont
refusées** par les règles.

- Console Firebase → **Authentication** → **Sign-in method** → activer **Anonyme**.

L'UX reste « sans login » : la connexion anonyme se fait automatiquement au
chargement. Le mode hors-ligne (avion) n'est jamais concerné.

### 2. Publier les règles de la branche `games` dans Firebase
Les règles du dépôt ne se déploient pas toutes seules :

- Console Firebase → **Realtime Database** → onglet **Règles**
- Publier le bloc `games` (voir [`database.rules.json`](database.rules.json))
  à côté des règles existantes des autres applications du projet partagé,
  sans écraser celles-ci.

### 3. Tester en local
```bash
python3 -m http.server 8000
```
Ouvrir http://localhost:8000 dans **2 ou 3 onglets** pour simuler plusieurs
joueurs.

### 4. Déployer (Netlify)
Le dépôt contient un `netlify.toml` (publication de la racine, aucun build) :
brancher le dépôt à Netlify suffit, chaque merge sur `main` redéploie.
Les en-têtes de sécurité et de cache vivent dans `_headers`.

## Architecture
| Fichier | Rôle |
|---|---|
| `index.html` | Accueil : grille des jeux + rejoindre par code |
| `firebase-init.js` | Config Firebase (projet flechettes, branche `games`) |
| `lobby.js` | Salon : créer/rejoindre, identité, salle d'attente, démarrage auto, **difficulté + ordis en ligne**, **revoir le plateau** |
| `offline.js` | Moteur HORS-LIGNE (solo vs ordis + local), rejoue la logique de chaque jeu |
| `presence.js` | Présence temps réel (qui est en ligne) |
| `avatars.js` | Palette de couleurs + liste d'émojis |
| `nav.js` | Barre du haut (accueil + thème clair/sombre) |
| `head.js` / `common.js` | En-tête HTML commun + bundle des scripts partagés (généré par `tools/gen-common.js`) |
| `theme.css` / `game.css` | Palette + mode sombre + coquille commune des jeux (tables « feutre », bandeau de tour, modales, résultats) |
| `a11y.js` / `fx.js` / `sfx.js` | Accessibilité clavier, effets visuels, sons synthétisés |
| `stats.js` / `daily.js` / `puzzle.js` | Statistiques locales, défi du jour, brique puzzles solo + course |
| `qrcode.js` | Encodeur QR du lien de salon (chargé à la demande, hors-ligne) |
| `ai/*-ai.js` | Cœurs d'IA purs (réutilisés par la page **et** le benchmark) |
| `ai/monopoly-engine.js` / `ai/cluedo-engine.js` / `ai/openfront-engine.js` | Moteurs de règles purs (sans DOM) |
| `games/<jeu>.html` | Une page par jeu (logique + rendu) — toutes regroupées dans `games/` |
| `tools/check.js` | Vérifs CI : syntaxe JS, cohérence index/sw, catégories de l'accueil, règles Firebase, JSON |
| `tools/bench*.js` | Bancs d'essai des IA et générateurs (auto-jeu headless, seuils de victoire en CI) |

Chaque jeu s'enregistre via `GameRoom({ gameKey, name, minPlayers, maxPlayers, onState, onStart, offline, bot, … })`
et lit le salon via les helpers `window.Room.*`. Les ordis lisent le niveau via
`window.Bots.level(state)`.

## Données Firebase
```
games/rooms/<CODE> = {
  game, status, host, createdAt, difficulty, botSpeed?, turnSeconds?,
  order: [pid, …],              // joueurs de la manche, dans l'ordre des tours
  members: { <pid>: true },     // joueurs de la manche (autorisation d'écriture, voir règles)
  players: { <pid>: { name, emoji, color, seat, online, ts, ready, isBot?, … } },
  kicked?: { <pid>: timestamp },// joueurs exclus par l'hôte
  rx?: { <id>: { e, n, t } },   // réactions émoji éphémères (spectateurs compris)
  winHistory?: [ … ],           // palmarès du salon (10 dernières parties)
  …état du jeu (board, turn, deck…)
}
```

## Outils / qualité
```bash
node tools/check.js          # syntaxe + cohérence + catégories + règles (rapide, lancé en CI)
node tools/gen-readme.js     # régénère le tableau des jeux depuis index.html
node tools/gen-common.js     # régénère le bundle common.js depuis ses sources
node tools/gen-sw-version.js # régénère la liste et la version du cache hors-ligne
node tools/bench.js          # banc d'essai des IA de recherche (~1 min)
node tools/bench.js --full   # plus de parties, profondeur de jeu réelle
node tools/bench-games.js    # IA des jeux : légalité + force vs aléatoire
node tools/bench-puzzles.js  # brique puzzle-course : déterminisme + classement
node tools/bench-generators.js # générateurs de puzzles : grilles valides + solvables
node tools/bench-offline.js  # mode hors-ligne / avion sans réseau
node tools/bench-openfront.js  # OpenFront : terminaison + force de l'IA
```
Le tableau « Les jeux » ci-dessus est **généré** depuis le catalogue `GAMES` de
`index.html` (source unique). Ne l'édite pas à la main : modifie `index.html` puis
lance `node tools/gen-readme.js`. La CI échoue si le README n'est pas à jour.

### Hook pre-commit (recommandé)
Pour ne plus jamais oublier de régénérer les fichiers dérivés (`sw.js`, `README.md`,
`common.js`) avant de committer — première cause de CI rouge — active le hook fourni,
**une fois par clone** :
```bash
git config core.hooksPath .githooks
```
Il régénère automatiquement ces fichiers, les ré-indexe et lance `tools/check.js`
avant chaque commit.
Le benchmark vérifie que les bots « difficile » écrasent l'aléatoire/facile et ne
perdent jamais au morpion — garde-fou contre les régressions d'IA.

## Sécurité (modèle & limites)
Le site est **sans login visible** par choix (on partage un code, on joue). Sous le
capot, chaque appareil obtient un `auth.uid` **anonyme** (connexion automatique et
invisible) : c'est le mode **nominal** (`GAMES_USE_AUTH = true` dans
[`firebase-init.js`](firebase-init.js)). La sécurité repose sur les **règles de la
base** (voir [`database.rules.json`](database.rules.json)), qui exigent `auth != null`.

**Prérequis :** l'auth anonyme doit être **activée** dans la console Firebase
(voir « Mise en route » plus haut), sinon les écritures en ligne sont refusées.

**Ce que les règles protègent :**
- **aucun accès au niveau `games/rooms`** : impossible de lister, énumérer ou
  supprimer les salons des autres. L'accès se fait salon par salon, via son
  code à 5 caractères (31 symboles, soit ~28 millions de combinaisons) ;
- **écriture réservée aux joueurs du salon** : l'hôte qui crée le salon
  (`host === auth.uid`), les joueurs présents (`players/<uid>`), les membres
  de la manche en cours (`members/<uid>`, figés au lancement — couvre la
  reconnexion), et les nouveaux venus en salle d'attente qui s'ajoutent
  eux-mêmes. Un joueur exclu par l'hôte (`kicked/<uid>`) ne peut plus écrire ;
- **lecture d'un salon précis** réservée aux sessions authentifiées
  (`auth != null`) : nécessaire pour rejoindre par code et pour le mode
  spectateur. Les spectateurs ne peuvent écrire que des réactions émoji
  (`rx`, format strictement validé) ;
- écriture limitée à `games/rooms/*` (aucune donnée parasite ailleurs sous
  `games`, via `$other: false`) ;
- validations bornées : code, pseudo, émoji, couleur, siège, difficulté,
  vitesse des ordis, chrono de tour ; `game` et `createdAt` immuables après
  création ;
- chemins privés par joueur sous `games/private/<code>/<uid>` (lisibles/écrivables
  seulement par leur propriétaire).

**Limites assumées (inhérentes au « sans login ») :**
- un joueur **déjà dans un salon** peut lire l'état complet du salon — donc, pour les
  jeux à information cachée (Cluedo, Uno, Skyjo, Président, Papayoo, Trio, 6 qui
  prend, Codenames…), un joueur curieux peut techniquement **tricher** en lisant la base
  (sauf pour les données passées par les chemins privés) ;
- l'auth anonyme n'exige aucune preuve d'identité : quelqu'un qui **connaît ou
  devine le code** d'un salon peut le lire, le regarder en spectateur et le
  rejoindre en salle d'attente (pas d'anti-grief fort) ;
- les membres d'un salon peuvent écrire l'état du jeu : les règles ne
  vérifient pas la légalité des coups, c'est le modèle « entre copains » ;
- le balayage automatique des vieux salons a été **retiré côté client** (il
  exigeait l'accès parent ci-dessus). Les salons vides sont supprimés au
  départ du dernier joueur ; les coquilles abandonnées se nettoient à la main
  dans la console Firebase, ou par une fonction planifiée si le besoin apparaît.

**Publier les règles :** le fichier `database.rules.json` du dépôt ne se
déploie pas tout seul. Après un changement, publier le bloc `games` dans la
console Firebase (Realtime Database → Règles), à côté des règles des autres
applications du projet partagé, puis tester un salon complet (création,
arrivée d'un deuxième joueur, lancement, spectateur, réaction) avant de
considérer le durcissement en place.

**Durcissement possible ensuite :** étendre l'usage des chemins privés
(`games/private/*`) pour masquer les mains aux co-joueurs, et déplacer le
nettoyage des vieux salons dans une fonction planifiée côté serveur.

## Idées de jeux à ajouter
Des jeux qui collent au format (multi sans login, mobile, parties courtes, IA possible) :

**Cartes / familial** : Skull King, Sushi Go!, Rami, Belote / Coinche, Love Letter.
**Réflexion 2 joueurs (IA forte)** : Awalé (Oware), Quarto, Onitama. ✅ _Reversi et Dames déjà ajoutés._
**Dés** : 421, Cochon qui rit. ✅ _Yam's déjà ajouté._
**Soirée / déduction** : Just One (coopératif d'indices), Concept, Saboteur.
**Mots / solo** : Le Pendu, Démineur. ✅ _Sutom déjà ajouté._

---

_Projet personnel, sans affiliation avec les éditeurs des jeux reproduits.
Les noms de jeux cités appartiennent à leurs ayants droit respectifs ;
le site est pensé pour jouer entre copains, sans monétisation._
