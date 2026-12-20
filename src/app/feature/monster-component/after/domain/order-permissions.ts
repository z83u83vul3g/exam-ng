import { Customer, Order, Permissions } from '../../shared/order.models';
import { OrderUiState } from './order-ui-state';

/**
 * ✅ 消除【Smell 6】：「按鈕能不能出現」的規則集中在這裡，而不是散在樣板裡。
 *
 * Delete 按鈕不見時，只需要看 canDeleteOrder()，
 * 而且這個函式可以直接單元測試，不用 render 任何元件。
 */
export interface OrderActionContext {
  readonly order: Order;
  readonly customer: Customer;
  readonly permissions: Permissions;
  readonly ui: OrderUiState;
}

export function canEditOrder({ order, permissions, ui }: OrderActionContext): boolean {
  return permissions.canEdit && !order.archived && ui.kind === 'viewing';
}

export function canDeleteOrder({ order, customer, permissions, ui }: OrderActionContext): boolean {
  return (
    permissions.canDelete &&
    order.status === 'OPEN' &&
    customer.active &&
    !order.archived &&
    ui.kind === 'viewing'
  );
}
