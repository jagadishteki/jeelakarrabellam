import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="border-t border-brand-100 bg-slate-900 text-slate-300">
      <div class="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <h3 class="font-serif text-lg font-bold text-white">Jeelakarrabellam.com</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-400">
            Trusted Telugu Matrimony platform connecting families across Andhra Pradesh,
            Telangana, and worldwide.
          </p>
        </div>
        <div>
          <h4 class="text-sm font-semibold uppercase tracking-wider text-white">Explore</h4>
          <ul class="mt-3 space-y-2 text-sm">
            <li><a routerLink="/" class="hover:text-white">Home</a></li>
            <li><a routerLink="/search" class="hover:text-white">Search Profiles</a></li>
            <li><a routerLink="/plans" class="hover:text-white">Plans &amp; Pricing</a></li>
            <li><a routerLink="/about" class="hover:text-white">About Us</a></li>
            <li><a routerLink="/contact" class="hover:text-white">Contact Us</a></li>
          </ul>
        </div>
        <div>
          <h4 class="text-sm font-semibold uppercase tracking-wider text-white">Communities &amp; Policies</h4>
          <ul class="mt-3 space-y-2 text-sm">
            <li><a routerLink="/brides/brahmin" class="hover:text-white">Brahmin Brides</a></li>
            <li><a routerLink="/brides/kamma" class="hover:text-white">Kamma Brides</a></li>
            <li><a routerLink="/brides/kapu" class="hover:text-white">Kapu Brides</a></li>
            <li><a routerLink="/privacy-policy" class="hover:text-white">Privacy Policy</a></li>
            <li><a routerLink="/terms-and-conditions" class="hover:text-white">Terms &amp; Conditions</a></li>
            <li><a routerLink="/cancellation-and-refund" class="hover:text-white">Cancellation &amp; Refund</a></li>
            <li><a routerLink="/shipping-and-delivery" class="hover:text-white">Shipping &amp; Delivery</a></li>
          </ul>
        </div>
        <div>
          <h4 class="text-sm font-semibold uppercase tracking-wider text-white">Support</h4>
          <p class="mt-3 text-sm text-slate-400">support&#64;jeelakarrabellam.com</p>
          <p class="mt-1 text-sm text-slate-400">+91 98497 44707 (10:30 AM – 7:30 PM)</p>
          <p class="mt-4 text-xs">
            <a routerLink="/admin/login" class="text-slate-400 underline hover:text-white">Staff Portal</a>
          </p>
        </div>
      </div>
      <div class="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        &copy; {{ currentYear }} Jeelakarrabellam.com. All rights reserved.
      </div>
    </footer>
  `
})
export class FooterComponent {
  readonly currentYear = new Date().getFullYear();
}
