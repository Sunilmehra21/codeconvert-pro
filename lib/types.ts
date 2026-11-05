export type ProviderType = "openai" | "anthropic" | "gemini" | "ollama";

export interface ProviderConfig {
  id: string;
  name: string;
  type: ProviderType;
  baseUrl: string;
  apiKey: string;
  model: string;
  /** Max output tokens (used by Anthropic; optional for others). */
  maxTokens?: number;
}

export type Mode =
  | "deobfuscate"
  | "decode"
  | "convert"
  | "explain"
  | "comment"
  | "beautify";

export interface ConvertRequestBody {
  provider: ProviderConfig;
  mode: Mode;
  sourceLanguage: string;
  targetLanguage: string;
  code: string;
  temperature: number;
  instructions?: string;
  /** Previously converted related code — reuse its identifiers for consistency. */
  contextCode?: string;
  /** Partial output that was cut off — continue from where it stopped. */
  priorOutput?: string;
}

export interface HistoryItem {
  id: string;
  ts: number;
  mode: Mode;
  sourceLanguage: string;
  targetLanguage: string;
  input: string;
  output: string;
  providerName: string;
}

export interface AppSettings {
  providers: ProviderConfig[];
  activeProviderId: string | null;
  temperature: number;
}
