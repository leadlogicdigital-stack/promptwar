/**
 * Single source of truth for the app's domain model.
 *
 * Every boundary — the onboarding form, the `/api/plan` route, the AI
 * `generateObject` call, and the deterministic engine — validates against the
 * schemas defined here. Defining them once guarantees the AI path and the
 * deterministic path return byte-compatible data and the client stays typed.
 */
import { z } from "zod";

/* ------------------------------------------------------------------ inputs */

export const LIFESTYLES = ["sedentary", "active", "busy", "balanced"] as const;
export const GOALS = [
  "healthier",
  "save_time",
  "save_money",
  "build_muscle",
  "general",
] as const;
export const DIETS = ["omnivore", "vegetarian", "vegan"] as const;
export const ALLERGENS = [
  "nuts",
  "dairy",
  "gluten",
  "shellfish",
  "eggs",
  "soy",
] as const;
export const COOKING_TIMES = ["quick", "standard", "leisurely"] as const;
export const CURRENCIES = ["USD", "EUR", "GBP", "INR"] as const;

export type Lifestyle = (typeof LIFESTYLES)[number];
export type Goal = (typeof GOALS)[number];
export type Diet = (typeof DIETS)[number];
export type Allergen = (typeof ALLERGENS)[number];
export type CookingTime = (typeof COOKING_TIMES)[number];
export type Currency = (typeof CURRENCIES)[number];

/**
 * Everything we learn from onboarding. Numeric fields are clamped at the schema
 * level so a hostile or fat-fingered payload can never reach the engine.
 */
export const cookProfileSchema = z.object({
  profession: z.string().trim().min(1).max(80),
  lifestyle: z.enum(LIFESTYLES),
  goal: z.enum(GOALS),
  diet: z.enum(DIETS),
  allergies: z.array(z.enum(ALLERGENS)).max(ALLERGENS.length).default([]),
  householdSize: z.number().int().min(1).max(8),
  dailyBudget: z.number().min(1).max(10_000),
  currency: z.enum(CURRENCIES).default("USD"),
  cookingTime: z.enum(COOKING_TIMES),
});
export type CookProfile = z.infer<typeof cookProfileSchema>;

/* ----------------------------------------------------------------- outputs */

export const GROCERY_CATEGORIES = [
  "produce",
  "protein",
  "dairy",
  "grains",
  "pantry",
  "other",
] as const;
export type GroceryCategory = (typeof GROCERY_CATEGORIES)[number];

export const TODO_PHASES = ["shop", "prep", "cook"] as const;
export type TodoPhase = (typeof TODO_PHASES)[number];

export const ingredientSchema = z.object({
  name: z.string(),
  /** Human-readable amount for display, e.g. "200 g" or "2 pcs". */
  quantity: z.string(),
});
export type Ingredient = z.infer<typeof ingredientSchema>;

export const mealSchema = z.object({
  name: z.string(),
  description: z.string(),
  prepMinutes: z.number().int().nonnegative(),
  tags: z.array(z.string()),
  ingredients: z.array(ingredientSchema),
});
export type Meal = z.infer<typeof mealSchema>;

/** A consolidated shopping-list line. `estimatedCost` is in the user's currency. */
export const groceryItemSchema = z.object({
  name: z.string(),
  quantity: z.string(),
  category: z.enum(GROCERY_CATEGORIES),
  estimatedCost: z.number().nonnegative(),
});
export type GroceryItem = z.infer<typeof groceryItemSchema>;

export const substitutionSchema = z.object({
  ingredient: z.string(),
  swap: z.string(),
  reason: z.string(),
});
export type Substitution = z.infer<typeof substitutionSchema>;

/** Result of the deterministic budget-feasibility logic. */
export const budgetSchema = z.object({
  estimatedTotal: z.number().nonnegative(),
  dailyBudget: z.number().nonnegative(),
  currency: z.enum(CURRENCIES),
  feasible: z.boolean(),
  verdict: z.string(),
  tips: z.array(z.string()),
});
export type Budget = z.infer<typeof budgetSchema>;

export const todoItemSchema = z.object({
  label: z.string(),
  phase: z.enum(TODO_PHASES),
});
export type TodoItem = z.infer<typeof todoItemSchema>;

export const mealsSchema = z.object({
  breakfast: mealSchema,
  lunch: mealSchema,
  dinner: mealSchema,
});
export type Meals = z.infer<typeof mealsSchema>;

/** The full plan returned to the client. */
export const mealPlanSchema = z.object({
  summary: z.string(),
  meals: mealsSchema,
  groceryList: z.array(groceryItemSchema),
  substitutions: z.array(substitutionSchema),
  budget: budgetSchema,
  todos: z.array(todoItemSchema),
});
export type MealPlan = z.infer<typeof mealPlanSchema>;

/**
 * What the AI is asked to produce. Budget feasibility and the cooking to-do list
 * are intentionally NOT delegated to the model — they are computed by
 * deterministic logic so the numbers are always trustworthy.
 */
export const aiDraftSchema = z.object({
  summary: z.string(),
  meals: mealsSchema,
  groceryList: z.array(groceryItemSchema),
  substitutions: z.array(substitutionSchema),
});
export type AiDraft = z.infer<typeof aiDraftSchema>;
