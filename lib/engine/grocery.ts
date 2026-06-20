/**
 * Aggregates the three chosen recipes into a single consolidated shopping list,
 * scaled to the household size, with per-line cost in the user's currency.
 */
import type { CookProfile, GroceryItem } from "../types";
import { CURRENCY_META, formatQuantity, round2 } from "../format";
import type { Recipe } from "./recipes";
import type { SelectedRecipes } from "./planner";

export function aggregateGroceryList(
  selected: SelectedRecipes,
  profile: CookProfile,
): GroceryItem[] {
  const { fxFromUsd } = CURRENCY_META[profile.currency];
  const recipes: Recipe[] = [
    selected.breakfast,
    selected.lunch,
    selected.dinner,
  ];

  // Merge identical ingredients (same name + unit) across all meals.
  const merged = new Map<
    string,
    {
      name: string;
      unit: string;
      amount: number;
      costUsd: number;
      category: GroceryItem["category"];
    }
  >();

  for (const recipe of recipes) {
    for (const ingredient of recipe.ingredients) {
      const amount = ingredient.amount * profile.householdSize;
      const key = `${ingredient.name.toLowerCase()}|${ingredient.unit}`;
      const existing = merged.get(key);
      const costUsd = amount * ingredient.pricePerUnit;
      if (existing) {
        existing.amount += amount;
        existing.costUsd += costUsd;
      } else {
        merged.set(key, {
          name: ingredient.name,
          unit: ingredient.unit,
          amount,
          costUsd,
          category: ingredient.category,
        });
      }
    }
  }

  return [...merged.values()]
    .map((item) => ({
      name: item.name,
      quantity: formatQuantity(item.amount, item.unit),
      category: item.category,
      estimatedCost: round2(item.costUsd * fxFromUsd),
    }))
    .sort((a, b) => b.estimatedCost - a.estimatedCost);
}
