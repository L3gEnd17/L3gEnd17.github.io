import { Check, LayoutGrid, List, Monitor, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { ACCENT_OPTIONS, THEME_OPTIONS, UiPreferences } from '../utils/preferences';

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
      if (ref.current && !ref.current.contains(event.target as Node)) {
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

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Appearance settings"
      className="absolute top-12 right-0 z-50 w-72 rounded-xl border border-line-strong bg-surface-elevated p-4 shadow-xl"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-fg">Appearance</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close appearance settings"
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-fg-subtle hover:bg-surface-hover hover:text-fg"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Theme Mode */}
      <div className="mt-4">
        <p className="mb-2 text-[11px] font-medium text-fg-subtle">Theme</p>
        <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-line bg-canvas p-1">
          {THEME_OPTIONS.map((option) => {
            const active = prefs.theme === option.id;
            const Icon = option.id === 'light' ? Sun : option.id === 'dim' ? Monitor : Moon;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, theme: option.id })}
                className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors ${
                  active ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-line-strong' : 'text-fg-muted hover:text-fg'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Color */}
      <div className="mt-4">
        <p className="mb-2 text-[11px] font-medium text-fg-subtle">Accent</p>
        <div className="grid grid-cols-4 gap-1.5">
          {ACCENT_OPTIONS.map((option) => {
            const active = prefs.accent === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-label={`${option.label} accent`}
                title={option.label}
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, accent: option.id })}
                className={`flex h-9 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border text-[10px] font-medium transition-colors ${
                  active
                    ? 'border-line-strong bg-surface-hover text-fg'
                    : 'border-line bg-canvas text-fg-muted hover:border-line-strong hover:text-fg'
                }`}
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-full ${option.swatch}`}>
                  {active && <Check className="h-2.5 w-2.5 text-white" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout Density */}
      <div className="mt-4">
        <p className="mb-2 text-[11px] font-medium text-fg-subtle">Density</p>
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-canvas p-1">
          {(['cozy', 'compact'] as const).map((mode) => {
            const active = prefs.density === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, density: mode })}
                className={`h-8 cursor-pointer rounded-md text-xs font-medium capitalize transition-colors ${
                  active ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-line-strong' : 'text-fg-muted hover:text-fg'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Default Command Layout */}
      <div className="mt-4">
        <p className="mb-2 text-[11px] font-medium text-fg-subtle">Commands view</p>
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-canvas p-1">
          <button
            type="button"
            aria-pressed={prefs.commandView === 'grid'}
            onClick={() => onChange({ ...prefs, commandView: 'grid' })}
            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors ${
              prefs.commandView === 'grid'
                ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-line-strong'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Cards</span>
          </button>
          <button
            type="button"
            aria-pressed={prefs.commandView === 'table'}
            onClick={() => onChange({ ...prefs, commandView: 'table' })}
            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors ${
              prefs.commandView === 'table'
                ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-line-strong'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Table</span>
          </button>
        </div>
      </div>
    </div>
  );
}
