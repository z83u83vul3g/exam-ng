import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LegacyApi {
  lookup(code: string): Observable<{ code: string; name: string }> {
    return of({
      code: 'EXO-' + code,
      name: `Product for code ${code}`
    })
  }

  getTeams() {
    return of([
      {
        id: 'team1',
        name: 'test-team1'
      },
      {
        id: 'team2',
        name: 'test-team2'
      }
    ])
  }

  getMembers(teamId: string | undefined) {
    if(!teamId){
      return of();
    }
    
    return of({
      name: 'denny',
      id: 123
    });
  }
}
