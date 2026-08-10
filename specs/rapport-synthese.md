# Feature : Rapport de synthèse réutilisable à partir d'une liste de lignes

## Contexte métier

L'application a besoin de pouvoir générer un rapport de synthèse en texte brut à partir d'une liste de lignes, depuis n'importe quel endroit de l'appli. Les briques existantes ne couvrent pas ce besoin :

- `src/legacy/LegacyRenderer.ts` sait transformer une liste de lignes `{ label, amount }` en texte brut, mais c'est une God Class volontairement défectueuse (switch géant, calcul de total dupliqué 4 fois), réservée au module de refactoring Strategy — on ne doit pas y toucher hors de ce module.
- `src/services/report.service.ts` ne génère aucun texte : c'est un service de regroupement de transactions par jour (bug timezone volontaire), sans rapport avec le besoin.
- `src/services/template.service.ts` fait de la substitution `{{variable}}` générique, mais n'a aucun helper de mise en forme de listes.

Le besoin : une fonction indépendante, pure et testable, prenant une liste de lignes `{ label, amount }` et produisant un texte de synthèse (titre + lignes formatées + total), importable depuis n'importe quel service ou route de l'appli.

## Comportement attendu (Given / When / Then)

**Scénario : synthèse avec plusieurs lignes et titre personnalisé**
- Given une liste de lignes `[{ label: 'Ventes', amount: 1200.5 }, { label: 'Services', amount: 340 }]` et un titre `'RAPPORT TEST'`
- When on appelle `generateSummary(lignes, 'RAPPORT TEST')`
- Then le texte retourné est `=== RAPPORT TEST ===\nVentes: 1200.50 €\nServices: 340.00 €\nTOTAL: 1540.50 €`

**Scénario : titre par défaut**
- Given une liste de lignes et aucun titre fourni
- When on appelle `generateSummary(lignes)`
- Then le titre utilisé est `RAPPORT DE SYNTHÈSE`

**Scénario : liste vide**
- Given une liste de lignes vide
- When on appelle `generateSummary([], 'RAPPORT VIDE')`
- Then le texte retourné est `=== RAPPORT VIDE ===\n\nTOTAL: 0.00 €` (pas d'erreur, total à zéro)

**Scénario : calcul du total seul**
- Given une liste de lignes `[{ label: 'A', amount: 10.5 }, { label: 'B', amount: 4.5 }, { label: 'C', amount: 5 }]`
- When on appelle `computeTotal(lignes)`
- Then le résultat est `20`

## Contraintes techniques (stack, perfs, compat)

- TypeScript, cœur applicatif racine (`src/services/`), même style que les autres services (`invoice.service.ts`, `template.service.ts`) — fonctions pures, sans état partagé.
- Aucune dépendance vers `LegacyRenderer.ts` ni `report.service.ts` : le type `SummaryLine` est défini indépendamment de `ReportLine` pour éviter le couplage au module legacy.
- Pas de nouvel endpoint HTTP : la fonctionnalité est exposée uniquement comme fonction/service importable.
- Testé avec Jest, fichier de test dans `tests/` (le seul dossier scanné par la config Jest), suivant la convention `describe`/`it` en français de `tests/invoice.service.test.ts`.
- Formatage monétaire : `toFixed(2)` + `€`, cohérent avec le format déjà utilisé par `LegacyRenderer`.
- Pas de logique de troncature/découpage à 240 caractères : la contrainte CLAUDE.md sur ce point concerne la génération de code par l'assistant, pas une règle métier du rapport.

## Hors périmètre

- Refactoring de `LegacyRenderer.ts` vers un pattern Strategy (traité dans un module de formation dédié).
- Correction du bug timezone de `report.service.ts`.
- Exposition d'un endpoint HTTP dédié (`POST /api/reports/summary` ou équivalent).
- Gestion multi-devises / internationalisation du format monétaire.
- Troncature ou découpage du texte généré au-delà d'une longueur donnée.

## Critères d'acceptation (checklist testable)

- [ ] `generateSummary(lines, title)` retourne exactement `=== TITRE ===\n<ligne1>\n<ligne2>...\nTOTAL: <total> €`
- [ ] Chaque ligne est formatée `<label>: <amount.toFixed(2)> €`
- [ ] `generateSummary(lines)` sans titre utilise le titre par défaut `RAPPORT DE SYNTHÈSE`
- [ ] `generateSummary([], title)` retourne un total à `0.00 €` sans lever d'erreur
- [ ] `computeTotal(lines)` retourne la somme exacte des montants
- [ ] Aucune modification apportée à `LegacyRenderer.ts`, `report.service.ts` ou `app.ts`
- [ ] `npm test` passe intégralement (suite existante + nouveaux tests)

## Fichiers concernés

- `src/services/summary.service.ts` (nouveau) — implémentation de `SummaryLine`, `computeTotal`, `generateSummary`
- `tests/summary.service.test.ts` (nouveau) — tests couvrant les scénarios ci-dessus
