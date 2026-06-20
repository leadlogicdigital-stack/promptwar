/**
 * Curated recipe dataset for the deterministic planner.
 *
 * Internal representation is richer than the public `Meal` type: each ingredient
 * carries a structured amount/unit, grocery category, per-unit USD price, and
 * allergen tags so the planner can filter, the grocery aggregator can sum, and
 * the budget logic can cost the day.
 *
 * Coverage guarantee: every meal type has at least one **vegan, allergen-free**
 * recipe, so any diet + any allergy combination always yields a full plan.
 */
import type { Allergen, Diet, GroceryCategory } from "../types";

export interface RecipeIngredient {
  name: string;
  /** Amount per single serving. */
  amount: number;
  unit: string;
  category: GroceryCategory;
  /** Price per `unit` in USD. */
  pricePerUnit: number;
  allergens: Allergen[];
}

export type MealType = "breakfast" | "lunch" | "dinner";

export interface Recipe {
  id: string;
  name: string;
  description: string;
  mealType: MealType;
  diet: Diet;
  prepMinutes: number;
  tags: string[];
  ingredients: RecipeIngredient[];
}

/** Higher rank = more restrictive. */
export const DIET_RANK: Record<Diet, number> = {
  omnivore: 0,
  vegetarian: 1,
  vegan: 2,
};

/** A recipe is edible for a user if it is at least as restrictive as their diet. */
export function isDietCompatible(recipeDiet: Diet, userDiet: Diet): boolean {
  return DIET_RANK[recipeDiet] >= DIET_RANK[userDiet];
}

export const RECIPES: Recipe[] = [
  // ---------------------------------------------------------------- breakfast
  {
    id: "b-oat-bowl",
    name: "Berry Banana Oat Bowl",
    description: "Creamy rolled oats topped with banana, berries, and a drizzle of maple.",
    mealType: "breakfast",
    diet: "vegan",
    prepMinutes: 10,
    tags: ["quick", "healthy", "budget"],
    ingredients: [
      { name: "Rolled oats", amount: 60, unit: "g", category: "grains", pricePerUnit: 0.004, allergens: [] },
      { name: "Banana", amount: 1, unit: "pcs", category: "produce", pricePerUnit: 0.3, allergens: [] },
      { name: "Mixed berries", amount: 50, unit: "g", category: "produce", pricePerUnit: 0.02, allergens: [] },
      { name: "Maple syrup", amount: 15, unit: "ml", category: "pantry", pricePerUnit: 0.02, allergens: [] },
    ],
  },
  {
    id: "b-yogurt-parfait",
    name: "Greek Yogurt Parfait",
    description: "Layered Greek yogurt with granola and honey for a protein-rich start.",
    mealType: "breakfast",
    diet: "vegetarian",
    prepMinutes: 5,
    tags: ["quick", "healthy", "high-protein"],
    ingredients: [
      { name: "Greek yogurt", amount: 150, unit: "g", category: "dairy", pricePerUnit: 0.008, allergens: ["dairy"] },
      { name: "Granola", amount: 40, unit: "g", category: "grains", pricePerUnit: 0.01, allergens: ["gluten"] },
      { name: "Honey", amount: 15, unit: "ml", category: "pantry", pricePerUnit: 0.015, allergens: [] },
    ],
  },
  {
    id: "b-avocado-toast",
    name: "Avocado Toast",
    description: "Smashed avocado on toasted sourdough with chili flakes and lemon.",
    mealType: "breakfast",
    diet: "vegetarian",
    prepMinutes: 8,
    tags: ["quick", "healthy"],
    ingredients: [
      { name: "Sourdough bread", amount: 2, unit: "slice", category: "grains", pricePerUnit: 0.4, allergens: ["gluten"] },
      { name: "Avocado", amount: 1, unit: "pcs", category: "produce", pricePerUnit: 1.2, allergens: [] },
      { name: "Lemon", amount: 0.25, unit: "pcs", category: "produce", pricePerUnit: 0.4, allergens: [] },
    ],
  },
  {
    id: "b-egg-muffin",
    name: "Egg & Cheese Muffin",
    description: "Toasted English muffin with a folded egg and melty cheddar.",
    mealType: "breakfast",
    diet: "omnivore",
    prepMinutes: 15,
    tags: ["high-protein", "comfort"],
    ingredients: [
      { name: "English muffin", amount: 1, unit: "pcs", category: "grains", pricePerUnit: 0.5, allergens: ["gluten"] },
      { name: "Eggs", amount: 2, unit: "pcs", category: "protein", pricePerUnit: 0.35, allergens: ["eggs"] },
      { name: "Cheddar cheese", amount: 30, unit: "g", category: "dairy", pricePerUnit: 0.02, allergens: ["dairy"] },
    ],
  },

  // -------------------------------------------------------------------- lunch
  {
    id: "l-chickpea-salad",
    name: "Chickpea Quinoa Salad",
    description: "Protein-packed chickpeas and quinoa with cucumber, tomato, and lemon.",
    mealType: "lunch",
    diet: "vegan",
    prepMinutes: 15,
    tags: ["healthy", "budget", "high-protein"],
    ingredients: [
      { name: "Chickpeas", amount: 120, unit: "g", category: "protein", pricePerUnit: 0.004, allergens: [] },
      { name: "Quinoa", amount: 60, unit: "g", category: "grains", pricePerUnit: 0.008, allergens: [] },
      { name: "Cucumber", amount: 80, unit: "g", category: "produce", pricePerUnit: 0.005, allergens: [] },
      { name: "Tomato", amount: 80, unit: "g", category: "produce", pricePerUnit: 0.006, allergens: [] },
      { name: "Olive oil", amount: 10, unit: "ml", category: "pantry", pricePerUnit: 0.012, allergens: [] },
    ],
  },
  {
    id: "l-caprese",
    name: "Caprese Sandwich",
    description: "Fresh mozzarella, tomato, and basil on ciabatta with olive oil.",
    mealType: "lunch",
    diet: "vegetarian",
    prepMinutes: 10,
    tags: ["quick", "comfort"],
    ingredients: [
      { name: "Ciabatta roll", amount: 1, unit: "pcs", category: "grains", pricePerUnit: 0.7, allergens: ["gluten"] },
      { name: "Mozzarella", amount: 80, unit: "g", category: "dairy", pricePerUnit: 0.015, allergens: ["dairy"] },
      { name: "Tomato", amount: 70, unit: "g", category: "produce", pricePerUnit: 0.006, allergens: [] },
      { name: "Basil", amount: 5, unit: "g", category: "produce", pricePerUnit: 0.08, allergens: [] },
    ],
  },
  {
    id: "l-chicken-wrap",
    name: "Grilled Chicken Wrap",
    description: "Grilled chicken, crisp lettuce, and yogurt dressing in a soft tortilla.",
    mealType: "lunch",
    diet: "omnivore",
    prepMinutes: 20,
    tags: ["high-protein"],
    ingredients: [
      { name: "Chicken breast", amount: 120, unit: "g", category: "protein", pricePerUnit: 0.012, allergens: [] },
      { name: "Tortilla", amount: 1, unit: "pcs", category: "grains", pricePerUnit: 0.4, allergens: ["gluten"] },
      { name: "Lettuce", amount: 40, unit: "g", category: "produce", pricePerUnit: 0.006, allergens: [] },
      { name: "Greek yogurt", amount: 30, unit: "g", category: "dairy", pricePerUnit: 0.008, allergens: ["dairy"] },
    ],
  },
  {
    id: "l-tuna-bowl",
    name: "Tuna Rice Bowl",
    description: "Flaked tuna over rice with sweet corn — fast, filling, and lean.",
    mealType: "lunch",
    diet: "omnivore",
    prepMinutes: 12,
    tags: ["quick", "high-protein", "budget"],
    ingredients: [
      { name: "Canned tuna", amount: 100, unit: "g", category: "protein", pricePerUnit: 0.01, allergens: [] },
      { name: "Rice", amount: 70, unit: "g", category: "grains", pricePerUnit: 0.003, allergens: [] },
      { name: "Sweet corn", amount: 50, unit: "g", category: "produce", pricePerUnit: 0.006, allergens: [] },
    ],
  },

  // ------------------------------------------------------------------- dinner
  {
    id: "d-lentil-curry",
    name: "Lentil Veggie Curry & Rice",
    description: "Hearty red-lentil curry simmered with tomato and coconut, served on rice.",
    mealType: "dinner",
    diet: "vegan",
    prepMinutes: 30,
    tags: ["comfort", "budget", "high-protein"],
    ingredients: [
      { name: "Red lentils", amount: 90, unit: "g", category: "protein", pricePerUnit: 0.004, allergens: [] },
      { name: "Rice", amount: 80, unit: "g", category: "grains", pricePerUnit: 0.003, allergens: [] },
      { name: "Onion", amount: 60, unit: "g", category: "produce", pricePerUnit: 0.003, allergens: [] },
      { name: "Tomato", amount: 80, unit: "g", category: "produce", pricePerUnit: 0.006, allergens: [] },
      { name: "Coconut milk", amount: 80, unit: "ml", category: "pantry", pricePerUnit: 0.006, allergens: [] },
    ],
  },
  {
    id: "d-margherita-pasta",
    name: "Margherita Pasta",
    description: "Penne tossed in tomato sauce with mozzarella and fresh basil.",
    mealType: "dinner",
    diet: "vegetarian",
    prepMinutes: 25,
    tags: ["comfort", "budget"],
    ingredients: [
      { name: "Penne pasta", amount: 100, unit: "g", category: "grains", pricePerUnit: 0.004, allergens: ["gluten"] },
      { name: "Tomato sauce", amount: 120, unit: "ml", category: "pantry", pricePerUnit: 0.005, allergens: [] },
      { name: "Mozzarella", amount: 60, unit: "g", category: "dairy", pricePerUnit: 0.015, allergens: ["dairy"] },
      { name: "Basil", amount: 5, unit: "g", category: "produce", pricePerUnit: 0.08, allergens: [] },
    ],
  },
  {
    id: "d-baked-salmon",
    name: "Baked Salmon & Veggies",
    description: "Oven-baked salmon with roasted potato and broccoli — clean and high-protein.",
    mealType: "dinner",
    diet: "omnivore",
    prepMinutes: 35,
    tags: ["healthy", "high-protein"],
    ingredients: [
      { name: "Salmon fillet", amount: 150, unit: "g", category: "protein", pricePerUnit: 0.02, allergens: [] },
      { name: "Potato", amount: 150, unit: "g", category: "produce", pricePerUnit: 0.003, allergens: [] },
      { name: "Broccoli", amount: 100, unit: "g", category: "produce", pricePerUnit: 0.006, allergens: [] },
      { name: "Olive oil", amount: 10, unit: "ml", category: "pantry", pricePerUnit: 0.012, allergens: [] },
    ],
  },
  {
    id: "d-beef-taco-bowl",
    name: "Beef Taco Bowl",
    description: "Seasoned beef over rice with black beans, salsa, and cheese.",
    mealType: "dinner",
    diet: "omnivore",
    prepMinutes: 20,
    tags: ["quick", "comfort", "high-protein"],
    ingredients: [
      { name: "Ground beef", amount: 130, unit: "g", category: "protein", pricePerUnit: 0.014, allergens: [] },
      { name: "Rice", amount: 70, unit: "g", category: "grains", pricePerUnit: 0.003, allergens: [] },
      { name: "Black beans", amount: 60, unit: "g", category: "protein", pricePerUnit: 0.004, allergens: [] },
      { name: "Salsa", amount: 50, unit: "ml", category: "pantry", pricePerUnit: 0.008, allergens: [] },
      { name: "Cheddar cheese", amount: 30, unit: "g", category: "dairy", pricePerUnit: 0.02, allergens: ["dairy"] },
    ],
  },
];
