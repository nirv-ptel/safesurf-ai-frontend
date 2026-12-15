import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="wrap">
      <span>SafeSurf AI. Never share your OTP or PIN with anyone.</span>
      <a routerLink="/admin">Admin</a>
    </footer>
  `,
  styles: `
    footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px 24px;
      margin-top: 140px;
      padding: 32px 0 40px;
      color: var(--muted);
      font-size: 0.85rem;
    }

    a {
      color: var(--muted);
      text-decoration: none;

      &:hover {
        color: var(--ink);
      }
    }
  `,
})
export class Footer {}
