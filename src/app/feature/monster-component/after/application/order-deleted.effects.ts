import { InjectionToken, Injectable, Provider, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MockBackend } from '../../shared/mock-backend';

/**
 * ✅ 消除【Smell 5】：刪除後的副作用不再是一串沒人敢動的呼叫。
 *
 * 每個副作用是一個獨立的類別，寫清楚：為什麼存在、誰負責、何時可以移除。
 * 要新增或移除副作用，只需要改 provideOrderDeletedEffects() 裡的一行，
 * 不用打開刪除流程本身，也不用擔心呼叫順序。
 */
export interface OrderDeletedEffect {
  /** 出錯時方便定位是哪個副作用 */
  readonly name: string;
  run(orderId: number): Promise<void>;
}

export const ORDER_DELETED_EFFECTS = new InjectionToken<OrderDeletedEffect[]>(
  'ORDER_DELETED_EFFECTS',
);

/**
 * 為什麼：法規要求保留刪除紀錄。
 * 負責：Compliance 團隊。移除條件：不可移除。
 */
@Injectable()
class AuditLogEffect implements OrderDeletedEffect {
  readonly name = 'audit-log';
  private readonly backend = inject(MockBackend);
  run = (id: number) => firstValueFrom(this.backend.writeAuditLog(id));
}

/**
 * 為什麼：已刪除的訂單不該再出現在搜尋結果。
 * 負責：Search 團隊。移除條件：搜尋改成監聽後端 CDC 事件之後。
 */
@Injectable()
class SearchIndexEffect implements OrderDeletedEffect {
  readonly name = 'search-index';
  private readonly backend = inject(MockBackend);
  run = () => firstValueFrom(this.backend.refreshSearchIndex());
}

/**
 * 為什麼：倉庫需要取消揀貨。
 * 負責：Operations 團隊。
 */
@Injectable()
class WarehouseNotificationEffect implements OrderDeletedEffect {
  readonly name = 'warehouse';
  private readonly backend = inject(MockBackend);
  run = (id: number) => firstValueFrom(this.backend.notifyWarehouse(id));
}

/**
 * 為什麼：產品團隊追蹤刪除率。
 * 負責：Product Analytics 團隊。
 */
@Injectable()
class AnalyticsEffect implements OrderDeletedEffect {
  readonly name = 'analytics';
  async run(id: number) {
    console.log('[analytics] order_deleted', id);
  }
}

// 「寄信給管理員」：確認已由後端的通知服務取代，所以直接刪除，而不是留著不敢動。
// 刪除決策記在 commit message / ADR 裡，而不是留一行沒人懂的程式碼。

export function provideOrderDeletedEffects(): Provider[] {
  return [AuditLogEffect, SearchIndexEffect, WarehouseNotificationEffect, AnalyticsEffect].map(
    (useClass) => ({ provide: ORDER_DELETED_EFFECTS, useClass, multi: true }),
  );
}
