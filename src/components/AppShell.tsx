import {
  ArrowUpRight,
  Coffee,
  FileText,
  Home,
  Menu,
  Monitor,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import { MouseEvent, ReactNode, useEffect, useState } from 'react';
import { BotRecord, DEVELOPER_PROFILE } from '../data/botTypes';
import { ThemeMode, UiPreferences } from '../utils/preferences';
import { AppRoute, formatBotDocPath, formatBotPath, isPlainLeftClick } from '../utils/router';
import { AppearancePopover } from './AppearancePopover';
import { BotMonogram } from './BotMonogram';
import { CommandPalette } from './CommandPalette';

interface AppShellProps {
  bots: readonly BotRecord[];
  currentRoute: AppRoute;
  prefs: UiPreferences;
  onChangePrefs: (next: UiPreferences) => void;
  onNavigate: (path: string, sectionHash?: string) => void;
  children: ReactNode;
}

export function AppShell({
  bots,
  currentRoute,
  prefs,
  onChangePrefs,
  onNavigate,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [currentRoute]);

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLink = (path: string, sectionHash?: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    setSidebarOpen(false);
    onNavigate(path, sectionHash);
  };

  const activeBot =
    currentRoute.page === 'bot' || currentRoute.page === 'doc' || currentRoute.page === 'callback'
      ? bots.find((b) =>
          b.id === (currentRoute.page === 'callback' ? currentRoute.callback.botId : currentRoute.botId),
        )
      : undefined;

  const pageLabel =
    currentRoute.page === 'home'
      ? 'Overview'
      : currentRoute.page === 'bot'
        ? activeBot?.name ?? 'Bot'
        : currentRoute.page === 'doc'
          ? `${activeBot?.name ?? 'Bot'} / ${
              currentRoute.docType === 'terms'
                ? 'Terms'
                : currentRoute.docType === 'privacy'
                  ? 'Privacy'
                  : 'README'
            }`
          : `${activeBot?.name ?? 'Bot'} / Callback`;

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="density-topbar flex shrink-0 items-center justify-between border-b border-line px-4">
        <a
          href="/"
          onClick={handleLink('/', '#top')}
          className="inline-flex items-center gap-2.5 text-sm font-semibold text-fg transition-colors hover:text-accent-text"
        >
          <img
            src="/favicon.png"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded-full ring-1 ring-line-strong"
          />
          <span>{DEVELOPER_PROFILE.handle}</span>
        </a>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-fg-subtle hover:bg-surface-hover hover:text-fg lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Search */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setPaletteOpen(true);
          }}
          className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-xs text-fg-subtle transition-colors hover:border-line-strong hover:text-fg"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>Search...</span>
          </span>
          <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-fg-subtle">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav aria-label="Sidebar navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        <div>
          <ul className="space-y-0.5">
            <li>
              <a
                href="/"
                onClick={handleLink('/', '#top')}
                aria-current={currentRoute.page === 'home' ? 'page' : undefined}
                className={`density-nav-item flex items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors ${
                  currentRoute.page === 'home'
                    ? 'bg-accent-soft text-accent-text'
                    : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                }`}
              >
                <Home className="h-4 w-4 shrink-0" />
                <span>Overview</span>
              </a>
            </li>
            <li>
              <a
                href="/#commands"
                onClick={handleLink('/', '#commands')}
                className="density-nav-item flex items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
              >
                <Terminal className="h-4 w-4 shrink-0" />
                <span>All Commands</span>
                <span className="ml-auto font-mono text-[11px] text-fg-subtle tabular-nums">
                  {bots.reduce((sum, b) => sum + b.commands.length, 0)}
                </span>
              </a>
            </li>
          </ul>
        </div>

        {/* Dynamic Bots List */}
        <div>
          <p className="mb-1.5 px-2.5 text-[11px] font-medium text-fg-subtle">Bots</p>
          <ul className="space-y-0.5">
            {bots.map((bot, idx) => {
              const isBotActive = currentRoute.page === 'bot' && currentRoute.botId === bot.id;
              return (
                <li key={bot.id}>
                  <a
                    href={formatBotPath(bot.id)}
                    onClick={handleLink(formatBotPath(bot.id))}
                    aria-current={isBotActive ? 'page' : undefined}
                    className={`density-nav-item flex items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors ${
                      isBotActive
                        ? 'bg-accent-soft text-accent-text'
                        : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                    }`}
                  >
                    <BotMonogram name={bot.name} index={idx} size="xs" />
                    <span className="truncate">{bot.name}</span>
                    <span className="ml-auto font-mono text-[11px] text-fg-subtle tabular-nums">
                      {bot.commands.length}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Legal & Policies */}
        <div>
          <p className="mb-1.5 px-2.5 text-[11px] font-medium text-fg-subtle">Docs &amp; Policies</p>
          <ul className="space-y-0.5">
            {bots.map((bot) => {
              const isTermsActive =
                currentRoute.page === 'doc' && currentRoute.botId === bot.id && currentRoute.docType === 'terms';
              const isPrivacyActive =
                currentRoute.page === 'doc' && currentRoute.botId === bot.id && currentRoute.docType === 'privacy';
              return (
                <li key={`docs-${bot.id}`} className="space-y-0.5">
                  <a
                    href={formatBotDocPath(bot.id, 'terms')}
                    onClick={handleLink(formatBotDocPath(bot.id, 'terms'))}
                    className={`density-nav-subitem flex items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                      isTermsActive
                        ? 'bg-accent-soft text-accent-text'
                        : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{bot.name} Terms</span>
                  </a>
                  <a
                    href={formatBotDocPath(bot.id, 'privacy')}
                    onClick={handleLink(formatBotDocPath(bot.id, 'privacy'))}
                    className={`density-nav-subitem flex items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                      isPrivacyActive
                        ? 'bg-accent-soft text-accent-text'
                        : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{bot.name} Privacy</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Links */}
        <div>
          <p className="mb-1.5 px-2.5 text-[11px] font-medium text-fg-subtle">Links</p>
          <ul className="space-y-0.5">
            <li>
              <a
                href={DEVELOPER_PROFILE.coffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="density-nav-subitem flex items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
              >
                <Coffee className="h-3.5 w-3.5 shrink-0" />
                <span>Support</span>
                <ArrowUpRight className="ml-auto h-3 w-3 text-fg-subtle" />
              </a>
            </li>
            <li>
              <a
                href={DEVELOPER_PROFILE.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="density-nav-subitem flex items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
              >
                <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center font-mono text-[10px] font-bold">
                  D
                </span>
                <span>Discord</span>
                <ArrowUpRight className="ml-auto h-3 w-3 text-fg-subtle" />
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Bottom Theme Toggle Bar */}
      <div className="border-t border-line p-3">
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-canvas p-1" role="group" aria-label="Switch theme">
          {(['dark', 'dim', 'light'] as ThemeMode[]).map((mode) => {
            const active = prefs.theme === mode;
            const Icon = mode === 'light' ? Sun : mode === 'dim' ? Monitor : Moon;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => onChangePrefs({ ...prefs, theme: mode })}
                className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md text-[11px] font-medium capitalize transition-colors ${
                  active ? 'bg-surface-elevated text-fg ring-1 ring-line-strong' : 'text-fg-subtle hover:text-fg'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{mode}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div id="top" className="min-h-screen bg-canvas text-fg">
      {/* Desktop Sticky Sidebar */}
      {!prefs.sidebarCollapsed && (
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] border-r border-line bg-sidebar lg:block">
          {renderSidebarContent()}
        </aside>
      )}

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-line bg-sidebar shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Frame */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-150 ${
          prefs.sidebarCollapsed ? 'lg:pl-0' : 'lg:pl-[252px]'
        }`}
      >
        {/* Slim Sticky Contextual Top Bar */}
        <header className="density-topbar sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-canvas/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-fg-muted hover:text-fg lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                onChangePrefs({ ...prefs, sidebarCollapsed: !prefs.sidebarCollapsed })
              }
              aria-label={prefs.sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
              title={prefs.sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
              className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-fg-muted transition-colors hover:border-line-strong hover:text-fg lg:inline-flex"
            >
              {prefs.sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            {prefs.sidebarCollapsed && (
              <a
                href="/"
                onClick={handleLink('/', '#top')}
                className="hidden items-center gap-2 pr-2 text-sm font-semibold text-fg hover:text-accent-text lg:inline-flex"
              >
                <img
                  src="/favicon.png"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5 rounded-full ring-1 ring-line-strong"
                />
                <span>{DEVELOPER_PROFILE.handle}</span>
              </a>
            )}

            <span className="truncate text-sm font-medium text-fg">{pageLabel}</span>
          </div>

          <div className="relative flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick search"
              className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-xs text-fg-muted transition-colors hover:border-line-strong hover:text-fg ${
                prefs.sidebarCollapsed ? '' : 'lg:hidden'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              {prefs.sidebarCollapsed && (
                <span className="hidden items-center gap-1.5 lg:inline-flex">
                  <span>Search</span>
                  <kbd className="rounded border border-line bg-canvas px-1 py-0.5 font-mono text-[10px] text-fg-subtle">
                    ⌘K
                  </kbd>
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAppearanceOpen((prev) => !prev)}
              aria-expanded={appearanceOpen}
              aria-label="Customize appearance"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              <Palette className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Customize</span>
            </button>

            <a
              href={DEVELOPER_PROFILE.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
            >
              <span>Discord</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <AppearancePopover
              open={appearanceOpen}
              onClose={() => setAppearanceOpen(false)}
              prefs={prefs}
              onChange={onChangePrefs}
            />
          </div>
        </header>

        <main className="flex-1">{children}</main>

        {/* Quiet Unified Footer */}
        <footer className="mt-auto border-t border-line px-4 py-6 text-xs text-fg-subtle sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {DEVELOPER_PROFILE.handle} · {bots.map((b) => b.name).join(' & ')}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {bots.map((bot) => (
                <a
                  key={bot.id}
                  href={formatBotDocPath(bot.id, 'terms')}
                  onClick={handleLink(formatBotDocPath(bot.id, 'terms'))}
                  className="hover:text-fg"
                >
                  {bot.name} Legal
                </a>
              ))}
              <a
                href={DEVELOPER_PROFILE.coffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-fg"
              >
                Support
              </a>
            </div>
          </div>
        </footer>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        bots={bots}
        prefs={prefs}
        onChangePrefs={onChangePrefs}
        onNavigate={onNavigate}
      />
    </div>
  );
}
