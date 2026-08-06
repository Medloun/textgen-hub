import { LegacyRenderer, ReportLine, ReportType } from '../src/legacy/LegacyRenderer';

/**
 * Tests de caractérisation : verrouillent le comportement ACTUEL de
 * LegacyRenderer avant refactoring (Strategy pattern). Doivent rester verts
 * sans modification à chaque commit du refactor — c'est le filet de
 * sécurité qui prouve l'absence de régression observable.
 */
describe('LegacyRenderer (caractérisation avant refactor)', () => {
  const renderer = new LegacyRenderer();
  const lines: ReportLine[] = [
    { label: 'Ventes', amount: 1200.5 },
    { label: 'Services', amount: 340.0 },
  ];

  describe('generate', () => {
    it('génère le rapport journalier', () => {
      expect(renderer.generate('daily', lines)).toBe(
        '=== RAPPORT JOURNALIER ===\n' +
          'Ventes: 1200.50 €\n' +
          'Services: 340.00 €\n' +
          'TOTAL: 1540.50 €'
      );
    });

    it('génère le rapport hebdomadaire', () => {
      expect(renderer.generate('weekly', lines)).toBe(
        '=== RAPPORT HEBDOMADAIRE ===\n' +
          'Ventes: 1200.50 €\n' +
          'Services: 340.00 €\n' +
          'TOTAL SEMAINE: 1540.50 €'
      );
    });

    it('génère le rapport mensuel avec la moyenne', () => {
      expect(renderer.generate('monthly', lines)).toBe(
        '=== RAPPORT MENSUEL ===\n' +
          'Ventes: 1200.50 €\n' +
          'Services: 340.00 €\n' +
          'TOTAL: 1540.50 € (moyenne: 770.25 €)'
      );
    });

    it('génère le rapport annuel', () => {
      expect(renderer.generate('annual', lines)).toBe(
        '=== RAPPORT ANNUEL ===\n' +
          'Ventes: 1200.50 €\n' +
          'Services: 340.00 €\n' +
          'TOTAL ANNÉE: 1540.50 €'
      );
    });

    it("lève une erreur explicite pour un type de rapport inconnu", () => {
      expect(() => renderer.generate('inconnu' as ReportType, lines)).toThrow(
        'Type de rapport inconnu: inconnu'
      );
    });
  });

  describe('send', () => {
    it('logue l\'envoi puis le contenu du rapport', () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

      renderer.send('daily', 'CONTENU DU RAPPORT', 'destinataire@example.com');

      expect(logSpy).toHaveBeenNthCalledWith(
        1,
        '[LegacyRenderer] Envoi du rapport daily à destinataire@example.com'
      );
      expect(logSpy).toHaveBeenNthCalledWith(2, 'CONTENU DU RAPPORT');

      logSpy.mockRestore();
    });
  });
});
