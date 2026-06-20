/**
 * Budget feasibility logic: totals the day's grocery cost and compares it to the
 * user's daily budget, returning a verdict plus actionable money-saving tips.
 */
import type { Budget, CookProfile, GroceryItem } from "../types";
import { formatMoney, round2 } from "../format";

export function assessBudget(
  groceryList: GroceryItem[],
  profile: CookProfile,
): Budget {
  const estimatedTotal = round2(
    groceryList.reduce((sum, item) => sum + item.estimatedCost, 0),
  );
  const dailyBudget = profile.dailyBudget;
  const feasible = estimatedTotal <= dailyBudget;
  const difference = round2(Math.abs(estimatedTotal - dailyBudget));
  const c = profile.currency;

  const verdict = feasible
    ? `Today's plan costs about ${formatMoney(estimatedTotal, c)} — within your ${formatMoney(dailyBudget, c)} budget.`
    : `Today's plan is about ${formatMoney(estimatedTotal, c)}, which is ${formatMoney(difference, c)} over your ${formatMoney(dailyBudget, c)} budget.`;

  const tips = feasible
    ? [
        `You have roughly ${formatMoney(difference, c)} to spare today.`,
        "Cook an extra portion now to save time and money tomorrow.",
      ]
    : [
        "Swap the priciest items for the cheaper alternatives suggested below.",
        "Choose store-brand staples and in-season produce.",
        "Batch-cook grains and proteins to cut per-meal cost and waste.",
      ];

  return {
    estimatedTotal,
    dailyBudget,
    currency: c,
    feasible,
    verdict,
    tips,
  };
}
