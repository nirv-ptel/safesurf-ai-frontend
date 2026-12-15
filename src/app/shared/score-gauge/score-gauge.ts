import { Component, computed, effect, input, signal } from '@angular/core';

import { verdictClass, verdictFromScore } from '../../core/verdict';

@Component({
  selector: 'app-score-gauge',
  templateUrl: './score-gauge.html',
  styleUrl: './score-gauge.scss',
})
export class ScoreGauge {
  score = input.required<number>();
  size = input(240);

  shown = signal(0);
  verdict = computed(() => verdictFromScore(this.score()));
  colorClass = computed(() => verdictClass(this.verdict()));

  constructor() {
    // count the number up instead of just showing it
    effect(onCleanup => {
      const target = this.score();
      const start = performance.now();
      const duration = 900;
      let frame = 0;

      const step = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        this.shown.set(Math.round(target * eased));
        if (t < 1) {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}
