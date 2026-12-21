"use client";

import CodeMirror, { EditorView, Prec } from "@uiw/react-codemirror";
import { html } from "@codemirror/lang-html";

interface CodeEditorProps {
  value: string;
  height?: string;
  theme?: "dark" | "light";
  onChange: (value: string) => void;
  className?: string;
}

// The stock dark theme's gutter text is about 3.6:1 against its background.
const gutterContrast = Prec.highest(
  EditorView.theme(
    {
      ".cm-gutters": { color: "#a6aebd" },
      ".cm-activeLineGutter": { color: "#e2e5ea" },
    },
    { dark: true }
  )
);

const extensions = [html(), gutterContrast];

/**
 * Thin CodeMirror wrapper. Imported via next/dynamic from editor-client so the
 * editor + lang-html grammar are code-split out of the initial route bundle.
 */
export default function CodeEditor({
  value,
  height = "100%",
  theme = "dark",
  onChange,
  className,
}: CodeEditorProps) {
  return (
    <CodeMirror
      value={value}
      height={height}
      theme={theme}
      extensions={extensions}
      onChange={onChange}
      className={className}
    />
  );
}
