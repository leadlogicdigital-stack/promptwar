/** Typed browser-side client for the meal-plan API. */
import type { CookProfile, MealPlan } from "./types";
import { mealPlanSchema } from "./types";

export class PlanRequestError extends Error {}

/** POST the profile to the server and return a validated meal plan. */
export async function requestPlan(profile: CookProfile): Promise<MealPlan> {
  const res = await fetch("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });

  if (!res.ok) {
    throw new PlanRequestError(
      res.status === 400
        ? "Some answers look off — please review and try again."
        : "We couldn't build your plan right now. Please try again.",
    );
  }

  const data = await res.json();
  const parsed = mealPlanSchema.safeParse(data);
  if (!parsed.success) {
    throw new PlanRequestError("The plan came back in an unexpected format.");
  }
  return parsed.data;
}
