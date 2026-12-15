import { Verdict } from './models/scan';

// same ranges the backend uses in scorer.py
export function verdictFromScore(score: number): Verdict {
  if (score <= 30) return 'Safe';
  if (score <= 60) return 'Suspicious';
  return 'Dangerous';
}

export function verdictClass(verdict: Verdict | string): string {
  return verdict.toLowerCase();
}

export const CHANNEL_NAMES: Record<string, string> = {
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  email: 'Email',
  other: 'Other',
};
