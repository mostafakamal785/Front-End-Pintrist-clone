import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register/register').then(m => m.Register)
  },
  {
    path: 'home',
    loadComponent: () => import('./components/home/home').then(m => m.Home)
  },
  {
    path: 'explore',
    loadComponent: () => import('./components/explore/explore').then(m => m.Explore)
  },
  {
    path: 'create-pin',
    loadComponent: () => import('./components/create-pin/create-pin').then(m => m.CreatePin)
  },
  {
    path: 'create-board',
    loadComponent: () => import('./components/create-board/create-board').then(m => m.CreateBoard)
  },
  {
    path: 'profile',
    loadComponent: () => import('./components/profile/profile').then(m => m.Profile)
  },
  {
    path: 'pin/:id',
    loadComponent: () => import('./components/pin-details/pin-details').then(m => m.PinDetails)
  },
  {
    path: 'pins',
    loadComponent: () => import('./components/pins/pins').then(m => m.Pins)
  },
  { path: '**', redirectTo: '/home' }
];
