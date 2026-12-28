import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { LandingPage } from './pages/home/landing-page';
import { SearchPage } from './pages/search/search-page';
import { SparePartDetails } from './pages/spare-part-details/spare-part-details';
import { ContactPage } from './pages/contact/contact-page';
import { AdminLogin } from './pages/admin/login/admin-login';
import { AdminDashboard } from './pages/admin/dashboard/admin-dashboard';

export const routes: Routes = [
  { path: '', component: LandingPage, title: 'Home | Universal Aircons' },
  { path: 'search', component: SearchPage, title: 'Search Spare Parts' },
  { path: 'spare-parts/:id', component: SparePartDetails, title: 'Spare Part Details' },
  { path: 'contact', component: ContactPage, title: 'Contact Us' },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about-us').then((m) => m.AboutUs),
    title: 'About Us | Universal Aircons',
  },
  {
    path: 'build-your-website',
    loadComponent: () => import('./pages/build-your-website/build-your-website').then((m) => m.BuildYourWebsite),
    title: 'Build Your Website | Universal Aircons',
  },
  { path: 'admin/login', component: AdminLogin, title: 'Admin Login' },
  { path: 'admin/dashboard', component: AdminDashboard, canActivate: [adminGuard], title: 'Admin Dashboard' },
  { path: '**', redirectTo: '' },
];
