import type { OrderPlacedEvent } from "../domain/order.js";

export interface OrderEventPublisher {
  publish(event: OrderPlacedEvent): void;
}
