import { Customer } from '../../shared/order.models';
import { calculateDiscount } from './discount.policy';

// 規則是純函式，測試不需要 TestBed、不需要 mock，也不會因為元件重構而壞掉。
describe('calculateDiscount', () => {
  const base: Customer = {
    id: 1,
    name: 'x',
    type: 'REGULAR',
    orders: 0,
    region: 'US',
    active: true,
  };

  it('VIP 享 20%，且優先於其他規則', () => {
    const c = { ...base, type: 'VIP' as const, orders: 99, region: 'EU' as const };
    expect(calculateDiscount(c, 1000)).toEqual({ rule: 'VIP', amount: 200 });
  });

  it('訂單數超過 50 享 15%', () => {
    expect(calculateDiscount({ ...base, orders: 51 }, 1000)).toEqual({ rule: 'LOYAL', amount: 150 });
  });

  it('EU 地區享 12%', () => {
    expect(calculateDiscount({ ...base, region: 'EU' }, 1000)).toEqual({ rule: 'EU', amount: 120 });
  });

  it('都不符合則沒有折扣', () => {
    expect(calculateDiscount(base, 1000)).toEqual({ rule: null, amount: 0 });
  });
});
