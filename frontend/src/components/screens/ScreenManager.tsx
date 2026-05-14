'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useInviteStore } from '../../store/inviteStore';
import { trackScreen } from '../../lib/api';
import type { ScreenId } from '../../types';

import { LoadingScreen, HookScreen, WelcomeScreen, TeaseScreen, RevealScreen } from './SimpleScreens';
import { EnvelopeScreen }      from './EnvelopeScreen';
import { GameScreen }          from './GameScreen';
import { MazeScreen }          from './MazeScreen';
import { AiScreen }            from './AiScreen';
import { InvitationCardScreen, MemoriesScreen, DetailsScreen, RsvpScreen } from './ContentScreens';

const SCREENS: Record<ScreenId, React.ComponentType<{ token: string }>> = {
  loading: LoadingScreen, hook: HookScreen, welcome: WelcomeScreen,
  envelope: EnvelopeScreen, tease: TeaseScreen, game: GameScreen,
  maze: MazeScreen, ai: AiScreen, reveal: RevealScreen,
  card: InvitationCardScreen, memories: MemoriesScreen,
  details: DetailsScreen, rsvp: RsvpScreen,
};

export function ScreenManager({ token }: { token: string }) {
  const { currentScreen, payload } = useInviteStore();
  const enterTime = useRef<number>(Date.now());

  useEffect(() => {
    enterTime.current = Date.now();
    trackScreen(token, currentScreen, 'enter');
    return () => { trackScreen(token, currentScreen, 'exit', Date.now() - enterTime.current); };
  }, [currentScreen, token]);

  const Current = SCREENS[currentScreen];
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', direction: payload?.event.locale === 'AR' ? 'rtl' : 'ltr', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <AnimatePresence mode="wait">
        <Current key={currentScreen} token={token} />
      </AnimatePresence>
    </div>
  );
}
