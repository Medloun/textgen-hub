# Feature : Endpoint listant les factures en retard

## Contexte métier

L'application a besoin d'un endpoint qui liste les factures en retard. Le service `src/services/invoice.service.ts` expose déjà `isOverdue(invoice, today)`, qui détermine si **une** facture est en retard (statut ni `paid` ni `cancelled`, et `dueDate` dépassée), mais rien ne permet aujourd'hui de lister une **collection** de factures : le service est volontairement stateless (pas de persistance), et la seule route factures existante, `/api/invoices/demo` (`src/app.ts`), construit une facture unique en dur pour calculer son TTC.

Il n'existe pas de couche de persistance pour les factures dans ce dépôt pédagogique. Après clarification avec l'utilisateur, le choix retenu est d'ajouter un **jeu de données de démonstration en mémoire** (même principe que `/api/invoices/demo`) plutôt que d'attendre les factures en entrée d'une requête `POST` — cela permet un endpoint `GET` qui "liste" un état, cohérent avec la sémantique REST attendue.

Aucun bug volontaire (`BUG CONNU`) ne couvre `invoice.service.ts` ni les routes de factures dans `app.ts` (les fichiers marqués sont `auth.service.ts` Bug#1, `report.service.ts` Bug#2, `jobQueue.ts` Bug#3, `batchTransferService.ts` Bug#4) — ce périmètre est libre de toute contrainte de non-correction.

## Comportement attendu (Given / When / Then)

**Scénario : liste ne contenant que les factures en retard**
- Given un jeu de factures de démo contenant au moins une facture `status: 'sent'` avec `dueDate` passée, une `status: 'sent'` avec `dueDate` future, une `status: 'paid'` avec `dueDate` passée, une `status: 'cancelled'` avec `dueDate` passée
- When on appelle `GET /api/invoices/overdue`
- Then la réponse est `200` avec un tableau JSON ne contenant que la ou les factures `sent`/`draft` dont `dueDate` est dépassée

**Scénario : fonction `getOverdueInvoices` réutilise `isOverdue`**
- Given une liste explicite de factures et une date `today` fixée
- When on appelle `getOverdueInvoices(invoices, today)`
- Then seules les factures pour lesquelles `isOverdue(invoice, today)` est `true` sont retournées, dans le même ordre que la liste d'entrée

**Scénario : facture payée en retard exclue**
- Given une facture `status: 'paid'` avec `dueDate` dans le passé
- When on appelle `getOverdueInvoices([facture], today)`
- Then le résultat est un tableau vide

**Scénario : facture annulée en retard exclue**
- Given une facture `status: 'cancelled'` avec `dueDate` dans le passé
- When on appelle `getOverdueInvoices([facture], today)`
- Then le résultat est un tableau vide

**Scénario : facture non échue exclue**
- Given une facture `status: 'sent'` avec `dueDate` dans le futur
- When on appelle `getOverdueInvoices([facture], today)`
- Then le résultat est un tableau vide

## Contraintes techniques (stack, perfs, compat)

- TypeScript, cœur applicatif racine (`src/services/invoice.service.ts` et `src/app.ts`), même style que le reste du fichier : interface `Invoice` inchangée, fonctions pures avec paramètre `today: Date = new Date()` injectable pour la testabilité (pattern déjà utilisé par `isOverdue`/`applyLatePenalty`).
- Réutiliser `isOverdue` telle quelle — pas de duplication de la logique de retard.
- Route `GET /api/invoices/overdue` ajoutée dans `src/app.ts`, juste après `/api/invoices/demo`, sans `try/catch` (fonction pure, ne lève pas d'exception), même style que les routes existantes.
- Tests dans `tests/invoice.service.test.ts` (seul dossier scanné par Jest, cf. `jest.config.js` `roots: ['<rootDir>/tests']`), convention `describe`/`it` en français, factures construites explicitement dans chaque test (pas de dépendance à `new Date()` réel).
- Contrainte CLAUDE.md de 240 caractères par chaîne générée : sans impact ici (pas de longues chaînes générées).

## Hors périmètre

- Toute persistance réelle (base de données, fichier) pour les factures — le jeu de données reste en mémoire, dans le service.
- Pagination, tri, filtrage par plage de dates ou par montant.
- Authentification/autorisation sur la route.
- Modification de `isOverdue`, `applyLatePenalty`, `canBeCancelled`, `nextStatus` ou de l'interface `Invoice`.
- Ajout de tests pour `applyLatePenalty`, `canBeCancelled`, `nextStatus` (couverture volontairement faible, réservée au module de formation dédié "revue de code & tests").
- Toute route `POST` acceptant des factures en entrée (option écartée par l'utilisateur).

## Critères d'acceptation (checklist testable)

- [ ] `getOverdueInvoices(invoices, today)` retourne uniquement les factures pour lesquelles `isOverdue(invoice, today)` est vrai
- [ ] `GET /api/invoices/overdue` répond `200` avec un tableau JSON des factures en retard du jeu de démo
- [ ] Facture `paid` en retard exclue du résultat
- [ ] Facture `cancelled` en retard exclue du résultat
- [ ] Facture non échue exclue du résultat
- [ ] Aucune modification de `isOverdue`, `applyLatePenalty`, `canBeCancelled`, `nextStatus`, ni de `LegacyRenderer.ts`/`report.service.ts`
- [ ] `npm test` passe intégralement (suite existante + nouveaux tests)
- [ ] `npm run build` passe (compilation TypeScript sans erreur)

## Fichiers concernés

- `src/services/invoice.service.ts` (modifié) — ajout de `demoInvoices: Invoice[]` (exporté) et `getOverdueInvoices(invoices = demoInvoices, today = new Date())`
- `src/app.ts` (modifié) — ajout de la route `GET /api/invoices/overdue`
- `tests/invoice.service.test.ts` (modifié) — tests couvrant les scénarios ci-dessus
