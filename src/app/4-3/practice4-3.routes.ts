import { ActivatedRouteSnapshot, Routes } from "@angular/router";
import { LegacyApi } from "./legacy-api";
import { inject } from "@angular/core";
import { legacyRoutes } from "./legacy/legacy.route";
import { productRoutes } from "./product/product.route";
import { Members } from "./members/members";

export const practice4_3Routes: Routes = [
    ...legacyRoutes,
    ...productRoutes,
    {
        path: 'teams',
        resolve: {
            teams: () => {
                return inject(LegacyApi).getTeams();
            }
        },
        children: [
            {
                path: 'members',
                resolve: {
                    members: (snapshot: ActivatedRouteSnapshot) => {
                        return inject(LegacyApi).getMembers(snapshot.data['teams'][0].id)
                    }
                },
                component: Members
            }
        ]
    }
];