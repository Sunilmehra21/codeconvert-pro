import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { php } from "@codemirror/lang-php";
import { rust } from "@codemirror/lang-rust";
import { go } from "@codemirror/lang-go";
import { sql } from "@codemirror/lang-sql";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import type { Extension } from "@codemirror/state";

export const LANGUAGES: string[] = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C++",
  "C#",
  "C",
  "PHP",
  "Ruby",
  "Rust",
  "Go",
  "Swift",
  "Kotlin",
  "SQL",
  "HTML",
  "CSS",
  "Shell / Bash",
  "R",
  "Scala",
  "Perl",
  "Dart",
  "Lua",
  "Objective-C",
  "MATLAB",
  "Groovy",
  "Haskell",
  "Elixir",
  "JSON",
  "YAML",
  "Markdown",
];

/** Short badge text + brand color per language, for the language pickers. */
export const LANGUAGE_BADGES: Record<string, { abbr: string; color: string }> =
  {
    JavaScript: { abbr: "JS", color: "#f7df1e" },
    TypeScript: { abbr: "TS", color: "#3178c6" },
    Python: { abbr: "Py", color: "#3776ab" },
    Java: { abbr: "Jv", color: "#b07219" },
    "C++": { abbr: "C++", color: "#00599c" },
    "C#": { abbr: "C#", color: "#68217a" },
    C: { abbr: "C", color: "#555555" },
    PHP: { abbr: "PHP", color: "#777bb4" },
    Ruby: { abbr: "Rb", color: "#cc342d" },
    Rust: { abbr: "Rs", color: "#dea584" },
    Go: { abbr: "Go", color: "#00add8" },
    Swift: { abbr: "Sw", color: "#f05138" },
    Kotlin: { abbr: "Kt", color: "#7f52ff" },
    SQL: { abbr: "SQL", color: "#e38c00" },
    HTML: { abbr: "HT", color: "#e34f26" },
    CSS: { abbr: "CS", color: "#1572b6" },
    "Shell / Bash": { abbr: "SH", color: "#4eaa25" },
    R: { abbr: "R", color: "#276dc3" },
    Scala: { abbr: "Sc", color: "#dc322f" },
    Perl: { abbr: "Pl", color: "#39457e" },
    Dart: { abbr: "Dt", color: "#0175c2" },
    Lua: { abbr: "Lua", color: "#000080" },
    "Objective-C": { abbr: "ObC", color: "#438eff" },
    MATLAB: { abbr: "Mat", color: "#e16737" },
    Groovy: { abbr: "Gr", color: "#4298b8" },
    Haskell: { abbr: "Hs", color: "#5e5086" },
    Elixir: { abbr: "Ex", color: "#6e4a7e" },
    JSON: { abbr: "{ }", color: "#292929" },
    YAML: { abbr: "YML", color: "#cb171e" },
    Markdown: { abbr: "MD", color: "#083fa1" },
  };

export function langExtension(lang: string): Extension | null {
  const l = (lang || "").toLowerCase();
  if (l.includes("typescript")) return javascript({ typescript: true, jsx: true });
  if (l.includes("javascript") || l.includes("jsx") || l.includes("node"))
    return javascript({ jsx: true });
  if (l.includes("python")) return python();
  if (l === "java") return java();
  if (
    l === "c++" ||
    l === "cpp" ||
    l === "c" ||
    l.includes("c#") ||
    l.includes("csharp") ||
    l.includes("objective")
  )
    return cpp();
  if (l.includes("php")) return php();
  if (l.includes("rust")) return rust();
  if (l === "go" || l.includes("golang")) return go();
  if (l.includes("sql")) return sql();
  if (l.includes("html")) return html();
  if (l.includes("css")) return css();
  if (l.includes("json")) return json();
  if (l.includes("markdown")) return markdown();
  return null;
}

/** Languages that the local (no-AI) Prettier beautifier supports. */
export function beautifySupported(lang: string): boolean {
  const l = (lang || "").toLowerCase();
  return (
    l.includes("javascript") ||
    l.includes("typescript") ||
    l.includes("jsx") ||
    l.includes("node") ||
    l.includes("json") ||
    l.includes("css") ||
    l.includes("html") ||
    l.includes("markdown") ||
    l.includes("yaml")
  );
}
