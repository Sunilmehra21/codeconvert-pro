"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { AppSettings, HistoryItem, Mode, ProviderConfig } from "@/lib/types";
import { LANGUAGES, beautifySupported } from "@/lib/languages";
import {
  loadSettings,
  saveSettings,
  loadHistory,
  saveHistory,
  loadServerSettings,
} from "@/lib/storage";
import { SettingsModal } from "@/components/SettingsModal";
import { HistoryPanel } from "@/components/HistoryPanel";
import { LanguageSelect } from "@/components/LanguageSelect";
import {
  GearIcon,
  HistoryIcon,
  CopyIcon,
  CheckIcon,
  DownloadIcon,
  SwapIcon,
  BoltIcon,
  StopIcon,
  EraseIcon,
  SunIcon,
  MoonIcon,
  FilePlusIcon,
  ContinueIcon,
  SpinnerIcon,
  WandIcon,
  SendToInputIcon,
  CodeIcon,
  ChevronDownIcon,
} from "@/components/Icons";

const CodeEditor = dynamic(
  () => import("@/components/CodeEditor").then((m) => m.CodeEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-slate-400 dark:text-slate-600">
        Loading editor…
      </div>
    ),
  },
);

interface ModeDef {
  id: Mode;
  label: string;
  short: string;
  desc: string;
  target: boolean;
  ai: boolean;
  markdownOut?: boolean;
}

const MODES: ModeDef[] = [
  {
    id: "decode",
    label: "Decode (synchrony)",
    short: "Decode",
    desc: "Unpack fully-obfuscated JS locally — string arrays, control flow. No AI",
    target: false,
    ai: false,
  },
  {
    id: "deobfuscate",
    label: "Deobfuscate & Rename",
    short: "Deobfuscate",
    desc: "AI renames minified/meaningless variables into readable code",
    target: false,
    ai: true,
  },
  {
    id: "convert",
    label: "Convert Language",
    short: "Convert",
    desc: "Translate code from one language to another",
    target: true,
    ai: true,
  },
  {
    id: "explain",
    label: "Explain Code",
    short: "Explain",
    desc: "Describe what the code does, step by step",
    target: false,
    ai: true,
    markdownOut: true,
  },
  {
    id: "comment",
    label: "Add Comments",
    short: "Comment",
    desc: "Add documentation and comments to the code",
    target: false,
    ai: true,
  },
  {
    id: "beautify",
    label: "Beautify (Local)",
    short: "Beautify",
    desc: "Format offline with Prettier — no AI/API key needed",
    target: false,
    ai: false,
  },
];

const SAMPLE =
  "function a(b,c){var d=[];for(var e=0;e<b.length;e++){var f=b[e];if(typeof f===c){d.push(f)}}return d}var g=[1,'two',3,'four',5];console.log(a(g,'string'));";

function stripFences(input: string): string {
  let out = input.replace(/^\s+/, "");
  const open = out.match(/^```[a-zA-Z0-9+#.\-]*\r?\n/);
  if (open) {
    out = out.slice(open[0].length);
    const close = out.lastIndexOf("```");
    if (close >= 0) out = out.slice(0, close);
  }
  return out.replace(/\s+$/, "");
}

const countLines = (s: string) => (s ? s.split("\n").length : 0);

const EXT_LANG: Record<string, string> = {
  js: "JavaScript",
  mjs: "JavaScript",
  cjs: "JavaScript",
  jsx: "JavaScript",
  ts: "TypeScript",
  tsx: "TypeScript",
  py: "Python",
  java: "Java",
  cpp: "C++",
  cc: "C++",
  cxx: "C++",
  cs: "C#",
  c: "C",
  h: "C",
  php: "PHP",
  rb: "Ruby",
  rs: "Rust",
  go: "Go",
  swift: "Swift",
  kt: "Kotlin",
  sql: "SQL",
  html: "HTML",
  htm: "HTML",
  css: "CSS",
  sh: "Shell / Bash",
  bash: "Shell / Bash",
  r: "R",
  scala: "Scala",
  pl: "Perl",
  dart: "Dart",
  lua: "Lua",
  m: "Objective-C",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  md: "Markdown",
};

function extFor(lang: string): string {
  const l = lang.toLowerCase();
  const map: Record<string, string> = {
    javascript: "js",
    typescript: "ts",
    python: "py",
    java: "java",
    "c++": "cpp",
    "c#": "cs",
    c: "c",
    php: "php",
    ruby: "rb",
    rust: "rs",
    go: "go",
    swift: "swift",
    kotlin: "kt",
    sql: "sql",
    html: "html",
    css: "css",
    r: "r",
    scala: "scala",
    perl: "pl",
    dart: "dart",
    lua: "lua",
    haskell: "hs",
    elixir: "ex",
    json: "json",
    yaml: "yaml",
    markdown: "md",
  };
  for (const key of Object.keys(map)) if (l.includes(key)) return map[key];
  if (l.includes("shell") || l.includes("bash")) return "sh";
  if (l.includes("objective")) return "m";
  return "txt";
}

const selectCls =
  "rounded-md border border-slate-300 bg-white/80 px-2.5 py-1.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200";
const iconBtnCls =
  "rounded-md border border-slate-300 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white";
const panelHeadCls =
  "flex shrink-0 items-center justify-between border-b border-slate-200 bg-slate-100/60 px-3 py-1.5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/40";
const panelLabelCls = "text-xs font-medium text-slate-600 dark:text-slate-300";
const toolBtnCls =
  "flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200";

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [settings, setSettings] = useState<AppSettings>({
    providers: [],
    activeProviderId: null,
    temperature: 0.2,
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [mode, setMode] = useState<Mode>("decode");
  const [sourceLang, setSourceLang] = useState("JavaScript");
  const [targetLang, setTargetLang] = useState("Python");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [instructions, setInstructions] = useState("");
  const [showInstructions, setShowInstructions] = useState(false);
  const [contextCode, setContextCode] = useState("");
  const [useContext, setUseContext] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [providerMenuOpen, setProviderMenuOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const providerMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!providerMenuOpen) return;
    function onDown(e: MouseEvent) {
      if (!providerMenuRef.current?.contains(e.target as Node))
        setProviderMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [providerMenuOpen]);

  useEffect(() => {
    setHistory(loadHistory());
    const savedTheme = (window.localStorage.getItem("ccpro.theme") ??
      "dark") as "light" | "dark";
    setTheme(savedTheme);
    // localStorage is primary; fall back to the server-side settings file
    // (data/settings.json) so config survives a browser-data clear.
    const local = loadSettings();
    if (local.providers.length > 0) {
      setSettings(local);
      setLoaded(true);
    } else {
      loadServerSettings().then((s) => {
        if (s && s.providers.length > 0) setSettings(s);
        setLoaded(true);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    if (loaded) window.localStorage.setItem("ccpro.theme", theme);
  }, [theme, loaded]);

  useEffect(() => {
    if (loaded) saveSettings(settings);
  }, [settings, loaded]);

  useEffect(() => {
    if (loaded) saveHistory(history);
  }, [history, loaded]);

  const modeDef = useMemo(() => MODES.find((m) => m.id === mode)!, [mode]);
  const activeProvider: ProviderConfig | null = useMemo(
    () =>
      settings.providers.find((p) => p.id === settings.activeProviderId) ??
      null,
    [settings],
  );

  const outputLang = modeDef.markdownOut
    ? "Markdown"
    : modeDef.target
      ? targetLang
      : sourceLang;

  const addHistory = useCallback(
    (out: string) => {
      const item: HistoryItem = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `h_${Date.now()}`,
        ts: Date.now(),
        mode,
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
        input,
        output: out,
        providerName:
          mode === "beautify"
            ? "Local Prettier"
            : mode === "decode"
              ? "Local synchrony"
              : (activeProvider?.name ?? "Unknown"),
      };
      setHistory((prev) => [item, ...prev].slice(0, 50));
    },
    [mode, sourceLang, targetLang, input, activeProvider],
  );

  const runLocal = useCallback(
    async (endpoint: string, body: object, failMsg: string) => {
      setError("");
      if (!input.trim()) {
        setError("Enter some code first.");
        return;
      }
      setIsRunning(true);
      setOutput("");
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || failMsg);
        setOutput(data.output);
        if (data.output?.trim()) addHistory(data.output);
      } catch (e) {
        setError(e instanceof Error ? e.message : failMsg);
      } finally {
        setIsRunning(false);
      }
    },
    [input, addHistory],
  );

  const run = useCallback(
    async (isContinue = false) => {
      if (isRunning) return;
      if (mode === "beautify") {
        if (!beautifySupported(sourceLang)) {
          setError(
            `Local beautify supports JS/TS/JSON/CSS/HTML/Markdown/YAML. For ${sourceLang}, use an AI mode.`,
          );
          return;
        }
        return runLocal(
          "/api/beautify",
          { code: input, language: sourceLang },
          "Beautify failed.",
        );
      }
      if (mode === "decode") {
        return runLocal("/api/decode", { code: input }, "Decode failed.");
      }

      setError("");
      if (!activeProvider) {
        setError("No AI provider configured. Open Settings to add one.");
        setSettingsOpen(true);
        return;
      }
      if (!input.trim()) {
        setError("Enter some code first.");
        return;
      }

      setIsRunning(true);
      const base = isContinue ? output : "";
      if (!isContinue) setOutput("");
      const controller = new AbortController();
      abortRef.current = controller;
      let raw = "";

      const join = (piece: string) =>
        isContinue
          ? base + (base && !base.endsWith("\n") ? "\n" : "") + piece
          : piece;

      try {
        const res = await fetch("/api/convert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            provider: activeProvider,
            mode,
            sourceLanguage: sourceLang,
            targetLanguage: targetLang,
            code: input,
            temperature: settings.temperature,
            instructions,
            contextCode:
              useContext && !isContinue && contextCode ? contextCode : undefined,
            priorOutput: isContinue ? output : undefined,
          }),
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || `Request failed (${res.status}).`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          raw += decoder.decode(value, { stream: true });
          setOutput(join(modeDef.markdownOut ? raw : stripFences(raw)));
        }
        const final = join(modeDef.markdownOut ? raw : stripFences(raw));
        setOutput(final);
        if (final.trim()) {
          addHistory(final);
          if (!modeDef.markdownOut) setContextCode(final);
        }
      } catch (e) {
        if (!(e instanceof Error && e.name === "AbortError")) {
          setError(e instanceof Error ? e.message : "Conversion failed.");
        }
      } finally {
        setIsRunning(false);
        abortRef.current = null;
      }
    },
    [
      isRunning,
      mode,
      runLocal,
      activeProvider,
      input,
      output,
      sourceLang,
      targetLang,
      settings.temperature,
      instructions,
      useContext,
      contextCode,
      modeDef,
      addHistory,
    ],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const swap = useCallback(() => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInput(output || input);
    setOutput("");
  }, [sourceLang, targetLang, input, output]);

  const sendToInput = useCallback(() => {
    if (!output) return;
    setInput(output);
    setOutput("");
    setError("");
  }, [output]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Clipboard copy failed.");
    }
  }, [output]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const ext = modeDef.markdownOut ? "md" : extFor(outputLang);
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `codeconvert-output.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }, [output, outputLang, modeDef]);

  const onPickFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        setInput(text);
        setOutput("");
        setError("");
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
        if (EXT_LANG[ext]) setSourceLang(EXT_LANG[ext]);
      } catch {
        setError("Could not read that file.");
      } finally {
        e.target.value = "";
      }
    },
    [],
  );

  const restore = useCallback((item: HistoryItem) => {
    setMode(item.mode);
    setSourceLang(item.sourceLanguage);
    setTargetLang(item.targetLanguage);
    setInput(item.input);
    setOutput(item.output);
    setHistoryOpen(false);
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        run();
      }
    },
    [run],
  );

  const dark = theme === "dark";
  const canContinue = !isRunning && !!output && modeDef.ai;
  const canSendToInput = !isRunning && !!output && !modeDef.markdownOut;

  return (
    <div
      className="app-shell flex h-screen flex-col overflow-hidden bg-slate-50 transition-colors dark:bg-slate-950"
      onKeyDown={onKeyDown}
    >
      {/* Header */}
      <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/70 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-lg shadow-brand-500/25">
            <CodeIcon width={18} height={18} />
          </div>
          <h1 className="truncate text-base font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
            CodeConvert{" "}
            <span className="text-brand-500 dark:text-brand-400">Pro</span>
          </h1>
          <span className="hidden shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 sm:inline-block">
            no account needed
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setProviderMenuOpen((o) => !o)}
              title="Active AI provider"
              className="flex max-w-[280px] items-center gap-2 rounded-full border border-slate-200 bg-white/70 py-1 pl-3 pr-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 dark:border-slate-700/70 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-slate-600"
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  activeProvider
                    ? "bg-emerald-500"
                    : "bg-slate-400 dark:bg-slate-600"
                }`}
              />
              <span className="truncate">
                {activeProvider
                  ? `${activeProvider.name} · ${activeProvider.model}`
                  : "No provider — add one"}
              </span>
              <ChevronDownIcon
                width={14}
                height={14}
                className="shrink-0 text-slate-400"
              />
            </button>

            {providerMenuOpen && (
              <div
                ref={providerMenuRef}
                className="absolute right-0 z-40 mt-1.5 w-72 rounded-lg border border-slate-200 bg-white py-1 shadow-2xl dark:border-slate-700 dark:bg-slate-800"
              >
                {settings.providers.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                    No providers yet.
                  </p>
                ) : (
                  settings.providers.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSettings((s) => ({
                          ...s,
                          activeProviderId: p.id,
                        }));
                        setProviderMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs transition hover:bg-brand-500/10 dark:hover:bg-brand-500/15 ${
                        p.id === settings.activeProviderId
                          ? "font-semibold text-brand-600 dark:text-brand-400"
                          : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          p.id === settings.activeProviderId
                            ? "bg-emerald-500"
                            : "bg-slate-300 dark:bg-slate-600"
                        }`}
                      />
                      <span className="truncate">
                        {p.name} · {p.model}
                      </span>
                    </button>
                  ))
                )}
                <button
                  type="button"
                  onClick={() => {
                    setProviderMenuOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="mt-1 w-full border-t border-slate-200 px-3 py-2 text-left text-xs font-medium text-brand-600 hover:bg-brand-500/10 dark:border-slate-700 dark:text-brand-400 dark:hover:bg-brand-500/15"
                >
                  Manage providers…
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => setTheme(dark ? "light" : "dark")}
            className={iconBtnCls}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            onClick={() => setHistoryOpen(true)}
            className={iconBtnCls}
            title="History"
          >
            <HistoryIcon />
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className={iconBtnCls}
            title="Settings"
          >
            <GearIcon />
          </button>

          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-br from-brand-500 to-violet-600 px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-400 hover:to-violet-500 active:scale-95"
          >
            <GearIcon width={15} height={15} />
            <span className="hidden sm:inline">Model &amp; API key</span>
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="z-10 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200 bg-white/50 px-4 py-2.5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/30">
        <div className="flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-900/60">
          {MODES.map((m) => {
            const activeTab = m.id === mode;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setMode(m.id);
                  setOutput("");
                  setError("");
                }}
                title={m.desc}
                className={`rounded-[6px] px-2.5 py-1.5 text-xs font-medium transition ${
                  activeTab
                    ? "bg-white text-brand-600 shadow-sm dark:bg-slate-800 dark:text-brand-400"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {m.short}
              </button>
            );
          })}
        </div>

        <div className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
          {modeDef.desc}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              From
            </span>
            <LanguageSelect
              value={sourceLang}
              onChange={setSourceLang}
              title="Source language"
              compact
            />
          </div>

          {modeDef.target && (
            <>
              <button
                onClick={swap}
                className="rounded-md border border-slate-300 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                title="Swap languages"
              >
                <SwapIcon width={16} height={16} />
              </button>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  To
                </span>
                <LanguageSelect
                  value={targetLang}
                  onChange={setTargetLang}
                  title="Target language"
                  compact
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Context + instructions row */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-slate-200 bg-slate-50/60 px-4 py-1.5 dark:border-slate-800 dark:bg-slate-900/20">
        {modeDef.ai && (
          <label
            className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400"
            title="Send the previous result along so identifier names stay consistent across blocks"
          >
            <input
              type="checkbox"
              checked={useContext}
              onChange={(e) => setUseContext(e.target.checked)}
              className="h-3.5 w-3.5 accent-brand-500"
            />
            Reuse last result as context
            {useContext && contextCode && (
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                ✓ {contextCode.length.toLocaleString()} chars stored
              </span>
            )}
          </label>
        )}

        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2">
          {showInstructions ? (
            <>
              <input
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Extra instructions (optional) — e.g. 'use async/await', 'add JSDoc'"
                className="w-full max-w-xl rounded-md border border-slate-300 bg-white px-2.5 py-1 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
              <button
                onClick={() => {
                  setShowInstructions(false);
                  setInstructions("");
                }}
                className="whitespace-nowrap text-xs text-slate-500 transition hover:text-slate-700 dark:hover:text-slate-300"
              >
                remove
              </button>
            </>
          ) : (
            modeDef.ai && (
              <button
                onClick={() => setShowInstructions(true)}
                className="text-xs text-slate-500 transition hover:text-brand-500 dark:text-slate-400"
              >
                + Add custom instructions
              </button>
            )
          )}
        </div>
      </div>

      {/* Main */}
      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_auto_1fr]">
        {/* Input panel */}
        <section className="flex min-h-0 flex-col border-b border-slate-200 dark:border-slate-800 lg:border-b-0 lg:border-r">
          <div className={panelHeadCls}>
            <span className={panelLabelCls}>Source · {sourceLang}</span>
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                onChange={onPickFile}
                accept=".js,.mjs,.cjs,.jsx,.ts,.tsx,.py,.java,.cpp,.cc,.cxx,.cs,.c,.h,.php,.rb,.rs,.go,.swift,.kt,.sql,.html,.htm,.css,.sh,.bash,.r,.scala,.pl,.dart,.lua,.m,.json,.yaml,.yml,.md,.txt"
              />
              <button onClick={() => fileRef.current?.click()} className={toolBtnCls}>
                <FilePlusIcon width={13} height={13} /> Add file
              </button>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                {input.length.toLocaleString()} chars · {countLines(input)} lines
              </span>
              {input && (
                <button
                  onClick={() => {
                    setInput("");
                    setOutput("");
                    setError("");
                  }}
                  className={toolBtnCls}
                >
                  <EraseIcon width={13} height={13} /> Clear
                </button>
              )}
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            <CodeEditor
              value={input}
              onChange={setInput}
              language={sourceLang}
              dark={dark}
              placeholder="Paste your code here, or use + Add file…"
            />
            {!input && (
              <button
                onClick={() => {
                  setMode("decode");
                  setSourceLang("JavaScript");
                  setInput(SAMPLE);
                }}
                className="absolute bottom-3 right-3 rounded-md border border-slate-300 bg-white/90 px-2.5 py-1 text-xs text-slate-500 shadow-sm transition hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-400 dark:hover:text-brand-400"
              >
                Try a sample
              </button>
            )}
          </div>
        </section>

        {/* Center controls */}
        <div className="flex shrink-0 items-center justify-center gap-3 border-b border-slate-200 bg-slate-100/50 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/30 lg:flex-col lg:border-b-0 lg:px-5">
          {isRunning ? (
            <button
              onClick={stop}
              className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500 active:scale-95"
            >
              <StopIcon width={16} height={16} /> Stop
            </button>
          ) : (
            <button
              onClick={() => run()}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-400 hover:to-violet-500 hover:shadow-brand-500/40 active:scale-95"
            >
              {modeDef.id === "decode" ? (
                <WandIcon width={16} height={16} />
              ) : (
                <BoltIcon width={16} height={16} />
              )}
              {modeDef.short}
            </button>
          )}

          {canContinue && (
            <button
              onClick={() => run(true)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-brand-500 hover:text-brand-600 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-brand-400"
              title="Resume if the output was cut off mid-way"
            >
              <ContinueIcon width={14} height={14} /> Continue
            </button>
          )}

          <span className="hidden text-center text-[10px] leading-tight text-slate-400 dark:text-slate-600 lg:block">
            Ctrl/⌘
            <br />+ Enter
          </span>
        </div>

        {/* Output panel */}
        <section className="flex min-h-0 flex-col">
          <div className={panelHeadCls}>
            <span className={panelLabelCls}>
              {modeDef.markdownOut ? "Explanation" : `Result · ${outputLang}`}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                {output.length.toLocaleString()} chars · {countLines(output)} lines
              </span>
              {canSendToInput && (
                <button
                  onClick={sendToInput}
                  className={toolBtnCls}
                  title="Send result to the input panel (e.g. Decode → Deobfuscate)"
                >
                  <SendToInputIcon width={13} height={13} /> To input
                </button>
              )}
              <button
                onClick={copyOutput}
                disabled={!output}
                className={`${toolBtnCls} disabled:opacity-40`}
              >
                {copied ? (
                  <>
                    <CheckIcon width={13} height={13} /> Copied
                  </>
                ) : (
                  <>
                    <CopyIcon width={13} height={13} /> Copy
                  </>
                )}
              </button>
              <button
                onClick={downloadOutput}
                disabled={!output}
                className={`${toolBtnCls} disabled:opacity-40`}
              >
                <DownloadIcon width={13} height={13} /> Save
              </button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            <CodeEditor
              value={output}
              language={outputLang}
              dark={dark}
              readOnly
              placeholder={isRunning ? "" : "Output will appear here…"}
            />
            {isRunning && !output && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-sm text-slate-400 dark:text-slate-500">
                <SpinnerIcon className="spinner" width={16} height={16} />
                Generating…
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Status bar */}
      <footer className="flex h-8 shrink-0 items-center justify-between border-t border-slate-200 bg-white/60 px-4 text-[11px] text-slate-500 backdrop-blur dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
        <div className="flex items-center gap-2">
          {error ? (
            <span className="text-red-500 dark:text-red-400">⚠ {error}</span>
          ) : isRunning ? (
            <span className="flex items-center gap-1.5">
              <SpinnerIcon className="spinner" width={12} height={12} />
              {mode === "decode"
                ? "Decoding locally…"
                : mode === "beautify"
                  ? "Formatting locally…"
                  : "Streaming response…"}
            </span>
          ) : mode === "beautify" ? (
            <span>Local Prettier · offline</span>
          ) : mode === "decode" ? (
            <span>Local synchrony · offline</span>
          ) : activeProvider ? (
            <span>
              {activeProvider.name} · {activeProvider.model}
            </span>
          ) : (
            <span>No provider selected</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">
            temp {settings.temperature.toFixed(2)}
          </span>
          <span>Unlimited · runs on your machine</span>
        </div>
      </footer>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={setSettings}
      />
      <HistoryPanel
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        items={history}
        onRestore={restore}
        onDelete={(id) => setHistory((h) => h.filter((x) => x.id !== id))}
        onClear={() => setHistory([])}
      />
    </div>
  );
}
