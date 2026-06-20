/**
 * POST /api/plan — validates the onboarding profile and returns a meal plan.
 *
 * Security posture: strict Zod validation + a payload size cap at the boundary,
 * the AI key never leaves the server, and errors return generic messages with
 * no internal detail leaked to the client.
 */
import { cookProfileSchema } from "@/lib/types";
import { generatePlan } from "@/lib/ai/mealPlanner";

export const runtime = "nodejs";

/** Reject obviously oversized bodies before parsing. */
const MAX_BODY_BYTES = 4_096;

export async function POST(request: Request): Promise<Response> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: "Payload too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = cookProfileSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid profile. Please review your answers." },
      { status: 400 },
    );
  }

  try {
    const plan = await generatePlan(parsed.data);
    return Response.json(plan);
  } catch (error) {
    console.error("Plan generation failed", error);
    return Response.json(
      { error: "Could not generate a plan right now." },
      { status: 500 },
    );
  }
}
