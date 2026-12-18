export enum Ingredient {
  TOMATO_SAUCE = "TOMATO_SAUCE",
  CHOCOLATE_SAUCE = "CHOCOLATE_SAUCE",
  CHEESE = "CHEESE",
  PEPPERONI = "PEPPERONI",
  MUSHROOM = "MUSHROOM",
  OLIVE = "OLIVE",
  GREEN_PEPPER = "GREEN_PEPPER",
  CORN = "CORN",
  CANDY_CANE = "CANDY_CANE",
  MARSHMALLOW = "MARSHMALLOW",
}

export interface IngredientInfo {
  displayName: string;
  baseColor: string;
  baseLayer: boolean;
}

export const INGREDIENT_INFO: Record<Ingredient, IngredientInfo> = {
  [Ingredient.TOMATO_SAUCE]: {
    displayName: "Tomato Sauce",
    baseColor: "rgb(198, 40, 40)",
    baseLayer: true,
  },
  [Ingredient.CHOCOLATE_SAUCE]: {
    displayName: "Chocolate Sauce",
    baseColor: "rgb(78, 42, 24)",
    baseLayer: true,
  },
  [Ingredient.CHEESE]: {
    displayName: "Mozzarella Cheese",
    baseColor: "rgb(255, 238, 150)",
    baseLayer: true,
  },
  [Ingredient.PEPPERONI]: {
    displayName: "Pepperoni",
    baseColor: "rgb(165, 28, 28)",
    baseLayer: false,
  },
  [Ingredient.MUSHROOM]: {
    displayName: "Mushroom",
    baseColor: "rgb(215, 204, 192)",
    baseLayer: false,
  },
  [Ingredient.OLIVE]: {
    displayName: "Black Olive",
    baseColor: "rgb(38, 38, 42)",
    baseLayer: false,
  },
  [Ingredient.GREEN_PEPPER]: {
    displayName: "Green Pepper",
    baseColor: "rgb(56, 142, 60)",
    baseLayer: false,
  },
  [Ingredient.CORN]: {
    displayName: "Sweet Corn",
    baseColor: "rgb(255, 213, 79)",
    baseLayer: false,
  },
  [Ingredient.CANDY_CANE]: {
    displayName: "Candy Cane",
    baseColor: "rgb(220, 45, 65)",
    baseLayer: false,
  },
  [Ingredient.MARSHMALLOW]: {
    displayName: "Marshmallow",
    baseColor: "rgb(242, 182, 198)",
    baseLayer: false,
  },
};

export const ALL_INGREDIENTS: Ingredient[] = Object.values(Ingredient);