"use client";

import { useEffect, useRef, useState } from "react";
import {
  ALLERGENS,
  COOKING_TIMES,
  CURRENCIES,
  DIETS,
  GOALS,
  LIFESTYLES,
  cookProfileSchema,
  type Allergen,
  type CookProfile,
} from "@/lib/types";

const LIFESTYLE_LABELS: Record<(typeof LIFESTYLES)[number], string> = {
  sedentary: "Mostly sedentary",
  active: "Active",
  busy: "Busy / on-the-go",
  balanced: "Balanced",
};
const GOAL_LABELS: Record<(typeof GOALS)[number], string> = {
  healthier: "Eat healthier",
  save_time: "Save time",
  save_money: "Save money",
  build_muscle: "Build muscle",
  general: "Just good food",
};
const DIET_LABELS: Record<(typeof DIETS)[number], string> = {
  omnivore: "Omnivore",
  vegetarian: "Vegetarian",
  vegan: "Vegan",
};
const ALLERGEN_LABELS: Record<Allergen, string> = {
  nuts: "Nuts",
  dairy: "Dairy",
  gluten: "Gluten",
  shellfish: "Shellfish",
  eggs: "Eggs",
  soy: "Soy",
};
const COOKING_TIME_LABELS: Record<(typeof COOKING_TIMES)[number], string> = {
  quick: "Quick (under 20 min)",
  standard: "Standard (~40 min)",
  leisurely: "Leisurely (60 min+)",
};

const DEFAULT_PROFILE: CookProfile = {
  profession: "",
  lifestyle: "balanced",
  goal: "general",
  diet: "omnivore",
  allergies: [],
  householdSize: 1,
  dailyBudget: 20,
  currency: "USD",
  cookingTime: "standard",
};

const STEP_TITLES = ["About you", "Your food", "Your day"] as const;

/** A keyboard-accessible single-choice group rendered as selectable cards. */
function RadioGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mt-1">
      <legend className="mb-2 font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center justify-center rounded-lg border border-emerald-900/15 px-3 py-2.5 text-center text-sm transition-colors hover:bg-emerald-50 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-100 has-[:checked]:font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-emerald-600 dark:border-emerald-100/15 dark:hover:bg-white/10 dark:has-[:checked]:bg-emerald-900/40"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            {opt.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function OnboardingWizard({
  initialProfile,
  onComplete,
  submitting,
  serverError,
}: {
  initialProfile: CookProfile | null;
  onComplete: (profile: CookProfile) => void;
  submitting: boolean;
  serverError: string | null;
}) {
  const [profile, setProfile] = useState<CookProfile>(
    initialProfile ?? DEFAULT_PROFILE,
  );
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the step heading whenever the step changes (screen-reader UX).
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  function update<K extends keyof CookProfile>(key: K, value: CookProfile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  function toggleAllergy(allergen: Allergen) {
    setProfile((prev) => ({
      ...prev,
      allergies: prev.allergies.includes(allergen)
        ? prev.allergies.filter((a) => a !== allergen)
        : [...prev.allergies, allergen],
    }));
  }

  function validateStep(current: number): boolean {
    if (current === 0 && profile.profession.trim() === "") {
      setError("Please tell us what you do.");
      return false;
    }
    if (current === 2 && (profile.dailyBudget < 1 || profile.householdSize < 1)) {
      setError("Budget and household size must be at least 1.");
      return false;
    }
    setError(null);
    return true;
  }

  function next() {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, STEP_TITLES.length - 1));
  }

  function back() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validateStep(2)) return;
    const parsed = cookProfileSchema.safeParse(profile);
    if (!parsed.success) {
      setError("Please review your answers and try again.");
      return;
    }
    onComplete(parsed.data);
  }

  const isLastStep = step === STEP_TITLES.length - 1;

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">
        Let&apos;s plan your cooking day
      </h2>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        A few quick questions and we&apos;ll build a meal plan, grocery list, and
        to-do list around your day.
      </p>

      {/* Step progress */}
      <ol className="mt-6 flex gap-2" aria-label="Progress">
        {STEP_TITLES.map((title, i) => (
          <li
            key={title}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 rounded-full px-3 py-1.5 text-center text-xs font-medium ${
              i === step
                ? "bg-emerald-600 text-white"
                : i < step
                  ? "bg-emerald-200 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100"
                  : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
            }`}
          >
            <span className="sr-only">Step {i + 1}: </span>
            {title}
          </li>
        ))}
      </ol>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="text-lg font-semibold outline-none"
        >
          {STEP_TITLES[step]}
        </h3>

        {step === 0 && (
          <>
            <div>
              <label htmlFor="profession" className="mb-1 block font-medium">
                What do you do?
              </label>
              <input
                id="profession"
                type="text"
                value={profile.profession}
                onChange={(e) => update("profession", e.target.value)}
                maxLength={80}
                autoComplete="off"
                placeholder="e.g. nurse, student, software engineer"
                aria-describedby={error ? "wizard-error" : undefined}
                aria-invalid={
                  error != null && profile.profession.trim() === ""
                }
                className="w-full rounded-lg border border-emerald-900/15 bg-white/70 px-3 py-2.5 dark:border-emerald-100/15 dark:bg-white/5"
              />
            </div>
            <RadioGroup
              legend="How would you describe your lifestyle?"
              name="lifestyle"
              value={profile.lifestyle}
              onChange={(v) => update("lifestyle", v)}
              options={LIFESTYLES.map((v) => ({
                value: v,
                label: LIFESTYLE_LABELS[v],
              }))}
            />
          </>
        )}

        {step === 1 && (
          <>
            <RadioGroup
              legend="What's your main goal?"
              name="goal"
              value={profile.goal}
              onChange={(v) => update("goal", v)}
              options={GOALS.map((v) => ({ value: v, label: GOAL_LABELS[v] }))}
            />
            <RadioGroup
              legend="Dietary preference"
              name="diet"
              value={profile.diet}
              onChange={(v) => update("diet", v)}
              options={DIETS.map((v) => ({ value: v, label: DIET_LABELS[v] }))}
            />
            <fieldset>
              <legend className="mb-2 font-medium">
                Any allergies to avoid?
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ALLERGENS.map((allergen) => (
                  <label
                    key={allergen}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-900/15 px-3 py-2.5 text-sm transition-colors hover:bg-emerald-50 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-100 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-emerald-600 dark:border-emerald-100/15 dark:hover:bg-white/10 dark:has-[:checked]:bg-emerald-900/40"
                  >
                    <input
                      type="checkbox"
                      checked={profile.allergies.includes(allergen)}
                      onChange={() => toggleAllergy(allergen)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    {ALLERGEN_LABELS[allergen]}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="householdSize"
                  className="mb-1 block font-medium"
                >
                  How many people are you cooking for?
                </label>
                <input
                  id="householdSize"
                  type="number"
                  min={1}
                  max={8}
                  step={1}
                  value={profile.householdSize}
                  onChange={(e) =>
                    update(
                      "householdSize",
                      Math.max(1, Math.min(8, Number(e.target.value) || 1)),
                    )
                  }
                  className="w-full rounded-lg border border-emerald-900/15 bg-white/70 px-3 py-2.5 dark:border-emerald-100/15 dark:bg-white/5"
                />
              </div>
              <div>
                <label htmlFor="dailyBudget" className="mb-1 block font-medium">
                  Daily food budget
                </label>
                <div className="flex gap-2">
                  <input
                    id="dailyBudget"
                    type="number"
                    min={1}
                    max={10000}
                    step={1}
                    value={profile.dailyBudget}
                    onChange={(e) =>
                      update("dailyBudget", Number(e.target.value) || 0)
                    }
                    className="w-full rounded-lg border border-emerald-900/15 bg-white/70 px-3 py-2.5 dark:border-emerald-100/15 dark:bg-white/5"
                  />
                  <label htmlFor="currency" className="sr-only">
                    Currency
                  </label>
                  <select
                    id="currency"
                    value={profile.currency}
                    onChange={(e) =>
                      update(
                        "currency",
                        e.target.value as CookProfile["currency"],
                      )
                    }
                    className="rounded-lg border border-emerald-900/15 bg-white/70 px-3 py-2.5 dark:border-emerald-100/15 dark:bg-white/5"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <RadioGroup
              legend="How much time do you have to cook?"
              name="cookingTime"
              value={profile.cookingTime}
              onChange={(v) => update("cookingTime", v)}
              options={COOKING_TIMES.map((v) => ({
                value: v,
                label: COOKING_TIME_LABELS[v],
              }))}
            />
          </>
        )}

        {(error || serverError) && (
          <p
            id="wizard-error"
            role="alert"
            className="rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"
          >
            {error ?? serverError}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={back}
            disabled={step === 0 || submitting}
            className="rounded-full px-4 py-2.5 font-medium text-emerald-800 disabled:opacity-40 dark:text-emerald-300"
          >
            Back
          </button>

          {isLastStep ? (
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? "Building your plan…" : "Generate my plan"}
            </button>
          ) : (
            <button
              type="button"
              onClick={next}
              className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Next
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
