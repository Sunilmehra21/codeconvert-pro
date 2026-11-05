import type { NextRequest } from "next/server";

export const runtime = "nodejs";

function pickParser(language: string): string | null {
  const l = (language || "").toLowerCase();
  if (l.includes("typescript")) return "typescript";
  if (l.includes("javascript") || l.includes("jsx") || l.includes("node"))
    return "babel";
  if (l.includes("json")) return "json";
  if (l.includes("css") || l.includes("scss") || l.includes("less"))
    return "css";
  if (l.includes("html")) return "html";
  if (l.includes("markdown")) return "markdown";
  if (l.includes("yaml")) return "yaml";
  return null;
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const { code, language } = (await req.json()) as {
      code: string;
      language: string;
    };
    if (!code || !code.trim())
      return Response.json({ error: "No code provided." }, { status: 400 });

    const parser = pickParser(language);
    if (!parser)
      return Response.json(
        {
          error: `Local beautify does not support "${language}". Supported: JavaScript, TypeScript, JSON, CSS, HTML, Markdown, YAML. Use an AI mode instead.`,
        },
        { status: 400 },
      );

    const { format } = await import("prettier");
    const output = await format(code, {
      parser,
      semi: true,
      singleQuote: false,
      printWidth: 100,
      tabWidth: 2,
    });

    return Response.json({ output });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Beautify failed unexpectedly.";
    return Response.json({ error: message }, { status: 500 });
  }
}
