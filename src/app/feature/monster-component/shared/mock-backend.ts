import { Injectable } from '@angular/core';
import { Observable, delay, of, tap } from 'rxjs';
import { Customer, Order, Payment, Permissions, ShippingEvent } from './order.models';

/**
 * 模擬後端：用 of() + delay() 假裝 HTTP 呼叫，讓範例不需要真的 API 就能執行。
 * before / after 兩個版本都用它，差別在於「誰」去呼叫它。
 */
@Injectable({ providedIn: 'root' })
export class MockBackend {
  private readonly orders: Record<number, Order> = {
    101: { id: 101, customerId: 7, status: 'OPEN', total: 1000, archived: false },
  };

  getOrder(id: number): Observable<Order> {
    return this.reply({ ...this.orders[id] }, 300);
  }

  updateOrder(order: Order): Observable<Order> {
    this.orders[order.id] = { ...order };
    return this.reply(order, 400);
  }

  deleteOrder(id: number): Observable<void> {
    return this.reply(undefined, 400).pipe(tap(() => delete this.orders[id]));
  }

  getCustomer(id: number): Observable<Customer> {
    return this.reply(
      { id, name: 'Alice Chen', type: 'REGULAR', orders: 62, region: 'EU', active: true },
      500,
    );
  }

  getShippingHistory(_orderId: number): Observable<ShippingEvent[]> {
    return this.reply(
      [
        { at: '2026-12-01 10:00', description: '訂單成立' },
        { at: '2026-12-02 14:30', description: '倉庫揀貨中' },
      ],
      800,
    );
  }

  getPayments(_orderId: number): Observable<Payment[]> {
    return this.reply([{ id: 'P-1', method: 'CARD', amount: 1000 }], 1200);
  }

  getPermissions(): Observable<Permissions> {
    return this.reply({ canEdit: true, canDelete: true, canViewPayments: true }, 200);
  }

  // ---- 下面是「刪除前後」的各種副作用端點 ----
  checkInventory(_id: number) { return this.log('檢查庫存'); }
  removeDiscounts(_id: number) { return this.log('移除折扣'); }
  notifyWarehouse(_id: number) { return this.log('通知倉庫'); }
  refreshSearchIndex() { return this.log('刷新搜尋索引'); }
  writeAuditLog(_id: number) { return this.log('寫入稽核紀錄'); }
  emailAdmins(_id: number) { return this.log('寄信給管理員'); }

  private log(action: string): Observable<void> {
    return this.reply(undefined, 100).pipe(tap(() => console.log(`[backend] ${action}`)));
  }

  private reply<T>(value: T, ms: number): Observable<T> {
    return of(value).pipe(delay(ms));
  }
}
