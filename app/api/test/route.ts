import type { NextRequest } from "next/server";
import { testProvider } from "@/lib/providers";
import type { ProviderConfig } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest): Promise<Response> {
  let provider: ProviderConfig;
  try {
    ({ provider } = (await req.json()) as { provider: ProviderConfig });
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!provider || !provider.type)
    return Response.json({ ok: false, error: "No provider." }, { status: 400 });

  const result = await testProvider(provider);
  return Response.json(result);
}
