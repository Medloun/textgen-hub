import {
  applyLatePenalty,
  calculateTTC,
  canBeCancelled,
  getOverdueInvoices,
  Invoice,
  isOverdue,
  nextStatus,
} from '../src/services/invoice.service';

const MS_PAR_JOUR = 86_400_000;

function makeInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: 'INV-1',
    amountHT: 1000,
    vatRate: 0.2,
    status: 'sent',
    dueDate: new Date('2026-06-01'),
    ...overrides,
  };
}

describe('calculateTTC', () => {
  it('calcule le TTC avec un taux de TVA standard', () => {
    const invoice: Invoice = {
      id: 'INV-1',
      amountHT: 100,
      vatRate: 0.2,
      status: 'sent',
      dueDate: new Date('2026-12-01'),
    };
    expect(calculateTTC(invoice)).toBe(120);
  });
});

describe('getOverdueInvoices', () => {
  const today = new Date('2026-08-04');

  it('paramètres omis -> utilise demoInvoices et la date du jour par défaut', () => {
    expect(() => getOverdueInvoices()).not.toThrow();
    expect(Array.isArray(getOverdueInvoices())).toBe(true);
  });

  it('ne retourne que les factures en retard (statut actif + échéance dépassée)', () => {
    const enRetard: Invoice = {
      id: 'INV-1',
      amountHT: 100,
      vatRate: 0.2,
      status: 'sent',
      dueDate: new Date('2026-06-01'),
    };
    const nonEchue: Invoice = {
      id: 'INV-2',
      amountHT: 100,
      vatRate: 0.2,
      status: 'sent',
      dueDate: new Date('2026-12-01'),
    };
    expect(getOverdueInvoices([enRetard, nonEchue], today)).toEqual([enRetard]);
  });

  it('exclut une facture payée même si son échéance est dépassée', () => {
    const facturePayee: Invoice = {
      id: 'INV-3',
      amountHT: 100,
      vatRate: 0.2,
      status: 'paid',
      dueDate: new Date('2026-06-01'),
    };
    expect(getOverdueInvoices([facturePayee], today)).toEqual([]);
  });

  it('exclut une facture annulée même si son échéance est dépassée', () => {
    const factureAnnulee: Invoice = {
      id: 'INV-4',
      amountHT: 100,
      vatRate: 0.2,
      status: 'cancelled',
      dueDate: new Date('2026-06-01'),
    };
    expect(getOverdueInvoices([factureAnnulee], today)).toEqual([]);
  });

  it('exclut une facture dont l\'échéance n\'est pas encore atteinte', () => {
    const factureFuture: Invoice = {
      id: 'INV-5',
      amountHT: 100,
      vatRate: 0.2,
      status: 'draft',
      dueDate: new Date('2026-12-01'),
    };
    expect(getOverdueInvoices([factureFuture], today)).toEqual([]);
  });
});

describe('isOverdue', () => {
  const today = new Date('2026-08-04');

  it('paramètre today omis -> utilise la date du jour par défaut', () => {
    const factureTresAncienne = makeInvoice({ status: 'sent', dueDate: new Date('2000-01-01') });
    const factureTresFuture = makeInvoice({ status: 'sent', dueDate: new Date('2999-01-01') });
    expect(isOverdue(factureTresAncienne)).toBe(true);
    expect(isOverdue(factureTresFuture)).toBe(false);
  });

  it('cas nominal : facture active dont l\'échéance est dépassée -> true', () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: new Date('2026-06-01') });
    expect(isOverdue(invoice, today)).toBe(true);
  });

  it('cas nominal : facture active dont l\'échéance n\'est pas atteinte -> false', () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: new Date('2026-12-01') });
    expect(isOverdue(invoice, today)).toBe(false);
  });

  it('cas limite : échéance strictement égale à aujourd\'hui -> false (pas encore en retard)', () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: new Date(today.getTime()) });
    expect(isOverdue(invoice, today)).toBe(false);
  });

  it('cas limite : échéance dépassée d\'une seule milliseconde -> true', () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: new Date(today.getTime() - 1) });
    expect(isOverdue(invoice, today)).toBe(true);
  });

  it('une facture payée n\'est jamais en retard, même échéance dépassée', () => {
    const invoice = makeInvoice({ status: 'paid', dueDate: new Date('2020-01-01') });
    expect(isOverdue(invoice, today)).toBe(false);
  });

  it('une facture annulée n\'est jamais en retard, même échéance dépassée', () => {
    const invoice = makeInvoice({ status: 'cancelled', dueDate: new Date('2020-01-01') });
    expect(isOverdue(invoice, today)).toBe(false);
  });

  it("cas d'erreur : échéance invalide (Date NaN) -> false plutôt qu'une exception (comportement actuel, pas une garantie souhaitable)", () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: new Date('date-invalide') });
    expect(isOverdue(invoice, today)).toBe(false);
  });
});

describe('applyLatePenalty', () => {
  it('paramètre today omis -> utilise la date du jour par défaut', () => {
    const facture = makeInvoice({ status: 'sent', dueDate: new Date('2000-01-01') });
    expect(applyLatePenalty(facture)).toBeGreaterThan(calculateTTC(facture));
  });

  it('cas nominal : facture non en retard -> TTC sans pénalité', () => {
    const invoice = makeInvoice({ dueDate: new Date('2026-12-01') });
    const today = new Date('2026-08-04');
    expect(applyLatePenalty(invoice, today)).toBe(calculateTTC(invoice));
  });

  it('cas nominal : retard <= 10 jours -> pénalité de 1%', () => {
    const dueDate = new Date('2026-06-01');
    const invoice = makeInvoice({ dueDate });
    const today = new Date(dueDate.getTime() + 5 * MS_PAR_JOUR);
    expect(applyLatePenalty(invoice, today)).toBe(1212); // 1200 * 1.01
  });

  it('cas nominal : retard entre 11 et 30 jours -> pénalité de 5%', () => {
    const dueDate = new Date('2026-06-01');
    const invoice = makeInvoice({ dueDate });
    const today = new Date(dueDate.getTime() + 20 * MS_PAR_JOUR);
    expect(applyLatePenalty(invoice, today)).toBe(1260); // 1200 * 1.05
  });

  it('cas nominal : retard > 30 jours -> pénalité de 10%', () => {
    const dueDate = new Date('2026-06-01');
    const invoice = makeInvoice({ dueDate });
    const today = new Date(dueDate.getTime() + 45 * MS_PAR_JOUR);
    expect(applyLatePenalty(invoice, today)).toBe(1320); // 1200 * 1.10
  });

  it('cas limite : retard de exactement 10 jours -> encore la tranche à 1% (pas > 10)', () => {
    const dueDate = new Date('2026-06-01');
    const invoice = makeInvoice({ dueDate });
    const today = new Date(dueDate.getTime() + 10 * MS_PAR_JOUR);
    expect(applyLatePenalty(invoice, today)).toBe(1212); // 1200 * 1.01
  });

  it('cas limite : retard de exactement 11 jours -> bascule à la tranche à 5%', () => {
    const dueDate = new Date('2026-06-01');
    const invoice = makeInvoice({ dueDate });
    const today = new Date(dueDate.getTime() + 11 * MS_PAR_JOUR);
    expect(applyLatePenalty(invoice, today)).toBe(1260); // 1200 * 1.05
  });

  it('cas limite : retard de exactement 30 jours -> encore la tranche à 5% (pas > 30)', () => {
    const dueDate = new Date('2026-06-01');
    const invoice = makeInvoice({ dueDate });
    const today = new Date(dueDate.getTime() + 30 * MS_PAR_JOUR);
    expect(applyLatePenalty(invoice, today)).toBe(1260); // 1200 * 1.05
  });

  it('cas limite : retard de exactement 31 jours -> bascule à la tranche à 10%', () => {
    const dueDate = new Date('2026-06-01');
    const invoice = makeInvoice({ dueDate });
    const today = new Date(dueDate.getTime() + 31 * MS_PAR_JOUR);
    expect(applyLatePenalty(invoice, today)).toBe(1320); // 1200 * 1.10
  });

  it("cas d'erreur/interaction : facture payée avec échéance très dépassée -> aucune pénalité appliquée", () => {
    const dueDate = new Date('2020-01-01');
    const invoice = makeInvoice({ status: 'paid', dueDate });
    const today = new Date('2026-08-04');
    expect(applyLatePenalty(invoice, today)).toBe(calculateTTC(invoice));
  });
});

describe('canBeCancelled', () => {
  it('cas nominal : une facture brouillon peut être annulée', () => {
    expect(canBeCancelled(makeInvoice({ status: 'draft' }))).toBe(true);
  });

  it('cas nominal : une facture envoyée peut être annulée', () => {
    expect(canBeCancelled(makeInvoice({ status: 'sent' }))).toBe(true);
  });

  it("cas limite : une facture payée ne peut plus être annulée", () => {
    expect(canBeCancelled(makeInvoice({ status: 'paid' }))).toBe(false);
  });

  it('cas limite : une facture déjà annulée ne peut pas être ré-annulée', () => {
    expect(canBeCancelled(makeInvoice({ status: 'cancelled' }))).toBe(false);
  });
});

describe('nextStatus', () => {
  it('cas nominal : brouillon -> envoyée', () => {
    expect(nextStatus(makeInvoice({ status: 'draft' }))).toBe('sent');
  });

  it('cas nominal : envoyée -> payée', () => {
    expect(nextStatus(makeInvoice({ status: 'sent' }))).toBe('paid');
  });

  it('cas limite (état terminal) : payée -> reste payée', () => {
    expect(nextStatus(makeInvoice({ status: 'paid' }))).toBe('paid');
  });

  it('cas limite (état terminal) : annulée -> reste annulée', () => {
    expect(nextStatus(makeInvoice({ status: 'cancelled' }))).toBe('cancelled');
  });

  it("cas d'erreur : statut invalide non prévu par le type -> undefined à l'exécution (l'exhaustivité n'est vérifiée qu'à la compilation)", () => {
    const invoice = makeInvoice({ status: 'inconnu' as Invoice['status'] });
    expect(nextStatus(invoice)).toBeUndefined();
  });
});
