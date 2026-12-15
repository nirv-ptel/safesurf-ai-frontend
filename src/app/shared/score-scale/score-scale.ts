import { Component, computed, input, signal } from '@angular/core';

// thin 0-100 line split into the three verdict zones, with a dot at the score
@Component({
  selector: 'app-score-scale',
  templateUrl: './score-scale.html',
  styleUrl: './score-scale.scss',
})
export class ScoreScale {
  score = input.required<number>();

  // start the marker at 0 and let css slide it to the score
  ready = signal(false);
  position = computed(() => (this.ready() ? Math.min(Math.max(this.score(), 0), 100) : 0));

  constructor() {
    setTimeout(() => this.ready.set(true), 60);
  }
}
