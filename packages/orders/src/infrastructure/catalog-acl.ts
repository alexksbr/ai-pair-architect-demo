import { CatalogService, type ProductId } from "@demo/catalog";
import type { CatalogPort, CatalogSnapshot } from "../application/catalog-port.js";

/**
 * Anti-Corruption Layer between Orders and the Catalog bounded context.
 *
 * The Orders domain & application layers know nothing about @demo/catalog —
 * they only know the CatalogPort defined in Orders' own application layer.
 * This adapter is the only place where Catalog's model leaks across the
 * boundary, and it translates ProductDTO → CatalogSnapshot here.
 */
export class CatalogServiceAdapter implements CatalogPort {
  constructor(private readonly catalog: CatalogService) {}

  lookup(productRef: string): CatalogSnapshot | undefined {
    const dto = this.catalog.getProduct(productRef as ProductId);
    if (!dto) return undefined;
    return {
      productRef: dto.id,
      productName: dto.name,
      unitPriceMinor: dto.priceMinor,
      currency: dto.currency,
    };
  }
}
