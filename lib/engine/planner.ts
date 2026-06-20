/**
 * Deterministic recipe selection and display mapping.
 *
 * Selection is pure and ordering-stable (ties broken by recipe id) so the same
 * profile always yields the same plan — which makes it trivially unit-testable.
 */
import type { CookProfile, Meal, Meals } from "../types";
import { formatQuantity } from "../format";
import {
  isDietCompatible,
  RECIPES,
  type MealType,
  type Recipe,
} from "./recipes";

export interface SelectedRecipes {
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
}

/** True if the recipe contains none of the user's allergens. */
function isAllergySafe(recipe: Recipe, profile: CookProfile): boolean {
  if (profile.allergies.length === 0) return true;
  return recipe.ingredients.every((ingredient) =>
    ingredient.allergens.every((a) => !profile.allergies.includes(a)),
  );
}

/** Score how well a recipe fits the user's goal, lifestyle, and time budget. */
function scoreRecipe(recipe: Recipe, profile: CookProfile): number {
  let score = 0;
  const has = (tag: string) => recipe.tags.includes(tag);

  if (profile.goal === "build_muscle" && has("high-protein")) score += 3;
  if (profile.goal === "save_money" && has("budget")) score += 3;
  if (profile.goal === "save_time" && has("quick")) score += 3;
  if (profile.goal === "healthier" && has("healthy")) score += 3;

  const wantsFast =
    profile.lifestyle === "busy" || profile.cookingTime === "quick";
  if (wantsFast && recipe.prepMinutes <= 20) score += 2;
  if (profile.cookingTime === "leisurely" && recipe.prepMinutes >= 25) score += 1;

  // Gentle tie-break toward faster recipes.
  score -= recipe.prepMinutes * 0.01;
  return score;
}

/** Pick the single best recipe of a given meal type for this profile. */
function selectForMealType(mealType: MealType, profile: CookProfile): Recipe {
  const eligible = RECIPES.filter(
    (r) =>
      r.mealType === mealType &&
      isDietCompatible(r.diet, profile.diet) &&
      isAllergySafe(r, profile),
  );

  // Coverage is guaranteed by the dataset, but guard defensively.
  const pool = eligible.length > 0
    ? eligible
    : RECIPES.filter(
        (r) => r.mealType === mealType && isDietCompatible(r.diet, profile.diet),
      );

  let prefer = pool;
  if (profile.cookingTime === "quick") {
    const quick = pool.filter((r) => r.prepMinutes <= 25);
    if (quick.length > 0) prefer = quick;
  }

  return [...prefer].sort((a, b) => {
    const diff = scoreRecipe(b, profile) - scoreRecipe(a, profile);
    if (diff !== 0) return diff;
    if (a.prepMinutes !== b.prepMinutes) return a.prepMinutes - b.prepMinutes;
    return a.id.localeCompare(b.id);
  })[0];
}

export function selectRecipes(profile: CookProfile): SelectedRecipes {
  return {
    breakfast: selectForMealType("breakfast", profile),
    lunch: selectForMealType("lunch", profile),
    dinner: selectForMealType("dinner", profile),
  };
}

/** Map an internal recipe to the public `Meal` shape, scaled to the household. */
export function recipeToMeal(recipe: Recipe, householdSize: number): Meal {
  return {
    name: recipe.name,
    description: recipe.description,
    prepMinutes: recipe.prepMinutes,
    tags: recipe.tags,
    ingredients: recipe.ingredients.map((i) => ({
      name: i.name,
      quantity: formatQuantity(i.amount * householdSize, i.unit),
    })),
  };
}

export function buildMeals(
  selected: SelectedRecipes,
  householdSize: number,
): Meals {
  return {
    breakfast: recipeToMeal(selected.breakfast, householdSize),
    lunch: recipeToMeal(selected.lunch, householdSize),
    dinner: recipeToMeal(selected.dinner, householdSize),
  };
}

const GOAL_TEXT: Record<CookProfile["goal"], string> = {
  healthier: "leaning into fresh, balanced meals",
  save_time: "keeping things fast and low-effort",
  save_money: "stretching every dollar",
  build_muscle: "loading up on protein",
  general: "keeping it simple and satisfying",
};

export function buildSummary(
  profile: CookProfile,
  selected: SelectedRecipes,
): string {
  const people =
    profile.householdSize === 1 ? "just you" : `${profile.householdSize} people`;
  return (
    `A ${profile.diet} day for a ${profile.profession}, ${GOAL_TEXT[profile.goal]}. ` +
    `Cooking for ${people}: ${selected.breakfast.name}, ${selected.lunch.name}, and ${selected.dinner.name}.`
  );
}
