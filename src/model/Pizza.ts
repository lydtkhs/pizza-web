import { ALL_INGREDIENTS, Ingredient } from "./Ingredient";

export enum BakeStatus {
  RAW = "RAW",
  UNDERCOOKED = "UNDERCOOKED",
  IDEAL = "IDEAL",
  BURNT = "BURNT",
}

export const BAKE_STATUS_LABEL: Record<BakeStatus, string> = {
  [BakeStatus.RAW]: "Raw",
  [BakeStatus.UNDERCOOKED]: "Undercooked",
  [BakeStatus.IDEAL]: "Ideal",
  [BakeStatus.BURNT]: "Burnt",
};

export interface PlacedTopping {
  ingredient: Ingredient;
  x: number;
  y: number;
  rotationAngle: number;
}

export class Pizza {
  private _hasSauce: boolean = false;
  private _hasChocolateSauce: boolean = false;
  private _hasCheese: boolean = false;
  private toppings: PlacedTopping[] = [];
  private bakeTimeSeconds: number = 0.0;
  private bakeStatus: BakeStatus = BakeStatus.RAW;

  public addIngredient(ingredient: Ingredient, x: number, y: number): void {
    if (ingredient === Ingredient.TOMATO_SAUCE) {
      this._hasSauce = true;
    } else if (ingredient === Ingredient.CHOCOLATE_SAUCE) {
      this._hasChocolateSauce = true;
    } else if (ingredient === Ingredient.CHEESE) {
      this._hasCheese = true;
    } else {
      const randomAngle = Math.random() * Math.PI * 2;
      this.toppings.push({ ingredient, x, y, rotationAngle: randomAngle });
    }
  }

  public removeLastIngredient(): boolean {
    if (this.toppings.length > 0) {
      this.toppings.pop();
      return true;
    }
    if (this._hasChocolateSauce) {
      this._hasChocolateSauce = false;
      return true;
    }
    if (this._hasCheese) {
      this._hasCheese = false;
      return true;
    }
    if (this._hasSauce) {
      this._hasSauce = false;
      return true;
    }
    return false;
  }

  public clear(): void {
    this._hasSauce = false;
    this._hasChocolateSauce = false;
    this._hasCheese = false;
    this.toppings = [];
    this.bakeTimeSeconds = 0.0;
    this.bakeStatus = BakeStatus.RAW;
  }

  public addBakeTime(deltaSeconds: number, idealStart: number, burnStart: number): void {
    this.bakeTimeSeconds += deltaSeconds;
    if (this.bakeTimeSeconds <= 0.1) {
      this.bakeStatus = BakeStatus.RAW;
    } else if (this.bakeTimeSeconds < idealStart) {
      this.bakeStatus = BakeStatus.UNDERCOOKED;
    } else if (this.bakeTimeSeconds <= burnStart) {
      this.bakeStatus = BakeStatus.IDEAL;
    } else {
      this.bakeStatus = BakeStatus.BURNT;
    }
  }

  public hasSauce(): boolean {
    return this._hasSauce;
  }

  public hasChocolateSauce(): boolean {
    return this._hasChocolateSauce;
  }

  public hasCheese(): boolean {
    return this._hasCheese;
  }

  public getToppings(): readonly PlacedTopping[] {
    return this.toppings;
  }

  public getIngredientCount(ingredient: Ingredient): number {
    if (ingredient === Ingredient.TOMATO_SAUCE) {
      return this._hasSauce ? 1 : 0;
    }
    if (ingredient === Ingredient.CHOCOLATE_SAUCE) {
      return this._hasChocolateSauce ? 1 : 0;
    }
    if (ingredient === Ingredient.CHEESE) {
      return this._hasCheese ? 1 : 0;
    }
    let count = 0;
    for (const topping of this.toppings) {
      if (topping.ingredient === ingredient) {
        count++;
      }
    }
    return count;
  }

  public getAllIngredientsCount(): Map<Ingredient, number> {
    const counts = new Map<Ingredient, number>();
    for (const ing of ALL_INGREDIENTS) {
      const count = this.getIngredientCount(ing);
      if (count > 0) {
        counts.set(ing, count);
      }
    }
    return counts;
  }

  public getIngredients(): Set<Ingredient> {
    const ingredients = new Set<Ingredient>();
    if (this._hasSauce) {
      ingredients.add(Ingredient.TOMATO_SAUCE);
    }
    if (this._hasChocolateSauce) {
      ingredients.add(Ingredient.CHOCOLATE_SAUCE);
    }
    if (this._hasCheese) {
      ingredients.add(Ingredient.CHEESE);
    }
    for (const topping of this.toppings) {
      ingredients.add(topping.ingredient);
    }
    return ingredients;
  }

  public getBakeTimeSeconds(): number {
    return this.bakeTimeSeconds;
  }

  public getBakeStatus(): BakeStatus {
    return this.bakeStatus;
  }
}