/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { BotDetailPage } from './components/BotDetailPage';
import { BotDocPage } from './components/BotDocPage';
import { OAuthCallback } from './components/OAuthCallback';
import { OverviewPage } from './components/OverviewPage';
import { BOT_IDS, BOTS } from './data/bots';
import { restoreSpaRedirect } from './utils/oauthCallback';
import {
  applyAndPersistPreferences,
  CommandViewMode,
  readPreferences,
  UiPreferences,
} from './utils/preferences';
import { AppRoute, formatRouteTitle, parseAppRoute, resolveLegacyHashRedirect } from './utils/router';

function readInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };

  const restored = restoreSpaRedirect(window.location);
  if (restored) {
    window.history.replaceState(null, '', restored);
  }

  const legacyRedirect = resolveLegacyHashRedirect(window.location.hash, BOT_IDS);
  if (legacyRedirect) {
    window.history.replaceState(null, '', legacyRedirect);
  }

  return parseAppRoute(window.location);
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => readInitialRoute());
  const [prefs, setPrefs] = useState<UiPreferences>(() => readPreferences());

  useEffect(() => {
    applyAndPersistPreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    document.title = formatRouteTitle(route, BOTS);
  }, [route]);

  useEffect(() => {
    const syncLocation = () => {
      const legacyRedirect = resolveLegacyHashRedirect(window.location.hash, BOT_IDS);
      if (legacyRedirect) {
        window.history.replaceState(null, '', legacyRedirect);
      }
      setRoute(parseAppRoute(window.location));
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

  const navigate = useCallback((path: string, sectionHash?: string) => {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const normalizedHash = sectionHash
      ? sectionHash.startsWith('#')
        ? sectionHash
        : `#${sectionHash}`
      : '';
    const isTop = !normalizedHash || normalizedHash === '#top';
    const nextUrl = `${normalizedPath}${isTop ? '' : normalizedHash}`;

    const isSamePath = window.location.pathname === normalizedPath;
    if (isSamePath && window.location.hash === (isTop ? '' : normalizedHash)) {
      if (isTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(normalizedHash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    window.history.pushState(null, '', nextUrl);
    setRoute(parseAppRoute(window.location));

    window.requestAnimationFrame(() => {
      if (isTop) {
        window.scrollTo({ top: 0, behavior: isSamePath ? 'smooth' : 'auto' });
      } else {
        document.getElementById(normalizedHash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }, []);

  return (
    <AppShell
      bots={BOTS}
      currentRoute={route}
      prefs={prefs}
      onChangePrefs={setPrefs}
      onNavigate={navigate}
    >
      {route.page === 'callback' && (
        <OAuthCallback route={route.callback} bots={BOTS} onNavigate={navigate} />
      )}

      {route.page === 'bot' && (
        <BotDetailPage
          botId={route.botId}
          bots={BOTS}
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
