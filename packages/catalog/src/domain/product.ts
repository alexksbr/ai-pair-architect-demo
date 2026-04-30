import { Money, type Id, newId } from "@demo/shared-kernel";

export type ProductId = Id<"prod">;

export class Product {
  private constructor(
    public readonly id: ProductId,
    public readonly name: string,
    public readonly price: Money,
  ) {}

  static create(name: string, price: Money): Product {
    if (name.trim().length === 0) {
      throw new Error("Product name must not be empty");
    }
    return new Product(newId<"prod">("prod"), name, price);
  }
}
