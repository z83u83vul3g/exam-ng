import { effect, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Counter {
   count = signal(0);
  ticks = toSignal(interval(1000), { initialValue: 0 });

  constructor() {
    effect(() => console.log(this.count()));
  }
}
