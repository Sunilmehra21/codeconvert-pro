import type { NextRequest } from "next/server";
import { createCompletionStream } from "@/lib/providers";
import { buildMessages } from "@/lib/prompts";
import type { ConvertRequestBody } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function jsonResponse(obj: unknown, status: number): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: NextRequest): Promise<Response> {
  let body: ConvertRequestBody;
  try {
    body = (await req.json()) as ConvertRequestBody;
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const { provider, mode, sourceLanguage, targetLanguage, code, temperature, instructions, contextCode, priorOutput } =
    body;

  if (!code || !code.trim())
    return jsonResponse({ error: "No code provided." }, 400);
  if (!provider || !provider.type)
    return jsonResponse(
      { error: "No AI provider configured. Open Settings to add one." },
      400,
    );
  if (provider.type !== "ollama" && !provider.apiKey)
    return jsonResponse(
      { error: `Missing API key for "${provider.name}". Add it in Settings.` },
      400,
    );
  if (!provider.model)
    return jsonResponse(
      { error: `No model set for "${provider.name}". Add it in Settings.` },
      400,
    );

  const { system, user } = buildMessages({
    mode,
    sourceLanguage: sourceLanguage || "JavaScript",
    targetLanguage: targetLanguage || "Python",
    code,
    instructions,
    contextCode,
    priorOutput,
  });

  try {
    const stream = await createCompletionStream({
      provider,
      system,
      user,
      temperature: typeof temperature === "number" ? temperature : 0.2,
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    let message =
      err instanceof Error ? err.message : "Conversion failed unexpectedly.";
    // Node's fetch collapses network failures to "fetch failed"; surface the real cause.
    if (err instanceof Error && err.cause) {
      const cause = err.cause as { code?: string; message?: string };
      const detail = cause.code || cause.message;
      if (detail) message = `${message} (${detail}) — check the Base URL and that the service is running.`;
    }
    return jsonResponse({ error: message }, 502);
  }
}
