import { ReportLine, ReportType } from './reportTypes';

/**
 * Pattern Strategy : une classe par type de rapport, une interface commune.
 * Ajouter un nouveau ReportType n'implique plus de modifier LegacyRenderer
 * (voir Bug/smell #2, switch géant) : on ajoute une classe + une entrée dans
 * `reportStrategies` ci-dessous.
 */
export interface ReportStrategy {
  render(lines: ReportLine[]): string;
}

interface ReportConfig {
  title: string;
  totalLabel: string;
}

// Libellé du total volontairement non harmonisé entre types ("TOTAL",
// "TOTAL SEMAINE", "TOTAL ANNÉE"...) : incohérence historique préexistante,
// rendue explicite ici plutôt que dispersée dans du code dupliqué (voir
// Commit 4). Comportement inchangé — pas d'harmonisation du texte affiché.
const REPORT_CONFIG: Record<ReportType, ReportConfig> = {
  daily: { title: 'RAPPORT JOURNALIER', totalLabel: 'TOTAL' },
  weekly: { title: 'RAPPORT HEBDOMADAIRE', totalLabel: 'TOTAL SEMAINE' },
  monthly: { title: 'RAPPORT MENSUEL', totalLabel: 'TOTAL' },
  annual: { title: 'RAPPORT ANNUEL', totalLabel: 'TOTAL ANNÉE' },
};

function computeTotal(lines: ReportLine[]): number {
  let total = 0;
  for (const l of lines) total += l.amount;
  return total;
}

function formatLines(lines: ReportLine[]): string {
  return lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n');
}

function renderReport(title: string, lines: ReportLine[], totalLabel: string, extra?: string): string {
  const total = computeTotal(lines);
  const suffix = extra ? ` ${extra}` : '';
  return (
    `=== ${title} ===\n` +
    formatLines(lines) +
    `\n${totalLabel}: ${total.toFixed(2)} €${suffix}`
  );
}

class DailyReportStrategy implements ReportStrategy {
  render(lines: ReportLine[]): string {
    return renderReport(REPORT_CONFIG.daily.title, lines, REPORT_CONFIG.daily.totalLabel);
  }
}

class WeeklyReportStrategy implements ReportStrategy {
  render(lines: ReportLine[]): string {
    return renderReport(REPORT_CONFIG.weekly.title, lines, REPORT_CONFIG.weekly.totalLabel);
  }
}

class MonthlyReportStrategy implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = computeTotal(lines);
    const avg = lines.length ? total / lines.length : 0;
    return renderReport(
      REPORT_CONFIG.monthly.title,
      lines,
      REPORT_CONFIG.monthly.totalLabel,
      `(moyenne: ${avg.toFixed(2)} €)`
    );
  }
}

class AnnualReportStrategy implements ReportStrategy {
  render(lines: ReportLine[]): string {
    return renderReport(REPORT_CONFIG.annual.title, lines, REPORT_CONFIG.annual.totalLabel);
  }
}

// Record<ReportType, ReportStrategy> : TypeScript vérifie à la compilation
// que les 4 types sont couverts. Ajouter un ReportType sans lui associer de
// stratégie devient une erreur de compilation, plus une erreur runtime
// silencieuse (smell #7).
export const reportStrategies: Record<ReportType, ReportStrategy> = {
  daily: new DailyReportStrategy(),
  weekly: new WeeklyReportStrategy(),
  monthly: new MonthlyReportStrategy(),
  annual: new AnnualReportStrategy(),
};
