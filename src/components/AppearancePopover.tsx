import { Check, LayoutGrid, List, PanelLeft, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  ACCENT_OPTIONS,
  DEFAULT_PREFERENCES,
  isDefaultPreferences,
  THEME_OPTIONS,
  UiPreferences,
} from '../utils/preferences';

interface AppearancePopoverProps {
  open: boolean;
  onClose: () => void;
  prefs: UiPreferences;
  onChange: (next: UiPreferences) => void;
}

export function AppearancePopover({ open, onClose, prefs, onChange }: AppearancePopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-appearance-trigger="true"]')) return;
      if (ref.current && !ref.current.contains(target)) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const canReset = !isDefaultPreferences(prefs);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-black/35 sm:hidden"
        onClick={onClose}
      />
      <div
        ref={ref}
        role="dialog"
        aria-label="Appearance settings"
        className="fixed inset-x-3 top-[calc(var(--d-topbar-h)+0.5rem)] z-50 rounded-xl border border-line-strong bg-surface-elevated p-4 shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[324px] lg:right-8"
      >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-fg">Appearance</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close appearance settings"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Themes with mini dual-tone preview cards */}
      <div className="mt-3.5">
        <p className="mb-2 text-[11px] font-medium text-fg-subtle">Theme</p>
        <div className="grid grid-cols-5 gap-1.5">
          {THEME_OPTIONS.map((option) => {
            const active = prefs.theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, theme: option.id })}
                className={`group flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-1.5 transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft text-accent-text'
                    : 'border-line bg-canvas text-fg-muted hover:border-line-strong hover:text-fg'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-7 w-full overflow-hidden rounded-[5px] ring-1 ring-black/15"
                >
                  <span className="h-full w-1/3" style={{ backgroundColor: option.sidebarHex }} />
                  <span
                    className="flex h-full w-2/3 flex-col justify-center gap-0.5 px-1"
                    style={{ backgroundColor: option.canvasHex }}
                  >
                    <span
                      className="h-1 w-full rounded-[1px]"
                      style={{ backgroundColor: option.surfaceHex }}
                    />
                    <span className="h-1 w-2/3 rounded-[1px] bg-accent" />
                  </span>
                </span>
                <span className="text-[10px] font-medium leading-none">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Labeled Accent Colors */}
      <div className="mt-4">
        <p className="mb-2 text-[11px] font-medium text-fg-subtle">Accent</p>
        <div className="grid grid-cols-3 gap-1.5">
          {ACCENT_OPTIONS.map((option) => {
            const active = prefs.accent === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, accent: option.id })}
                className={`flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft text-accent-text'
                    : 'border-line bg-canvas text-fg-muted hover:border-line-strong hover:text-fg'
                }`}
              >
                <span
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${option.swatch}`}
                >
                  {active && <Check className="h-2.5 w-2.5 text-white drop-shadow-xs" />}
                </span>
                <span className="truncate">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout Density */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="mb-1.5 text-[11px] font-medium text-fg-subtle">Density</p>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-canvas p-0.5">
            {(['cozy', 'compact'] as const).map((mode) => {
              const active = prefs.density === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...prefs, density: mode })}
                  className={`h-7 cursor-pointer rounded-md text-[11px] font-medium capitalize transition-colors ${
                    active
                      ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-line-strong'
                      : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[11px] font-medium text-fg-subtle">Commands</p>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-canvas p-0.5">
            <button
              type="button"
              aria-pressed={prefs.commandView === 'grid'}
              onClick={() => onChange({ ...prefs, commandView: 'grid' })}
              aria-label="Cards view"
              className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md text-[11px] font-medium transition-colors ${
                prefs.commandView === 'grid'
                  ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-line-strong'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              <LayoutGrid className="h-3 w-3" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              aria-pressed={prefs.commandView === 'table'}
              onClick={() => onChange({ ...prefs, commandView: 'table' })}
              aria-label="Table view"
              className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md text-[11px] font-medium transition-colors ${
                prefs.commandView === 'table'
                  ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-line-strong'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              <List className="h-3 w-3" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar Toggle & Reset */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
        <button
          type="button"
          onClick={() => onChange({ ...prefs, sidebarCollapsed: !prefs.sidebarCollapsed })}
          aria-pressed={!prefs.sidebarCollapsed}
          className="hidden cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg lg:inline-flex"
        >
          <PanelLeft className="h-3.5 w-3.5" />
          <span>{prefs.sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}</span>
        </button>

        <span className="text-[11px] text-fg-subtle lg:hidden">Saved automatically</span>

        <button
          type="button"
          disabled={!canReset}
          onClick={() => onChange({ ...DEFAULT_PREFERENCES })}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>
    </div>
    </>
  );
}
