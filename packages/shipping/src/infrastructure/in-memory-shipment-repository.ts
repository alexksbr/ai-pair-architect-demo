import type { Shipment, ShipmentId } from "../domain/shipment.js";
import type { ShipmentRepository } from "../domain/shipment-repository.js";

export class InMemoryShipmentRepository implements ShipmentRepository {
  private readonly store = new Map<ShipmentId, Shipment>();

  save(shipment: Shipment): void {
    this.store.set(shipment.id, shipment);
  }

  findById(id: ShipmentId): Shipment | undefined {
    return this.store.get(id);
  }

  list(): ReadonlyArray<Shipment> {
    return [...this.store.values()];
  }
}
