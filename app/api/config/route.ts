import type { NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Persist provider configuration to a local file so it survives browser
// data clears. Plaintext by design — keep it inside data/ and out of git.
const FILE = path.join(process.cwd(), "data", "settings.json");

export async function GET(): Promise<Response> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return Response.json({ settings: JSON.parse(raw) });
  } catch {
    return Response.json({ settings: null });
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const { settings } = (await req.json()) as { settings: unknown };
    if (!settings || typeof settings !== "object")
      return Response.json({ error: "Invalid settings." }, { status: 400 });
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(settings, null, 2), "utf8");
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Could not save." },
      { status: 500 },
    );
  }
}
