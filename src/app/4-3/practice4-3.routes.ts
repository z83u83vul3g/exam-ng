import { ActivatedRouteSnapshot, Routes } from "@angular/router";
import { LegacyApi } from "./legacy-api";
import { inject } from "@angular/core";

export const Practice4_3: Routes = [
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
                }
            }
        ]
    }
];