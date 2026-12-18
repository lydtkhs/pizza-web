import { Pizza } from "./Pizza";

export class Oven {
  public static readonly IDEAL_BAKE_START = 5.0;
  public static readonly BURN_START = 9.0;
  public static readonly MAX_DISPLAY_TIME = 12.0;

  private currentPizza: Pizza | null = null;
  private baking: boolean = false;

  public insertPizza(pizza: Pizza | null): boolean {
    if (!pizza || this.currentPizza !== null) {
      return false;
    }
    this.currentPizza = pizza;
    this.baking = true;
    return true;
  }

  public update(deltaSeconds: number): void {
    if (this.baking && this.currentPizza !== null) {
      this.currentPizza.addBakeTime(
        deltaSeconds,
        Oven.IDEAL_BAKE_START,
        Oven.BURN_START
      );
    }
  }

  public removePizza(): Pizza | null {
    const removed = this.currentPizza;
    this.currentPizza = null;
    this.baking = false;
    return removed;
  }

  public setBaking(baking: boolean): void {
    if (this.currentPizza !== null) {
      this.baking = baking;
    }
  }

  public getCurrentPizza(): Pizza | null {
    return this.currentPizza;
  }

  public isBaking(): boolean {
    return this.baking;
  }

  public hasPizza(): boolean {
    return this.currentPizza !== null;
  }

  public getBakeProgressRatio(): number {
    if (this.currentPizza === null) {
      return 0.0;
    }
    return Math.min(1.0, this.currentPizza.getBakeTimeSeconds() / Oven.MAX_DISPLAY_TIME);
  }
}