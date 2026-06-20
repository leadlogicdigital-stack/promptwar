import { describe, expect, it } from "vitest";
import type { CookProfile } from "../types";
import { mealPlanSchema } from "../types";
import { buildDeterministicPlan } from "./index";
import { selectRecipes } from "./planner";
import { aggregateGroceryList } from "./grocery";
import { assessBudget } from "./budget";
import { buildTodos } from "./todos";
import { buildMeals } from "./planner";

const base: CookProfile = {
  profession: "nurse",
  lifestyle: "busy",
  goal: "save_time",
  diet: "omnivore",
  allergies: [],
  householdSize: 2,
  dailyBudget: 30,
  currency: "USD",
  cookingTime: "standard",
};

describe("deterministic engine", () => {
  it("produces a schema-valid, complete plan", () => {
    const plan = buildDeterministicPlan(base);
    expect(() => mealPlanSchema.parse(plan)).not.toThrow();
    expect(plan.meals.breakfast).toBeDefined();
    expect(plan.meals.lunch).toBeDefined();
    expect(plan.meals.dinner).toBeDefined();
    expect(plan.groceryList.length).toBeGreaterThan(0);
    expect(plan.todos.length).toBeGreaterThan(0);
  });

  it("is deterministic for the same profile", () => {
    expect(buildDeterministicPlan(base)).toEqual(buildDeterministicPlan(base));
  });

  it("never recommends recipes a vegan cannot eat", () => {
    const vegan = selectRecipes({ ...base, diet: "vegan" });
    for (const recipe of [vegan.breakfast, vegan.lunch, vegan.dinner]) {
      expect(recipe.diet).toBe("vegan");
    }
  });

  it("excludes allergens from selected recipes", () => {
    const selected = selectRecipes({ ...base, diet: "vegetarian", allergies: ["dairy", "gluten"] });
    for (const recipe of [selected.breakfast, selected.lunch, selected.dinner]) {
      for (const ing of recipe.ingredients) {
        expect(ing.allergens).not.toContain("dairy");
        expect(ing.allergens).not.toContain("gluten");
      }
    }
  });

  it("scales grocery quantities with household size", () => {
    const one = aggregateGroceryList(selectRecipes(base), { ...base, householdSize: 1 });
    const four = aggregateGroceryList(selectRecipes(base), { ...base, householdSize: 4 });
    const totalOne = one.reduce((s, i) => s + i.estimatedCost, 0);
    const totalFour = four.reduce((s, i) => s + i.estimatedCost, 0);
    expect(totalFour).toBeGreaterThan(totalOne);
  });

  it("budget logic flags feasible vs over-budget correctly", () => {
    const grocery = aggregateGroceryList(selectRecipes(base), base);
    const generous = assessBudget(grocery, { ...base, dailyBudget: 9999 });
    const tight = assessBudget(grocery, { ...base, dailyBudget: 1 });
    expect(generous.feasible).toBe(true);
    expect(tight.feasible).toBe(false);
    expect(tight.estimatedTotal).toBeGreaterThan(tight.dailyBudget);
  });

  it("builds an ordered cooking to-do list starting with shopping", () => {
    const meals = buildMeals(selectRecipes(base), base.householdSize);
    const todos = buildTodos(meals);
    expect(todos[0].phase).toBe("shop");
    expect(todos.some((t) => t.phase === "cook")).toBe(true);
  });
});
