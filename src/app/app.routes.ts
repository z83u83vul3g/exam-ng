import { Routes } from '@angular/router';
import { practice4_3Routes } from './4-3/practice4-3.routes';
import { NotFound } from './not-found/not-found';
import { practice4_2Routes } from './4-2/practice4-2.routes';

export const routes: Routes = [
    ...practice4_3Routes,
    ...practice4_2Routes,
    {path: '**', component: NotFound}
];
