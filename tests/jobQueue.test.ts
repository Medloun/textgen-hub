import { OrderQueue, Order } from '../src/async/jobQueue';

describe('OrderQueue - Bug #3 (race condition async)', () => {
  it('processedCount doit correspondre au nombre de commandes traitées en parallèle, sur plusieurs exécutions', async () => {
    const ORDER_COUNT = 50;
    const RUNS = 20; // plusieurs exécutions pour couvrir l'intermittence du bug corrigé

    for (let run = 0; run < RUNS; run++) {
      const queue = new OrderQueue();
      const orders: Order[] = Array.from({ length: ORDER_COUNT }, (_, i) => ({
        id: `ORD-${i}`,
        amount: 10,
      }));

      await queue.processAll(orders);

      expect(queue.getProcessedCount()).toBe(ORDER_COUNT);
      expect(queue.getProcessedOrders()).toHaveLength(ORDER_COUNT);
    }
  });
});
