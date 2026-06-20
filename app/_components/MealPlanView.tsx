import type { Meal, MealPlan } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { BudgetMeter } from "./BudgetMeter";
import { Checklist, type ChecklistItem } from "./Checklist";

const PHASE_LABELS: Record<string, string> = {
  shop: "Shop",
  prep: "Prep",
  cook: "Cook",
};

function MealCard({ title, meal }: { title: string; meal: Meal }) {
  return (
    <article className="rounded-xl border border-emerald-900/10 bg-white/70 p-5 dark:border-emerald-100/10 dark:bg-white/5">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
        {title}
      </p>
      <h3 className="mt-1 text-lg font-semibold">{meal.name}</h3>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {meal.description}
      </p>
      <p className="mt-2 text-sm">
        <span aria-hidden="true">⏱ </span>
        {meal.prepMinutes} min
      </p>
      {meal.tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
          {meal.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium">Ingredients</summary>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          {meal.ingredients.map((ing) => (
            <li key={ing.name}>
              {ing.name} — {ing.quantity}
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}

/** The full generated plan: meals, cooking to-do, grocery list, swaps, budget. */
export function MealPlanView({
  plan,
  onRestart,
}: {
  plan: MealPlan;
  onRestart: () => void;
}) {
  const planKey = `${plan.meals.breakfast.name}-${plan.summary.length}`;

  const todoItems: ChecklistItem[] = plan.todos.map((todo, i) => ({
    key: `${i}-${todo.phase}`,
    label: todo.label,
    meta: PHASE_LABELS[todo.phase],
  }));

  const groceryItems: ChecklistItem[] = plan.groceryList.map((g) => ({
    key: g.name,
    label: g.name,
    meta: `${g.quantity} · ${formatMoney(g.estimatedCost, plan.budget.currency)}`,
  }));

  return (
    <div className="space-y-8">
      <section aria-labelledby="plan-summary">
        <h2 id="plan-summary" className="text-2xl font-bold tracking-tight">
          Your cooking plan for today
        </h2>
        <p className="mt-2 text-zinc-700 dark:text-zinc-300">{plan.summary}</p>
      </section>

      <BudgetMeter budget={plan.budget} />

      <section aria-labelledby="meals-heading">
        <h2 id="meals-heading" className="mb-3 text-xl font-semibold">
          Breakfast · Lunch · Dinner
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MealCard title="Breakfast" meal={plan.meals.breakfast} />
          <MealCard title="Lunch" meal={plan.meals.lunch} />
          <MealCard title="Dinner" meal={plan.meals.dinner} />
        </div>
      </section>

      <section aria-labelledby="todo-heading">
        <h2 id="todo-heading" className="mb-3 text-xl font-semibold">
          Cooking to-do list
        </h2>
        <Checklist
          namespace={`${planKey}:todos`}
          items={todoItems}
          headingId="todo-heading"
        />
      </section>

      <section aria-labelledby="grocery-heading">
        <h2 id="grocery-heading" className="mb-3 text-xl font-semibold">
          Grocery list
        </h2>
        <Checklist
          namespace={`${planKey}:grocery`}
          items={groceryItems}
          headingId="grocery-heading"
        />
      </section>

      {plan.substitutions.length > 0 && (
        <section aria-labelledby="subs-heading">
          <h2 id="subs-heading" className="mb-3 text-xl font-semibold">
            Smart substitutions
          </h2>
          <ul className="space-y-2">
            {plan.substitutions.map((sub) => (
              <li
                key={sub.ingredient}
                className="rounded-lg border border-emerald-900/10 bg-white/60 p-3 dark:border-emerald-100/10 dark:bg-white/5"
              >
                <p className="font-medium">
                  {sub.ingredient} → {sub.swap}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {sub.reason}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div>
        <button
          type="button"
          onClick={onRestart}
          className="rounded-full border border-emerald-700 px-5 py-2.5 font-medium text-emerald-800 transition-colors hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-white/10"
        >
          Start over
        </button>
      </div>
    </div>
  );
}
