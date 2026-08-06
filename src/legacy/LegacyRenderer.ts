/**
 * LegacyRenderer — façade fine, chaque responsabilité déléguée à une unité
 * dédiée et testable indépendamment :
 *  - génération du contenu : reportStrategies.ts (pattern Strategy, une
 *    classe par type de rapport) ;
 *  - envoi : notifier.ts (Notifier injectable, ConsoleNotifier par défaut).
 *
 * Ancien God Class (génération + formatage + envoi dans une seule classe,
 * switch géant, logique dupliquée) refactoré — voir l'historique git pour
 * la séquence de commits, un par code smell.
 */

import { ConsoleNotifier, Notifier } from './notifier';
import { reportStrategies } from './reportStrategies';
import { ReportLine, ReportType } from './reportTypes';

export type { ReportType, ReportLine } from './reportTypes';

export class LegacyRenderer {
  constructor(private notifier: Notifier = new ConsoleNotifier()) {}

  generate(type: ReportType, lines: ReportLine[]): string {
    // reportStrategies est un Record<ReportType, ReportStrategy> : pour
    // toute valeur de ReportType connue à la compilation, la stratégie
    // existe forcément (vérifié par TypeScript). Le contrôle ci-dessous ne
    // couvre que le cas d'une valeur invalide reçue à l'exécution (ex:
    // req.params.type castée en ReportType côté app.ts, non vérifiée par
    // TypeScript).
    const strategy = reportStrategies[type];
    if (!strategy) {
      throw new Error(`Type de rapport inconnu: ${type}`);
    }
    return strategy.render(lines);
  }

  send(type: ReportType, content: string, recipient: string): void {
    this.notifier.notify(type, content, recipient);
  }
}
