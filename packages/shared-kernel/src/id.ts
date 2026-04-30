declare const brand: unique symbol;

export type Id<T extends string> = string & { readonly [brand]: T };

export function newId<T extends string>(prefix: T): Id<T> {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${random}` as Id<T>;
}
