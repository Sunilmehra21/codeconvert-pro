import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

// Local full-decode via synchrony (relative/synchrony, npm "deobfuscator"):
// unpacks string arrays, control-flow flattening, etc. JavaScript only.
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const { code } = (await req.json()) as { code: string };
    if (!code || !code.trim())
      return Response.json({ error: "No code provided." }, { status: 400 });

    const { Deobfuscator } = await import("deobfuscator");
    const output = await new Deobfuscator().deobfuscateSource(code);
    return Response.json({ output });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Decode failed unexpectedly.";
    return Response.json(
      { error: `synchrony could not decode this: ${message}` },
      { status: 500 },
    );
  }
}
