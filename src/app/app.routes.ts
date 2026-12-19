import { Routes } from '@angular/router';
import { NotFound } from './not-found/not-found';
import { Payment } from './feature/signal-form/payment/payment';

export const routes: Routes = [
    {path: 'payment', component: Payment},
    {path: '**', component: NotFound}
];
