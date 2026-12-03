function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Minimal zero-dependency syntax highlighter for ESM JS/TS and HTML CDN snippets.
 */
export function highlightCode(code: string, mode: 'esm' | 'cdn'): string {
  const escaped = escapeHtml(code);

  if (mode === 'cdn') {
    return escaped
      .replace(/(&lt;\/?script|&gt;)/g, '<span class="tok-kw">$1</span>')
      .replace(/(\s)(src|defer|data-[a-z-]+)(=)/g, '$1<span class="tok-prop">$2</span>$3')
      .replace(/(\s)(defer)(\b)/g, '$1<span class="tok-prop">$2</span>$3')
      .replace(/(&quot;|")([^"]*)(&quot;|")/g, '<span class="tok-str">"$2"</span>');
  }

  return escaped.replace(
    /('(?:\\.|[^'])*')|\b(import|from|const|true|false)\b|([a-zA-Z_][a-zA-Z0-9_]*)(?=:)/g,
    (match, str, kw, prop) => {
      if (str) return `<span class="tok-str">${str}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      if (prop) return `<span class="tok-prop">${prop}</span>`;
      return match;
    },
  );
}
