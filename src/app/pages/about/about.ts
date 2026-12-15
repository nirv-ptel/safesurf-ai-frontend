import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  weights = [
    { label: 'URL analysis', weight: 35 },
    { label: 'Threat intelligence', weight: 25 },
    { label: 'Machine learning', weight: 20 },
    { label: 'Scam keywords', weight: 10 },
    { label: 'Message patterns', weight: 10 },
  ];


  tips = [
    'Banks never ask for your OTP, PIN, CVV or password on a call, SMS or WhatsApp.',
    'Read the website name letter by letter. sbi-kyc-update.xyz is not sbi.co.in.',
    'Short links (bit.ly, tinyurl) from unknown numbers hide where they really go.',
    '"Your account will be blocked today" is pressure, not information.',
    'You never have to pay to receive a prize, a refund or a job.',
  ];
}
