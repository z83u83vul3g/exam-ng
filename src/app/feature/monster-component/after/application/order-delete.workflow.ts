import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { OrderApi } from '../data/order.api';
import { ORDER_DELETED_EFFECTS } from './order-deleted.effects';

export type DeleteResult =
  | { readonly ok: true; readonly failedEffects: readonly string[] }
  | { readonly ok: false; readonly reason: string };

/**
 * ✅ 消除【Smell 5】：刪除流程的「順序」與「失敗處理」變得明確。
 *
 * 1. 前置條件（必須成功，否則不刪）：檢查庫存、移除折扣
 * 2. 刪除本身
 * 3. 刪除後的副作用（彼此獨立、互不阻擋；失敗會被回報，而不是被吞掉）
 *
 * 對照壞版本：原本 9 行 fire-and-forget，沒人知道哪行能刪、順序能不能換。
 */
@Injectable()
export class OrderDeleteWorkflow {
  private readonly api = inject(OrderApi);
  private readonly effects = inject(ORDER_DELETED_EFFECTS);

  async execute(orderId: number): Promise<DeleteResult> {
    try {
      // 1. 前置條件：依序執行，任何一步失敗就中止
      await firstValueFrom(this.api.checkInventory(orderId));
      await firstValueFrom(this.api.removeDiscounts(orderId));

      // 2. 刪除
      await firstValueFrom(this.api.deleteOrder(orderId));
    } catch (e) {
      return { ok: false, reason: e instanceof Error ? e.message : String(e) };
    }

    // 3. 刪除後副作用：並行、各自失敗不影響其他
    const results = await Promise.allSettled(this.effects.map((fx) => fx.run(orderId)));
    const failedEffects = this.effects
      .filter((_, i) => results[i].status === 'rejected')
      .map((fx) => fx.name);

    return { ok: true, failedEffects };
  }
}
