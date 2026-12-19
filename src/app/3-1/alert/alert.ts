import { Component, input, model, output } from '@angular/core';

@Component({ selector: 'app-alert', template: `...` })
export class Alert {
  readonly type = input.required<'info' | 'warning' | 'error'>();
  readonly message = input.required<string>();
  /**
   * 等同於 Angular 幫你產生：
   一個 input：open
   一個 output：openChange（名稱固定是屬性名加上 Change）
  
   使用端有三種用法：
   ```html
   <app-alert [(open)]="isOpen" />                <!-- 雙向：isOpen 可以是 signal -->
   <app-alert [open]="isOpen()" />                <!-- 只傳進去 -->
   <app-alert (openChange)="onOpenChange($event)" /> <!-- 只監聽 -->
   ```
  
   `[(open)]` 是語法糖，等於 `[open]` 加上 `(openChange)` 回寫。
  
   和 `input()` 的差別在元件內部：
   元件自己想改值、又要讓外面知道，就用 `model()`；
   只接收不修改，就用 `input()`。
   */
  readonly open = model(true);
  readonly closed = output<void>();
}
