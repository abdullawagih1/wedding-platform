import axios from 'axios';
import type { InvitePayload, RsvpResponse } from '../types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  timeout: 10000,
});

// Attach auth token if present (for admin calls)
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Invite ────────────────────────────────────────────────
export async function resolveInvite(token: string): Promise<InvitePayload> {
  const { data } = await api.get(`/invite/${token}`);
  return data;
}

export async function trackScreen(token: string, screenId: string, action: 'enter' | 'exit', durationMs?: number) {
  await api.post(`/invite/${token}/track`, { screenId, action, durationMs }).catch((err) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[tracking] screen event failed to send:', err?.message);
    }
  });
}

export async function getQrCode(token: string): Promise<{ qr: string; url: string }> {
  const { data } = await api.get(`/invite/${token}/qr`);
  return data;
}

// ─── RSVP ──────────────────────────────────────────────────
export async function submitRsvp(params: {
  token: string;
  response: RsvpResponse;
  message?: string;
  plusOne?: boolean;
  plusOneName?: string;
}) {
  const { data } = await api.post('/rsvp', params);
  return data;
}

// ─── AI ────────────────────────────────────────────────────
export async function fetchAiLogs(guestName: string, answers: string[]) {
  const { data } = await api.post('/ai/ai-logs', { guestName, answers });
  return data.logs as Array<{ text: string; delay: number; done?: boolean }>;
}

// ─── Admin payload types ────────────────────────────────────
export interface CreateEventPayload {
  brideName: string;
  groomName: string;
  tagline?: string;
  eventDate: string;
  venueName: string;
  venueAddress: string;
  venueCity: string;
  venueCountry?: string;
  mapLink?: string;
  theme?: 'ELEGANT' | 'MODERN' | 'MINIMAL' | 'ARABIC';
  locale?: 'EN' | 'AR';
  ownerEmail: string;
  ownerPassword: string;
}

export interface AddGuestPayload {
  eventSlug: string;
  name: string;
  email?: string;
  phone?: string;
  relation?: 'FAMILY' | 'FRIEND' | 'COLLEAGUE' | 'OTHER';
  language?: 'EN' | 'AR';
  customMessage?: string;
  customGreeting?: string;
}

export interface GenerateStoryPayload {
  brideName: string;
  groomName: string;
  howTheyMet: string;
  sharedMoments: string;
  proposalStory: string;
  tone?: 'romantic' | 'playful' | 'poetic';
  locale?: 'EN' | 'AR';
}

// ─── Admin ─────────────────────────────────────────────────
export const adminApi = {
  async login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password });
    if (typeof window !== 'undefined') localStorage.setItem('auth_token', data.token);
    return data;
  },
  async register(email: string, password: string) {
    const { data } = await api.post('/auth/register', { email, password });
    if (typeof window !== 'undefined') localStorage.setItem('auth_token', data.token);
    return data;
  },
  async listEvents() {
    const { data } = await api.get('/events');
    return data.events;
  },
  async createEvent(payload: CreateEventPayload) {
    const { data } = await api.post('/events', payload);
    return data.event;
  },
  async getAnalytics(slug: string) {
    const { data } = await api.get(`/analytics/event/${slug}`);
    return data;
  },
  async listGuests(slug: string) {
    const { data } = await api.get(`/guests/event/${slug}`);
    return data.guests;
  },
  async addGuest(payload: AddGuestPayload) {
    const { data } = await api.post('/guests', payload);
    return data;
  },
  async bulkImport(eventSlug: string, guests: AddGuestPayload[]) {
    const { data } = await api.post('/guests/bulk', { eventSlug, guests });
    return data;
  },
  async generateStory(payload: GenerateStoryPayload) {
    const { data } = await api.post('/ai/generate-story', payload);
    return data.chapters;
  },
};

export default api;
