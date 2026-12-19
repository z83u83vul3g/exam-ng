import { JsonPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Component({
  selector: 'app-members',
  imports: [JsonPipe],
  templateUrl: './members.html',
  styleUrl: './members.scss',
})
export class Members {
  protected readonly acRoute = inject(ActivatedRoute);
  members = toSignal(this.acRoute.data.pipe(
    map(d => d['members'])
  ));
}
