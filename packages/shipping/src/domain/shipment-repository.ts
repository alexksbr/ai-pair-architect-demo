import type { Shipment, ShipmentId } from "./shipment.js";

export interface ShipmentRepository {
  save(shipment: Shipment): void;
  findById(id: ShipmentId): Shipment | undefined;
  list(): ReadonlyArray<Shipment>;
}
