import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AdminScan, AdminStats, Visitor } from '../../../core/models/admin';
import { ScanType, Verdict } from '../../../core/models/scan';
import { AdminService, UNKNOWN_IP } from '../../../core/services/admin.service';
import { CHANNEL_NAMES } from '../../../core/verdict';
import { VerdictBadge } from '../../../shared/verdict-badge/verdict-badge';

const PAGE_SIZE = 15;

type Tab = 'visitors' | 'scans';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, FormsModule, RouterLink, VerdictBadge],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private admin = inject(AdminService);

  tab = signal<Tab>('visitors');
  error = signal('');

  stats = signal<AdminStats | null>(null);
  visitors = signal<Visitor[]>([]);
  loadingVisitors = signal(false);

  scans = signal<AdminScan[]>([]);
  total = signal(0);
  page = signal(1);
  loadingScans = signal(false);

  scanType = signal<ScanType | ''>('');
  verdict = signal<Verdict | ''>('');
  ipFilter = signal('');
  search = '';

  typeOptions: { value: ScanType | ''; label: string }[] = [
    { value: '', label: 'All' },
    { value: 'url', label: 'Links' },
    { value: 'message', label: 'Messages' },
  ];
  verdictOptions: (Verdict | '')[] = ['', 'Safe', 'Suspicious', 'Dangerous'];
  channelNames = CHANNEL_NAMES;

  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));

  ngOnInit() {
    this.loadStats();
    this.loadVisitors();
    this.loadScans();
  }

  loadStats() {
    this.admin.getStats().subscribe({
      next: res => this.stats.set(res),
      error: (err: Error) => this.error.set(err.message),
    });
  }

  loadVisitors() {
    this.loadingVisitors.set(true);
    this.admin.getVisitors().subscribe({
      next: res => {
        this.visitors.set(res);
        this.loadingVisitors.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loadingVisitors.set(false);
      },
    });
  }

  loadScans() {
    this.loadingScans.set(true);
    this.admin
      .getScans({
        limit: PAGE_SIZE,
        offset: (this.page() - 1) * PAGE_SIZE,
        scanType: this.scanType(),
        verdict: this.verdict(),
        ip: this.ipFilter(),
        search: this.search.trim(),
      })
      .subscribe({
        next: res => {
          this.scans.set(res.items);
          this.total.set(res.total);
          this.loadingScans.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.loadingScans.set(false);
        },
      });
  }

  refresh() {
    this.error.set('');
    this.loadStats();
    this.loadVisitors();
    this.loadScans();
  }

  // filters on the "All scans" tab

  setType(value: ScanType | '') {
    this.scanType.set(value);
    this.applyFilters();
  }

  setVerdict(value: Verdict | '') {
    this.verdict.set(value);
    this.applyFilters();
  }

  clearIp() {
    this.ipFilter.set('');
    this.applyFilters();
  }

  applyFilters() {
    this.page.set(1);
    this.loadScans();
  }

  goTo(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.page.set(page);
    this.loadScans();
  }

  // "View scans" button on a visitor row
  showVisitorScans(visitor: Visitor) {
    this.ipFilter.set(visitor.ip_address ?? UNKNOWN_IP);
    this.scanType.set('');
    this.verdict.set('');
    this.search = '';
    this.tab.set('scans');
    this.applyFilters();
  }

  deleteScan(scan: AdminScan) {
    if (!confirm('Delete this scan? This cannot be undone.')) return;

    this.admin.deleteScan(scan.id).subscribe({
      next: () => {
        if (this.scans().length === 1 && this.page() > 1) {
          this.page.update(p => p - 1);
        }
        this.refresh();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  deleteVisitor(visitor: Visitor) {
    const ip = visitor.ip_address ?? UNKNOWN_IP;
    if (!confirm(`Delete all ${visitor.total_checks} scans from ${ip}? This cannot be undone.`)) return;

    this.admin.deleteVisitor(ip).subscribe({
      next: () => {
        if (this.ipFilter() === ip) {
          this.ipFilter.set('');
        }
        this.page.set(1);
        this.refresh();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  logout() {
    this.admin.logout();
  }

  location(item: { city: string | null; country: string | null }): string {
    const parts = [item.city, item.country].filter(Boolean);
    return parts.length ? parts.join(', ') : 'Unknown location';
  }
}
