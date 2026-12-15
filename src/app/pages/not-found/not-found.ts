import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="narrow page">
      <p class="muted">404</p>
      <h1>This page doesn't exist.</h1>
      <a routerLink="/" class="btn">Back to scan</a>
    </div>
  `,
  styles: `
    .page {
      padding-top: 120px;
    }

    .btn {
      margin-top: 40px;
    }
  `,
})
export class NotFound {}
