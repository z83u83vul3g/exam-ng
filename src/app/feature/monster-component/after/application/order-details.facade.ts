import { Injectable, computed, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { OrderApi } from '../data/order.api';
import { calculateDiscount } from '../domain/discount.policy';
import { OrderActionContext, canDeleteOrder, canEditOrder } from '../domain/order-permissions';
import { OrderUiEvent, OrderUiState, initialUiState, transition } from '../domain/order-ui-state';
import { OrderDeleteWorkflow } from './order-delete.workflow';

/**
 * ✅ Facade：頁面唯一的入口，負責「協調」而不是「實作」。
 *
 * - 消除【Smell 3】Subscription 墳場：沒有任何手動 subscribe。
 *   每份資料是一個 rxResource，依賴關係用 params 宣告
 *   （customer 依賴 order、payments 依賴 permissions），
 *   衍生資料用 computed。資料流從程式碼就能讀出來，不必追 subscribe。
 * - 消除【Smell 1】：每個區塊各自有自己的 resource，誰先回來就先顯示，
 *   不會再「等十支 API 都回來才 render」。
 * - 商業規則、權限、狀態轉換都委派給 domain 的純函式，facade 本身沒有 if/else 規則。
 *
 * 提供在頁面元件的 providers 裡，生命週期跟頁面一致。
 */
@Injectable()
export class OrderDetailsFacade {
  private readonly api = inject(OrderApi);
  private readonly deleteWorkflow = inject(OrderDeleteWorkflow);

  readonly orderId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((p) => Number(p.get('id')))),
    { requireSync: true },
  );

  // ---- 資料來源：宣告式，依賴關係一目了然 ----
  readonly order = rxResource({
    params: () => this.orderId(),
    stream: ({ params: id }) => this.api.getOrder(id),
  });

  readonly customer = rxResource({
    params: () => this.order.value()?.customerId,
    stream: ({ params: id }) => this.api.getCustomer(id),
  });

  readonly permissions = rxResource({
    stream: () => this.api.getPermissions(),
  });

  readonly shipping = rxResource({
    params: () => this.orderId(),
    stream: ({ params: id }) => this.api.getShippingHistory(id),
    defaultValue: [],
  });

  readonly payments = rxResource({
    // 沒有權限就不發 request（params 回傳 undefined → resource 保持 idle）
    params: () => (this.permissions.value()?.canViewPayments ? this.orderId() : undefined),
    stream: ({ params: id }) => this.api.getPayments(id),
    defaultValue: [],
  });

  // ---- UI 狀態：一個 signal 取代 12 個 boolean ----
  private readonly _ui = signal<OrderUiState>(initialUiState);
  readonly ui = this._ui.asReadonly();

  // ---- 衍生資料 ----
  /** 編輯中顯示草稿金額，否則顯示訂單金額 */
  readonly displayTotal = computed(() => {
    const ui = this._ui();
    return ui.kind === 'editing' || ui.kind === 'saving' ? ui.draftTotal : this.order.value()?.total;
  });

  readonly discount = computed(() => {
    const customer = this.customer.value();
    const total = this.displayTotal();
    return customer && total !== undefined ? calculateDiscount(customer, total) : undefined;
  });

  private readonly actionContext = computed<OrderActionContext | undefined>(() => {
    const order = this.order.value();
    const customer = this.customer.value();
    const permissions = this.permissions.value();
    return order && customer && permissions
      ? { order, customer, permissions, ui: this._ui() }
      : undefined;
  });

  readonly canEdit = computed(() => {
    const ctx = this.actionContext();
    return !!ctx && canEditOrder(ctx);
  });

  readonly canDelete = computed(() => {
    const ctx = this.actionContext();
    return !!ctx && canDeleteOrder(ctx);
  });

  readonly lastError = signal<string | null>(null);

  // ---- 使用者意圖（intent）----
  startEdit() {
    const total = this.order.value()?.total;
    if (total !== undefined) this.dispatch({ type: 'startEdit', total });
  }

  changeDraft(total: number) {
    this.dispatch({ type: 'changeDraft', total });
  }

  cancel() {
    this.dispatch({ type: 'cancel' });
  }

  requestDelete() {
    this.dispatch({ type: 'requestDelete' });
  }

  async save() {
    const ui = this._ui();
    const order = this.order.value();
    if (ui.kind !== 'editing' || !order) return;

    this.dispatch({ type: 'save' });
    try {
      const updated = await firstValueFrom(this.api.updateOrder({ ...order, total: ui.draftTotal }));
      this.order.set(updated);
      this.dispatch({ type: 'saved' });
    } catch {
      this.lastError.set('儲存失敗');
      this.dispatch({ type: 'failed' });
    }
  }

  async confirmDelete() {
    if (this._ui().kind !== 'confirmingDelete') return;

    this.dispatch({ type: 'confirmDelete' });
    const result = await this.deleteWorkflow.execute(this.orderId());
    if (result.ok) {
      this.dispatch({ type: 'deleted' });
      if (result.failedEffects.length) {
        this.lastError.set(`已刪除，但以下後續動作失敗：${result.failedEffects.join(', ')}`);
      }
    } else {
      this.lastError.set(`刪除失敗：${result.reason}`);
      this.dispatch({ type: 'failed' });
    }
  }

  private dispatch(event: OrderUiEvent) {
    this._ui.update((s) => transition(s, event));
  }
}
