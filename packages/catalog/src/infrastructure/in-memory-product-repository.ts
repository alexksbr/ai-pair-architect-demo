import type { Product, ProductId } from "../domain/product.js";
import type { ProductRepository } from "../domain/product-repository.js";

export class InMemoryProductRepository implements ProductRepository {
  private readonly store = new Map<ProductId, Product>();

  save(product: Product): void {
    this.store.set(product.id, product);
  }

  findById(id: ProductId): Product | undefined {
    return this.store.get(id);
  }
}
