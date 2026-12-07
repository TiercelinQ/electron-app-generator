# Guide d'utilisation — Electron App Generator (unifié)

> Version unifiée : pipeline de génération + skills de maintenance, rôle explicite par skill, specs persistées, vérification exécutable, mémoire native.

---

## Structure du framework

```
electron-app-generator/
├── CLAUDE.md                 # Instructions core (EN) · persona · communication FR · index commandes
├── GUIDE.md                  # Ce fichier
├── README.md                 # Présentation du repo GitHub (EN)
├── CHANGELOG.md              # Changelog du générateur (distinct de celui des apps générées)
├── LICENSE
└── .claude/
    ├── design-system.md      # Référence visuelle contraignante (v2.1, tokens CSS) — source de vérité unique
    ├── layout.md             # Cadre layout d'accompagnement — catalogue de patterns + composition par défaut + spec toasts
    ├── standards/            # Catalogue de standards officiels (INDEX + un fichier par sujet, URL et date par entrée), cité par entrée dans les plans ; les rules gagnent
    ├── sf-cli-reference/     # Catalogue commandes/flags sf v2 (chargé par section si intégration Salesforce)
    ├── agents/
    │   ├── electron-executor.md  # Sous-agent Sonnet : exécute à la lettre une tâche d'un plan
    │   └── electron-design-reviewer.md  # Sous-agent Sonnet en lecture seule : relit un plan et son design avant validation (Phase 4, maintenance)
    ├── references/rules/
    │   ├── plan.md           # Plans docs/plans/ : nommage, format, ordre de travail, cochage, arrêts, reprise
    │   ├── mvc.md            # main=Models · preload+IPC=Controllers · renderer=Views, ordre d'init, ordre de livraison
    │   ├── css.md            # Tokens CSS, thème data-theme, profondeur par le trait, nommage
    │   ├── errors.md         # Contrat IpcResult<T>, toasts, Error Boundary + uncaughtException
    │   ├── security.md       # Sécurité Electron verrouillée (webPreferences, CSP, validation IPC)
    │   ├── config.md         # config.ts, versioning, postinstall ensure-electron.cjs, packaging
    │   ├── db.md             # Accès better-sqlite3, migrations versionnées
    │   ├── sf-cli.md         # Intégration Salesforce CLI opt-in (runner cross-spawn, Org Manager)
    │   ├── splash.md         # Splash screen opt-in (fenêtre de démarrage, icône, thème)
    │   ├── tests.md          # Vitest + Testing Library, couverture par couche
    │   ├── logging.md        # electron-log obligatoire (fichier, niveaux, zéro console.log)
    │   ├── verification.md   # Vérification EXÉCUTABLE centralisée + intégrité statique
    │   └── readme.md         # Synchro README post-livraison (régénération auto)
    ├── scripts/              # Scripts appelés par les skills et les agents, repli manuel s'ils ne tournent pas
    │   ├── read-section.mjs  # Lecture d'une section de plan, spec, rule (executor, relecteur)
    │   ├── outline.mjs       # Résumé public du code existant, sans corps (executor, relecteur)
    │   ├── derive-palette.mjs # Dérivation de palette et contrôle AA (Phase 1, migrate-design)
    │   ├── check-contract.mjs      # Arbre du contrat comparé au disque
    │   ├── static-checks.mjs       # Points de §B cherchés par motif
    │   ├── run-verification.mjs    # Échelle de vérification exécutable (run-tests)
    │   ├── write-delivery-files.mjs # settings.json livré (Phase 5)
    │   ├── bump-release.mjs        # Bump de version (release)
    │   └── search-sf-catalog.mjs   # Recherche de commande et de flags sf dans sf-cli-reference/
    ├── skills/
    │   ├── electron-app/            # Menu démarrage / reprise / maintenance (4 options)
    │   ├── electron-p1-scoping/     # Scoping — 8 questions + couleur → docs/specs/01-scoping.md
    │   ├── electron-p2-featuring/   # Fiche besoins → docs/specs/02-featuring.md
    │   ├── electron-p3-surfaces/   # Proposition layout → docs/specs/03-surfaces.md
    │   ├── electron-p4-architect/   # Contrat + solution design verrouillés, plan de création → docs/specs/04, 05, docs/plans/000
    │   ├── electron-p5-development/ # Exécution du plan par l'executor, puis livraison
    │   ├── electron-add-feature/    # Ajouter une feature à un projet livré (respect contrat + sécurité)
    │   ├── electron-trace-feature/  # Tracer une fonctionnalité renderer→preload→controller→model
    │   ├── electron-fix-issue/      # Corriger un bug — arbre de décision, cause racine
    │   ├── electron-refactor-code/  # Restructurer sous validation explicite uniquement
    │   ├── electron-migrate-design/ # Convertir une app v1.x vers le design system v2.1
    │   ├── electron-release/        # Figer une version SemVer (changelog cumulé)
    │   ├── electron-run-tests/      # Vérification exécutable (typecheck, lint, build)
    │   ├── electron-load-project/   # Chargement d'un projet existant
    │   ├── electron-generate-readme/ # Génération README.md projet existant
    │   ├── electron-save-session/   # Sauvegarde de session
    │   ├── electron-show-state/     # État courant du projet
    │   ├── electron-show-contract/  # Arborescence du contrat validé
    │   └── electron-save-memory/    # Persiste dans la mémoire native Claude Code
    ├── settings.json         # Permissions d'exécution (npm, npx, node) + garde-fous deny (.env, secrets, artefacts)
    └── settings.local.json   # Overrides locaux (non versionné)
```

> Source de vérité **unique** : un seul `design-system.md` et un seul `layout.md`, sous `.claude/` (lus à la demande par les skills UI, non auto-importés — voir `CLAUDE.md` § BINDING REFERENCES). `design-system.md` est contraignant (skin) ; la composition décrite par `layout.md` est un **défaut modifiable**, co-défini en Phase 3 et verrouillé dans `docs/specs/04-architect.md`.

---

## Spécificités de ce framework

| Apport                        | Détail                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------- |
| **Rôle par skill**            | Chaque skill ouvre sur un persona ciblé (Role / Goal / Deliverable).            |
| **Specs persistées**          | Phases 1→4 écrivent `docs/specs/01-scoping.md` … `05-solution-design.md` (dans la langue de l'utilisateur), puis le plan `docs/plans/000-create-<app>.md`. |
| **Contrat = source de vérité**| `docs/specs/04-architect.md` relu par `/electron-load-project`, `/electron-show-contract`, `/electron-add-feature`, `/electron-refactor-code`. |
| **Skills de maintenance**     | `electron-trace-feature`, `electron-add-feature`, `electron-fix-issue`, `electron-refactor-code`, `electron-migrate-design`, `electron-release`, `electron-run-tests` avec arbres de décision et anti-patterns. |
| **Vérification exécutable**   | `references/rules/verification.md` : typecheck, lint, build — échec bloquant.              |
| **Mémoire native**            | `/electron-save-memory` écrit dans la mémoire native Claude Code + `MEMORY.md`.            |

---

## Installation

```bash
# Démarrer Claude Code depuis le dossier du framework (ou copier dans le projet cible).
claude
```

### Prérequis

```bash
claude --version      # Claude Code CLI installé et connecté
node --version        # Node.js 24 LTS+ (pour exécuter les apps générées)
```

### Activer la mémoire (une seule fois, par machine)

```
/config → Memory → Enable auto memory → On
```

---

## Démarrer une nouvelle application

```
/electron-app → 1
```

### Phase 1 — Scoping

8 questions (objectif en texte libre, puis deux appels groupés) : objectif · base de données (SQLite better-sqlite3 / JSON / CSV / aucune) · préférences persistantes · i18n FR/EN · tests (Vitest + Testing Library) · icône `.ico` · packaging (electron-builder) · intégration Salesforce CLI (opt-in `sf` v2 ; défaut recommandé à Yes si l'objectif mentionne Salesforce). Puis choix de la **palette** : un accent obligatoire + jusqu'à 4 rôles optionnels (fond principal, fond secondaire, texte, détails) en override. Tout le reste est dérivé de l'accent : neutres teintés (les deux thèmes), stops d'accent, couleurs sémantiques harmonisées vers l'accent (info = accent). Palette « Steel Blue » par défaut + 5 palettes nommées (Teal, Forest, Slate, Amber, Ruby) + palette personnalisée ; contrôle de contraste WCAG AA (averti, non bloquant), y compris sur les paires sémantiques dérivées.

Écrit `docs/specs/01-scoping.md`.

### Phase 2 — Featuring

Fiche structurée, périmètre v1.0. Validation bloquante avant Phase 3. Écrit `docs/specs/02-featuring.md`.

### Phase 3 — Surfaces

Co-conception guidée. Questionnaire structurant (navigation horizontale ou verticale, organisation du contenu, formulaires et actions) appuyé sur le catalogue de patterns de `layout.md` §12 : topbar + onglets (défaut), sidebar verticale, barre de menus, master-detail. Puis proposition sur mesure, composition librement amendable, et questions de détail (position des onglets, drawer/modale, 6 positions de toasts, splash screen). Validation bloquante. Écrit `docs/specs/03-surfaces.md`.

> **Splash screen (opt-in)** : question Oui/Non (Oui recommandé). Si Oui, fenêtre de démarrage sans cadre affichée jusqu'à ce que la fenêtre principale soit prête, suivant le design system (flat, palette, dark mode). Elle affiche l'icône de l'app si définie (Phase 1) ; sinon, un chemin d'icône optionnel est demandé en Phase 3, à défaut le splash montre le nom de l'app. Durée minimale d'affichage configurable (`SPLASH_MIN_DURATION_MS`). Détail : `references/rules/splash.md`.

### Phase 4 — Architect

Arborescence + rôle de chaque fichier + **tableau des canaux IPC** (canal → controller → model → `window.api` → view) + tableau tokens → CSS, puis le **solution design** : design applicatif et une fiche par fonctionnalité (signatures, payloads et validation, erreurs et toasts, flux, tests). Contrat et design **verrouillés après validation**, écrits dans `docs/specs/04-architect.md` et `docs/specs/05-solution-design.md`. Puis le **plan de création** `docs/plans/000-create-<app>.md` (fondations, socle, une tâche par fonctionnalité, chaque sous-tâche est un ordre de travail complet), relu par le sous-agent `electron-design-reviewer` (signatures refusées par l'outillage, choix laissés à l'executor) puis validé à part. `add-feature`, `fix-issue` et `refactor-code` font relire leur plan de la même façon, sauf un petit correctif d'un seul fichier.

### Phase 5 — Development

Le plan est exécuté tâche par tâche par le sous-agent `electron-executor` (Sonnet), qui suit chaque sous-tâche à la lettre et coche au fur et à mesure. Annonce `Tâche N/[total] - [titre]`. Enchaînement automatique, arrêt seulement sur blocage (échec après 2 tentatives, écart au contrat, hypothèse métier, environnement manquant). Vérification rapide à chaque tâche, complète en fin de plan. Puis fichiers de livraison : README, `CLAUDE.md`, changelog, `settings.json`, session S0.

---

## Reprendre une session

```
/electron-save-session             # sauvegarder en fin de session (docs/sessions/)
/electron-app → 2    # reprendre : fournir le chemin du fichier SESSION
```

La reprise est gérée par `/electron-app` (option 2, ou bloc SESSION collé directement dans le message : reprise sans menu) : lecture complète du fichier SESSION, réponse `Resuming [APP_NAME] - [phase suivante] | Plan [NNN-type-slug] at [T<n>.<m>] ([cochées/total]) | Open points: …`, puis enchaînement immédiat sans re-poser les questions résolues.

Pendant la Phase 5, le générateur tient automatiquement `docs/sessions/SESSION_[NomApp]_S0.md` : créée au début, réécrite à chaque élément nouveau et à chaque arrêt, figée à la livraison. Une S0 non figée signale une exécution interrompue, que la Phase 5 reprend sans l'écraser. Les `/electron-save-session` manuels sont numérotés à partir de S1.

---

## Travailler sur un projet livré

```
/electron-app → 3     # ou directement /electron-load-project depuis la racine du projet
```

Claude lit `docs/specs/04-architect.md` (priorité), sinon le README, sinon le code, puis confirme la prise en charge en un bloc au format unifié (`Project loaded: [nom] v[version]`, stack, entités, canaux IPC, tests, design system, specs, `Generator rules applied. Ready for: development · fixes · improvements · adjustments.`) et applique toutes les règles. Projet sans README : `/electron-generate-readme`.

### Maintenance (`/electron-app → 4`)

| Besoin                          | Commande      |
| ------------------------------- | ------------- |
| Ajouter une fonctionnalité      | `/electron-add-feature`   |
| Comprendre / tracer le code     | `/electron-trace-feature`     |
| Corriger un bug                 | `/electron-fix-issue`         |
| Restructurer (sous validation)  | `/electron-refactor-code`    |
| Convertir une app v1.x vers le design system v2.1 | `/electron-migrate-design` |
| Figer une version SemVer (changelog cumulé) | `/electron-release` |
| Vérifier le build / lancer les checks | `/electron-run-tests`  |

---

## Vérification exécutable

`references/rules/verification.md` est la source unique. Commandes (échec bloquant quand l'environnement le permet) :

```bash
npm install                  # + postinstall ensure-electron.cjs
npm run typecheck            # tsc --noEmit (node + web)
npm run lint                 # eslint
npm run build                # electron-vite build
npm run dist                 # packaging — si activé (Phase 1) ou sur demande
```

> Module natif `better-sqlite3` : `npx electron-builder install-app-deps` après l'installation.
> `Error: Electron uninstall` → `npm run postinstall` (le script restaure le binaire depuis le cache).

`/electron-run-tests` exécute cette échelle ; `/electron-fix-issue` y renvoie pour confirmer une correction.

---

## Sécurité

`references/rules/security.md` est non négociable et appliqué à 100% : `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, CSP stricte, validation de toute entrée IPC côté main, preload à surface minimale (fonctions nommées uniquement), zéro ressource distante. `/electron-fix-issue` et `/electron-add-feature` y renvoient systématiquement.

---

## Gestion des anomalies et mémoire

Après correction (`/electron-fix-issue` ou Phase 5), Claude produit un bilan de nettoyage puis propose `Veux-tu mémoriser ce point ? /electron-save-memory`. `/electron-save-memory` catégorise et écrit dans la **mémoire native Claude Code** (+ `MEMORY.md`).

Prérequis : la mémoire auto doit être activée (`/config → Memory → Enable auto memory → On`). Sans cette activation, `/electron-save-memory` formule les notes mais ne les persiste pas entre sessions.

---

## Commandes de référence

| Commande                | Modèle | Action                                               |
| ----------------------- | ------ | ---------------------------------------------------- |
| `/electron-app`         | Haiku  | Menu démarrage / reprise / maintenance               |
| `/electron-p1-scoping`       | Opus   | Scoping - 8 questions + couleur                      |
| `/electron-p2-featuring`       | Opus   | Fiche besoins                                        |
| `/electron-p3-surfaces`        | Sonnet | Proposition layout + personnalisation                |
| `/electron-p4-architect`       | Opus   | Contrat + solution design verrouillés, plan          |
| `/electron-p5-development` | Sonnet | Exécution du plan (agent executor) + livraison       |
| `/electron-add-feature`            | Opus   | Concevoir et planifier une feature, l'executor code  |
| `/electron-trace-feature`              | Sonnet | Tracer une fonctionnalité à travers les couches      |
| `/electron-fix-issue`                  | Opus   | Corriger un bug - cause racine                       |
| `/electron-refactor-code`             | Opus   | Restructurer sous validation                         |
| `/electron-migrate-design`            | Sonnet | Convertir une app v1.x vers le design system v2.1    |
| `/electron-release`                   | Haiku  | Figer une version SemVer depuis le changelog cumulé   |
| `/electron-run-tests`                 | Haiku  | Vérification exécutable                               |
| `/electron-load-project`       | Sonnet | Charger un projet existant                           |
| `/electron-generate-readme`      | Sonnet | Générer README.md d'un projet existant               |
| `/electron-save-session`              | Haiku  | Sauvegarder la session                               |
| `/electron-show-state`               | Haiku  | État courant                                         |
| `/electron-show-contract`              | Haiku  | Contrat architectural validé                         |
| `/electron-save-memory`            | Haiku  | Persister dans la mémoire native                     |

---

## Structure d'une application générée

```
mon-app/
├── package.json · electron.vite.config.ts · tsconfig*.json · eslint.config.mjs
├── electron-builder.yml · README.md
├── CLAUDE.md                      # Identité projet (origine, contexte, écarts) — généré en fin de Phase 5
├── .claude/settings.json          # Garde-fous + hook de vérification (app auto-contrôlée)
├── docs/specs/                    # Specs de génération (langue utilisateur)
├── docs/release/CHANGELOG.md      # Changelog SemVer (Keep a Changelog)
├── resources/                     # icône .ico, assets packaging
├── scripts/ensure-electron.cjs    # Fiabilisation du binaire Electron (postinstall)
└── src/
    ├── shared/                    # config.ts, types.ts (WindowApi), ipc-channels.ts
    ├── main/                      # index.ts (sécurité), models/, controllers/
    ├── preload/index.ts           # contextBridge (surface minimale)
    └── renderer/
        ├── index.html             # CSP meta
        └── src/                   # main.tsx, App.tsx, views/, hooks/, utils/, i18n/, styles/
```

### Versioning & changelog

Chaque app générée porte une version SemVer et un changelog `docs/release/CHANGELOG.md` (format Keep a Changelog, rédigé en anglais). Les skills de maintenance (`add-feature`, `fix-issue`, `refactor-code`, `migrate-design`) accumulent leurs entrées sous `## [Unreleased]` ; `/electron-release` les fige en un bloc de version daté et incrémente la source de version (`package.json` + le miroir `src/shared/config.ts` `APP_VERSION`). La version n'est jamais incrémentée en silence. Voir `references/rules/versioning.md`.

---

## Points de vigilance

- `.claude/design-system.md` et `.claude/layout.md` sont la **source de vérité unique** — ne pas les dupliquer. La composition portée par `layout.md` est un défaut modifiable (retenue validée en Phase 3) ; le skin de `design-system.md` reste contraignant.
- Sécurité Electron (`.claude/references/rules/security.md`) non négociable — jamais affaiblie, même temporairement.
- Les canaux IPC sont centralisés dans `src/shared/ipc-channels.ts` — zéro chaîne de canal en dur ailleurs.
- Le contrat (`docs/specs/04-architect.md`) est verrouillé. Tout changement structurel passe par `/electron-add-feature` ou le protocole de déclaration d'écart.
- `/electron-load-project`, `/electron-generate-readme`, `/electron-add-feature`, `/electron-trace-feature`, `/electron-fix-issue`, `/electron-refactor-code`, `/electron-migrate-design`, `/electron-release`, `/electron-run-tests` s'invoquent depuis la racine du projet cible.
- Aucune ressource distante (CDN) — tout est embarqué via npm (contrainte CSP).
