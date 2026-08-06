/**
 * LegacyRenderer — module legacy à refactorer (module de refactoring dédié).
 *
 * Code smells volontaires :
 *  - God Class : une seule classe gère génération, formatage ET envoi.
 *  - Switch géant sur le type de rapport (violation OCP : ajouter un
 *    nouveau type de rapport impose de modifier cette classe).
 *  - Logique dupliquée entre les branches (le calcul du total est
 *    recopié quasi à l'identique dans chaque case).
 *
 * Piste de refactoring attendue : pattern Strategy (une classe par type
 * de rapport, une interface commune), extraction du calcul de total.
 */

import { reportStrategies } from './reportStrategies';
import { ReportLine, ReportType } from './reportTypes';

export type { ReportType, ReportLine } from './reportTypes';

export class LegacyRenderer {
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
    // Simule un envoi (log) — dans un vrai système : SMTP, API, file d'attente...
    // eslint-disable-next-line no-console
    console.log(`[LegacyRenderer] Envoi du rapport ${type} à ${recipient}`);
    // eslint-disable-next-line no-console
    console.log(content);
  }
}
