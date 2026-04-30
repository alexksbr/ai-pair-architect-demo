import type { Product, ProductId } from "./product.js";

export interface ProductRepository {
  save(product: Product): void;
  findById(id: ProductId): Product | undefined;
}
