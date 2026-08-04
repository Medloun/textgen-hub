import { computeTotal, generateSummary, SummaryLine } from '../src/services/summary.service';

describe('generateSummary', () => {
  it('génère un texte de synthèse avec titre, lignes et total', () => {
    const lines: SummaryLine[] = [
      { label: 'Ventes', amount: 1200.5 },
      { label: 'Services', amount: 340 },
    ];

    expect(generateSummary(lines, 'RAPPORT TEST')).toBe(
      '=== RAPPORT TEST ===\nVentes: 1200.50 €\nServices: 340.00 €\nTOTAL: 1540.50 €',
    );
  });

  it("utilise un titre par défaut quand aucun n'est fourni", () => {
    const lines: SummaryLine[] = [{ label: 'Ventes', amount: 100 }];

    expect(generateSummary(lines)).toBe(
      '=== RAPPORT DE SYNTHÈSE ===\nVentes: 100.00 €\nTOTAL: 100.00 €',
    );
  });

  it('gère une liste vide avec un total à 0.00 €', () => {
    expect(generateSummary([], 'RAPPORT VIDE')).toBe('=== RAPPORT VIDE ===\n\nTOTAL: 0.00 €');
  });
});

describe('computeTotal', () => {
  it('additionne les montants de toutes les lignes', () => {
    const lines: SummaryLine[] = [
      { label: 'A', amount: 10.5 },
      { label: 'B', amount: 4.5 },
      { label: 'C', amount: 5 },
    ];

    expect(computeTotal(lines)).toBe(20);
  });
});
