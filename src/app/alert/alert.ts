import { Component, input, model, output } from '@angular/core';

@Component({ selector: 'app-alert', template: `...` })
export class Alert {
  readonly type = input.required<'info' | 'warning' | 'error'>();
  readonly message = input.required<string>();
  readonly open = model(true);
  readonly closed = output<void>();
}
