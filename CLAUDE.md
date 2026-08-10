# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ Nature du dépôt : support de formation

TextGen Hub est une application **pédagogique** pour la formation Claude Code (équipe technique NeoXam). Elle contient **des bugs et des défauts de conception volontaires**, chacun réservé à un module précis de la formation.

**Ne pas corriger un bug ni refactorer un défaut avant le module qui lui est dédié** (voir la carte dans `README.md`). Les commentaires d'en-tête de chaque fichier concerné documentent le bug attendu (`BUG CONNU (Bug #N)`). Face à un de ces fichiers, se limiter à ce que le module en cours demande, même si le défaut saute aux yeux.

## Contraintes de génération

- Ne pas générer de chaîne de caractères dépassant 240 caractères.

## Commandes

### Cœur TypeScript (racine)
```bash
npm install
npm run dev            # serveur Express sur :3000 (ts-node, pas de build)
npm run build          # tsc -> dist/
npm start              # node dist/server.js (nécessite build préalable)
npm test               # suite Jest
npm run test:coverage  # Jest + rapport de couverture
npm run test:e2e       # Playwright (démarre le serveur automatiquement via webServer)
```
Lancer un seul test : `npx jest tests/invoice.service.test.ts` ou `npx jest -t "calcule le TTC"`.

### Module batch Java (`java-batch/`)
```bash
cd java-batch
mvn test               # JUnit 5, Java 17
```

## Architecture

Deux modules indépendants, sans intégration runtime entre eux (le lien est métier/pédagogique) :

- **Cœur applicatif TypeScript** (`src/`) — API Express qui génère du texte et des rapports.
  - `server.ts` → `app.ts` : `createApp()` assemble les routes ; `server.ts` appelle `initDb()` puis `app.listen`.
  - `db.ts` : connexion `better-sqlite3`. `initDb()` **supprime et recrée `data.db` à chaque démarrage** (contexte formation, données non persistantes). `getConnection(timeoutMs)` ouvre une connexion par appel.
  - `services/` : logique métier pure et sans état partagé (template, auth, report, invoice), directement testable.
  - `legacy/LegacyRenderer.ts` : God Class à refactorer (cible : pattern Strategy).
  - `async/jobQueue.ts`, `db/batchTransferService.ts` : cas de concurrence (race condition, deadlock SQL) pour le module débogage.
  - `public/index.html` : front statique servi par `express.static`.
- **Module batch Java** (`java-batch/`) — traitement de lots hors ligne (Maven, sans framework), volet Java du module débogage.

## Points d'attention structure des tests

- **Jest ne regarde que le dossier `tests/` à la racine** (`roots: ['<rootDir>/tests']`), séparé de `src/`. Les tests importent depuis `../src/...`. Un test placé sous `src/` ne sera pas exécuté.
- `tsconfig.json` a `rootDir: "src"` et exclut `tests`, `e2e`, `dist`, `node_modules` — ne pas y ajouter les dossiers de tests, cela casserait le build.
- Les tests E2E Playwright vivent dans `e2e/` (`testDir`), distinct des tests Jest.
- Les services d'auth (`auth.service`) conservent un état module (tableau `users` en mémoire) ; `resetUsers()` existe pour isoler les tests.
