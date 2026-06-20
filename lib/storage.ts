/**
 * SSR-safe localStorage persistence. All reads validate against the schemas so
 * stale or tampered data can never crash the UI.
 */
import type { CookProfile, MealPlan } from "./types";
import { cookProfileSchema, mealPlanSchema } from "./types";

const PROFILE_KEY = "preppal:profile";
const PLAN_KEY = "preppal:plan";
const CHECKS_PREFIX = "preppal:checks:";

function read(key: string): unknown {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or privacy mode — non-fatal */
  }
}

export function saveProfile(profile: CookProfile): void {
  write(PROFILE_KEY, profile);
}

export function loadProfile(): CookProfile | null {
  const parsed = cookProfileSchema.safeParse(read(PROFILE_KEY));
  return parsed.success ? parsed.data : null;
}

export function savePlan(plan: MealPlan): void {
  write(PLAN_KEY, plan);
}

export function loadPlan(): MealPlan | null {
  const parsed = mealPlanSchema.safeParse(read(PLAN_KEY));
  return parsed.success ? parsed.data : null;
}

/** Persist which checklist items (by stable key) the user has ticked off. */
export function saveChecks(namespace: string, keys: string[]): void {
  write(CHECKS_PREFIX + namespace, keys);
}

export function loadChecks(namespace: string): string[] {
  const value = read(CHECKS_PREFIX + namespace);
  return Array.isArray(value) ? value.filter((k) => typeof k === "string") : [];
}
