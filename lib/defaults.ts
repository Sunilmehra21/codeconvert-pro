import type { ProviderConfig, ProviderType } from "./types";

export interface ProviderTemplate {
  key: string;
  label: string;
  type: ProviderType;
  baseUrl: string;
  model: string;
  apiKey: string;
  local: boolean;
  hint: string;
}

/**
 * Quick-start templates shown in Settings. Users edit the model/key after
 * adding. Model IDs are sensible defaults — update them to whatever your
 * account/host currently exposes.
 */
export const PROVIDER_TEMPLATES: ProviderTemplate[] = [
  {
    key: "openai",
    label: "OpenAI",
    type: "openai",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o",
    apiKey: "",
    local: false,
    hint: "GPT-4o / o-series. Needs an OpenAI API key.",
  },
  {
    key: "anthropic",
    label: "Anthropic Claude",
    type: "anthropic",
    baseUrl: "https://api.anthropic.com",
    model: "claude-3-5-sonnet-latest",
    apiKey: "",
    local: false,
    hint: "Claude models. Needs an Anthropic API key.",
  },
  {
    key: "gemini",
    label: "Google Gemini",
    type: "gemini",
    baseUrl: "https://generativelanguage.googleapis.com",
    model: "gemini-1.5-pro",
    apiKey: "",
    local: false,
    hint: "Gemini models. Needs a Google AI Studio key.",
  },
  {
    key: "ollama",
    label: "Ollama (local)",
    type: "ollama",
    baseUrl: "http://localhost:11434",
    model: "qwen2.5-coder:7b",
    apiKey: "",
    local: true,
    hint: "Runs fully offline. Pull a coding model first, e.g. `ollama pull qwen2.5-coder:7b`.",
  },
  {
    key: "lmstudio",
    label: "LM Studio (local)",
    type: "openai",
    baseUrl: "http://localhost:1234/v1",
    model: "local-model",
    apiKey: "lm-studio",
    local: true,
    hint: "OpenAI-compatible local server. Start the LM Studio server first.",
  },
  {
    key: "openrouter",
    label: "OpenRouter",
    type: "openai",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "anthropic/claude-3.5-sonnet",
    apiKey: "",
    local: false,
    hint: "One key, many models (OpenAI-compatible).",
  },
  {
    key: "groq",
    label: "Groq",
    type: "openai",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
    apiKey: "",
    local: false,
    hint: "Very fast inference (OpenAI-compatible).",
  },
  {
    key: "together",
    label: "Together AI",
    type: "openai",
    baseUrl: "https://api.together.xyz/v1",
    model: "Qwen/Qwen2.5-Coder-32B-Instruct",
    apiKey: "",
    local: false,
    hint: "Open models (OpenAI-compatible).",
  },
  {
    key: "custom",
    label: "Custom (OpenAI-compatible)",
    type: "openai",
    baseUrl: "http://localhost:8000/v1",
    model: "model-name",
    apiKey: "",
    local: true,
    hint: "Any OpenAI-compatible endpoint: vLLM, LocalAI, text-generation-webui, etc.",
  },
];

export function templateToProvider(t: ProviderTemplate): ProviderConfig {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `p_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    name: t.label,
    type: t.type,
    baseUrl: t.baseUrl,
    apiKey: t.apiKey,
    model: t.model,
    maxTokens: 8192,
  };
}
