import {
  ArrowUpRight,
  ChevronRight,
  Coffee,
  FileText,
  Home,
  Menu,
  MessageCircle,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { MouseEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import { BotRecord, DEVELOPER_PROFILE } from '../data/botTypes';
import { decodeDiscordPermissions } from '../utils/discordPermissions';
import { THEME_OPTIONS, UiPreferences } from '../utils/preferences';
import {
  AppRoute,
  formatBotDocPath,
  formatBotPath,
  getBotSwitchTarget,
  isPlainLeftClick,
  parseBotSectionHash,
} from '../utils/router';
import { AppearancePopover } from './AppearancePopover';
import { BotMonogram } from './BotMonogram';
import { CommandPalette } from './CommandPalette';

interface AppShellProps {
  bots: readonly BotRecord[];
  currentRoute: AppRoute;
  currentHash: string;
  prefs: UiPreferences;
  onChangePrefs: (next: UiPreferences) => void;
  onNavigate: (path: string, sectionHash?: string) => void;
  onOpenCommand: (botId: string, commandId: string, commandName: string) => void;
  children: ReactNode;
}

const SECTION_LABELS = {
  overview: 'Overview',
  commands: 'Commands',
  permissions: 'Permissions',
  docs: 'Docs',
} as const;

export function AppShell({
  bots,
  currentRoute,
  currentHash,
  prefs,
  onChangePrefs,
  onNavigate,
  onOpenCommand,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  const activeBotId =
    currentRoute.page === 'bot' || currentRoute.page === 'doc'
      ? currentRoute.botId
      : currentRoute.page === 'callback'
        ? currentRoute.callback.botId
        : null;

  const [expandedBotIds, setExpandedBotIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (activeBotId) initial[activeBotId] = true;
    return initial;
  });

  // Auto-expand the active bot whenever the route changes to it
  useEffect(() => {
    if (!activeBotId) return;
    setExpandedBotIds((prev) => (prev[activeBotId] ? prev : { ...prev, [activeBotId]: true }));
  }, [activeBotId]);

  // Close mobile drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [currentRoute]);

  // Global Cmd/Ctrl+K and '/' quick-search shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null;
        const isTyping =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable);
        if (!isTyping) {
          event.preventDefault();
          setPaletteOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const permCountByBot = useMemo(() => {
    const map = new Map<string, number>();
    for (const bot of bots) {
      if (!bot.permissions) continue;
      const decoded = decodeDiscordPermissions(bot.permissions.integer);
      if (decoded.valid) {
        map.set(bot.id, decoded.permissions.length);
      }
    }
    return map;
  }, [bots]);

  const handleLink = (path: string, sectionHash?: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    setSidebarOpen(false);
    onNavigate(path, sectionHash);
  };

  const toggleBotExpanded = (botId: string) => {
    setExpandedBotIds((prev) => ({ ...prev, [botId]: !prev[botId] }));
  };

  const activeBot = activeBotId ? bots.find((b) => b.id === activeBotId) : undefined;
  const activeBotTab = currentRoute.page === 'bot' ? parseBotSectionHash(currentHash) : null;
  const isAllCommandsActive = currentRoute.page === 'home' && currentHash === '#commands';
  const isOverviewActive = currentRoute.page === 'home' && !isAllCommandsActive;
  const totalCommands = useMemo(() => bots.reduce((sum, b) => sum + b.commands.length, 0), [bots]);

  const renderBreadcrumb = () => {
    if (currentRoute.page === 'home') {
      return (
        <span className="truncate text-sm font-medium text-fg">
          {isAllCommandsActive ? 'All Commands' : 'Overview'}
        </span>
      );
    }

    if (currentRoute.page === 'bot') {
      const botName = activeBot?.name ?? 'Bot';
      if (!activeBotTab || activeBotTab === 'overview') {
        return <span className="truncate text-sm font-medium text-fg">{botName}</span>;
      }
      return (
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          <a
            href={formatBotPath(currentRoute.botId)}
            onClick={handleLink(formatBotPath(currentRoute.botId))}
            className="-mx-1.5 truncate rounded-md px-1.5 py-1 font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-accent-text"
          >
            {botName}
          </a>
          <span className="text-fg-subtle" aria-hidden="true">/</span>
          <span className="truncate font-medium text-fg">{SECTION_LABELS[activeBotTab]}</span>
        </nav>
      );
    }

    if (currentRoute.page === 'doc') {
      const docLabel =
        currentRoute.docType === 'terms'
          ? 'Terms'
          : currentRoute.docType === 'privacy'
            ? 'Privacy'
            : 'README';
      return (
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          <a
            href={formatBotPath(currentRoute.botId)}
            onClick={handleLink(formatBotPath(currentRoute.botId))}
            className="-mx-1.5 truncate rounded-md px-1.5 py-1 font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-accent-text"
          >
            {activeBot?.name ?? 'Bot'}
          </a>
          <span className="text-fg-subtle" aria-hidden="true">/</span>
          <span className="truncate font-medium text-fg">{docLabel}</span>
        </nav>
      );
    }

    return (
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
        {activeBot ? (
          <a
            href={formatBotPath(activeBot.id)}
            onClick={handleLink(formatBotPath(activeBot.id))}
            className="-mx-1.5 truncate rounded-md px-1.5 py-1 font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-accent-text"
          >
            {activeBot.name}
          </a>
        ) : (
          <span className="truncate font-medium text-fg-muted">Bot</span>
        )}
        <span className="text-fg-subtle" aria-hidden="true">/</span>
        <span className="truncate font-medium text-fg">Callback</span>
      </nav>
    );
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="density-topbar flex shrink-0 items-center justify-between border-b border-line px-2">
        <a
          href="/"
          onClick={handleLink('/', '#top')}
          className="inline-flex h-full flex-1 items-center gap-2.5 rounded-lg px-2 text-sm font-semibold text-fg transition-colors hover:text-accent-text"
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
          <span className="inline-flex min-w-0 items-center gap-2">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{activeBot ? `Search ${activeBot.name}...` : 'Search...'}</span>
          </span>
          <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-fg-subtle">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav aria-label="Sidebar navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-2.5">
        <div>
          <ul className="space-y-0.5">
            <li>
              <a
                href="/"
                onClick={handleLink('/', '#top')}
                aria-current={isOverviewActive ? 'page' : undefined}
                className={`density-nav-item flex items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors ${
                  isOverviewActive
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
                aria-current={isAllCommandsActive ? 'page' : undefined}
                className={`density-nav-item flex items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors ${
                  isAllCommandsActive
                    ? 'bg-accent-soft text-accent-text'
                    : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                }`}
              >
                <Terminal className="h-4 w-4 shrink-0" />
                <span>All Commands</span>
                <span className="ml-auto font-mono text-[11px] text-fg-subtle tabular-nums">
                  {totalCommands}
                </span>
              </a>
            </li>
          </ul>
        </div>

        {/* Unified Expandable Bots Tree */}
        <div>
          <p className="mb-1.5 px-2.5 text-[11px] font-medium text-fg-subtle">Bots</p>
          <ul className="space-y-1">
            {bots.map((bot, idx) => {
              const isCurrentBot = activeBotId === bot.id;
              const isExpanded = Boolean(expandedBotIds[bot.id]);
              const switchTarget = getBotSwitchTarget(
                bot.id,
                currentRoute,
                currentHash,
                Boolean(bot.readmeMarkdown),
              );
              const permCount = permCountByBot.get(bot.id);

              const isSubOverview =
                currentRoute.page === 'bot' && currentRoute.botId === bot.id && activeBotTab === 'overview';
              const isSubCommands =
                currentRoute.page === 'bot' && currentRoute.botId === bot.id && activeBotTab === 'commands';
              const isSubPermissions =
                currentRoute.page === 'bot' && currentRoute.botId === bot.id && activeBotTab === 'permissions';
              const isSubTerms =
                currentRoute.page === 'doc' && currentRoute.botId === bot.id && currentRoute.docType === 'terms';
              const isSubPrivacy =
                currentRoute.page === 'doc' && currentRoute.botId === bot.id && currentRoute.docType === 'privacy';
              const isSubReadme =
                currentRoute.page === 'doc' && currentRoute.botId === bot.id && currentRoute.docType === 'readme';

              const highlightParent = isCurrentBot && !isExpanded;

              return (
                <li key={bot.id}>
                  <div
                    className={`flex items-center gap-0.5 rounded-lg transition-colors ${
                      highlightParent
                        ? 'bg-accent-soft text-accent-text'
                        : isCurrentBot
                          ? 'text-fg'
                          : 'text-fg-muted'
                    }`}
                  >
                    <a
                      href={`${switchTarget.path}${switchTarget.hash}`}
                      onClick={handleLink(switchTarget.path, switchTarget.hash || undefined)}
                      aria-current={highlightParent ? 'page' : undefined}
                      className="density-nav-item flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors hover:bg-surface-hover hover:text-fg"
                    >
                      <BotMonogram name={bot.name} index={idx} iconUrl={bot.iconUrl} size="xs" />
                      <span className="truncate">{bot.name}</span>
                      <span className="ml-auto font-mono text-[11px] text-fg-subtle tabular-nums">
                        {bot.commands.length}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleBotExpanded(bot.id)}
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${bot.name} sections`}
                      className="density-nav-item inline-flex w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
                    >
                      <ChevronRight
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {isExpanded && (
                    <ul className="mt-0.5 ml-[19px] space-y-0.5 border-l border-line pl-2.5">
                      <li>
                        <a
                          href={formatBotPath(bot.id)}
                          onClick={handleLink(formatBotPath(bot.id))}
                          aria-current={isSubOverview ? 'page' : undefined}
                          className={`density-nav-subitem flex items-center gap-2 rounded-md px-2 text-xs font-medium transition-colors ${
                            isSubOverview
                              ? 'bg-accent-soft text-accent-text'
                              : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                          }`}
                        >
                          <span>Overview</span>
                        </a>
                      </li>
                      <li>
                        <a
                          href={`${formatBotPath(bot.id)}#commands`}
                          onClick={handleLink(formatBotPath(bot.id), '#commands')}
                          aria-current={isSubCommands ? 'page' : undefined}
                          className={`density-nav-subitem flex items-center gap-2 rounded-md px-2 text-xs font-medium transition-colors ${
                            isSubCommands
                              ? 'bg-accent-soft text-accent-text'
                              : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                          }`}
                        >
                          <Terminal className="h-3 w-3 shrink-0 opacity-75" />
                          <span>Commands</span>
                          <span className="ml-auto font-mono text-[10px] text-fg-subtle tabular-nums">
                            {bot.commands.length}
                          </span>
                        </a>
                      </li>
                      <li>
                        <a
                          href={`${formatBotPath(bot.id)}#permissions`}
                          onClick={handleLink(formatBotPath(bot.id), '#permissions')}
                          aria-current={isSubPermissions ? 'page' : undefined}
                          className={`density-nav-subitem flex items-center gap-2 rounded-md px-2 text-xs font-medium transition-colors ${
                            isSubPermissions
                              ? 'bg-accent-soft text-accent-text'
                              : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                          }`}
                        >
                          <ShieldCheck className="h-3 w-3 shrink-0 opacity-75" />
                          <span>Permissions</span>
                          {permCount !== undefined && (
                            <span className="ml-auto font-mono text-[10px] text-fg-subtle tabular-nums">
                              {permCount}
                            </span>
                          )}
                        </a>
                      </li>
                      <li>
                        <a
                          href={formatBotDocPath(bot.id, 'terms')}
                          onClick={handleLink(formatBotDocPath(bot.id, 'terms'))}
                          aria-current={isSubTerms ? 'page' : undefined}
                          className={`density-nav-subitem flex items-center gap-2 rounded-md px-2 text-xs font-medium transition-colors ${
                            isSubTerms
                              ? 'bg-accent-soft text-accent-text'
                              : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                          }`}
                        >
                          <FileText className="h-3 w-3 shrink-0 opacity-75" />
                          <span>Terms</span>
                        </a>
                      </li>
                      <li>
                        <a
                          href={formatBotDocPath(bot.id, 'privacy')}
                          onClick={handleLink(formatBotDocPath(bot.id, 'privacy'))}
                          aria-current={isSubPrivacy ? 'page' : undefined}
                          className={`density-nav-subitem flex items-center gap-2 rounded-md px-2 text-xs font-medium transition-colors ${
                            isSubPrivacy
                              ? 'bg-accent-soft text-accent-text'
                              : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                          }`}
                        >
                          <FileText className="h-3 w-3 shrink-0 opacity-75" />
                          <span>Privacy</span>
                        </a>
                      </li>
                      {bot.readmeMarkdown && (
                        <li>
                          <a
                            href={formatBotDocPath(bot.id, 'readme')}
                            onClick={handleLink(formatBotDocPath(bot.id, 'readme'))}
                            aria-current={isSubReadme ? 'page' : undefined}
                            className={`density-nav-subitem flex items-center gap-2 rounded-md px-2 text-xs font-medium transition-colors ${
                              isSubReadme
                                ? 'bg-accent-soft text-accent-text'
                                : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                            }`}
                          >
                            <FileText className="h-3 w-3 shrink-0 opacity-75" />
                            <span>README</span>
                          </a>
                        </li>
                      )}
                    </ul>
                  )}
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
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Discord</span>
                <ArrowUpRight className="ml-auto h-3 w-3 text-fg-subtle" />
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Bottom 5-Theme Quick Swatch Bar */}
      <div className="border-t border-line px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-medium text-fg-subtle">
            {THEME_OPTIONS.find((t) => t.id === prefs.theme)?.label ?? 'Graphite'}
          </span>
          <div className="flex items-center gap-1.5" role="group" aria-label="Switch theme">
            {THEME_OPTIONS.map((option) => {
              const active = prefs.theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  title={option.label}
                  aria-label={`${option.label} theme`}
                  aria-pressed={active}
                  onClick={() => onChangePrefs({ ...prefs, theme: option.id })}
                  className={`flex h-6 w-6 cursor-pointer overflow-hidden rounded-full transition-transform hover:scale-110 ${
                    active ? 'ring-2 ring-accent ring-offset-2 ring-offset-sidebar' : 'ring-1 ring-line-strong'
                  }`}
                >
                  <span className="h-full w-1/2" style={{ backgroundColor: option.sidebarHex }} />
                  <span className="h-full w-1/2" style={{ backgroundColor: option.canvasHex }} />
                </button>
              );
            })}
          </div>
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

            {renderBreadcrumb()}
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
              data-appearance-trigger="true"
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
              aria-label="Open Discord"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-2.5 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover sm:px-3"
            >
              <MessageCircle className="h-3.5 w-3.5 sm:hidden" />
              <span className="hidden sm:inline">Discord</span>
              <ArrowUpRight className="hidden h-3.5 w-3.5 sm:inline" />
            </a>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        {/* Quiet Unified Footer */}
        <footer className="mt-auto border-t border-line px-4 py-5 text-xs text-fg-subtle sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {DEVELOPER_PROFILE.handle} · {bots.map((b) => b.name).join(' & ')}
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
              {bots.map((bot) => (
                <span key={bot.id} className="inline-flex items-center gap-1">
                  <a
                    href={formatBotDocPath(bot.id, 'terms')}
                    onClick={handleLink(formatBotDocPath(bot.id, 'terms'))}
                    className="rounded-md px-1.5 py-1 transition-colors hover:bg-surface-hover hover:text-fg"
                  >
                    {bot.name} Terms
                  </a>
                  <span aria-hidden="true" className="text-line-strong">·</span>
                  <a
                    href={formatBotDocPath(bot.id, 'privacy')}
                    onClick={handleLink(formatBotDocPath(bot.id, 'privacy'))}
                    className="rounded-md px-1.5 py-1 transition-colors hover:bg-surface-hover hover:text-fg"
                  >
                    Privacy
                  </a>
                </span>
              ))}
              <a
                href={DEVELOPER_PROFILE.coffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md px-1.5 py-1 transition-colors hover:bg-surface-hover hover:text-fg"
              >
                Support
              </a>
              <a
                href={DEVELOPER_PROFILE.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md px-1.5 py-1 transition-colors hover:bg-surface-hover hover:text-fg"
              >
                Discord
              </a>
            </div>
          </div>
        </footer>
      </div>

      <AppearancePopover
        open={appearanceOpen}
        onClose={() => setAppearanceOpen(false)}
        prefs={prefs}
        onChange={onChangePrefs}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        bots={bots}
        activeBotId={activeBotId}
        prefs={prefs}
        onChangePrefs={onChangePrefs}
        onNavigate={onNavigate}
        onOpenCommand={onOpenCommand}
      />
    </div>
  );
}
