import { Address } from "../domain/address.js";
import { Shipment, type ShipmentId } from "../domain/shipment.js";
import type { ShipmentRepository } from "../domain/shipment-repository.js";

/**
 * Inbound request shape for Shipping. Defined here in Shipping's own terms
 * so this context never depends on Orders. The composition root (app/) is
 * responsible for translating an OrderPlaced event into this request.
 */
export interface RequestShipmentCommand {
  readonly orderRef: string;
  readonly itemCount: number;
  readonly destination: {
    readonly street: string;
    readonly city: string;
    readonly country: string;
  };
}

export interface ShipmentResult {
  shipmentId: ShipmentId;
  orderRef: string;
  destination: string;
}

export class RequestShipmentUseCase {
  constructor(private readonly shipments: ShipmentRepository) {}

  execute(command: RequestShipmentCommand): ShipmentResult {
    const address = new Address(
      command.destination.street,
      command.destination.city,
      command.destination.country,
    );
    const shipment = Shipment.create(command.orderRef, address, command.itemCount);
    this.shipments.save(shipment);
    return {
      shipmentId: shipment.id,
      orderRef: shipment.orderRef,
      destination: shipment.destination.format(),
    };
  }
}
