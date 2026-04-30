export { PlaceOrderUseCase } from "../application/place-order.js";
export type {
  PlaceOrderRequestLine,
  PlaceOrderResult,
} from "../application/place-order.js";
export type { CatalogPort, CatalogSnapshot } from "../application/catalog-port.js";
export type { OrderEventPublisher } from "../application/event-publisher.js";
export type {
  OrderId,
  CustomerId,
  LineItem,
  OrderPlacedEvent,
} from "../domain/order.js";
export { InMemoryOrderRepository } from "../infrastructure/in-memory-order-repository.js";
export {
  InMemoryOrderEventPublisher,
  type OrderPlacedHandler,
} from "../infrastructure/in-memory-event-publisher.js";
export { CatalogServiceAdapter } from "../infrastructure/catalog-acl.js";
