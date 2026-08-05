import { getConnection } from '../db';

/** Durée du traitement métier simulé (frais, anti-fraude...), hors transaction. */
const BUSINESS_WORK_MS = 300;

/** Attente maximale d'un verrou d'écriture SQLite, largement supérieure à la
 *  durée de détention réelle du verrou (transaction courte). */
const LOCK_TIMEOUT_MS = 5_000;

/**
 * Transfert de fonds entre deux comptes.
 *
 * Historique (Bug #4, corrigé) : le symptôme était une erreur SQLITE_BUSY
 * "database is locked" intermittente sous charge concurrente. Le diagnostic
 * "deadlock entre transferts opposés" était un faux-ami : SQLite ne verrouille
 * pas par ligne mais prend un verrou d'écriture sur toute la base, donc pas
 * d'attente circulaire possible. La cause réelle était une simple contention :
 * le traitement métier (300 ms) était exécuté *à l'intérieur* de la
 * transaction, alors que le timeout de verrou n'était que de 100 ms — tout
 * transfert concurrent échouait donc systématiquement, quel que soit son sens.
 *
 * Correctif : traitement métier sorti de la transaction, transaction réduite
 * aux seules opérations SQL, timeout de verrou dimensionné en conséquence, et
 * ROLLBACK qui ne masque plus l'erreur d'origine.
 */
export function transfer(fromId: number, toId: number, amount: number): void {
  // Traitement métier hors transaction : aucun verrou n'est détenu pendant ce temps.
  const busyUntil = Date.now() + BUSINESS_WORK_MS;
  while (Date.now() < busyUntil) {
    /* travail simulé */
  }

  const db = getConnection(LOCK_TIMEOUT_MS);
  try {
    db.prepare('BEGIN IMMEDIATE').run();
    try {
      const from = db.prepare('SELECT balance FROM accounts WHERE id = ?').get(fromId) as
        | { balance: number }
        | undefined;
      if (!from || from.balance < amount) {
        throw new Error('Solde insuffisant');
      }

      db.prepare('UPDATE accounts SET balance = balance - ? WHERE id = ?').run(amount, fromId);
      db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(amount, toId);
      db.prepare('COMMIT').run();
    } catch (err) {
      // La transaction est bien ouverte ici ; un échec du ROLLBACK ne doit pas
      // écraser l'erreur métier ou SQL d'origine.
      try {
        db.prepare('ROLLBACK').run();
      } catch {
        /* rollback best-effort */
      }
      throw err;
    }
  } finally {
    db.close();
  }
}
