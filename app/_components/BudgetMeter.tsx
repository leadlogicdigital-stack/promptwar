import type { Budget } from "@/lib/types";
import { formatMoney } from "@/lib/format";

/**
 * Budget feasibility display. Feasibility is conveyed by text + icon (never by
 * color alone) and the spend bar exposes its values to assistive tech.
 */
export function BudgetMeter({ budget }: { budget: Budget }) {
  const percent =
    budget.dailyBudget > 0
      ? Math.min(100, Math.round((budget.estimatedTotal / budget.dailyBudget) * 100))
      : 100;

  return (
    <section
      aria-labelledby="budget-heading"
      className="rounded-xl border border-emerald-900/10 bg-white/70 p-5 dark:border-emerald-100/10 dark:bg-white/5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 id="budget-heading" className="text-lg font-semibold">
          Budget feasibility
        </h3>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${
            budget.feasible
              ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100"
              : "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"
          }`}
        >
          <span aria-hidden="true">{budget.feasible ? "✓" : "!"}</span>
          {budget.feasible ? "Within budget" : "Over budget"}
        </span>
      </div>

      <p className="mt-3 text-sm">{budget.verdict}</p>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
          <span>Estimated: {formatMoney(budget.estimatedTotal, budget.currency)}</span>
          <span>Budget: {formatMoney(budget.dailyBudget, budget.currency)}</span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={budget.dailyBudget}
          aria-valuenow={budget.estimatedTotal}
          aria-label="Estimated daily cost compared to your budget"
          className="h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
        >
          <div
            className={`h-full rounded-full ${
              budget.feasible ? "bg-emerald-600" : "bg-amber-600"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
        {budget.tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </section>
  );
}
