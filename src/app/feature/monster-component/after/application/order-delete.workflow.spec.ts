import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { OrderApi } from '../data/order.api';
import { ORDER_DELETED_EFFECTS, OrderDeletedEffect } from './order-deleted.effects';
import { OrderDeleteWorkflow } from './order-delete.workflow';

describe('OrderDeleteWorkflow', () => {
  function setup(opts: { inventoryFails?: boolean; effects: OrderDeletedEffect[] }) {
    const api = {
      checkInventory: () => (opts.inventoryFails ? throwError(() => new Error('庫存不足')) : of(void 0)),
      removeDiscounts: () => of(void 0),
      deleteOrder: jasmine.createSpy('deleteOrder').and.returnValue(of(void 0)),
    };
    TestBed.configureTestingModule({
      providers: [
        OrderDeleteWorkflow,
        { provide: OrderApi, useValue: api },
        { provide: ORDER_DELETED_EFFECTS, useValue: opts.effects },
      ],
    });
    return { workflow: TestBed.inject(OrderDeleteWorkflow), api };
  }

  const effect = (name: string, fails = false): OrderDeletedEffect => ({
    name,
    run: () => (fails ? Promise.reject(new Error(name)) : Promise.resolve()),
  });

  it('前置條件失敗時不會刪除，也不會執行副作用', async () => {
    const audit = effect('audit');
    spyOn(audit, 'run').and.callThrough();
    const { workflow, api } = setup({ inventoryFails: true, effects: [audit] });

    expect(await workflow.execute(1)).toEqual({ ok: false, reason: '庫存不足' });
    expect(api.deleteOrder).not.toHaveBeenCalled();
    expect(audit.run).not.toHaveBeenCalled();
  });

  it('某個副作用失敗不會影響其他副作用，且會被回報', async () => {
    const audit = effect('audit');
    spyOn(audit, 'run').and.callThrough();
    const { workflow } = setup({ effects: [effect('search', true), audit] });

    expect(await workflow.execute(1)).toEqual({ ok: true, failedEffects: ['search'] });
    expect(audit.run).toHaveBeenCalledWith(1);
  });
});
