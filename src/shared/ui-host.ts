/**
 * The slice of the host's UI object a Guardrails prompt needs.
 *
 * pi passes its TUI, whose terminal size lives on `terminal`; OMP 19 passes an
 * `ExtensionUiHost`, whose terminal size is available through `size()`. OMP's
 * `ui` object deliberately replaces the old pi TUI for custom views.
 */
export interface PromptHost {
  requestRender(): void;
  /** OMP: the terminal size in cells. */
  size?(): { readonly columns: number; readonly rows?: number };
  /** pi: the terminal attached to the TUI. */
  terminal?: { readonly columns: number; readonly rows?: number };
}

/**
 * The terminal width a prompt lays out at.
 *
 * OMP 19 no longer puts `terminal` on the object a custom view receives, so
 * reading `tui.terminal.columns` throws there; `size()` is the replacement.
 * pi still exposes `terminal`.
 */
export function hostColumns(host: PromptHost): number {
  const columns = host.size?.().columns ?? host.terminal?.columns;
  return columns === undefined ? 80 : Math.max(1, columns);
}
