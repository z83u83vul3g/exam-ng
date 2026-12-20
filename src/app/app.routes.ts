import { Routes } from '@angular/router';
import { NotFound } from './not-found/not-found';
import { Payment } from './feature/signal-form/payment/payment';
import { OrderDetailsMonster } from './feature/monster-component/before/order-details-monster';
import { OrderDetailsPage } from './feature/monster-component/after/order-details.page';

export const routes: Routes = [
    {path: 'payment', component: Payment},
    {path: 'monster/before', component: OrderDetailsMonster},
    {path: 'monster/after', redirectTo: 'monster/after/101'},
    {path: 'monster/after/:id', component: OrderDetailsPage},
    {path: '**', component: NotFound}
];
