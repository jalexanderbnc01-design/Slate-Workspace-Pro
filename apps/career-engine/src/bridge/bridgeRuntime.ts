/**
 * Shared runtime for UI components inside Career Docs to report editor state
 * (e.g. the currently selected resume section) to the agent bridge.
 * One reporter slot; components call reportSelectedSection() on change.
 */

type SectionReporter = (section: string | null) => void;

let reporter: SectionReporter | null = null;

export function registerSectionReporter(fn: SectionReporter | null): void {
  reporter = fn;
}

/** Called by editor components when the focused section changes. */
export function reportSelectedSection(section: string | null): void {
  try {
    reporter?.(section);
  } catch {
    // never break the editor over context reporting
  }
}
