import { HistoryItem } from './scan';

export interface AdminLogin {
  token: string;
  expires_at: string;
}

export interface AdminStats {
  total_scans: number;
  url_checks: number;
  message_checks: number;
  visitors: number;
  safe: number;
  suspicious: number;
  dangerous: number;
}

export interface Visitor {
  ip_address: string | null;
  city: string | null;
  country: string | null;
  url_checks: number;
  message_checks: number;
  total_checks: number;
  dangerous: number;
  first_seen: string;
  last_seen: string;
}

export interface AdminScan extends HistoryItem {
  ip_address: string | null;
  city: string | null;
  country: string | null;
}

export interface AdminScanPage {
  total: number;
  items: AdminScan[];
}

export interface AdminScanFilters {
  limit: number;
  offset: number;
  scanType?: string;
  verdict?: string;
  ip?: string;
  search?: string;
}
