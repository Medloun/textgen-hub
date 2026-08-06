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
        return this.renderReport('RAPPORT JOURNALIER', lines, 'TOTAL');
      case 'weekly':
        return this.renderReport('RAPPORT HEBDOMADAIRE', lines, 'TOTAL SEMAINE');
      case 'monthly': {
        const total = this.computeTotal(lines);
        const avg = lines.length ? total / lines.length : 0;
        return this.renderReport('RAPPORT MENSUEL', lines, 'TOTAL', `(moyenne: ${avg.toFixed(2)} €)`);
      }
      case 'annual':
        return this.renderReport('RAPPORT ANNUEL', lines, 'TOTAL ANNÉE');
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
