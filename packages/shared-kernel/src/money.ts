export class Money {
  private constructor(
    public readonly amountMinor: number,
    public readonly currency: string,
  ) {}

  static of(amountMinor: number, currency: string): Money {
    if (!Number.isInteger(amountMinor)) {
      throw new Error("Money.amountMinor must be an integer (minor units)");
    }
    if (currency.length !== 3) {
      throw new Error("Money.currency must be a 3-letter ISO code");
    }
    return new Money(amountMinor, currency.toUpperCase());
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.amountMinor + other.amountMinor, this.currency);
  }

  multiply(factor: number): Money {
    if (!Number.isInteger(factor)) {
      throw new Error("Money.multiply only supports integer factors");
    }
    return new Money(this.amountMinor * factor, this.currency);
  }

  format(): string {
    const major = (this.amountMinor / 100).toFixed(2);
    return `${this.currency} ${major}`;
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(
        `Currency mismatch: ${this.currency} vs ${other.currency}`,
      );
    }
  }
}
