import { Directive, HostBinding, signal } from '@angular/core';

@Directive({
  selector: '[appToggle]',
  host: {
    '[attr.aria-pressed]': 'pressed()',
    '[class.active]': 'pressed()',
    '(click)': 'onClick()',
  }
})
export class Toggle {
  pressed = signal(false);
  onClick() { this.pressed.update(v => !v); }
}
