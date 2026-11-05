"use client";

import type { HistoryItem } from "@/lib/types";
import { CloseIcon, TrashIcon } from "./Icons";

interface Props {
  open: boolean;
  onClose: () => void;
  items: HistoryItem[];
  onRestore: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

const MODE_LABEL: Record<string, string> = {
  deobfuscate: "Deobfuscate",
  decode: "Decode",
  convert: "Convert",
  explain: "Explain",
  comment: "Comment",
  beautify: "Beautify",
};

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function HistoryPanel({
  open,
  onClose,
  items,
  onRestore,
  onDelete,
  onClear,
}: Props) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed right-0 top-0 z-40 flex h-full w-full max-w-sm flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform dark:border-slate-800 dark:bg-slate-900 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            History
          </h2>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                onClick={onClear}
                className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-red-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-red-400"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Close history"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {items.length === 0 ? (
            <p className="mt-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Nothing here yet.
              <br />
              Your conversions are saved locally.
            </p>
          ) : (
            <ul className="space-y-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="group rounded-lg border border-slate-200 bg-slate-50 p-3 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-slate-700"
                >
                  <button
                    onClick={() => onRestore(item)}
                    className="block w-full text-left"
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <span className="rounded bg-brand-500/15 px-1.5 py-0.5 text-[10px] font-medium text-brand-600 dark:text-brand-400">
                        {MODE_LABEL[item.mode] ?? item.mode}
                      </span>
                      <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.mode === "convert"
                          ? `${item.sourceLanguage} → ${item.targetLanguage}`
                          : item.sourceLanguage}
                      </span>
                      <span className="ml-auto whitespace-nowrap text-[10px] text-slate-400 dark:text-slate-600">
                        {timeAgo(item.ts)}
                      </span>
                    </div>
                    <pre className="max-h-16 overflow-hidden whitespace-pre-wrap break-all font-mono text-[11px] leading-tight text-slate-500 dark:text-slate-500">
                      {item.input.slice(0, 160)}
                    </pre>
                  </button>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 dark:text-slate-600">
                      {item.providerName}
                    </span>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="rounded p-1 text-slate-400 opacity-0 hover:text-red-500 group-hover:opacity-100 dark:text-slate-600 dark:hover:text-red-400"
                      aria-label="Delete entry"
                    >
                      <TrashIcon width={14} height={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
