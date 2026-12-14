import { Routes } from '@angular/router';
import { Practice4_3 } from './4-3/practice4-3.routes';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
    ...Practice4_3,
    {path: '**', component: NotFound}
];
