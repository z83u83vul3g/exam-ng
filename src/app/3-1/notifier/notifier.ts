import { Component, createComponent, inject, signal, inputBinding, outputBinding, EnvironmentInjector, twoWayBinding, ViewContainerRef } from '@angular/core';
import { Alert } from '../alert/alert';
import { Tooltip } from '../tooltip';

@Component({
  selector: 'app-notifier',
  imports: [],
  templateUrl: './notifier.html',
  styleUrl: './notifier.scss',
})
export class Notifier {
  private msg = signal('Hello World!');
  private vcr = inject(ViewContainerRef);
  private isOpen = signal(true);
  show() {
    this.vcr.createComponent(Alert, {
      bindings: [
        inputBinding("type", () => 'warning'),
        inputBinding("message", () => this.msg()),
        twoWayBinding("open", this.isOpen),
        outputBinding("closed", () => {
          console.log('closed');
          this.isOpen.set(false);
        }),
      ],
      directives: [{ type: Tooltip, bindings: [inputBinding("appTooltip", () => '點我關閉')] }],
      environmentInjector: inject(EnvironmentInjector),
    });
  }

}
