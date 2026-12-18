import { Customer } from "./Customer";
import { Ingredient, INGREDIENT_INFO } from "./Ingredient";
import { BAKE_STATUS_LABEL, BakeStatus, Pizza } from "./Pizza";

export class Order {
  private customer: Customer;
  private pizzaName: string;
  private requiredIngredients: Set<Ingredient>;
  private targetBakeStatus: BakeStatus;
  private changedMind: boolean = false;
  private changeMindMessage: string = "";

  constructor(
    customer: Customer,
    pizzaName: string = "Custom Pizza",
    requiredIngredients: Iterable<Ingredient> = [],
    targetBakeStatus: BakeStatus = BakeStatus.IDEAL
  ) {
    this.customer = customer;
    this.pizzaName = !pizzaName || pizzaName.trim().length === 0 ? "Custom Pizza" : pizzaName;
    this.requiredIngredients = new Set<Ingredient>(requiredIngredients);
    this.targetBakeStatus = targetBakeStatus;
  }

  public static createRandomOrder(customerIndex: number): Order {
    const isSanta = Math.floor(Math.random() * 100) < 35;

    if (isSanta) {
      const santa = new Customer("★ Santa Claus (VIP) ★", 32, true);
      const santaSpecial = [
        Ingredient.CHOCOLATE_SAUCE,
        Ingredient.MARSHMALLOW,
        Ingredient.CANDY_CANE,
      ];
      return new Order(
        santa,
        "Santa's Sweet Candy Pizza",
        santaSpecial,
        Order.pickRandomBakeStatus()
      );
    }

    const customer = new Customer(`Customer #${customerIndex}`, 40, false);
    const wanted = new Set<Ingredient>();
    const recipeType = Math.floor(Math.random() * 9);
    let name: string;

    switch (recipeType) {
      case 0:
        name = "Pepperoni Classic";
        wanted.add(Ingredient.TOMATO_SAUCE);
        wanted.add(Ingredient.CHEESE);
        wanted.add(Ingredient.PEPPERONI);
        break;
      case 1:
        name = "Mushroom & Olive";
        wanted.add(Ingredient.TOMATO_SAUCE);
        wanted.add(Ingredient.CHEESE);
        wanted.add(Ingredient.MUSHROOM);
        wanted.add(Ingredient.OLIVE);
        break;
      case 2:
        name = "Veggie Garden";
        wanted.add(Ingredient.TOMATO_SAUCE);
        wanted.add(Ingredient.CHEESE);
        wanted.add(Ingredient.MUSHROOM);
        wanted.add(Ingredient.GREEN_PEPPER);
        wanted.add(Ingredient.CORN);
        break;
      case 3:
        name = "Supreme Feast";
        wanted.add(Ingredient.TOMATO_SAUCE);
        wanted.add(Ingredient.CHEESE);
        wanted.add(Ingredient.PEPPERONI);
        wanted.add(Ingredient.MUSHROOM);
        wanted.add(Ingredient.OLIVE);
        wanted.add(Ingredient.GREEN_PEPPER);
        break;
      case 4:
        name = "No-Sauce Cheesy Pepperoni";
        wanted.add(Ingredient.CHEESE);
        wanted.add(Ingredient.PEPPERONI);
        wanted.add(Ingredient.CORN);
        break;
      case 5:
        name = "Cheeseless Marinara Veggie";
        wanted.add(Ingredient.TOMATO_SAUCE);
        wanted.add(Ingredient.MUSHROOM);
        wanted.add(Ingredient.OLIVE);
        wanted.add(Ingredient.GREEN_PEPPER);
        break;
      case 6:
        name = "Cheesy Mushroom & Olive";
        wanted.add(Ingredient.CHEESE);
        wanted.add(Ingredient.MUSHROOM);
        wanted.add(Ingredient.OLIVE);
        break;
      case 7:
        name = "Nutella Pizza";
        wanted.add(Ingredient.CHOCOLATE_SAUCE);
        break;
      default:
        name = "Holiday Special";
        wanted.add(Ingredient.TOMATO_SAUCE);
        wanted.add(Ingredient.CHEESE);
        wanted.add(Ingredient.PEPPERONI);
        wanted.add(Ingredient.CORN);
        wanted.add(Ingredient.OLIVE);
        break;
    }

    return new Order(customer, name, wanted, Order.pickRandomBakeStatus());
  }

  private static pickRandomBakeStatus(): BakeStatus {
    const roll = Math.floor(Math.random() * 100);
    if (roll < 25) {
      return BakeStatus.UNDERCOOKED;
    }
    if (roll < 75) {
      return BakeStatus.IDEAL;
    }
    return BakeStatus.BURNT;
  }

  public isOrderCorrect(pizza: Pizza | null): boolean {
    if (!pizza) {
      return false;
    }
    if (pizza.getBakeStatus() !== this.targetBakeStatus) {
      return false;
    }
    const pizzaIngredients = pizza.getIngredients();
    if (pizzaIngredients.size !== this.requiredIngredients.size) {
      return false;
    }
    for (const ing of this.requiredIngredients) {
      if (!pizzaIngredients.has(ing)) {
        return false;
      }
    }
    return true;
  }

  public getCustomer(): Customer {
    return this.customer;
  }

  public getPizzaName(): string {
    return this.pizzaName;
  }

  public getRequiredIngredients(): ReadonlySet<Ingredient> {
    return this.requiredIngredients;
  }

  public getTargetBakeStatus(): BakeStatus {
    return this.targetBakeStatus;
  }

  public getOrderSummary(): string {
    const lines: string[] = [
      `Pizza: ${this.pizzaName}`,
      `Bake Level: ${BAKE_STATUS_LABEL[this.targetBakeStatus]}`,
      "",
      "Required Ingredients:",
    ];

    for (const ingredient of this.requiredIngredients) {
      lines.push(`- ${INGREDIENT_INFO[ingredient].displayName}`);
    }

    if (this.changedMind) {
      lines.push("", `NOTE: ${this.changeMindMessage}`);
    }

    return lines.join("\n");
  }

  public hasChangedMind(): boolean {
    return this.changedMind;
  }

  public getChangeMindMessage(): string {
    return this.changeMindMessage;
  }

  public replaceIngredient(oldIng: Ingredient, newIng: Ingredient): boolean {
    if (this.requiredIngredients.has(oldIng)) {
      this.requiredIngredients.delete(oldIng);
      this.requiredIngredients.add(newIng);
      this.changedMind = true;
      this.changeMindMessage = `Wait! No ${INGREDIENT_INFO[oldIng].displayName},\ngive me ${INGREDIENT_INFO[newIng].displayName} instead!`;
      return true;
    }
    return false;
  }
}