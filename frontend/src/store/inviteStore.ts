import { create } from 'zustand';
import type { InvitePayload, ScreenId } from '../types';

interface InviteStore {
  // Data
  payload: InvitePayload | null;
  setPayload: (payload: InvitePayload) => void;

  // Screen management
  currentScreen: ScreenId;
  previousScreen: ScreenId | null;
  goTo: (screen: ScreenId) => void;
  goBack: () => void;

  // Game state
  gameAnswers: string[];
  addGameAnswer: (answer: string) => void;
  resetGameAnswers: () => void;

  // RSVP state
  rsvpResponse: 'YES' | 'NO' | 'MAYBE' | null;
  rsvpSubmitted: boolean;
  setRsvp: (response: 'YES' | 'NO' | 'MAYBE') => void;

  // AI logs
  aiLogs: Array<{ text: string; delay: number; done?: boolean }>;
  setAiLogs: (logs: Array<{ text: string; delay: number; done?: boolean }>) => void;

  // Loading
  isLoading: boolean;
  setLoading: (loading: boolean) => void;

  // Error
  error: string | null;
  setError: (error: string | null) => void;
}

export const useInviteStore = create<InviteStore>((set, get) => ({
  payload: null,
  setPayload: (payload) => set({ payload }),

  currentScreen: 'loading',
  previousScreen: null,
  goTo: (screen) => set((state) => ({
    previousScreen: state.currentScreen,
    currentScreen: screen,
  })),
  goBack: () => set((state) => ({
    currentScreen: state.previousScreen ?? 'loading',
    previousScreen: null,
  })),

  gameAnswers: [],
  addGameAnswer: (answer) => set((state) => ({
    gameAnswers: [...state.gameAnswers, answer],
  })),
  resetGameAnswers: () => set({ gameAnswers: [] }),

  rsvpResponse: null,
  rsvpSubmitted: false,
  setRsvp: (response) => set({ rsvpResponse: response, rsvpSubmitted: true }),

  aiLogs: [],
  setAiLogs: (aiLogs) => set({ aiLogs }),

  isLoading: false,
  setLoading: (isLoading) => set({ isLoading }),

  error: null,
  setError: (error) => set({ error }),
}));
