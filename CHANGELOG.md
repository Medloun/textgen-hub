# Changelog

Toutes les évolutions notables de ce projet sont consignées dans ce fichier.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ·
Versionnage : [SemVer](https://semver.org/lang/fr/).

## [1.0.0] - 2026-08-10

Première version publiée. Périmètre : `aa7f6ab..d3efbfc` (20 commits, 27/07 → 06/08/2026).
Aucun ticket Jira n'est référencé dans les messages de commit de ce périmètre.

### Ajouté
- Endpoint `GET /api/invoices/overdue` : liste des factures en retard, appuyé sur
  `getOverdueInvoices()` qui réutilise `isOverdue` (spec `specs/factures-en-retard.md`)
- `SummaryService` en Java (`java-batch`) et en TypeScript (`src/services/summary.service.ts`),
  avec `SummaryLine` et tests unitaires — *portée fonctionnelle à préciser, non exposée
  par une route*

### Corrigé
- Authentification : le login recalculait un salt aléatoire à chaque tentative au lieu de
  réutiliser celui stocké avec l'utilisateur, faisant systématiquement échouer la connexion
  même avec le bon mot de passe (Bug #1)
- `groupByDay` : `toLocaleDateString('fr-FR')` appliquait le fuseau du serveur à des
  timestamps UTC, décalant les transactions tardives sur le jour suivant. Formatage forcé
  en UTC (Bug #2)
- `processOrder` : lecture/écriture non atomique de `processedCount` autour d'un `await`,
  provoquant des incréments perdus en traitement parallèle. Incrément sans `await`
  intermédiaire (Bug #3)
- Transferts concurrents : `SQLITE_BUSY` causé par 300 ms de traitement métier à l'intérieur
  d'une transaction pour un timeout de verrou de 100 ms. Traitement métier sorti de la
  transaction, timeout porté à 5 s, `ROLLBACK` best-effort ne masquant plus l'erreur
  d'origine (Bug #4)
- `aggregateTotal` : les lignes étaient affichées arrondies à 2 décimales tandis que le total
  cumulait les montants bruts, produisant un écart de quelques centimes croissant avec le
  nombre de lignes. Passage à `BigDecimal` avec arrondi par ligne (`HALF_UP`) (Bug #5)
- Suppression d'un dossier `public/public` dupliqué par erreur

### Interne
- Refactoring complet de `LegacyRenderer` (9 code smells audités, un commit par smell) :
  extraction de `computeTotal`, `formatLines`, `renderReport` ; configuration par type
  regroupée dans un `Record<ReportType, ReportConfig>` ; passage au pattern Strategy
  (une classe par type de rapport, exhaustivité vérifiée à la compilation) ; extraction
  d'un `Notifier` injectable ; `LegacyRenderer` réduit à une façade d'orchestration.
  Comportement inchangé, verrouillé par des tests de caractérisation restés verts sans
  modification
- Tests de caractérisation sur `LegacyRenderer` avant refactoring (4 types de rapport,
  cas d'erreur, `send()`)
- Test rouge reproduisant le Bug #2 (timezone) avant correctif
- Couverture de `invoice.service.ts` portée à 100 % (statements/branches/fonctions/lignes) :
  `isOverdue`, `applyLatePenalty`, `canBeCancelled`, `nextStatus` — 45 tests, 5 suites
- Ajout d'un template de prompt réutilisable (documentation)
- Nettoyage des références de numérotation obsolètes et correction de `rootDir` dans
  `tsconfig.json`

### Dette connue
- Incohérence de libellé de total entre types de rapport (`TOTAL` / `TOTAL SEMAINE` /
  `TOTAL ANNÉE`) : rendue explicite lors du refactoring, volontairement non corrigée pour
  préserver le texte affiché
- `nextStatus` renvoie `undefined` pour un statut hors du type ; comportement runtime
  actuel verrouillé par test, non traité

[1.0.0]: https://example.invalid/textgen-hub/releases/tag/v1.0.0
