import { Routes } from '@angular/router';
import { legacyRoutes } from './4-3/legacy/legacy.route';
import { productRoutes } from './4-3/product/product.route';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
    // {
    //     path: 'legacy/:code',
    //     redirectTo: (snapshot) => {
    //         return inject(LegacyApi).lookup(snapshot.params['code']).pipe(
    //             map(res => `/products/${res.code}`)
    //         );
    //     }
    // },
    // {
    //     path: 'products/:slug',
    //     component: Product,
    // }
    ...legacyRoutes,
    ...productRoutes,
    {path: '**', component: NotFound}
];
