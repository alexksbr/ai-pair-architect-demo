import type { OrderPlacedEvent } from "../domain/order.js";
import type { OrderEventPublisher } from "../application/event-publisher.js";

export type OrderPlacedHandler = (event: OrderPlacedEvent) => void;

export class InMemoryOrderEventPublisher implements OrderEventPublisher {
  private readonly handlers: OrderPlacedHandler[] = [];

  subscribe(handler: OrderPlacedHandler): void {
    this.handlers.push(handler);
  }

  publish(event: OrderPlacedEvent): void {
    for (const handler of this.handlers) {
      handler(event);
    }
  }
}
