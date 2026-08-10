# Notes de version — TextGen Hub 1.0.0

**Date de publication :** 10 août 2026
**Version précédente :** aucune — première version publiée

## En bref

Première version de TextGen Hub : une nouvelle consultation des factures en retard et
cinq corrections portant sur la connexion, les rapports quotidiens, les compteurs de
traitement, les transferts simultanés et les totaux affichés.

Aucune action n'est requise avant la mise en service.

## Nouveautés

### Facturation

- **Consultation des factures en retard.** Une nouvelle consultation restitue la liste des
  factures échues et non réglées. Les factures payées, annulées ou non encore échues en sont
  exclues automatiquement.

## Corrections

### Connexion

- Correction d'un défaut qui faisait échouer toute tentative de connexion, y compris avec un
  mot de passe valide. La connexion fonctionne désormais normalement.

### Rapports

- Correction d'une erreur d'affectation de date sur les rapports journaliers : les opérations
  enregistrées en fin de journée étaient comptabilisées sur le jour suivant. Les rapports
  reflètent désormais la bonne journée.
- Correction d'un écart de quelques centimes entre le total affiché d'un rapport et la somme
  des lignes qui le composent. L'écart augmentait avec le nombre de lignes ; le total et les
  lignes sont désormais cohérents.

### Traitement des commandes

- Correction d'un compteur de commandes traitées qui pouvait afficher un nombre inférieur à
  la réalité lors de traitements simultanés. Le décompte est désormais exact.

### Transferts

- Correction d'échecs de transferts lorsque plusieurs opérations étaient lancées en même
  temps (message « base verrouillée »). Les transferts simultanés aboutissent désormais.

## Qualité et fiabilité

- Le module de génération de rapports a été entièrement réorganisé en interne, sans aucun
  changement du contenu ni du format des rapports produits. Cette réorganisation facilite
  l'ajout de nouveaux types de rapports dans les prochaines versions.
- La couverture de tests du module de facturation a été portée à 100 %.
