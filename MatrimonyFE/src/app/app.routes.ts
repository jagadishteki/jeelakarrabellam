import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { quickSearchLookupsResolver } from './core/resolvers/quick-search-lookups.resolver';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    resolve: { quickSearchLookups: quickSearchLookupsResolver }
  },
  {
    path: 'search',
    loadComponent: () => import('./features/search/search.component').then(m => m.SearchComponent)
  },
  {
    path: 'plans',
    loadComponent: () => import('./features/plans/plans.component').then(m => m.PlansComponent)
  },
  {
    path: 'about',
    loadComponent: () => import('./features/pages/about.component').then(m => m.AboutComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/pages/contact.component').then(m => m.ContactComponent)
  },
  {
    path: 'privacy-policy',
    loadComponent: () => import('./features/pages/policy-page.component').then(m => m.PolicyPageComponent),
    data: { policy: 'privacy' }
  },
  {
    path: 'terms-and-conditions',
    loadComponent: () => import('./features/pages/policy-page.component').then(m => m.PolicyPageComponent),
    data: { policy: 'terms' }
  },
  {
    path: 'cancellation-and-refund',
    loadComponent: () => import('./features/pages/policy-page.component').then(m => m.PolicyPageComponent),
    data: { policy: 'refund' }
  },
  {
    path: 'shipping-and-delivery',
    loadComponent: () => import('./features/pages/policy-page.component').then(m => m.PolicyPageComponent),
    data: { policy: 'shipping' }
  },
  {
    path: 'brides/:caste',
    loadComponent: () => import('./features/seo-landing/seo-landing.component').then(m => m.SeoLandingComponent),
    data: { gender: 'F' }
  },
  {
    path: 'brides/:caste/:city',
    loadComponent: () => import('./features/seo-landing/seo-landing.component').then(m => m.SeoLandingComponent),
    data: { gender: 'F' }
  },
  {
    path: 'grooms/:caste',
    loadComponent: () => import('./features/seo-landing/seo-landing.component').then(m => m.SeoLandingComponent),
    data: { gender: 'M' }
  },
  {
    path: 'grooms/:caste/:city',
    loadComponent: () => import('./features/seo-landing/seo-landing.component').then(m => m.SeoLandingComponent),
    data: { gender: 'M' }
  },
  {
    path: 'matrimony/:caste',
    loadComponent: () => import('./features/seo-landing/seo-landing.component').then(m => m.SeoLandingComponent)
  },
  {
    path: 'matrimony/:caste/:city',
    loadComponent: () => import('./features/seo-landing/seo-landing.component').then(m => m.SeoLandingComponent)
  },
  {
    path: 'profiles/:id',
    loadComponent: () => import('./features/profile-detail/profile-detail.component').then(m => m.ProfileDetailComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/registration/registration-wizard.component').then(m => m.RegistrationWizardComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'verify-email',
    loadComponent: () => import('./features/auth/verify-email/verify-email.component').then(m => m.VerifyEmailComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'my-profile',
    loadComponent: () => import('./features/my-profile/my-profile.component').then(m => m.MyProfileComponent),
    canActivate: [authGuard]
  },
  {
    path: 'matches',
    loadComponent: () => import('./features/matches/matches.component').then(m => m.MatchesComponent),
    canActivate: [authGuard]
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/admin-login/admin-login.component').then(m => m.AdminLoginComponent)
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin-portal/admin-portal.component').then(m => m.AdminPortalComponent),
    canActivate: [adminGuard]
  },
  { path: '**', redirectTo: '' }
];
