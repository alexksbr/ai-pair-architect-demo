import type { Order, OrderId } from "../domain/order.js";
import type { OrderRepository } from "../domain/order-repository.js";

export class InMemoryOrderRepository implements OrderRepository {
  private readonly store = new Map<OrderId, Order>();

  save(order: Order): void {
    this.store.set(order.id, order);
  }

  findById(id: OrderId): Order | undefined {
    return this.store.get(id);
  }
}
