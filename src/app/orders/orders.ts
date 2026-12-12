import { Component, input } from '@angular/core';
import { IfAdmin } from '../if-admin';
type Order = { id: number; title?: string; note?: string };
@Component({
  selector: 'app-orders',
  imports: [IfAdmin], // 注意：這裡沒有 import 任何東西
  template: `
    <section *appIfAdmin>管理區</section>
    @for (order of orders(); track trackById) {
      <p>{{ (order.note ?? order.title) || '(無標題)' }}</p>
    }
  `
})
export class Orders {
  orders = input.required<Order[]>();
  trackById(index: number, order: Order) { return order.id; }
}