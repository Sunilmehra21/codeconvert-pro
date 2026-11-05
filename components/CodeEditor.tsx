"use client";

import { useMemo } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView } from "@codemirror/view";
import { langExtension } from "@/lib/languages";

interface Props {
  value: string;
  onChange?: (value: string) => void;
  language: string;
  readOnly?: boolean;
  placeholder?: string;
  dark?: boolean;
}

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  placeholder,
  dark = true,
}: Props) {
  const extensions = useMemo(() => {
    const list = [EditorView.lineWrapping];
    const lang = langExtension(language);
    if (lang) list.push(lang);
    return list;
  }, [language]);

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={dark ? oneDark : "light"}
      readOnly={readOnly}
      editable={!readOnly}
      placeholder={placeholder}
      extensions={extensions}
      height="100%"
      style={{ height: "100%" }}
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        highlightActiveLine: !readOnly,
        highlightActiveLineGutter: !readOnly,
        autocompletion: false,
        searchKeymap: true,
      }}
    />
  );
}
