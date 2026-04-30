export class Address {
  constructor(
    public readonly street: string,
    public readonly city: string,
    public readonly country: string,
  ) {
    if (city.trim().length === 0 || country.length !== 2) {
      throw new Error("Address requires a city and 2-letter country code");
    }
  }

  format(): string {
    return `${this.city}, ${this.country.toUpperCase()}`;
  }
}
