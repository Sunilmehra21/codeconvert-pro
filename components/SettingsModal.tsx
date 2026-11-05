"use client";

import { useEffect, useRef, useState } from "react";
import type { AppSettings, ProviderConfig, ProviderType } from "@/lib/types";
import { PROVIDER_TEMPLATES, templateToProvider } from "@/lib/defaults";
import {
  CloseIcon,
  PlusIcon,
  TrashIcon,
  CheckIcon,
  RefreshIcon,
  EyeIcon,
  EyeOffIcon,
  DownloadIcon,
  UploadIcon,
  ChevronDownIcon,
  SearchIcon,
} from "./Icons";

interface Props {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
}

const TYPE_LABELS: Record<ProviderType, string> = {
  openai: "OpenAI-compatible",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
  ollama: "Ollama",
};

const inputCls =
  "w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

type TestState = { ok: boolean; msg: string };

export function SettingsModal({ open, onClose, settings, onChange }: Props) {
  const [showTemplates, setShowTemplates] = useState(false);
  const [models, setModels] = useState<Record<string, string[]>>({});
  const [busyModels, setBusyModels] = useState<string | null>(null);
  const [modelError, setModelError] = useState<Record<string, string>>({});
  const [busyTest, setBusyTest] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<Record<string, TestState>>({});
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [importMsg, setImportMsg] = useState("");
  const [openList, setOpenList] = useState<string | null>(null);
  const configFileRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Close the model dropdown when clicking anywhere outside it.
  useEffect(() => {
    if (!openList) return;
    function onDown(e: MouseEvent) {
      if (!listRef.current?.contains(e.target as Node)) setOpenList(null);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [openList]);

  if (!open) return null;

  function updateProvider(id: string, patch: Partial<ProviderConfig>) {
    onChange({
      ...settings,
      providers: settings.providers.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    });
  }

  function deleteProvider(id: string) {
    const providers = settings.providers.filter((p) => p.id !== id);
    onChange({
      ...settings,
      providers,
      activeProviderId:
        settings.activeProviderId === id
          ? (providers[0]?.id ?? null)
          : settings.activeProviderId,
    });
  }

  function addFromTemplate(key: string) {
    const tpl = PROVIDER_TEMPLATES.find((t) => t.key === key);
    if (!tpl) return;
    const provider = templateToProvider(tpl);
    onChange({
      ...settings,
      providers: [...settings.providers, provider],
      activeProviderId: settings.activeProviderId ?? provider.id,
    });
    setShowTemplates(false);
  }

  async function fetchModels(p: ProviderConfig) {
    setBusyModels(p.id);
    setModelError((e) => ({ ...e, [p.id]: "" }));
    try {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: p }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not fetch models.");
      setModels((m) => ({ ...m, [p.id]: data.models ?? [] }));
      if (!data.models?.length)
        setModelError((e) => ({ ...e, [p.id]: "No models returned." }));
    } catch (err) {
      setModelError((e) => ({
        ...e,
        [p.id]: err instanceof Error ? err.message : "Fetch failed.",
      }));
    } finally {
      setBusyModels(null);
    }
  }

  async function testProvider(p: ProviderConfig) {
    setBusyTest(p.id);
    setTestResult((r) => ({ ...r, [p.id]: { ok: false, msg: "Testing…" } }));
    try {
      const res = await fetch("/api/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: p }),
      });
      const data = await res.json();
      setTestResult((r) => ({
        ...r,
        [p.id]: data.ok
          ? { ok: true, msg: `Working — got a response${data.sample ? ` ("${data.sample.trim()}")` : ""}.` }
          : { ok: false, msg: data.error || "No response." },
      }));
    } catch (err) {
      setTestResult((r) => ({
        ...r,
        [p.id]: {
          ok: false,
          msg: err instanceof Error ? err.message : "Test failed.",
        },
      }));
    } finally {
      setBusyTest(null);
    }
  }

  function exportConfig() {
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codeconvert-pro-providers.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importConfig(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<AppSettings>;
      const providers = Array.isArray(parsed.providers) ? parsed.providers : [];
      if (!providers.length) throw new Error("File contains no providers.");
      onChange({
        providers,
        activeProviderId: parsed.activeProviderId ?? providers[0].id,
        temperature:
          typeof parsed.temperature === "number"
            ? parsed.temperature
            : settings.temperature,
      });
      setImportMsg(`Imported ${providers.length} provider(s).`);
      setTimeout(() => setImportMsg(""), 3000);
    } catch (err) {
      setImportMsg(
        err instanceof Error ? err.message : "Could not read that file.",
      );
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm animate-fade-in"
      onMouseDown={onClose}
    >
      <div
        className="my-8 w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-2xl animate-pop-in dark:border-slate-700/60 dark:bg-slate-900"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              AI Providers &amp; Settings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Keys are stored only in your browser (localStorage) and sent
              straight to the provider you pick.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close settings"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
          {/* Temperature */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
            <label className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
              <span>Temperature</span>
              <span className="font-mono text-brand-600 dark:text-brand-400">
                {settings.temperature.toFixed(2)}
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.temperature}
              onChange={(e) =>
                onChange({ ...settings, temperature: Number(e.target.value) })
              }
              className="mt-2 w-full"
            />
            <p className="mt-1 text-xs text-slate-500">
              Lower is more deterministic. For deobfuscation and conversion,
              0.1–0.3 is recommended.
            </p>
          </div>

          {/* Providers */}
          <div className="space-y-3">
            {settings.providers.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No providers yet. Add one to start converting.
              </div>
            )}

            {settings.providers.map((p) => {
              const active = settings.activeProviderId === p.id;
              const list = models[p.id] ?? [];
              // Filter only while the value is a partial match; once it exactly
              // matches (or is empty) show the full list again.
              const q = list.includes(p.model)
                ? ""
                : p.model.trim().toLowerCase();
              const filtered = q
                ? list.filter((m) => m.toLowerCase().includes(q))
                : list;
              const test = testResult[p.id];
              return (
                <div
                  key={p.id}
                  className={`rounded-lg border p-4 transition ${
                    active
                      ? "border-brand-500/60 bg-brand-500/5"
                      : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/50"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          onChange({ ...settings, activeProviderId: p.id })
                        }
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          active
                            ? "border-brand-500 bg-brand-500 text-white"
                            : "border-slate-400 text-transparent hover:border-slate-500 dark:border-slate-600 dark:hover:border-slate-400"
                        }`}
                        title="Set as active provider"
                      >
                        <CheckIcon width={12} height={12} />
                      </button>
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        {TYPE_LABELS[p.type]}
                      </span>
                      {active && (
                        <span className="text-xs font-medium text-brand-600 dark:text-brand-400">
                          Active
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => deleteProvider(p.id)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-500 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-red-400"
                      aria-label="Delete provider"
                    >
                      <TrashIcon width={16} height={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Label">
                      <input
                        value={p.name}
                        onChange={(e) =>
                          updateProvider(p.id, { name: e.target.value })
                        }
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Type">
                      <select
                        value={p.type}
                        onChange={(e) =>
                          updateProvider(p.id, {
                            type: e.target.value as ProviderType,
                          })
                        }
                        className={inputCls}
                      >
                        <option value="openai">OpenAI-compatible</option>
                        <option value="anthropic">Anthropic</option>
                        <option value="gemini">Google Gemini</option>
                        <option value="ollama">Ollama</option>
                      </select>
                    </Field>

                    {/* Model — type freely, or open the list to pick */}
                    <Field label="Model" full>
                      <div ref={openList === p.id ? listRef : null}>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <SearchIcon
                              width={14}
                              height={14}
                              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                              value={p.model}
                              onChange={(e) =>
                                updateProvider(p.id, { model: e.target.value })
                              }
                              onFocus={() =>
                                list.length > 0 && setOpenList(p.id)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Escape") setOpenList(null);
                              }}
                              placeholder="Type to filter models, or paste any model id…"
                              className={`${inputCls} pl-8 pr-8`}
                              autoComplete="off"
                              spellCheck={false}
                            />
                            {list.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenList((cur) =>
                                    cur === p.id ? null : p.id,
                                  )
                                }
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                                aria-label={
                                  openList === p.id
                                    ? "Close model list"
                                    : "Open model list"
                                }
                              >
                                <ChevronDownIcon width={15} height={15} />
                              </button>
                            )}

                            {/* Anchored to the input, so the panel matches its width */}
                            {openList === p.id && (
                              <div className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-2xl dark:border-slate-700 dark:bg-slate-800">
                                {list.length === 0 ? (
                                  <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                                    No models loaded — click Fetch models.
                                  </p>
                                ) : filtered.length === 0 ? (
                                  <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                                    No model matches “{p.model}”.
                                  </p>
                                ) : (
                                  filtered.map((m) => (
                                    <button
                                      key={m}
                                      type="button"
                                      onClick={() => {
                                        updateProvider(p.id, { model: m });
                                        setOpenList(null);
                                      }}
                                      className={`block w-full truncate px-3 py-2 text-left font-mono text-[13px] transition hover:bg-brand-500/10 dark:hover:bg-brand-500/15 ${
                                        m === p.model
                                          ? "font-semibold text-brand-600 dark:text-brand-400"
                                          : "text-slate-700 dark:text-slate-200"
                                      }`}
                                    >
                                      {m}
                                    </button>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => fetchModels(p)}
                            disabled={busyModels === p.id}
                            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-500 hover:text-brand-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-brand-400"
                            title="Load the provider's model list"
                          >
                            <RefreshIcon width={13} height={13} />
                            {busyModels === p.id ? "Fetching…" : "Fetch models"}
                          </button>
                        </div>
                      </div>
                      {modelError[p.id] && (
                        <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                          {modelError[p.id]}
                        </p>
                      )}
                      {list.length > 0 && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {list.length.toLocaleString()} models loaded
                        </p>
                      )}
                    </Field>

                    <Field label="Base URL">
                      <input
                        value={p.baseUrl}
                        onChange={(e) =>
                          updateProvider(p.id, { baseUrl: e.target.value })
                        }
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Max output tokens">
                      <input
                        type="number"
                        min={256}
                        step={256}
                        value={p.maxTokens ?? 8192}
                        onChange={(e) =>
                          updateProvider(p.id, {
                            maxTokens: Number(e.target.value) || 8192,
                          })
                        }
                        className={inputCls}
                      />
                    </Field>

                    <Field
                      label={
                        p.type === "ollama"
                          ? "API Key (not required)"
                          : "API Key"
                      }
                      full
                    >
                      <div className="relative">
                        <input
                          type={revealedKeys[p.id] ? "text" : "password"}
                          value={p.apiKey}
                          onChange={(e) =>
                            updateProvider(p.id, { apiKey: e.target.value })
                          }
                          placeholder={
                            p.type === "ollama" ? "leave blank" : "paste your key"
                          }
                          className={`${inputCls} pr-9`}
                          autoComplete="off"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedKeys((r) => ({
                              ...r,
                              [p.id]: !r[p.id],
                            }))
                          }
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                          title={revealedKeys[p.id] ? "Hide key" : "Show key"}
                          aria-label={
                            revealedKeys[p.id] ? "Hide API key" : "Show API key"
                          }
                        >
                          {revealedKeys[p.id] ? (
                            <EyeOffIcon width={15} height={15} />
                          ) : (
                            <EyeIcon width={15} height={15} />
                          )}
                        </button>
                      </div>
                    </Field>
                  </div>

                  {/* Test */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => testProvider(p)}
                      disabled={busyTest === p.id}
                      className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500 hover:text-emerald-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-emerald-400"
                    >
                      <CheckIcon width={13} height={13} />
                      {busyTest === p.id ? "Testing…" : "Test connection"}
                    </button>
                    {test && test.msg !== "Testing…" && (
                      <span
                        className={`text-xs ${
                          test.ok
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-500 dark:text-red-400"
                        }`}
                      >
                        {test.ok ? "✓ " : "✗ "}
                        {test.msg}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add provider */}
          <div>
            {!showTemplates ? (
              <button
                onClick={() => setShowTemplates(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-3 text-sm font-medium text-slate-600 hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-brand-400"
              >
                <PlusIcon /> Add provider
              </button>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/60">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Pick a template
                  </span>
                  <button
                    onClick={() => setShowTemplates(false)}
                    className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {PROVIDER_TEMPLATES.map((t) => (
                    <button
                      key={t.key}
                      onClick={() => addFromTemplate(t.key)}
                      className="rounded-md border border-slate-200 bg-white p-2.5 text-left hover:border-brand-500/60 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {t.label}
                        </span>
                        {t.local && (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                            offline
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{t.hint}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <input
              ref={configFileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={importConfig}
            />
            <button
              onClick={exportConfig}
              className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-brand-400"
              title="Download all providers as JSON"
            >
              <DownloadIcon width={14} height={14} /> Export
            </button>
            <button
              onClick={() => configFileRef.current?.click()}
              className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-brand-400"
              title="Load providers from a JSON file"
            >
              <UploadIcon width={14} height={14} /> Import
            </button>
            {importMsg && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {importMsg}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}
