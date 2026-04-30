/**
 * Outbound port describing the catalog data Orders needs.
 *
 * Defined in Orders' own terms — the implementing ACL (in infrastructure)
 * is responsible for translating @demo/catalog's model into this shape.
 */
export interface CatalogPort {
  lookup(productRef: string): CatalogSnapshot | undefined;
}

export interface CatalogSnapshot {
  readonly productRef: string;
  readonly productName: string;
  readonly unitPriceMinor: number;
  readonly currency: string;
}
