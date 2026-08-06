import { ReportType } from './reportTypes';

/**
 * Abstraction d'envoi, injectable dans LegacyRenderer. Permet de substituer
 * un vrai canal (SMTP, API, file d'attente...) sans toucher à LegacyRenderer,
 * et isole console.log dans une seule implémentation, testable via un
 * notifier factice (voir smells #8 et #9).
 */
export interface Notifier {
  notify(type: ReportType, content: string, recipient: string): void;
}

export class ConsoleNotifier implements Notifier {
  notify(type: ReportType, content: string, recipient: string): void {
    // Simule un envoi (log) — dans un vrai système : SMTP, API, file d'attente...
    // eslint-disable-next-line no-console
    console.log(`[LegacyRenderer] Envoi du rapport ${type} à ${recipient}`);
    // eslint-disable-next-line no-console
    console.log(content);
  }
}
