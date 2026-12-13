import { Routes } from '@angular/router';
import { legacyRoutes } from './legacy/legacy.route';
import { productRoutes } from './product/product.route';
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
