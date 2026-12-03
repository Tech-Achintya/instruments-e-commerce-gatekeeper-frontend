import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Octave Room — Instruments & studio gear',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: 'product/:id',
    title: 'Product — Octave Room',
    loadComponent: () => import('./pages/product/product').then((m) => m.ProductPage),
  },
  {
    path: 'checkout',
    title: 'Checkout — Octave Room',
    loadComponent: () => import('./pages/checkout/checkout').then((m) => m.CheckoutPage),
  },
  {
    path: 'order/:id',
    title: 'Order — Octave Room',
    loadComponent: () =>
      import('./pages/confirmation/confirmation').then((m) => m.ConfirmationPage),
  },
  {
    path: 'lab',
    title: 'Gateway Lab — Octave Room',
    loadComponent: () => import('./pages/lab/lab').then((m) => m.LabPage),
  },
  { path: '**', redirectTo: '' },
];
