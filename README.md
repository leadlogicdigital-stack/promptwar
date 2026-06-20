# PrepPal — Your Cooking To-Do Planner

A simple AI micro-app that turns a few questions about your day into a personal
**cooking to-do list**: a breakfast / lunch / dinner plan, a consolidated
**grocery list**, smart **substitutions**, and **budget-feasibility** logic.

Built for PromptWars. Next.js 16 (App Router) · React 19 · Tailwind v4 · TypeScript.

## What it does

1. **Onboarding** asks your profession, lifestyle, goal, diet, allergies,
   household size, daily budget, and time to cook.
2. It generates a full day's plan and renders it as actionable, checkable
   to-do and grocery lists that persist across refreshes.

## Architecture (why it's structured this way)

A single source of truth (`lib/types.ts`, Zod schemas) is shared by every layer,
so the AI path and the deterministic path return identical, validated data.

- **`lib/engine/`** — a pure, dependency-free deterministic planner
  (recipe selection → grocery aggregation → substitutions → budget → to-dos).
  It guarantees a valid plan with **no API key and no network**, and it's fully
  unit-tested.
- **`lib/ai/`** — optional AI personalization via the **Vercel AI Gateway**
  (`generateObject` + Zod). Budget feasibility and the to-do list are computed by
  the deterministic logic, never hallucinated. Falls back to the engine on any
  error or missing key.
- **`app/api/plan/route.ts`** — validates input with Zod + a payload cap; the AI
  key never leaves the server; errors return generic messages.
- **`app/_components/`** — accessible UI (semantic landmarks, labelled fields,
  keyboard-navigable wizard with focus management, `aria-live` status, AA
  contrast, no color-only signals, reduced-motion support, skip link).

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # engine unit tests
npm run build    # production build
```

AI is optional. To enable it, set `AI_GATEWAY_API_KEY` (see `.env.example`); on
Vercel it's provided automatically. Without it the app runs on the deterministic
engine.

## Notes

Costs are rough estimates; currency conversion uses approximate static rates.
No accounts, no database — your profile and plan live in your browser only.
