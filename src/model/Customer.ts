export class Customer {
  private name: string;
  private maxPatience: number;
  private currentPatience: number;
  private vip: boolean;

  constructor(name: string, maxPatience: number, vip: boolean = false) {
    this.name = !name || name.trim().length === 0 ? "Customer" : name;
    this.maxPatience = Math.max(1, maxPatience);
    this.currentPatience = this.maxPatience;
    this.vip = vip;
  }

  public isVip(): boolean {
    return this.vip;
  }

  public decreasePatience(amount: number): void {
    if (amount <= 0) {
      return;
    }
    this.currentPatience = Math.max(0, this.currentPatience - amount);
  }

  public resetPatience(): void {
    this.currentPatience = this.maxPatience;
  }

  public isPatienceExpired(): boolean {
    return this.currentPatience <= 0;
  }

  public getPatiencePercentage(): number {
    if (this.maxPatience <= 0) {
      return 0;
    }
    return Math.floor((this.currentPatience * 100) / this.maxPatience);
  }

  public getName(): string {
    return this.name;
  }

  public getMaxPatience(): number {
    return this.maxPatience;
  }

  public getCurrentPatience(): number {
    return this.currentPatience;
  }
}