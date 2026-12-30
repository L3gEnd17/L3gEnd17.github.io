/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { BotDetailPage } from './components/BotDetailPage';
import { BotDocPage } from './components/BotDocPage';
import { CommandFocusSeed } from './components/CommandBrowser';
import { OAuthCallback } from './components/OAuthCallback';
import { OverviewPage } from './components/OverviewPage';
import { BOT_IDS, BOT_MAP, BOTS } from './data/bots';
import { restoreSpaRedirect } from './utils/oauthCallback';
import {
  applyAndPersistPreferences,
  CommandViewMode,
  readPreferences,
  UiPreferences,
} from './utils/preferences';
import {
  AppRoute,
  formatBotPath,
  formatRouteTitle,
  parseAppRoute,
  resolveLegacyHashRedirect,
} from './utils/router';

function readInitialRoute(): { route: AppRoute; hash: string } {
  if (typeof window === 'undefined') return { route: { page: 'home' }, hash: '' };

  const restored = restoreSpaRedirect(window.location);
  if (restored) {
    window.history.replaceState(null, '', restored);
  }

  const legacyRedirect = resolveLegacyHashRedirect(window.location.hash, BOT_IDS);
  if (legacyRedirect) {
    window.history.replaceState(null, '', legacyRedirect);
  }

  return {
    route: parseAppRoute(window.location),
    hash: window.location.hash,
  };
}

const ICON_MIME_TYPES: Record<string, string> = {
  png: 'image/png',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

function inferIconMimeType(url: string): string | undefined {
  if (url.startsWith('data:image/')) {
    const match = url.match(/^data:(image\/[a-z0-9.+-]+);/i);
    return match ? match[1].toLowerCase() : undefined;
  }
  const clean = url.split(/[?#]/)[0];
  const ext = clean.split('.').pop()?.toLowerCase();
  return ext ? ICON_MIME_TYPES[ext] : undefined;
}

export default function App() {
  const [initial] = useState(() => readInitialRoute());
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [currentHash, setCurrentHash] = useState<string>(initial.hash);
  const [prefs, setPrefs] = useState<UiPreferences>(() => readPreferences());
  const [focusSeed, setFocusSeed] = useState<CommandFocusSeed | null>(null);

  useEffect(() => {
    applyAndPersistPreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    document.title = formatRouteTitle(route, BOTS);
    const activeBot =
      route.page === 'bot' || route.page === 'doc'
        ? BOT_MAP[route.botId]
        : route.page === 'callback'
          ? BOT_MAP[route.callback.botId]
          : undefined;
    const nextHref = activeBot?.iconUrl ?? '/favicon.png';
    const nextMime = inferIconMimeType(nextHref);

    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) {
      iconLink.href = nextHref;
      if (nextMime) iconLink.type = nextMime;
      else iconLink.removeAttribute('type');
    }

    const appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (appleLink) {
      appleLink.href = nextHref;
    }
  }, [route]);

  useEffect(() => {
    const syncLocation = () => {
      const legacyRedirect = resolveLegacyHashRedirect(window.location.hash, BOT_IDS);
      if (legacyRedirect) {
        window.history.replaceState(null, '', legacyRedirect);
      }
      setRoute(parseAppRoute(window.location));
      setCurrentHash(window.location.hash);
    };

    window.addEventListener('hashchange', syncLocation);
    window.addEventListener('popstate', syncLocation);
    return () => {
      window.removeEventListener('hashchange', syncLocation);
      window.removeEventListener('popstate', syncLocation);
    };
  }, []);

  const handleChangeCommandView = useCallback((mode: CommandViewMode) => {
    setPrefs((prev) => ({ ...prev, commandView: mode }));
  }, []);

  const handleReplaceHash = useCallback((nextHash: string) => {
    const normalized = nextHash ? (nextHash.startsWith('#') ? nextHash : `#${nextHash}`) : '';
    const nextUrl = `${window.location.pathname}${window.location.search}${normalized}`;
    if (window.location.hash !== normalized) {
      window.history.replaceState(null, '', nextUrl);
    }
    setCurrentHash(normalized);
  }, []);

  const navigate = useCallback((path: string, sectionHash?: string) => {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const normalizedHash = sectionHash
      ? sectionHash.startsWith('#')
        ? sectionHash
        : `#${sectionHash}`
      : '';
    const isTop = !normalizedHash || normalizedHash === '#top';
    const nextUrl = `${normalizedPath}${isTop ? '' : normalizedHash}`;
    const isBotRoute = normalizedPath.startsWith('/bots/');

    const isSamePath = window.location.pathname === normalizedPath;
    if (isSamePath && window.location.hash === (isTop ? '' : normalizedHash)) {
      if (isTop || isBotRoute) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(normalizedHash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    window.history.pushState(null, '', nextUrl);
    setRoute(parseAppRoute(window.location));
    setCurrentHash(window.location.hash);

    window.requestAnimationFrame(() => {
      // Bot routes use hashes for workspace tabs (#commands, #permissions, #docs), so scroll cleanly to top.
      if (isTop || isBotRoute) {
        window.scrollTo({ top: 0, behavior: isSamePath && !isBotRoute ? 'smooth' : 'auto' });
      } else {
        document.getElementById(normalizedHash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }, []);

  const handleOpenCommand = useCallback(
    (botId: string, commandId: string, _commandName: string) => {
      setFocusSeed({ botId, commandId, query: '', nonce: Date.now() });
      navigate(formatBotPath(botId), '#commands');
    },
    [navigate],
  );

  return (
    <AppShell
      bots={BOTS}
      currentRoute={route}
      currentHash={currentHash}
      prefs={prefs}
      onChangePrefs={setPrefs}
      onNavigate={navigate}
      onOpenCommand={handleOpenCommand}
    >
      {route.page === 'callback' && (
        <OAuthCallback route={route.callback} bots={BOTS} onNavigate={navigate} />
      )}

      {route.page === 'bot' && (
        <BotDetailPage
          botId={route.botId}
          bots={BOTS}
          currentHash={currentHash}
          onChangeHash={handleReplaceHash}
          focusSeed={focusSeed?.botId === route.botId ? focusSeed : null}
          commandView={prefs.commandView}
          onChangeCommandView={handleChangeCommandView}
          onNavigate={navigate}
        />
      )}

      {route.page === 'doc' && (
        <BotDocPage botId={route.botId} docType={route.docType} bots={BOTS} onNavigate={navigate} />
      )}

      {route.page === 'home' && (
        <OverviewPage
          bots={BOTS}
          commandView={prefs.commandView}
          onChangeCommandView={handleChangeCommandView}
          onNavigate={navigate}
        />
      )}
    </AppShell>
  );
}
