import { OrderActionContext, canDeleteOrder, canEditOrder } from './order-permissions';

describe('order permissions', () => {
  const ctx: OrderActionContext = {
    order: { id: 1, customerId: 1, status: 'OPEN', total: 100, archived: false },
    customer: { id: 1, name: 'x', type: 'REGULAR', orders: 0, region: 'US', active: true },
    permissions: { canEdit: true, canDelete: true, canViewPayments: true },
    ui: { kind: 'viewing' },
  };

  it('一般情況可以編輯和刪除', () => {
    expect(canEditOrder(ctx)).toBeTrue();
    expect(canDeleteOrder(ctx)).toBeTrue();
  });

  it('已出貨的訂單不能刪除', () => {
    expect(canDeleteOrder({ ...ctx, order: { ...ctx.order, status: 'SHIPPED' } })).toBeFalse();
  });

  it('客戶停用時不能刪除', () => {
    expect(canDeleteOrder({ ...ctx, customer: { ...ctx.customer, active: false } })).toBeFalse();
  });

  it('封存的訂單不能編輯也不能刪除', () => {
    const archived = { ...ctx, order: { ...ctx.order, archived: true } };
    expect(canEditOrder(archived)).toBeFalse();
    expect(canDeleteOrder(archived)).toBeFalse();
  });

  it('不在 viewing 狀態時兩個動作都不可用', () => {
    const editing = { ...ctx, ui: { kind: 'editing', draftTotal: 1 } as const };
    expect(canEditOrder(editing)).toBeFalse();
    expect(canDeleteOrder(editing)).toBeFalse();
  });
});
