import { type Id, newId } from "@demo/shared-kernel";
import { Address } from "./address.js";

export type ShipmentId = Id<"shp">;

export class Shipment {
  private constructor(
    public readonly id: ShipmentId,
    public readonly orderRef: string,
    public readonly destination: Address,
    public readonly itemCount: number,
  ) {}

  static create(orderRef: string, destination: Address, itemCount: number): Shipment {
    if (orderRef.trim().length === 0) {
      throw new Error("Shipment requires an order reference");
    }
    if (itemCount <= 0) {
      throw new Error("Shipment must contain at least one item");
    }
    return new Shipment(newId<"shp">("shp"), orderRef, destination, itemCount);
  }
}
