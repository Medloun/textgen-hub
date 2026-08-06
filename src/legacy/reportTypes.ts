/**
 * Types partagés entre LegacyRenderer et les stratégies de rendu
 * (src/legacy/reportStrategies.ts). Isolés dans leur propre fichier pour
 * éviter toute dépendance circulaire entre les deux modules.
 */

export type ReportType = 'daily' | 'weekly' | 'monthly' | 'annual';

export interface ReportLine {
  label: string;
  amount: number;
}
