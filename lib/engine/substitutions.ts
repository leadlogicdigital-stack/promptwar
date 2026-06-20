/**
 * Suggests practical ingredient swaps for budget, health, or diet — drawn from a
 * curated map and ranked so the most expensive items appear first (biggest saving).
 */
import type { CookProfile, GroceryItem, Substitution } from "../types";

const SUBSTITUTION_MAP: { match: string; swap: string; reason: string }[] = [
  { match: "salmon", swap: "canned tuna or mackerel", reason: "Similar omega-3s for a fraction of the price." },
  { match: "ground beef", swap: "ground turkey or lentils", reason: "Leaner and noticeably cheaper per serving." },
  { match: "chicken", swap: "chicken thighs or chickpeas", reason: "Thighs cost less; chickpeas make it plant-based." },
  { match: "mozzarella", swap: "less cheese or nutritional yeast", reason: "Cuts cost and saturated fat." },
  { match: "cheddar", swap: "store-brand cheese", reason: "Same melt, lower price." },
  { match: "greek yogurt", swap: "plain or coconut yogurt", reason: "Cheaper, and coconut yogurt is dairy-free." },
  { match: "quinoa", swap: "brown rice or couscous", reason: "Similar texture and fibre for less." },
  { match: "berries", swap: "frozen berries or seasonal fruit", reason: "Frozen costs less and keeps longer." },
  { match: "avocado", swap: "hummus or mashed peas", reason: "Creamy and budget-friendly." },
  { match: "maple syrup", swap: "honey or mashed banana", reason: "Cheaper natural sweeteners." },
];

const MAX_SUBSTITUTIONS = 5;

export function suggestSubstitutions(
  groceryList: GroceryItem[],
  profile: CookProfile,
): Substitution[] {
  void profile; // reserved for future diet-specific overrides
  const out: Substitution[] = [];
  const used = new Set<string>();

  // groceryList arrives sorted by cost desc, so swaps come out highest-impact first.
  for (const item of groceryList) {
    const name = item.name.toLowerCase();
    for (const rule of SUBSTITUTION_MAP) {
      if (used.has(rule.match)) continue;
      if (name.includes(rule.match)) {
        out.push({ ingredient: item.name, swap: rule.swap, reason: rule.reason });
        used.add(rule.match);
        break;
      }
    }
    if (out.length >= MAX_SUBSTITUTIONS) break;
  }

  return out;
}
