import type { Order, OrderId } from "./order.js";

export interface OrderRepository {
  save(order: Order): void;
  findById(id: OrderId): Order | undefined;
}
