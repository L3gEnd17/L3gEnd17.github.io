export type ThemeMode = 'dark' | 'midnight' | 'dim' | 'paper' | 'light';
export type AccentColor = 'blue' | 'violet' | 'rose' | 'emerald' | 'cyan' | 'amber';
export type DensityMode = 'cozy' | 'compact';
export type CommandViewMode = 'grid' | 'table';

export interface UiPreferences {
  theme: ThemeMode;
  accent: AccentColor;
  density: DensityMode;
  commandView: CommandViewMode;
  sidebarCollapsed: boolean;
}

export const DEFAULT_PREFERENCES: UiPreferences = {
  theme: 'dark',
  accent: 'blue',
  density: 'cozy',
  commandView: 'grid',
  sidebarCollapsed: false,
};

export const THEME_OPTIONS: ReadonlyArray<{
  id: ThemeMode;
  label: string;
  sidebarHex: string;
  canvasHex: string;
  surfaceHex: string;
  isLight: boolean;
}> = [
  {
    id: 'dark',
    label: 'Graphite',
    sidebarHex: '#1C1F26',
    canvasHex: '#262A33',
    surfaceHex: '#353B48',
    isLight: false,
  },
  {
    id: 'midnight',
    label: 'Midnight',
    sidebarHex: '#000000',
    canvasHex: '#05070B',
    surfaceHex: '#111622',
    isLight: false,
  },
  {
    id: 'dim',
    label: 'Slate',
    sidebarHex: '#1B1F2A',
    canvasHex: '#232836',
    surfaceHex: '#30374A',
    isLight: false,
  },
  {
    id: 'paper',
    label: 'Paper',
    sidebarHex: '#ECE6DC',
    canvasHex: '#F7F3EC',
    surfaceHex: '#FFFDFA',
    isLight: true,
  },
  {
    id: 'light',
    label: 'Light',
    sidebarHex: '#EAEFF5',
    canvasHex: '#F5F7FB',
    surfaceHex: '#FFFFFF',
    isLight: true,
  },
];

export const ACCENT_OPTIONS: ReadonlyArray<{
  id: AccentColor;
  label: string;
  swatch: string;
}> = [
  { id: 'blue', label: 'Blue', swatch: 'bg-[#3B82F6]' },
  { id: 'violet', label: 'Violet', swatch: 'bg-[#8B5CF6]' },
  { id: 'rose', label: 'Rose', swatch: 'bg-[#F43F5E]' },
  { id: 'emerald', label: 'Emerald', swatch: 'bg-[#10B981]' },
  { id: 'cyan', label: 'Cyan', swatch: 'bg-[#06B6D4]' },
  { id: 'amber', label: 'Amber', swatch: 'bg-[#F59E0B]' },
];

const VALID_THEMES = new Set<string>(THEME_OPTIONS.map((t) => t.id));
const VALID_ACCENTS = new Set<string>(ACCENT_OPTIONS.map((a) => a.id));

const KEYS = {
  theme: 'l3gend-ui-theme',
  accent: 'l3gend-ui-accent',
  density: 'l3gend-ui-density',
  commandView: 'l3gend-ui-cmd-view',
  sidebarCollapsed: 'l3gend-ui-sidebar-collapsed',
} as const;

export function isLightTheme(theme: ThemeMode): boolean {
  return theme === 'light' || theme === 'paper';
}

export function isDefaultPreferences(prefs: UiPreferences): boolean {
  return (
    prefs.theme === DEFAULT_PREFERENCES.theme &&
    prefs.accent === DEFAULT_PREFERENCES.accent &&
    prefs.density === DEFAULT_PREFERENCES.density &&
    prefs.commandView === DEFAULT_PREFERENCES.commandView &&
    prefs.sidebarCollapsed === DEFAULT_PREFERENCES.sidebarCollapsed
  );
}

export function readPreferences(): UiPreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PREFERENCES };
  }
  try {
    const theme = window.localStorage.getItem(KEYS.theme);
    const accent = window.localStorage.getItem(KEYS.accent);
    const density = window.localStorage.getItem(KEYS.density);
    const commandView = window.localStorage.getItem(KEYS.commandView);
    const sidebarCollapsed = window.localStorage.getItem(KEYS.sidebarCollapsed);

    return {
      theme: theme && VALID_THEMES.has(theme) ? (theme as ThemeMode) : DEFAULT_PREFERENCES.theme,
      accent: accent && VALID_ACCENTS.has(accent) ? (accent as AccentColor) : DEFAULT_PREFERENCES.accent,
      density: density === 'compact' || density === 'cozy' ? density : DEFAULT_PREFERENCES.density,
      commandView: commandView === 'table' || commandView === 'grid' ? commandView : DEFAULT_PREFERENCES.commandView,
      sidebarCollapsed: sidebarCollapsed === 'true',
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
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
