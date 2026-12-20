import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OrderUiState } from '../domain/order-ui-state';

/**
 * ✅ 消除【Smell 6】：樣板保持「無聊」。
 *
 * 按鈕要不要出現，只看 canEdit() / canDelete()；
 * 規則本身在 domain/order-permissions.ts。
 * 「樣板說明發生什麼事（what），domain 說明為什麼（why）」。
 *
 * 用 @switch 對 state.kind 分支：每個狀態只會渲染一種畫面，
 * 不會再出現「saving 中 dialog 還開著」的情況。
 */
@Component({
  selector: 'app-order-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (state().kind) {
      @case ('viewing') {
        @if (canEdit()) {
          <button (click)="edit.emit()">編輯</button>
        }
        @if (canDelete()) {
          <button (click)="requestDelete.emit()">刪除</button>
        }
      }
      @case ('editing') {
        <button (click)="save.emit()">儲存</button>
        <button (click)="cancel.emit()">取消</button>
      }
      @case ('saving') {
        <p>儲存中…</p>
      }
      @case ('confirmingDelete') {
        <div class="dialog">
          確定刪除？
          <button (click)="confirmDelete.emit()">確定</button>
          <button (click)="cancel.emit()">取消</button>
        </div>
      }
      @case ('deleting') {
        <p>刪除中…</p>
      }
      @case ('deleted') {
        <p>✅ 訂單已刪除</p>
      }
    }
  `,
})
export class OrderActions {
  readonly state = input.required<OrderUiState>();
  readonly canEdit = input(false);
  readonly canDelete = input(false);

  readonly edit = output();
  readonly save = output();
  readonly cancel = output();
  readonly requestDelete = output();
  readonly confirmDelete = output();
}
