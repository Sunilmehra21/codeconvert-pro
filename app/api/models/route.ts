import type { NextRequest } from "next/server";
import { listModels } from "@/lib/providers";
import type { ProviderConfig } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest): Promise<Response> {
  let provider: ProviderConfig;
  try {
    ({ provider } = (await req.json()) as { provider: ProviderConfig });
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!provider || !provider.type)
    return Response.json({ error: "No provider." }, { status: 400 });
  if (provider.type !== "ollama" && !provider.apiKey)
    return Response.json(
      { error: "Add an API key first, then fetch models." },
      { status: 400 },
    );

  try {
    const models = await listModels(provider);
    return Response.json({ models });
  } catch (err) {
    let message = err instanceof Error ? err.message : "Could not fetch models.";
    if (err instanceof Error && err.cause) {
      const cause = err.cause as { code?: string };
      if (cause.code) message = `${message} (${cause.code})`;
    }
    return Response.json({ error: message }, { status: 502 });
  }
}
