import Anthropic from '@anthropic-ai/sdk';
import { AppError } from '../utils/AppError';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface StoryInput {
  brideName: string;
  groomName: string;
  howTheyMet: string;
  sharedMoments: string;
  proposalStory: string;
  tone?: 'romantic' | 'playful' | 'poetic';
  locale?: 'EN' | 'AR';
}

interface GuestMessageInput {
  guestName: string;
  guestRelation: 'FAMILY' | 'FRIEND' | 'COLLEAGUE' | 'OTHER';
  brideName: string;
  groomName: string;
  eventDate: string;
  locale?: 'EN' | 'AR';
}

export const aiService = {
  /**
   * Generate 3 story chapters for the "memories" screen
   */
  async generateStoryChapters(input: StoryInput) {
    const { brideName, groomName, howTheyMet, sharedMoments, proposalStory, tone = 'romantic', locale = 'EN' } = input;

    const lang = locale === 'AR' ? 'Arabic' : 'English';
    const prompt = `
You are writing beautiful wedding invitation copy for ${brideName} and ${groomName}.

Their story:
- How they met: ${howTheyMet}
- Shared moments: ${sharedMoments}
- Proposal: ${proposalStory}

Write exactly 3 story chapters in ${lang} with a ${tone} tone.
Return ONLY valid JSON in this exact format (no markdown, no preamble):
[
  { "icon": "☕", "title": "chapter title (max 8 words)", "body": "one poetic sentence (max 20 words)" },
  { "icon": "🌍", "title": "chapter title (max 8 words)", "body": "one poetic sentence (max 20 words)" },
  { "icon": "💍", "title": "chapter title (max 8 words)", "body": "one poetic sentence (max 20 words)" }
]
`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    try {
      return JSON.parse(text.trim()) as Array<{ icon: string; title: string; body: string }>;
    } catch {
      throw new AppError('Story generation returned an invalid format — please retry', 502);
    }
  },

  /**
   * Generate a personalised greeting message for a specific guest
   */
  async generateGuestMessage(input: GuestMessageInput): Promise<string> {
    const { guestName, guestRelation, brideName, groomName, eventDate, locale = 'EN' } = input;
    const firstName = guestName.split(' ')[0];
    const lang = locale === 'AR' ? 'Arabic' : 'English';

    const prompt = `
Write a single warm, personal wedding invitation message in ${lang} for:
- Guest: ${firstName} (${guestRelation.toLowerCase()} of the couple)
- Couple: ${brideName} & ${groomName}
- Event date: ${eventDate}

Rules:
- Address them by first name
- Tone should match their relationship (${guestRelation.toLowerCase()})
- Maximum 2 sentences
- Feel heartfelt, not generic
- Return ONLY the message text, no quotes, no formatting
`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    return text.trim();
  },

  /**
   * Generate AI "analysis" log lines for the game/AI screen
   */
  async generateAiLogs(guestName: string, answers: string[]): Promise<Array<{ text: string; delay: number; done?: boolean }>> {
    if (!guestName?.trim()) throw new AppError('Guest name is required', 400);
    if (!Array.isArray(answers) || answers.length > 5 || answers.some((a) => typeof a !== 'string' || a.length > 150)) {
      throw new AppError('Invalid answers payload', 400);
    }
    const firstName = guestName.trim().split(' ')[0];
    const prompt = `
You're a playful AI analysing a wedding guest named ${firstName}.
Their answers: ${answers.join(' | ')}

Generate 5 short witty "analysis" log lines (like a terminal output).
Return ONLY JSON array, no markdown:
[
  { "text": "log line here", "delay": 200 },
  { "text": "log line here", "delay": 700 },
  { "text": "log line here", "delay": 1200 },
  { "text": "log line here", "delay": 1800 },
  { "text": "Verified: ${firstName} is exactly who we hoped for ✓", "delay": 2400, "done": true }
]
`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '[]';
    try {
      return JSON.parse(text.trim());
    } catch {
      // fallback
      return [
        { text: `Verifying ${firstName}'s connection to this story…`, delay: 200 },
        { text: 'Cross-referencing shared memories…', delay: 700 },
        { text: 'Checking sincerity levels… ✓', delay: 1200 },
        { text: 'Calculating joy coefficient…', delay: 1800 },
        { text: `${firstName} is exactly who we hoped for ✓`, delay: 2400, done: true },
      ];
    }
  },
};
