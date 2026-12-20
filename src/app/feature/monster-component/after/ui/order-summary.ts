import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DiscountResult } from '../domain/discount.policy';

/**
 * ✅ Presentational component：只接 input、只發 output。
 * 不注入任何 service，不知道折扣怎麼算，只負責把結果顯示出來。
 */
@Component({
  selector: 'app-order-summary',
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h3>{{ customerName() }}</h3>
      @if (editable()) {
        <label>
          Total:
          <input type="number" [value]="total()" (input)="onInput($event)" />
        </label>
      } @else {
        <p>Total: {{ total() | currency }}</p>
      }
      @if (discount(); as d) {
        <p>Discount{{ d.rule ? ' (' + d.rule + ')' : '' }}: {{ d.amount | currency }}</p>
      }
      @if (archived()) {
        <p class="warning">⚠ 這張訂單已經封存</p>
      }
    </section>
  `,
})
export class OrderSummary {
  readonly customerName = input.required<string>();
  readonly total = input.required<number>();
  readonly discount = input<DiscountResult>();
  readonly archived = input(false);
  readonly editable = input(false);
  readonly totalChange = output<number>();

  protected onInput(event: Event) {
    this.totalChange.emit(Number((event.target as HTMLInputElement).value));
  }
}
