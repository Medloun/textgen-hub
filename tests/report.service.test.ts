import { groupByDay, Transaction } from '../src/services/report.service';

describe('groupByDay - Bug #2 (timezone)', () => {
  const originalTZ = process.env.TZ;

  beforeAll(() => {
    // Fuseau en avance sur UTC (cas Tunisie/Europe), pour reproduire le
    // symptôme indépendamment du fuseau de la machine qui exécute les tests.
    process.env.TZ = 'Europe/Paris';
  });

  afterAll(() => {
    process.env.TZ = originalTZ;
  });

  it('classe une transaction du dimanche 23h30 UTC dans le dimanche, pas le lundi', () => {
    // Dimanche 2 août 2026, 23h30 UTC.
    const tx: Transaction = { timestampUTC: '2026-08-02T23:30:00Z', amount: 100 };

    const groups = groupByDay([tx]);

    // Comportement attendu : la transaction reste rattachée au dimanche (02/08/2026).
    expect(Object.keys(groups)).toEqual(['02/08/2026']);
  });
});
