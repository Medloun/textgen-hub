# Feature : Endpoint listant les factures en retard (portage Java)

## Contexte métier

Portage du besoin métier de [factures-en-retard.md](factures-en-retard.md) (implémenté côté TypeScript dans
`src/services/invoice.service.ts` : `Invoice`, `isOverdue`, `demoInvoices`, `getOverdueInvoices`) vers le module
batch Java, pour illustrer le même concept métier porté dans les deux langages du dépôt.

Le module `java-batch/` ne connaît aujourd'hui aucune notion de facture — aucun type `Invoice` ni logique de retard
n'y existe. Le besoin : porter `isOverdue` et `getOverdueInvoices`, avec le même jeu de données de démonstration,
sans dépendance à `ReportLine`/`BatchReportService`/`SummaryLine`/`SummaryService` (types déjà présents dans le
module, mais sans rapport avec la notion de facture).

`calculateTTC`, `applyLatePenalty`, `canBeCancelled` et `nextStatus` restent hors périmètre : côté TypeScript, ils
sont volontairement peu couverts par les tests (module de formation "revue de code & tests" dédié) — on ne porte
que ce qui a été effectivement testé et livré : `isOverdue` et `getOverdueInvoices`.

## Comportement attendu (Given / When / Then)

**Scénario : liste ne contenant que les factures en retard**
- Given le jeu de factures de démo (`InvoiceService.demoInvoices()`) et une date `today` fixée au 2026-08-04
- When on appelle `getOverdueInvoices(demoInvoices(), today)`
- Then le résultat contient uniquement `INV-001` et `INV-002` (statut `SENT`, échéance dépassée)

**Scénario : facture payée en retard exclue**
- Given une facture `PAID` avec `dueDate` dans le passé
- When on appelle `getOverdueInvoices(List.of(facture), today)`
- Then le résultat est une liste vide

**Scénario : facture annulée en retard exclue**
- Given une facture `CANCELLED` avec `dueDate` dans le passé
- When on appelle `getOverdueInvoices(List.of(facture), today)`
- Then le résultat est une liste vide

**Scénario : facture non échue exclue**
- Given une facture `DRAFT` avec `dueDate` dans le futur
- When on appelle `getOverdueInvoices(List.of(facture), today)`
- Then le résultat est une liste vide

**Scénario : `isOverdue` seule**
- Given une facture `SENT` avec `dueDate` dans le passé et une date `today` fixée
- When on appelle `isOverdue(facture, today)`
- Then le résultat est `true`

## Contraintes techniques (stack, perfs, compat)

- Java 17, module `java-batch/`, package `com.neoxam.batch`, même style que `SummaryService`/`SummaryLine`
  (classes simples, champs immuables, pas de framework).
- `InvoiceStatus` porté en `enum` Java (`DRAFT`, `SENT`, `PAID`, `CANCELLED`) — équivalent typé de l'union de
  chaînes TypeScript `'draft' | 'sent' | 'paid' | 'cancelled'`.
- `dueDate` porté en `java.time.LocalDate` (pas d'heure dans le besoin métier), comparé via `isBefore`/`isAfter`,
  équivalent de la comparaison de timestamps `dueDate.getTime() < today.getTime()` côté TypeScript.
- Java n'a pas de paramètre par défaut : `isOverdue`/`getOverdueInvoices` ont chacune deux surcharges (avec/sans
  `today`), et une surcharge sans arguments pour `getOverdueInvoices()` qui utilise le jeu de démo.
- Aucune dépendance vers `ReportLine.java`, `BatchReportService.java`, `SummaryLine.java` ou `SummaryService.java`.
- Pas de nouvel endpoint HTTP ni de commande CLI : la fonctionnalité est exposée uniquement comme méthodes
  appelables (`InvoiceService.isOverdue`, `InvoiceService.getOverdueInvoices`), comme le portage précédent
  (`SummaryService`).
- Testé avec JUnit 5, fichier de test dans `java-batch/src/test/java/com/neoxam/batch/`, lancé via `mvn test`.

## Hors périmètre

- Portage de `calculateTTC`, `applyLatePenalty`, `canBeCancelled`, `nextStatus` (non couverts par des tests côté
  TypeScript, réservés au module de formation dédié).
- Modification de `ReportLine.java`, `BatchReportService.java`, `SummaryLine.java`, `SummaryService.java` ou des
  fichiers TypeScript.
- Exposition d'un endpoint HTTP ou d'une commande CLI dédiée.
- Persistance réelle des factures (le jeu de démo reste une liste en mémoire, comme côté TypeScript).

## Critères d'acceptation (checklist testable)

- [ ] `isOverdue(invoice, today)` retourne `false` pour un statut `PAID` ou `CANCELLED`, quelle que soit `dueDate`
- [ ] `isOverdue(invoice, today)` retourne `true` uniquement si le statut est actif et `dueDate` avant `today`
- [ ] `getOverdueInvoices(invoices, today)` ne retourne que les factures pour lesquelles `isOverdue` est vrai
- [ ] `getOverdueInvoices()` sans argument filtre le jeu de démo avec la date du jour
- [ ] Aucune modification de `ReportLine.java`, `BatchReportService.java`, `SummaryLine.java`, `SummaryService.java`
      ni des fichiers TypeScript
- [ ] `mvn test` passe intégralement (suite existante + nouveaux tests)

## Fichiers concernés

- `java-batch/src/main/java/com/neoxam/batch/InvoiceStatus.java` (nouveau) — enum `DRAFT`/`SENT`/`PAID`/`CANCELLED`
- `java-batch/src/main/java/com/neoxam/batch/Invoice.java` (nouveau) — type `{id, amountHT, vatRate, status, dueDate}`
- `java-batch/src/main/java/com/neoxam/batch/InvoiceService.java` (nouveau) — `isOverdue`, `getOverdueInvoices`, `demoInvoices`
- `java-batch/src/test/java/com/neoxam/batch/InvoiceServiceTest.java` (nouveau) — tests couvrant les scénarios ci-dessus
