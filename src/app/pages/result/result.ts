import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CheckBreakdown, ScanResult } from '../../core/models/scan';
import { ScanService } from '../../core/services/scan.service';
import { CHANNEL_NAMES, verdictClass } from '../../core/verdict';
import { ScoreScale } from '../../shared/score-scale/score-scale';

interface CheckView extends CheckBreakdown {
  share: number;
  counted: boolean;
}

// same rule as scorer.py: a clean blacklist lookup is ignored, only a hit counts
function counts(c: CheckBreakdown) {
  return c.available && !(c.name === 'threat_intel' && c.score === 0);
}

@Component({
  selector: 'app-result',
  imports: [RouterLink, DatePipe, DecimalPipe, ScoreScale],
  templateUrl: './result.html',
  styleUrl: './result.scss',
})
export class Result {
  private scanService = inject(ScanService);

  // comes from the route /result/:id
  id = input.required<string>();

  scan = signal<ScanResult | null>(null);
  loading = signal(true);
  error = signal('');

  channelNames = CHANNEL_NAMES;

  verdictCss = computed(() => verdictClass(this.scan()?.verdict ?? 'Safe'));

  checks = computed<CheckView[]>(() => {
    const scan = this.scan();
    if (!scan) return [];

    // skipped checks don't count, so the other weights are scaled up (same as scorer.py)
    const usedWeight = scan.breakdown.filter(counts).reduce((sum, c) => sum + c.weight, 0);

    const views = scan.breakdown.map(c => ({
      ...c,
      counted: counts(c),
      share: counts(c) && usedWeight ? Math.round((c.weight * 100) / usedWeight) : 0,
    }));
    // checks that counted come first, biggest contribution on top
    return views.sort((a, b) => Number(b.counted) - Number(a.counted) || b.points - a.points);
  });

  usedChecks = computed(() => this.checks().filter(c => c.counted));

  pointsTotal = computed(() => this.usedChecks().reduce((sum, c) => sum + c.points, 0));

  // the score can be pushed above the weighted total by the safety rules in scorer.py
  extraPoints = computed(() => {
    const scan = this.scan();
    if (!scan) return 0;
    return Math.max(0, scan.risk_score - Math.round(this.pointsTotal()));
  });

  // the backend writes "Raised to ... because ..." when a safety rule kicks in
  raisedBecause = computed(() =>
    (this.scan()?.score_explanation ?? []).filter(step => step.startsWith('Raised')),
  );

  constructor() {
    effect(() => this.load(Number(this.id())));
  }

  load(id: number) {
    if (!id) {
      this.error.set('Invalid scan id.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.scanService.getScan(id).subscribe({
      next: scan => {
        this.scan.set(scan);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}
