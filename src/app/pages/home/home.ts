import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Channel, HistoryItem, ScanResult, ScanType } from '../../core/models/scan';
import { ScanService } from '../../core/services/scan.service';
import { CHANNEL_NAMES } from '../../core/verdict';

const URL_EXAMPLES = ['http://sbi-kyc-update.xyz/login', 'https://www.google.com', 'http://192.168.10.5/paytm/verify'];

const MESSAGE_EXAMPLES = [
  'Dear customer your SBI KYC is pending. Your account will be blocked today. Update now: bit.ly/sbi-kyc',
  'Congratulations! You have won Rs 25,00,000 in KBC lucky draw. Call now and share your bank details to claim.',
  'Hi, are we still meeting at 6 for the project discussion?',
];

@Component({
  selector: 'app-home',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private scanService = inject(ScanService);
  private router = inject(Router);

  mode = signal<ScanType>('url');
  channel = signal<Channel>('sms');
  loading = signal(false);
  error = signal('');
  recent = signal<HistoryItem[]>([]);

  urlInput = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] });
  messageInput = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(5000)] });

  channels: Channel[] = ['sms', 'whatsapp', 'email', 'other'];
  channelNames = CHANNEL_NAMES;
  urlExamples = URL_EXAMPLES;
  messageExamples = MESSAGE_EXAMPLES;


  ngOnInit() {
    this.scanService.getHistory({ limit: 5, offset: 0 }).subscribe({
      next: page => this.recent.set(page.items),
      // the home page still works without history, so ignore errors here
      error: () => this.recent.set([]),
    });
  }

  switchMode(mode: ScanType) {
    this.mode.set(mode);
    this.error.set('');
  }

  useExample(text: string) {
    if (this.mode() === 'url') {
      this.urlInput.setValue(text);
    } else {
      this.messageInput.setValue(text);
    }
    this.error.set('');
  }

  scan() {
    const control = this.mode() === 'url' ? this.urlInput : this.messageInput;
    const value = control.value.trim();

    if (!value) {
      this.error.set(this.mode() === 'url' ? 'Please paste a link first.' : 'Please paste a message first.');
      return;
    }
    if (this.mode() === 'url' && value.includes(' ')) {
      this.error.set('A link cannot contain spaces.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const request: Observable<ScanResult> =
      this.mode() === 'url'
        ? this.scanService.checkUrl(value)
        : this.scanService.checkMessage(value, this.channel());

    request.subscribe({
      next: result => {
        this.loading.set(false);
        this.router.navigate(['/result', result.id]);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.error.set(err.message);
      },
    });
  }

  shortText(text: string, max = 60) {
    return text.length > max ? text.slice(0, max) + '...' : text;
  }
}
