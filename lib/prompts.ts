import type { Mode } from "./types";

interface PromptInput {
  mode: Mode;
  sourceLanguage: string;
  targetLanguage: string;
  code: string;
  instructions?: string;
  contextCode?: string;
  priorOutput?: string;
}

const CODE_ONLY =
  "Return ONLY the resulting code with no markdown code fences, no backticks, and no surrounding explanation or commentary.";

/** Wrap the core task with optional naming-context and continuation instructions. */
function wrapUser(core: string, input: PromptInput): string {
  let user = core;
  if (input.contextCode?.trim()) {
    user =
      `For consistency, here is previously converted related code. Reuse the SAME variable, function, class, and property names wherever they correspond so the pieces fit together as one program:\n\n${input.contextCode.trim()}\n\n--- end of context ---\n\n` +
      user;
  }
  if (input.instructions?.trim()) {
    user += `\n\nAdditional user instructions (follow these too):\n${input.instructions.trim()}`;
  }
  if (input.priorOutput?.trim()) {
    user += `\n\nYou already generated this partial result but it was cut off before finishing:\n\n${input.priorOutput.trim()}\n\nContinue from EXACTLY where it stops. Do NOT repeat any already-generated code and do not add any preamble. Output only the remaining continuation.`;
  }
  return user;
}

export function buildMessages(input: PromptInput): {
  system: string;
  user: string;
} {
  const { mode, sourceLanguage, targetLanguage, code } = input;
  let system: string;
  let core: string;

  switch (mode) {
    case "deobfuscate":
      system = [
        `You are an expert ${sourceLanguage} reverse-engineer and code deobfuscator.`,
        `You receive ${sourceLanguage} that has already been structurally de-obfuscated (control flow is readable) but still has minified or meaningless identifier names such as a, b, e, n, t, _0x1a2b, and compressed formatting.`,
        "Produce a fully readable, maintainable version by applying ALL of the following:",
        "1. Rename every variable, function, parameter, class, and property-shorthand to a descriptive name that reflects its actual purpose, inferred from how it is used, how it is assigned, and what it returns. Use camelCase for variables/functions, PascalCase for classes and constructor functions, and UPPER_SNAKE_CASE for true constants.",
        "2. Preserve behavior EXACTLY. Do not change logic, control flow, evaluation order, async behavior, or any observable semantics. The output must be a faithful refactor, not a rewrite.",
        "3. Reformat with clean, conventional indentation, spacing, and line breaks.",
        "4. Expand compressed constructs (comma/sequence expressions, chained ternaries, packed one-liners, implicit returns) into clear, equivalent statements only when it does not change behavior.",
        "5. Resolve obvious obfuscation artifacts: hex/unicode-escaped string literals to their plain form, string-array/charCode lookups to literals, and redundant intermediate aliases, as long as the result is provably equivalent.",
        "6. Keep all external references, API names, network calls, URLs, and string literal VALUES identical unless rule 5 makes them provably equivalent.",
        "7. Add a concise comment only where intent is non-obvious. Do not over-comment.",
        "8. Never invent features and never drop functionality.",
        CODE_ONLY,
      ].join("\n");
      core = `Deobfuscate and fully rename the following ${sourceLanguage} code:\n\n${code}`;
      break;

    case "convert":
      system = [
        `You are an expert programmer fluent in both ${sourceLanguage} and ${targetLanguage}.`,
        `Convert the given ${sourceLanguage} code into idiomatic, production-quality ${targetLanguage}.`,
        "Preserve the exact behavior and intent. Use the target language's standard libraries, conventions, naming style, and error handling. Keep comments where they add value and translate them. Do not add explanations.",
        CODE_ONLY,
      ].join("\n");
      core = `Convert this ${sourceLanguage} code to ${targetLanguage}:\n\n${code}`;
      break;

    case "comment":
      system = [
        `You are an expert ${sourceLanguage} developer and technical writer.`,
        `Add clear, high-quality comments and documentation to the following ${sourceLanguage} code.`,
        "Keep the code itself byte-for-byte identical except for added comments/docstrings. Document functions, parameters, return values, and any non-obvious logic. Use the language's idiomatic doc style.",
        CODE_ONLY,
      ].join("\n");
      core = `Add documentation and comments to this ${sourceLanguage} code:\n\n${code}`;
      break;

    case "explain":
      system = [
        `You are an expert ${sourceLanguage} developer and teacher.`,
        "Explain the given code clearly in GitHub-flavored Markdown. Cover: a one-paragraph high-level summary, a step-by-step walkthrough of what the code does, notable techniques or patterns, potential bugs or edge cases, and (if obfuscated) what the original intent likely was.",
        "Respond with Markdown prose. Do not restate the entire code; quote only small relevant snippets.",
      ].join("\n");
      core = `Explain this ${sourceLanguage} code:\n\n${code}`;
      break;

    default:
      system = `You are a helpful coding assistant. ${CODE_ONLY}`;
      core = code;
  }

  return { system, user: wrapUser(core, input) };
}
