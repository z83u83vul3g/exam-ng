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
}
