import { Directive, input } from '@angular/core';

@Directive({ selector: '[appTooltip]' })
export class Tooltip {
  readonly appTooltip = input('');
}