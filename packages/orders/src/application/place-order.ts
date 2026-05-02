import { Order, type CustomerId, type LineItem, type OrderId } from "../domain/order.js";
import type { OrderRepository } from "../domain/order-repository.js";
import type { CatalogPort } from "./catalog-port.js";
import type { OrderEventPublisher } from "./event-publisher.js";
import type { Product, ProductId } from "../../../catalog/src/domain/product.js";

export interface PlaceOrderRequestLine {
  productRef: string;
  quantity: number;
}

export type ResolvedProduct = Pick<Product, "name"> & { id: ProductId };

export interface PlaceOrderResult {
  orderId: OrderId;
  totalMinor: number;
  currency: string;
  lineCount: number;
}

export class PlaceOrderUseCase {
  constructor(
    private readonly orders: OrderRepository,
    private readonly catalog: CatalogPort,
    private readonly publisher: OrderEventPublisher,
  ) {}

  execute(customerId: CustomerId, requested: PlaceOrderRequestLine[]): PlaceOrderResult {
    const lines: LineItem[] = requested.map((req) => {
      const snap = this.catalog.lookup(req.productRef);
      if (!snap) {
        throw new Error(`Unknown product: ${req.productRef}`);
      }
      return {
        productRef: snap.productRef,
        productName: snap.productName,
        unitPriceMinor: snap.unitPriceMinor,
        currency: snap.currency,
        quantity: req.quantity,
      };
    });

    const { order, event } = Order.place(customerId, lines);
    this.orders.save(order);
    this.publisher.publish(event);

    return {
      orderId: order.id,
      totalMinor: order.total.amountMinor,
      currency: order.total.currency,
      lineCount: order.lines.length,
    };
  }
}
