export type Verdict = 'Safe' | 'Suspicious' | 'Dangerous';
export type ScanType = 'url' | 'message';
export type Channel = 'sms' | 'whatsapp' | 'email' | 'other';

export interface CheckBreakdown {
  name: string;
  label: string;
  score: number;
  weight: number;
  points: number;
  available: boolean;
  reasons: string[];
}

export interface ScanResult {
  id: number;
  scan_type: ScanType;
  content: string;
  channel: Channel | null;
  risk_score: number;
  verdict: Verdict;
  scam_category: string | null;
  summary: string;
  reasons: string[];
  breakdown: CheckBreakdown[];
  score_explanation: string[] | null;
  urls_found: string[];
  created_at: string;
}

export interface HistoryItem {
  id: number;
  scan_type: ScanType;
  content: string;
  channel: Channel | null;
  risk_score: number;
  verdict: Verdict;
  scam_category: string | null;
  created_at: string;
}

export interface HistoryPage {
  total: number;
  items: HistoryItem[];
}

export interface HistoryFilters {
  limit: number;
  offset: number;
  scanType?: ScanType | '';
  verdict?: Verdict | '';
}
