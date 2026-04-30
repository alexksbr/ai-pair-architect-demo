export interface DomainEvent<TName extends string = string> {
  readonly name: TName;
  readonly occurredAt: Date;
}
