import type { Id } from "@demo/shared-kernel";

import {
  CatalogService,
  InMemoryProductRepository,
} from "@demo/catalog";

import {
  PlaceOrderUseCase,
  InMemoryOrderRepository,
  InMemoryOrderEventPublisher,
  CatalogServiceAdapter,
  type CustomerId,
  type OrderPlacedEvent,
} from "@demo/orders";

import {
  RequestShipmentUseCase,
  InMemoryShipmentRepository,
} from "@demo/shipping";

function main(): void {
  // --- Catalog setup
  const catalog = new CatalogService(new InMemoryProductRepository());
  const tshirt = catalog.addProduct("Linen T-Shirt", 1900, "EUR");
  const mug = catalog.addProduct("Espresso Mug", 800, "EUR");

  // --- Orders setup, talking to Catalog ONLY through the ACL
  const orderRepo = new InMemoryOrderRepository();
  const orderEvents = new InMemoryOrderEventPublisher();
  const placeOrder = new PlaceOrderUseCase(
    orderRepo,
    new CatalogServiceAdapter(catalog),
    orderEvents,
  );

  // --- Shipping setup
  const shipmentRepo = new InMemoryShipmentRepository();
  const requestShipment = new RequestShipmentUseCase(shipmentRepo);

  // --- Cross-context glue: translate OrderPlaced -> RequestShipmentCommand
  // This translation lives in the composition root, NOT inside Shipping,
  // so Shipping has no knowledge of Orders' event shape.
  orderEvents.subscribe((event: OrderPlacedEvent) => {
    const itemCount = event.lines.reduce((acc, l) => acc + l.quantity, 0);
    const result = requestShipment.execute({
      orderRef: event.orderId,
      itemCount,
      destination: { street: "Hauptstrasse 1", city: "Vienna", country: "AT" },
    });
    console.log(
      `Shipment ${result.shipmentId} created for ${result.orderRef} → ${result.destination}`,
    );
  });

  // --- Run the scenario
  const customerId = "cust_42" as Id<"cust"> as CustomerId;
  const result = placeOrder.execute(customerId, [
    { productRef: tshirt.id, quantity: 2 },
    { productRef: mug.id, quantity: 1 },
  ]);

  const totalEuros = (result.totalMinor / 100).toFixed(2);
  console.log(
    `Placed order ${result.orderId} for ${customerId} ` +
      `(${result.lineCount} items, total ${result.currency} ${totalEuros})`,
  );
}

main();
