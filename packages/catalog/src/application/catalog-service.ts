import { Money } from "@demo/shared-kernel";
import { Product, type ProductId } from "../domain/product.js";
import type { ProductRepository } from "../domain/product-repository.js";

export interface ProductDTO {
  id: ProductId;
  name: string;
  priceMinor: number;
  currency: string;
}

export class CatalogService {
  constructor(private readonly products: ProductRepository) {}

  addProduct(name: string, priceMinor: number, currency: string): ProductDTO {
    const product = Product.create(name, Money.of(priceMinor, currency));
    this.products.save(product);
    return toDTO(product);
  }

  getProduct(id: ProductId): ProductDTO | undefined {
    const product = this.products.findById(id);
    return product ? toDTO(product) : undefined;
  }
}

function toDTO(product: Product): ProductDTO {
  return {
    id: product.id,
    name: product.name,
    priceMinor: product.price.amountMinor,
    currency: product.price.currency,
  };
}
