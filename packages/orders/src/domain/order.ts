import { Money, type Id, newId, type DomainEvent } from "@demo/shared-kernel";

export type OrderId = Id<"ord">;
export type CustomerId = Id<"cust">;

export interface LineItem {
  readonly productRef: string;
  readonly productName: string;
  readonly unitPriceMinor: number;
  readonly currency: string;
  readonly quantity: number;
}

export interface OrderPlacedEvent extends DomainEvent<"OrderPlaced"> {
  readonly orderId: OrderId;
  readonly customerId: CustomerId;
  readonly lines: ReadonlyArray<LineItem>;
  readonly totalMinor: number;
  readonly currency: string;
}

export class Order {
  private constructor(
    public readonly id: OrderId,
    public readonly customerId: CustomerId,
    public readonly lines: ReadonlyArray<LineItem>,
    public readonly total: Money,
  ) {}

  static place(customerId: CustomerId, lines: LineItem[]): {
    order: Order;
    event: OrderPlacedEvent;
  } {
    const { currency, totalMinor } = Order.assertLineInvariants(lines);
    const id = newId<"ord">("ord");
    const order = new Order(id, customerId, lines, Money.of(totalMinor, currency));
    const event: OrderPlacedEvent = {
      name: "OrderPlaced",
      occurredAt: new Date(),
      orderId: id,
      customerId,
      lines,
      totalMinor,
      currency,
    };
    return { order, event };
  }

  private static assertLineInvariants(lines: LineItem[]): { currency: string; totalMinor: number } {
    if (lines.length === 0) {
      throw new Error("Order must have at least one line item");
    }
    const currency = lines[0]!.currency;
    let totalMinor = 0;
    for (const line of lines) {
      if (line.currency !== currency) {
        throw new Error("All line items must share a currency");
      }
      if (line.quantity <= 0) {
        throw new Error("Line quantity must be positive");
      }
      totalMinor += line.unitPriceMinor * line.quantity;
    }
    return { currency, totalMinor };
  }
}
