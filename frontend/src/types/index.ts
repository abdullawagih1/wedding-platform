export type ScreenId =
  | 'loading' | 'hook' | 'welcome' | 'envelope'
  | 'tease' | 'game' | 'maze' | 'ai' | 'reveal'
  | 'card' | 'memories' | 'details' | 'rsvp';

export type Theme = 'ELEGANT' | 'MODERN' | 'MINIMAL' | 'ARABIC';
export type Locale = 'EN' | 'AR';
export type GuestRelation = 'FAMILY' | 'FRIEND' | 'COLLEAGUE' | 'OTHER';
export type RsvpResponse = 'YES' | 'NO' | 'MAYBE';

export interface Guest { id: string; name: string; relation: GuestRelation; language: Locale; customMessage?: string; }
export interface EventVenue { name: string; address: string; city: string; country: string; mapLink?: string; latitude?: number; longitude?: number; }
export interface EventData { slug: string; brideName: string; groomName: string; tagline?: string; date: string; venue: EventVenue; theme: Theme; locale: Locale; }
export interface Memory { id: string; icon: string; caption: string; imageUrl?: string; }
export interface GameQuestion { q: string; opts: string[]; }
export interface FlowConfig { screens: ScreenId[]; questions: GameQuestion[]; }
export interface InvitePayload { guest: Guest; event: EventData; greeting: string; memories: Memory[]; flowConfig: FlowConfig; rsvp: { submitted: boolean; response: RsvpResponse | null; }; }
