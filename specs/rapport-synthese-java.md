# Feature : Rapport de synthèse réutilisable à partir d'une liste de lignes (portage Java)

## Contexte métier

Portage du besoin métier de [rapport-synthese.md](rapport-synthese.md) (implémenté côté TypeScript dans `src/services/summary.service.ts`) vers le module batch Java, pour illustrer le même concept métier porté dans les deux langages du dépôt.

Les briques existantes de `java-batch/` ne couvrent pas ce besoin proprement :

- `ReportLine.java` / `BatchReportService.java` savent déjà transformer une liste de lignes `{ label, amount }` en texte brut (`renderPlainText`), mais `aggregateTotal()` porte le **Bug #5 volontaire** (dérive d'arrondi en `double` sur accumulation), réservé au module de débogage — on ne doit pas s'y coupler ni le corriger hors de ce module.

Le besoin : une fonction indépendante, pure et testable, prenant une liste de lignes `{ label, amount }` et produisant un texte de synthèse (titre + lignes formatées + total), sans dépendance à `ReportLine`/`BatchReportService`.

## Comportement attendu (Given / When / Then)

**Scénario : synthèse avec plusieurs lignes et titre personnalisé**
- Given une liste de lignes `[SummaryLine("Ventes", 1200.5), SummaryLine("Services", 340)]` et un titre `"RAPPORT TEST"`
- When on appelle `generateSummary(lignes, "RAPPORT TEST")`
- Then le texte retourné est `=== RAPPORT TEST ===\nVentes: 1200.50 €\nServices: 340.00 €\nTOTAL: 1540.50 €`

**Scénario : titre par défaut**
- Given une liste de lignes et aucun titre fourni
- When on appelle `generateSummary(lignes)`
- Then le titre utilisé est `RAPPORT DE SYNTHÈSE`

**Scénario : liste vide**
- Given une liste de lignes vide
- When on appelle `generateSummary(List.of(), "RAPPORT VIDE")`
- Then le texte retourné est `=== RAPPORT VIDE ===\n\nTOTAL: 0.00 €` (pas d'erreur, total à zéro)

**Scénario : calcul du total seul**
- Given une liste de lignes `[SummaryLine("A", 10.5), SummaryLine("B", 4.5), SummaryLine("C", 5)]`
- When on appelle `computeTotal(lignes)`
- Then le résultat est `20.0`

## Contraintes techniques (stack, perfs, compat)

- Java 17, module `java-batch/`, package `com.neoxam.batch`, même style que `BatchReportService` (classe de service simple, pas de framework).
- Aucune dépendance vers `ReportLine.java` ni `BatchReportService.java` : `SummaryLine` est un type indépendant, pour ne pas se coupler au Bug #5 (dérive d'arrondi) réservé au module de débogage.
- Pas de nouvel endpoint ni CLI : la fonctionnalité est exposée uniquement comme classe/méthodes appelables (`SummaryService.computeTotal`, `SummaryService.generateSummary`).
- Testé avec JUnit 5, fichier de test dans `java-batch/src/test/java/com/neoxam/batch/`, lancé via `mvn test`.
- Formatage monétaire : `String.format("%.2f €", ...)` **avec `Locale.ROOT` explicite** — sans cela, `%.2f` sur une JVM en locale française produit une virgule (`1200,50`) au lieu du point attendu (`1200.50`), cassant la correspondance exacte de chaîne. Ce risque existe (non traité) dans `BatchReportService.renderPlainText`.
- Deux surcharges pour le titre (Java n'a pas de paramètre par défaut) : `generateSummary(lines, title)` et `generateSummary(lines)`.

## Hors périmètre

- Correction du Bug #5 (`BatchReportService.aggregateTotal`) : traité dans un module de débogage dédié.
- Modification de `ReportLine.java` ou `BatchReportService.java`.
- Exposition d'un endpoint HTTP ou d'une commande CLI dédiée.
- Gestion multi-devises / internationalisation du format monétaire.
- Troncature ou découpage du texte généré au-delà d'une longueur donnée.

## Critères d'acceptation (checklist testable)

- [x] `generateSummary(lines, title)` retourne exactement `=== TITRE ===\n<ligne1>\n<ligne2>...\nTOTAL: <total> €`
- [x] Chaque ligne est formatée `<label>: <amount avec 2 décimales> €`
- [x] `generateSummary(lines)` sans titre utilise le titre par défaut `RAPPORT DE SYNTHÈSE`
- [x] `generateSummary(List.of(), title)` retourne un total à `0.00 €` sans lever d'erreur
- [x] `computeTotal(lines)` retourne la somme exacte des montants
- [x] Aucune modification apportée à `ReportLine.java`, `BatchReportService.java` ou aux fichiers TypeScript
- [x] `mvn test` passe intégralement (suite existante + nouveaux tests) — vérifié : `BUILD SUCCESS`, 5 tests exécutés (1 `BatchReportServiceTest` + 4 `SummaryServiceTest`), 0 échec

## Note d'implémentation

Maven n'était initialement pas installé sur ce poste. Une installation portable (zip officiel Apache Maven 3.9.16, checksum SHA-512 vérifié) a été déployée dans le profil utilisateur (`C:\Users\mohamed.farhat\tools\apache-maven-3.9.16`), sans droits admin : `JAVA_HOME` et le `PATH` utilisateur pointent désormais vers le JDK 17 (`C:\Program Files\Java\jdk-17.0.18`) et vers `apache-maven-3.9.16\bin`. `mvn test` a ensuite été exécuté avec succès, confirmant au passage que la locale par défaut de ce poste (`fr_FR`) aurait bien cassé le formatage sans le `Locale.ROOT` explicite de `SummaryService`.

## Fichiers concernés

- `java-batch/src/main/java/com/neoxam/batch/SummaryLine.java` — type `{label, amount}` indépendant
- `java-batch/src/main/java/com/neoxam/batch/SummaryService.java` — `computeTotal`, `generateSummary` (2 surcharges)
- `java-batch/src/test/java/com/neoxam/batch/SummaryServiceTest.java` — tests couvrant les scénarios ci-dessus
