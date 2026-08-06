/**
 * File de traitement de commandes en parallèle.
 *
 * Bug #3 (race condition async) corrigé : l'incrément de `processedCount`
 * se fait désormais sans `await` intermédiaire entre la lecture et
 * l'écriture. JS étant mono-thread, une section sans `await` s'exécute de
 * façon atomique vis-à-vis des autres tâches — plus de fenêtre de course.
 */

export interface Order {
  id: string;
  amount: number;
}

export class OrderQueue {
  private processedCount = 0;
  private processedOrders: Order[] = [];

  async processOrder(order: Order): Promise<void> {
    // Simule un traitement asynchrone (appel API, écriture DB...)
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 15));

    this.processedCount += 1; // atomique : pas d'await entre lecture et écriture
    this.processedOrders.push(order);
  }

  async processAll(orders: Order[]): Promise<void> {
    await Promise.all(orders.map((o) => this.processOrder(o)));
  }

  getProcessedCount(): number {
    return this.processedCount;
  }

  getProcessedOrders(): Order[] {
    return this.processedOrders;
  }
}
