/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { BotShowcase } from './components/BotShowcase';
import { CommandExplorer } from './components/CommandExplorer';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LegalModal } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { SupportSection } from './components/SupportSection';
import { BotId, LegalDocType } from './data/bots';
import { formatLegalHash, parseLegalHash } from './utils/commandFilter';

export default function App() {
  const [selectedBot, setSelectedBot] = useState<BotId>('luca');
  const [legalState, setLegalState] = useState<{
    isOpen: boolean;
    botId: BotId;
    docType: LegalDocType;
  }>(() => {
    const initial = typeof window !== 'undefined' ? parseLegalHash(window.location.hash) : null;
    return initial
      ? { isOpen: true, botId: initial.botId, docType: initial.docType }
      : { isOpen: false, botId: 'luca', docType: 'terms' };
  });

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseLegalHash(window.location.hash);
      if (parsed) {
        setLegalState({ isOpen: true, botId: parsed.botId, docType: parsed.docType });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openLegal = useCallback((botId: BotId, docType: LegalDocType) => {
    setLegalState({ isOpen: true, botId, docType });
    const nextHash = formatLegalHash({ botId, docType });
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, []);

  const closeLegal = useCallback(() => {
    setLegalState((prev) => ({ ...prev, isOpen: false }));
    if (parseLegalHash(window.location.hash)) {
      window.history.replaceState(null, '', '#top');
    }
  }, []);

  const handleExploreCommands = useCallback((botId: BotId) => {
    setSelectedBot(botId);
    const commandsSection = document.getElementById('commands');
    commandsSection?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F4F5F8]">
      <Navbar onOpenLegal={openLegal} />

      <main>
        <Hero onSelectBotFocus={setSelectedBot} />
        <BotShowcase onExploreCommands={handleExploreCommands} onOpenLegal={openLegal} />
        <CommandExplorer selectedBot={selectedBot} onSelectBot={setSelectedBot} />
        <SupportSection />
      </main>

      <Footer onOpenLegal={openLegal} />

      <LegalModal
        isOpen={legalState.isOpen}
        botId={legalState.botId}
        docType={legalState.docType}
        onChangeSelection={openLegal}
        onClose={closeLegal}
      />
    </div>
  );
}
