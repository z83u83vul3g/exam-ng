import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ShippingEvent } from '../../shared/order.models';

/** ✅ 出貨紀錄區塊：出貨團隊改這裡，不會碰到付款或折扣。 */
@Component({
  selector: 'app-shipping-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h4>出貨紀錄</h4>
      @if (loading()) {
        <p>載入中…</p>
      } @else {
        <ul>
          @for (e of events(); track e.at) {
            <li>{{ e.at }} — {{ e.description }}</li>
          } @empty {
            <li>尚無紀錄</li>
          }
        </ul>
      }
    </section>
  `,
})
export class ShippingHistory {
  readonly events = input.required<ShippingEvent[]>();
  readonly loading = input(false);
}
