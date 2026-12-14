import { Routes } from '@angular/router';
import { legacyRoutes } from './4-3/legacy/legacy.route';
import { productRoutes } from './4-3/product/product.route';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
    ...legacyRoutes,
    ...productRoutes,
    {path: '**', component: NotFound}
];
