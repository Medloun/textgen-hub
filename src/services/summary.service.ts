/**
 * Génération d'un rapport de synthèse en texte brut à partir d'une liste
 * de lignes { label, amount }. Fonction pure et réutilisable, indépendante
 * de LegacyRenderer (dont le refactor est traité dans un autre module).
 */

export interface SummaryLine {
  label: string;
  amount: number;
}

export function computeTotal(lines: SummaryLine[]): number {
  return lines.reduce((sum, l) => sum + l.amount, 0);
}

export function generateSummary(lines: SummaryLine[], title = 'RAPPORT DE SYNTHÈSE'): string {
  const total = computeTotal(lines);
  const body = lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n');
  return `=== ${title} ===\n${body}\nTOTAL: ${total.toFixed(2)} €`;
}
