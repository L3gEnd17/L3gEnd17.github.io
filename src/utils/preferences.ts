export type ThemeMode = 'dark' | 'dim' | 'light';
export type AccentColor = 'blue' | 'violet' | 'emerald' | 'amber';
export type DensityMode = 'cozy' | 'compact';
export type CommandViewMode = 'grid' | 'table';

export interface UiPreferences {
  theme: ThemeMode;
  accent: AccentColor;
  density: DensityMode;
  commandView: CommandViewMode;
  sidebarCollapsed: boolean;
}

export const THEME_OPTIONS: ReadonlyArray<{ id: ThemeMode; label: string; swatch: string }> = [
  { id: 'dark', label: 'Dark', swatch: 'bg-[#111215]' },
  { id: 'dim', label: 'Dim', swatch: 'bg-[#1E2028]' },
  { id: 'light', label: 'Light', swatch: 'bg-[#F6F7F9]' },
];

export const ACCENT_OPTIONS: ReadonlyArray<{ id: AccentColor; label: string; swatch: string }> = [
  { id: 'blue', label: 'Blue', swatch: 'bg-[#3B82F6]' },
  { id: 'violet', label: 'Violet', swatch: 'bg-[#8B5CF6]' },
  { id: 'emerald', label: 'Emerald', swatch: 'bg-[#10B981]' },
  { id: 'amber', label: 'Amber', swatch: 'bg-[#F59E0B]' },
];

const KEYS = {
  theme: 'l3gend-ui-theme',
  accent: 'l3gend-ui-accent',
  density: 'l3gend-ui-density',
  commandView: 'l3gend-ui-cmd-view',
  sidebarCollapsed: 'l3gend-ui-sidebar-collapsed',
} as const;

export function readPreferences(): UiPreferences {
  if (typeof window === 'undefined') {
    return {
      theme: 'dark',
      accent: 'blue',
      density: 'cozy',
      commandView: 'grid',
      sidebarCollapsed: false,
    };
  }
  try {
    const theme = window.localStorage.getItem(KEYS.theme);
    const accent = window.localStorage.getItem(KEYS.accent);
    const density = window.localStorage.getItem(KEYS.density);
    const commandView = window.localStorage.getItem(KEYS.commandView);
    const sidebarCollapsed = window.localStorage.getItem(KEYS.sidebarCollapsed);

    return {
      theme: theme === 'light' || theme === 'dim' || theme === 'dark' ? theme : 'dark',
      accent:
        accent === 'blue' || accent === 'violet' || accent === 'emerald' || accent === 'amber'
          ? accent
          : 'blue',
      density: density === 'compact' || density === 'cozy' ? density : 'cozy',
      commandView: commandView === 'table' || commandView === 'grid' ? commandView : 'grid',
      sidebarCollapsed: sidebarCollapsed === 'true',
    };
  } catch {
    return {
      theme: 'dark',
      accent: 'blue',
      density: 'cozy',
      commandView: 'grid',
      sidebarCollapsed: false,
    };
  }
}

export function applyAndPersistPreferences(prefs: UiPreferences): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = prefs.theme;
  root.dataset.accent = prefs.accent;
  root.dataset.density = prefs.density;

  try {
    window.localStorage.setItem(KEYS.theme, prefs.theme);
    window.localStorage.setItem(KEYS.accent, prefs.accent);
    window.localStorage.setItem(KEYS.density, prefs.density);
    window.localStorage.setItem(KEYS.commandView, prefs.commandView);
    window.localStorage.setItem(KEYS.sidebarCollapsed, String(prefs.sidebarCollapsed));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
