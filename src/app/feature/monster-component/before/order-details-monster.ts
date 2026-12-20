/* eslint-disable */
/**
 * ❌ 壞味道示範：The Untouchable Component
 *
 * 這支元件「每一行在當初都很合理」，但累積起來，就是文章描述的那種
 * 沒人敢碰的元件。每個壞味道都用 【Smell N】 標出，對應 README.md 的說明。
 *
 * 備註：專案是 zoneless，所以這裡的狀態用 signal 寫才會正確渲染。
 * 這也正好說明一件事：換成 signal 不會讓設計自動變好，
 * 12 個 boolean signal 一樣是 12 個 boolean。
 */
import { Component, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MockBackend } from '../shared/mock-backend';
import { Customer, Order, Payment, Permissions, ShippingEvent } from '../shared/order.models';

@Component({
  selector: 'app-order-details-monster',
  imports: [CurrencyPipe],
  template: `
    <h2>❌ Before：Monster Component</h2>

    <!-- 【Smell 6】樣板巢狀條件：商業規則藏在 @if 裡 -->
    @if (!loading()) {
      @if (order()) {
        @if (customer()) {
          <section>
            <h3>{{ customer()!.name }}</h3>
            <p>Total: {{ order()!.total | currency }}</p>
            <p>Discount: {{ discount() | currency }}</p>

            @if (editing()) {
              <input type="number" [value]="order()!.total" (input)="onTotalInput($event)" />
            }
          </section>

          @if (showHistory()) {
            <section>
              <h4>出貨紀錄</h4>
              <ul>
                @for (e of shippingHistory(); track e.at) {
                  <li>{{ e.at }} — {{ e.description }}</li>
                }
              </ul>
            </section>
          }

          @if (permissions()?.canViewPayments) {
            @if (showInvoice()) {
              <section>
                <h4>付款明細</h4>
                @for (p of payments(); track p.id) {
                  <p>{{ p.method }}: {{ p.amount | currency }}</p>
                }
              </section>
            }
          }

          <!-- 【Smell 6】按鈕顯示規則散落在樣板裡：Delete 按鈕不見時，要從這裡開始查 -->
          @if (!loading() && permissions()?.canEdit && !isArchived() && !saving() && !deleting()) {
            <button (click)="editing() ? saveOrder() : editing.set(true)">
              {{ editing() ? '儲存' : '編輯' }}
            </button>
          }
          @if (
            !loading() &&
            permissions()?.canDelete &&
            order()!.status === 'OPEN' &&
            customer()!.active &&
            !isArchived() &&
            !saving() &&
            !editing()
          ) {
            <button (click)="showDialog.set(true)">刪除</button>
          }

          @if (showDialog()) {
            <div class="dialog">
              確定刪除？
              <button (click)="deleteOrder(order()!.id)" [disabled]="deleting()">確定</button>
              <button (click)="showDialog.set(false)">取消</button>
            </div>
          }
          @if (showWarning()) {
            <p class="warning">⚠ 這張訂單已經封存</p>
          }
        }
      }
    } @else {
      <p>Loading...（要等所有 API 都回來才會顯示任何東西）</p>
    }
  `,
})
export class OrderDetailsMonster implements OnInit {
  // 【Smell 4】Boolean 爆炸：狀態散落在一堆旗標裡，
  // loading + editing、saving + showDialog 這類「不可能的組合」都可能同時為 true
  loading = signal(false);
  editing = signal(false);
  saving = signal(false);
  deleting = signal(false);
  showDialog = signal(false);
  showHistory = signal(true);
  showInvoice = signal(true);
  hasPermission = signal(false);
  isArchived = signal(false);
  isDirty = signal(false);
  canSubmit = signal(false);
  showWarning = signal(false);

  order = signal<Order | undefined>(undefined);
  customer = signal<Customer | undefined>(undefined);
  shippingHistory = signal<ShippingEvent[]>([]);
  payments = signal<Payment[]>([]);
  permissions = signal<Permissions | undefined>(undefined);
  discount = signal(0);

  private pending = 0;

  constructor(
    private backend: MockBackend,
    private route: ActivatedRoute,
  ) {}

  // 【Smell 1】元件變成迷你應用程式：一次負責所有跟訂單有關的資料
  // 【Smell 3】Subscription 墳場：每個 subscribe 各自改不同屬性，資料流靠人腦追
  ngOnInit() {
    this.loading.set(true);
    this.route.queryParams.subscribe(() => {
      this.loadOrder();
    });
    this.loadPermissions();
    this.loadShipping();
    this.loadPayments();
  }

  loadOrder() {
    this.track();
    this.backend.getOrder(101).subscribe((order) => {
      this.order.set(order);
      this.isArchived.set(order.archived);
      this.showWarning.set(order.archived);
      // 這個 subscribe 裡又觸發另一支 API（巢狀 subscribe）
      this.backend.getCustomer(order.customerId).subscribe((customer) => {
        this.customer.set(customer);
        this.calculateDiscount();
        this.done();
      });
    });
  }

  loadPermissions() {
    this.track();
    this.backend.getPermissions().subscribe((p) => {
      this.permissions.set(p);
      this.hasPermission.set(p.canEdit); // 跟 permissions 重複的狀態，兩者可能不同步
      this.done();
    });
  }

  loadShipping() {
    this.track();
    this.backend.getShippingHistory(101).subscribe((h) => {
      this.shippingHistory.set(h);
      this.done();
    });
  }

  loadPayments() {
    this.track();
    this.backend.getPayments(101).subscribe((p) => {
      this.payments.set(p);
      this.done();
    });
  }

  // 【Smell 2】元件定義商業規則：而且這段已經被複製到其他三個畫面了。
  // 哪天 VIP 從 20% 改成 18%，只要漏改一份，不同畫面就會算出不同折扣。
  calculateDiscount() {
    const customer = this.customer()!;
    const total = this.order()!.total;
    let discount = 0;
    if (customer.type === 'VIP') {
      discount = total * 0.2;
    } else if (customer.orders > 50) {
      discount = total * 0.15;
    } else if (customer.region === 'EU') {
      discount = total * 0.12;
    }
    this.discount.set(discount);
  }

  onTotalInput(event: Event) {
    const total = Number((event.target as HTMLInputElement).value);
    this.order.update((o) => ({ ...o!, total }));
    this.isDirty.set(true);
    this.canSubmit.set(this.isDirty() && !this.saving());
    this.calculateDiscount();
  }

  saveOrder() {
    // 【Smell 4】又一組 boolean 判斷：「這個元件現在到底在哪個狀態？」
    if (!this.loading() && this.editing() && !this.saving() && this.hasPermission() && !this.isArchived()) {
      this.saving.set(true);
      this.backend.updateOrder(this.order()!).subscribe(() => {
        this.saving.set(false);
        this.editing.set(false);
        this.isDirty.set(false);
      });
    }
  }

  // 【Smell 5】副作用堆積：沒人知道哪些步驟還需要、順序能不能換、失敗了怎麼辦。
  // 每一行都是 fire-and-forget，任何一步失敗都不會被發現。
  deleteOrder(id: number) {
    this.deleting.set(true);
    this.backend.checkInventory(id).subscribe();
    this.backend.removeDiscounts(id).subscribe();
    this.backend.notifyWarehouse(id).subscribe(); // 倉庫還有在用這個通知嗎？沒人知道
    this.backend.refreshSearchIndex().subscribe();
    this.backend.writeAuditLog(id).subscribe();
    console.log('[analytics] order_deleted', id);
    this.backend.emailAdmins(id).subscribe(); // 這個是不是已經被別的服務取代了？

    // 【Smell 7】「暫時」的程式碼：沒人記得是哪一次 migration
    // TODO Remove after migration
    if (location.hostname === 'localhost') {
      console.log('legacy delete path');
    }

    this.backend.deleteOrder(id).subscribe(() => {
      this.deleting.set(false);
      this.showDialog.set(false);
      this.order.set(undefined);
    });
  }

  private track() {
    this.pending++;
  }

  private done() {
    if (--this.pending === 0) this.loading.set(false);
  }
}
