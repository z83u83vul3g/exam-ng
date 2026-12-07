import { Component, ElementRef, afterEveryRender, afterNextRender, viewChild } from '@angular/core';

/**
 * https://claude.ai/artifact/5HALSySH8ZufnwruQoRuRo#4647cbe2-97bd.m97wjy3w28v.542
 */
@Component({
  selector: 'app-chat',
  template: `<div #box class="box">...</div><input #input />`
})
export class ChatComponent {
  box = viewChild.required<ElementRef<HTMLDivElement>>('box');
  input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  height = 0;

  constructor() {
    afterEveryRender(() => {
      this.height = this.box().nativeElement.offsetHeight;
    });
    afterNextRender(() => this.input().nativeElement.focus());
  }
}