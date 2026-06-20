"use client";

import { useEffect, useState } from "react";
import { loadChecks, saveChecks } from "@/lib/storage";

export interface ChecklistItem {
  key: string;
  label: string;
  meta?: string;
}

/**
 * Accessible, persistent checklist used for both the cooking to-do list and the
 * grocery list. Ticked items are saved to localStorage under `namespace` so
 * progress survives a refresh. Completion count is announced via aria-live.
 */
export function Checklist({
  namespace,
  items,
  headingId,
}: {
  namespace: string;
  items: ChecklistItem[];
  headingId: string;
}) {
  const [checked, setChecked] = useState<string[]>([]);

  // Hydrate after mount to keep server/client markup identical.
  useEffect(() => {
    setChecked(loadChecks(namespace));
  }, [namespace]);

  function toggle(key: string) {
    setChecked((prev) => {
      const next = prev.includes(key)
        ? prev.filter((k) => k !== key)
        : [...prev, key];
      saveChecks(namespace, next);
      return next;
    });
  }

  const doneCount = items.filter((item) => checked.includes(item.key)).length;

  return (
    <div>
      <p
        aria-live="polite"
        className="mb-3 text-sm text-zinc-600 dark:text-zinc-400"
      >
        {doneCount} of {items.length} done
      </p>
      <ul aria-labelledby={headingId} className="space-y-2">
        {items.map((item) => {
          const isChecked = checked.includes(item.key);
          return (
            <li key={item.key}>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-emerald-900/10 bg-white/60 p-3 transition-colors hover:bg-emerald-50 dark:border-emerald-100/10 dark:bg-white/5 dark:hover:bg-white/10">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(item.key)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
                />
                <span className="flex-1">
                  <span
                    className={
                      isChecked
                        ? "line-through opacity-60"
                        : "font-medium"
                    }
                  >
                    {item.label}
                  </span>
                  {item.meta && (
                    <span className="block text-sm text-zinc-500 dark:text-zinc-400">
                      {item.meta}
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
