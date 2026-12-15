import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HistoryItem, ScanType, Verdict } from '../../core/models/scan';
import { ScanService } from '../../core/services/scan.service';
import { CHANNEL_NAMES } from '../../core/verdict';
import { VerdictBadge } from '../../shared/verdict-badge/verdict-badge';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-history',
  imports: [RouterLink, DatePipe, VerdictBadge],
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class History implements OnInit {
  private scanService = inject(ScanService);

  items = signal<HistoryItem[]>([]);
  total = signal(0);
  page = signal(1);
  loading = signal(false);
  error = signal('');

  scanType = signal<ScanType | ''>('');
  verdict = signal<Verdict | ''>('');

  typeOptions: { value: ScanType | ''; label: string }[] = [
    { value: '', label: 'All' },
    { value: 'url', label: 'Links' },
    { value: 'message', label: 'Messages' },
  ];
  verdictOptions: (Verdict | '')[] = ['', 'Safe', 'Suspicious', 'Dangerous'];
  channelNames = CHANNEL_NAMES;

  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');

    this.scanService
      .getHistory({
        limit: PAGE_SIZE,
        offset: (this.page() - 1) * PAGE_SIZE,
        scanType: this.scanType(),
        verdict: this.verdict(),
      })
      .subscribe({
        next: res => {
          this.items.set(res.items);
          this.total.set(res.total);
          this.loading.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.loading.set(false);
        },
      });
  }

  setType(value: ScanType | '') {
    this.scanType.set(value);
    this.page.set(1);
    this.load();
  }

  setVerdict(value: Verdict | '') {
    this.verdict.set(value);
    this.page.set(1);
    this.load();
  }

  goTo(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.page.set(page);
    this.load();
  }
}
