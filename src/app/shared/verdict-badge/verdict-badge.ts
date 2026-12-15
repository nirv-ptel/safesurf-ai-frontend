import { Component, computed, input } from '@angular/core';

import { verdictClass } from '../../core/verdict';

@Component({
  selector: 'app-verdict-badge',
  template: `<span class="v" [class]="cssClass()"><i></i>{{ verdict() }}</span>`,
  styles: `
    .v {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: inherit;
      color: var(--ink-2);
      white-space: nowrap;
    }

    i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--v);
    }
  `,
})
export class VerdictBadge {
  verdict = input.required<string>();
  cssClass = computed(() => verdictClass(this.verdict()));
}
