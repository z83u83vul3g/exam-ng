import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Payment } from '../../shared/order.models';

/** ✅ 付款明細區塊：財務團隊改這裡，不會碰到出貨或推薦。 */
@Component({
  selector: 'app-payment-details',
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h4>付款明細</h4>
      @if (loading()) {
        <p>載入中…</p>
      } @else {
        @for (p of payments(); track p.id) {
          <p>{{ p.method }}: {{ p.amount | currency }}</p>
        }
      }
    </section>
  `,
})
export class PaymentDetails {
  readonly payments = input.required<Payment[]>();
  readonly loading = input(false);
}
