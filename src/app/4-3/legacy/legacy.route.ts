import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { map } from 'rxjs';
import { LegacyApi } from '../legacy-api';

export const legacyRoutes: Routes = [
    {
        path: 'legacy/:code',
        redirectTo: (snapshot) => {
            return inject(LegacyApi).lookup(snapshot.params['code']).pipe(
                map(res => `/products/${res.code}`)
            );
        }
    }
];
