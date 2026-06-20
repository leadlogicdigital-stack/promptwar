"use client";

import { useEffect, useState } from "react";
import type { CookProfile, MealPlan } from "@/lib/types";
import { PlanRequestError, requestPlan } from "@/lib/client";
import { loadPlan, loadProfile, savePlan, saveProfile } from "@/lib/storage";
import { OnboardingWizard } from "./OnboardingWizard";
import { MealPlanView } from "./MealPlanView";

/**
 * Top-level client orchestrator: routes between onboarding and the generated
 * plan, calls the API, and persists the result so it survives a refresh.
 */
export function PlannerApp() {
  const [profile, setProfile] = useState<CookProfile | null>(null);
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore a previous session after mount (avoids SSR/client mismatch).
  useEffect(() => {
    setProfile(loadProfile());
    setPlan(loadPlan());
  }, []);

  async function handleComplete(next: CookProfile) {
    setSubmitting(true);
    setError(null);
    setProfile(next);
    saveProfile(next);
    try {
      const result = await requestPlan(next);
      setPlan(result);
      savePlan(result);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(
        err instanceof PlanRequestError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleRestart() {
    setPlan(null);
    setError(null);
  }

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {submitting ? "Building your plan, please wait." : ""}
      </p>
      {plan ? (
        <MealPlanView plan={plan} onRestart={handleRestart} />
      ) : (
        <OnboardingWizard
          initialProfile={profile}
          onComplete={handleComplete}
          submitting={submitting}
          serverError={error}
        />
      )}
    </>
  );
}
