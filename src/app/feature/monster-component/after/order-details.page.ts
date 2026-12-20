import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { OrderDeleteWorkflow } from './application/order-delete.workflow';
import { provideOrderDeletedEffects } from './application/order-deleted.effects';
import { OrderDetailsFacade } from './application/order-details.facade';
import { OrderActions } from './ui/order-actions';
import { OrderSummary } from './ui/order-summary';
import { PaymentDetails } from './ui/payment-details';
import { ShippingHistory } from './ui/shipping-history';

/**
 * ✅ Container（頁面）元件：只做三件事
 *   1. 要顯示什麼資料 → 從 facade 拿
 *   2. 怎麼顯示 → 交給子元件
 *   3. 使用者互動後要做什麼 → 轉給 facade
 *
 * 新需求（例如「加上推薦商品」）的落點很清楚：
 * 新增一個 presentational component + facade 裡一個 resource，
 * 不需要改動既有的區塊，多人並行開發也不會一直在同一個檔案裡 merge conflict。
 */
@Component({
  selector: 'app-order-details-page',
  imports: [OrderSummary, ShippingHistory, PaymentDetails, OrderActions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [OrderDetailsFacade, OrderDeleteWorkflow, provideOrderDeletedEffects()],
  template: `
    <h2>✅ After：職責拆分後</h2>

    @if (vm.order.hasValue() && vm.customer.hasValue()) {
      <app-order-summary
        [customerName]="vm.customer.value().name"
        [total]="vm.displayTotal()!"
        [discount]="vm.discount()"
        [archived]="vm.order.value().archived"
        [editable]="vm.ui().kind === 'editing'"
        (totalChange)="vm.changeDraft($event)"
      />

      <app-order-actions
        [state]="vm.ui()"
        [canEdit]="vm.canEdit()"
        [canDelete]="vm.canDelete()"
        (edit)="vm.startEdit()"
        (save)="vm.save()"
        (cancel)="vm.cancel()"
        (requestDelete)="vm.requestDelete()"
        (confirmDelete)="vm.confirmDelete()"
      />
    } @else if (vm.order.error() || vm.customer.error()) {
      <p class="error">訂單載入失敗</p>
    } @else {
      <p>訂單載入中…</p>
    }

    @if (vm.lastError(); as err) {
      <p class="error">{{ err }}</p>
    }

    <!-- 各區塊獨立載入：先回來的先顯示，不必等全部 API -->
    <app-shipping-history [events]="vm.shipping.value()" [loading]="vm.shipping.isLoading()" />

    @if (vm.permissions.value()?.canViewPayments) {
      <app-payment-details [payments]="vm.payments.value()" [loading]="vm.payments.isLoading()" />
    }
  `,
})
export class OrderDetailsPage {
  protected readonly vm = inject(OrderDetailsFacade);
}
