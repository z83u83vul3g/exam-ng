import { Injectable, inject } from '@angular/core';
import { MockBackend } from '../../shared/mock-backend';
import { Order } from '../../shared/order.models';

/**
 * ✅ API 層：只負責「跟後端溝通」。
 *
 * 沒有商業規則、沒有狀態、沒有副作用編排。後端換 endpoint 時只改這裡，
 * 不會不小心動到折扣規則或刪除流程。
 * （對照文章〈Moving Code Isn't the Same as Refactoring〉：
 *   不是把所有東西塞進一個 2,500 行的 OrderService，而是依職責拆開。）
 */
@Injectable({ providedIn: 'root' })
export class OrderApi {
  private readonly backend = inject(MockBackend);

  getOrder = (id: number) => this.backend.getOrder(id);
  updateOrder = (order: Order) => this.backend.updateOrder(order);
  deleteOrder = (id: number) => this.backend.deleteOrder(id);
  getCustomer = (id: number) => this.backend.getCustomer(id);
  getShippingHistory = (orderId: number) => this.backend.getShippingHistory(orderId);
  getPayments = (orderId: number) => this.backend.getPayments(orderId);
  getPermissions = () => this.backend.getPermissions();
  checkInventory = (id: number) => this.backend.checkInventory(id);
  removeDiscounts = (id: number) => this.backend.removeDiscounts(id);
}
