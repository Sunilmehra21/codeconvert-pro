import type { ProviderConfig } from "./types";

interface ChatInput {
  provider: ProviderConfig;
  system: string;
  user: string;
  temperature: number;
}

/** Build a descriptive error from a failed provider HTTP response. */
async function providerError(res: Response, label: string): Promise<Error> {
  let detail = "";
  try {
    const text = await res.text();
    detail = text.slice(0, 600);
  } catch {
    /* ignore */
  }
  return new Error(
    `${label} request failed (HTTP ${res.status})${detail ? `: ${detail}` : ""}`,
  );
}

/** Yield the response body one text line at a time. */
async function* readLines(res: Response): AsyncGenerator<string> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let newlineIndex: number;
    while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, newlineIndex);
      buffer = buffer.slice(newlineIndex + 1);
      yield line;
    }
  }
  if (buffer.length) yield buffer;
}

const encoder = new TextEncoder();

/** Returns a plain-text (UTF-8) stream of just the generated content tokens. */
export async function createCompletionStream(
  input: ChatInput,
): Promise<ReadableStream<Uint8Array>> {
  switch (input.provider.type) {
    case "anthropic":
      return anthropicStream(input);
    case "gemini":
      return geminiStream(input);
    case "ollama":
      return ollamaStream(input);
    case "openai":
    default:
      return openaiStream(input);
  }
}

/* ---------------- OpenAI & OpenAI-compatible (OpenRouter, Groq, LM Studio, vLLM, …) --------------- */
async function openaiStream(input: ChatInput): Promise<ReadableStream<Uint8Array>> {
  const { provider, system, user, temperature } = input;
  const base = provider.baseUrl.replace(/\/+$/, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (provider.apiKey) headers.Authorization = `Bearer ${provider.apiKey}`;
  // OpenRouter likes these but they are harmless elsewhere.
  headers["HTTP-Referer"] = "http://localhost:3000";
  headers["X-Title"] = "CodeConvert Pro";

  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: provider.model,
      temperature,
      stream: true,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok || !res.body) throw await providerError(res, provider.name || "OpenAI");

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const line of readLines(res)) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (data === "[DONE]") break;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta.length)
              controller.enqueue(encoder.encode(delta));
          } catch {
            /* ignore keep-alive / partial lines */
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

/* ---------------- Anthropic Claude ---------------- */
async function anthropicStream(input: ChatInput): Promise<ReadableStream<Uint8Array>> {
  const { provider, system, user, temperature } = input;
  const base = provider.baseUrl.replace(/\/+$/, "");
  const res = await fetch(`${base}/v1/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": provider.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: provider.model,
      max_tokens: provider.maxTokens ?? 8192,
      temperature,
      system,
      stream: true,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!res.ok || !res.body) throw await providerError(res, provider.name || "Anthropic");

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const line of readLines(res)) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (!data) continue;
          try {
            const json = JSON.parse(data);
            if (
              json.type === "content_block_delta" &&
              typeof json.delta?.text === "string"
            ) {
              controller.enqueue(encoder.encode(json.delta.text));
            }
          } catch {
            /* ignore */
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

/* ---------------- Google Gemini ---------------- */
async function geminiStream(input: ChatInput): Promise<ReadableStream<Uint8Array>> {
  const { provider, system, user, temperature } = input;
  const base = provider.baseUrl.replace(/\/+$/, "");
  const url = `${base}/v1beta/models/${encodeURIComponent(
    provider.model,
  )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(provider.apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { temperature },
    }),
  });
  if (!res.ok || !res.body) throw await providerError(res, provider.name || "Gemini");

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const line of readLines(res)) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (!data) continue;
          try {
            const json = JSON.parse(data);
            const parts = json.candidates?.[0]?.content?.parts;
            if (Array.isArray(parts)) {
              for (const p of parts) {
                if (typeof p.text === "string" && p.text.length)
                  controller.enqueue(encoder.encode(p.text));
              }
            }
          } catch {
            /* ignore */
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

/** List available model IDs for a provider (best-effort, provider-specific). */
export async function listModels(provider: ProviderConfig): Promise<string[]> {
  const base = provider.baseUrl.replace(/\/+$/, "");
  let res: Response;
  let models: string[] = [];

  switch (provider.type) {
    case "anthropic": {
      res = await fetch(`${base}/v1/models?limit=1000`, {
        headers: {
          "x-api-key": provider.apiKey,
          "anthropic-version": "2023-06-01",
        },
      });
      if (!res.ok) throw await providerError(res, provider.name || "Anthropic");
      const json = await res.json();
      models = (json.data ?? []).map((m: { id: string }) => m.id);
      break;
    }
    case "gemini": {
      res = await fetch(
        `${base}/v1beta/models?key=${encodeURIComponent(provider.apiKey)}&pageSize=1000`,
      );
      if (!res.ok) throw await providerError(res, provider.name || "Gemini");
      const json = await res.json();
      models = (json.models ?? [])
        .filter((m: { supportedGenerationMethods?: string[] }) =>
          (m.supportedGenerationMethods ?? []).includes("generateContent"),
        )
        .map((m: { name: string }) => m.name.replace(/^models\//, ""));
      break;
    }
    case "ollama": {
      res = await fetch(`${base}/api/tags`);
      if (!res.ok) throw await providerError(res, provider.name || "Ollama");
      const json = await res.json();
      models = (json.models ?? []).map((m: { name: string }) => m.name);
      break;
    }
    case "openai":
    default: {
      const headers: Record<string, string> = {};
      if (provider.apiKey) headers.Authorization = `Bearer ${provider.apiKey}`;
      res = await fetch(`${base}/models`, { headers });
      if (!res.ok) throw await providerError(res, provider.name || "OpenAI");
      const json = await res.json();
      models = (json.data ?? json.models ?? []).map(
        (m: { id?: string; name?: string }) => m.id ?? m.name ?? "",
      );
      break;
    }
  }

  return Array.from(new Set(models.filter(Boolean))).sort((a, b) =>
    a.localeCompare(b),
  );
}

/** Quick connectivity + auth test: fire a tiny generation and read one chunk. */
export async function testProvider(
  provider: ProviderConfig,
): Promise<{ ok: boolean; sample?: string; error?: string }> {
  try {
    const stream = await createCompletionStream({
      provider,
      system: "Connectivity test. Reply with exactly: OK",
      user: "ping",
      temperature: 0,
    });
    const reader = stream.getReader();
    const { value } = await reader.read();
    await reader.cancel();
    const sample = value ? new TextDecoder().decode(value) : "";
    return { ok: true, sample: sample.slice(0, 40) };
  } catch (err) {
    let message = err instanceof Error ? err.message : "Test failed.";
    if (err instanceof Error && err.cause) {
      const cause = err.cause as { code?: string; message?: string };
      const detail = cause.code || cause.message;
      if (detail) message = `${message} (${detail})`;
    }
    return { ok: false, error: message };
  }
}

async function ollamaStream(input: ChatInput): Promise<ReadableStream<Uint8Array>> {
  const { provider, system, user, temperature } = input;
  const base = provider.baseUrl.replace(/\/+$/, "");
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: provider.model,
      stream: true,
      options: { temperature },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok || !res.body) throw await providerError(res, provider.name || "Ollama");

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const line of readLines(res)) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const json = JSON.parse(trimmed);
            const content = json.message?.content;
            if (typeof content === "string" && content.length)
              controller.enqueue(encoder.encode(content));
          } catch {
            /* ignore */
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}
