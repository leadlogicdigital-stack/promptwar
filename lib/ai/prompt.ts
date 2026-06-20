/** Prompt construction for the AI meal-plan draft. */
import type { CookProfile } from "../types";

export const SYSTEM_PROMPT =
  "You are a practical home-cooking assistant. You design realistic, affordable " +
  "single-day meal plans (breakfast, lunch, dinner) tailored to the user. " +
  "Honor dietary preference and allergies as hard constraints — never include a " +
  "banned ingredient. Keep recipes achievable in the stated cooking time. " +
  "Provide a consolidated grocery list with rough per-item costs in the user's " +
  "currency, and a few money- or health-saving ingredient substitutions.";

export function buildPrompt(profile: CookProfile): string {
  const allergies =
    profile.allergies.length > 0 ? profile.allergies.join(", ") : "none";

  return [
    "Create a one-day cooking plan for this person:",
    `- Profession: ${profile.profession}`,
    `- Lifestyle: ${profile.lifestyle}`,
    `- Primary goal: ${profile.goal}`,
    `- Diet: ${profile.diet}`,
    `- Allergies to avoid completely: ${allergies}`,
    `- Household size: ${profile.householdSize}`,
    `- Daily food budget: ${profile.dailyBudget} ${profile.currency}`,
    `- Time available to cook: ${profile.cookingTime}`,
    "",
    "Return: a short friendly summary, a breakfast/lunch/dinner with name, " +
      "description, prep minutes, tags, and ingredients (name + quantity); a " +
      "consolidated grocery list (name, quantity, category, estimatedCost in " +
      `${profile.currency}); and 2-4 useful substitutions.`,
    "Scale all quantities and costs to the household size.",
  ].join("\n");
}
