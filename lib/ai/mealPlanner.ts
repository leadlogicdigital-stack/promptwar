/**
 * AI personalization layer. Generates a meal-plan draft via the Vercel AI
 * Gateway, then hands it to deterministic logic for budget + to-do generation.
 *
 * Degrades gracefully: if no gateway key is configured, or the call fails for
 * any reason, it falls back to the fully deterministic engine so the app always
 * returns a valid plan.
 */
import { generateObject } from "ai";
import type { CookProfile, MealPlan } from "../types";
import { aiDraftSchema } from "../types";
import { buildDeterministicPlan, finalizePlan } from "../engine";
import { buildPrompt, SYSTEM_PROMPT } from "./prompt";

/** Fast, capable model routed through the Vercel AI Gateway (no provider SDK). */
const MODEL = "anthropic/claude-haiku-4-5";

/** The gateway authenticates via an OIDC token (on Vercel) or an explicit key. */
function hasGatewayKey(): boolean {
  return Boolean(
    process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN,
  );
}

export async function generatePlan(profile: CookProfile): Promise<MealPlan> {
  if (!hasGatewayKey()) {
    return buildDeterministicPlan(profile);
  }

  try {
    const { object } = await generateObject({
      model: MODEL,
      schema: aiDraftSchema,
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(profile),
    });
    return finalizePlan(object, profile);
  } catch (error) {
    console.error("AI plan generation failed; using deterministic engine.", error);
    return buildDeterministicPlan(profile);
  }
}
