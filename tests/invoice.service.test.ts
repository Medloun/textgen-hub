import { calculateTTC, getOverdueInvoices, Invoice } from '../src/services/invoice.service';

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

// Volontairement absent : tests pour isOverdue, applyLatePenalty,
// canBeCancelled, nextStatus -> couverture initiale < 20% (objectif du module de revue de code & tests dédié).
