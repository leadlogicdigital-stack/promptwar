/**
 * Composes the deterministic meal plan from a profile. This is the always-on
 * fallback that guarantees the app produces a full, valid plan with zero
 * external dependencies (no API key, no network) — and it powers the budget +
 * to-do logic for the AI path too.
 */
import type { AiDraft, CookProfile, MealPlan } from "../types";
import { mealPlanSchema } from "../types";
import { aggregateGroceryList } from "./grocery";
import { assessBudget } from "./budget";
import { buildMeals, buildSummary, selectRecipes } from "./planner";
import { suggestSubstitutions } from "./substitutions";
import { buildTodos } from "./todos";

export function buildDeterministicPlan(profile: CookProfile): MealPlan {
  const selected = selectRecipes(profile);
  const meals = buildMeals(selected, profile.householdSize);
  const groceryList = aggregateGroceryList(selected, profile);
  const substitutions = suggestSubstitutions(groceryList, profile);
  const budget = assessBudget(groceryList, profile);
  const todos = buildTodos(meals);
  const summary = buildSummary(profile, selected);

  return mealPlanSchema.parse({
    summary,
    meals,
    groceryList,
    substitutions,
    budget,
    todos,
  });
}

/**
 * Wraps an AI-generated draft with the trustworthy deterministic budget + to-do
 * logic, so feasibility numbers and the cooking checklist are never hallucinated.
 */
export function finalizePlan(draft: AiDraft, profile: CookProfile): MealPlan {
  const budget = assessBudget(draft.groceryList, profile);
  const todos = buildTodos(draft.meals);

  return mealPlanSchema.parse({
    summary: draft.summary,
    meals: draft.meals,
    groceryList: draft.groceryList,
    substitutions: draft.substitutions,
    budget,
    todos,
  });
}
