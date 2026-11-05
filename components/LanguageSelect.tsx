"use client";

import { useEffect, useRef, useState } from "react";
import { LANGUAGES, LANGUAGE_BADGES } from "@/lib/languages";
import { ChevronDownIcon, SearchIcon } from "./Icons";

interface Props {
  value: string;
  onChange: (value: string) => void;
  title?: string;
  compact?: boolean;
}

export function LangBadge({ lang, size = 18 }: { lang: string; size?: number }) {
  const badge = LANGUAGE_BADGES[lang];
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-[4px] font-semibold text-white"
      style={{
        width: size,
        height: size,
        background: badge?.color ?? "#64748b",
        fontSize: badge && badge.abbr.length > 2 ? 7.5 : 8.5,
        letterSpacing: "-0.02em",
      }}
    >
      {badge?.abbr ?? "?"}
    </span>
  );
}

export function LanguageSelect({ value, onChange, title, compact }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const list = query.trim()
    ? LANGUAGES.filter((l) => l.toLowerCase().includes(query.toLowerCase()))
    : LANGUAGES;

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setQuery("");
        }}
        title={title}
        className={`flex items-center gap-2 rounded-md border border-slate-300 bg-white/80 px-2 py-1.5 text-sm text-slate-900 outline-none transition hover:border-slate-400 focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-slate-600 ${
          compact ? "min-w-[124px]" : "min-w-[160px]"
        }`}
      >
        <LangBadge lang={value} />
        <span className="flex-1 truncate text-left">{value}</span>
        <ChevronDownIcon
          width={14}
          height={14}
          className="shrink-0 text-slate-400"
        />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-64 rounded-lg border border-slate-200 bg-white py-1 shadow-2xl dark:border-slate-700 dark:bg-slate-800">
          <div className="relative px-2 pb-1 pt-1">
            <SearchIcon
              width={13}
              height={13}
              className="pointer-events-none absolute left-4 top-1/2 -mt-0.5 -translate-y-1/2 text-slate-400"
            />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter" && list[0]) {
                  onChange(list[0]);
                  setOpen(false);
                }
              }}
              placeholder="Search languages…"
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-7 pr-2 text-xs text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              autoComplete="off"
            />
          </div>
          <div className="max-h-64 overflow-y-auto">
            {list.length === 0 ? (
              <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                No language matches.
              </p>
            ) : (
              list.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    onChange(l);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-[13px] transition hover:bg-brand-500/10 dark:hover:bg-brand-500/15 ${
                    l === value
                      ? "font-semibold text-brand-600 dark:text-brand-400"
                      : "text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <LangBadge lang={l} />
                  {l}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
