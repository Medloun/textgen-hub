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

export type ReportType = 'daily' | 'weekly' | 'monthly' | 'annual';

export interface ReportLine {
  label: string;
  amount: number;
}

interface ReportConfig {
  title: string;
  totalLabel: string;
  withAverage: boolean;
}

// Libellé du total volontairement non harmonisé entre types ("TOTAL",
// "TOTAL SEMAINE", "TOTAL ANNÉE"...) : incohérence historique préexistante,
// désormais explicite et documentée ici plutôt que dispersée dans du code
// dupliqué. Comportement inchangé — pas d'harmonisation du texte affiché.
const REPORT_CONFIG: Record<ReportType, ReportConfig> = {
  daily: { title: 'RAPPORT JOURNALIER', totalLabel: 'TOTAL', withAverage: false },
  weekly: { title: 'RAPPORT HEBDOMADAIRE', totalLabel: 'TOTAL SEMAINE', withAverage: false },
  monthly: { title: 'RAPPORT MENSUEL', totalLabel: 'TOTAL', withAverage: true },
  annual: { title: 'RAPPORT ANNUEL', totalLabel: 'TOTAL ANNÉE', withAverage: false },
};

export class LegacyRenderer {
  private computeTotal(lines: ReportLine[]): number {
    let total = 0;
    for (const l of lines) total += l.amount;
    return total;
  }

  private formatLines(lines: ReportLine[]): string {
    return lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n');
  }

  private renderReport(title: string, lines: ReportLine[], totalLabel: string, extra?: string): string {
    const total = this.computeTotal(lines);
    const suffix = extra ? ` ${extra}` : '';
    return (
      `=== ${title} ===\n` +
      this.formatLines(lines) +
      `\n${totalLabel}: ${total.toFixed(2)} €${suffix}`
    );
  }

  generate(type: ReportType, lines: ReportLine[]): string {
    switch (type) {
      case 'daily':
      case 'weekly':
      case 'annual': {
        const config = REPORT_CONFIG[type];
        return this.renderReport(config.title, lines, config.totalLabel);
      }
      case 'monthly': {
        const config = REPORT_CONFIG[type];
        const total = this.computeTotal(lines);
        const avg = lines.length ? total / lines.length : 0;
        return this.renderReport(config.title, lines, config.totalLabel, `(moyenne: ${avg.toFixed(2)} €)`);
      }
      default:
        throw new Error(`Type de rapport inconnu: ${type}`);
    }
  }

  send(type: ReportType, content: string, recipient: string): void {
    // Simule un envoi (log) — dans un vrai système : SMTP, API, file d'attente...
    // eslint-disable-next-line no-console
    console.log(`[LegacyRenderer] Envoi du rapport ${type} à ${recipient}`);
    // eslint-disable-next-line no-console
    console.log(content);
  }
}
