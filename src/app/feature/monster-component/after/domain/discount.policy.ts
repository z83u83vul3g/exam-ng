import { Customer } from '../../shared/order.models';

/**
 * ✅ 消除【Smell 2】：商業規則從元件搬到 domain，並且只有一份。
 *
 * - 純函式：不依賴 Angular、不依賴 DI，任何畫面、任何服務都能直接 import。
 * - 規則以「資料表」表達，調整折扣只需要改這張表，不必在 if/else 裡找。
 * - 元件只負責「顯示」折扣，不再「決定」折扣。
 */
interface DiscountRule {
  readonly name: string;
  readonly applies: (c: Customer) => boolean;
  readonly rate: number;
}

/** 依優先順序排列，命中第一條即採用。 */
export const DISCOUNT_RULES: readonly DiscountRule[] = [
  { name: 'VIP', applies: (c) => c.type === 'VIP', rate: 0.2 },
  { name: 'LOYAL', applies: (c) => c.orders > 50, rate: 0.15 },
  { name: 'EU', applies: (c) => c.region === 'EU', rate: 0.12 },
];

export interface DiscountResult {
  readonly rule: string | null;
  readonly amount: number;
}

export function calculateDiscount(customer: Customer, total: number): DiscountResult {
  const rule = DISCOUNT_RULES.find((r) => r.applies(customer));
  return rule ? { rule: rule.name, amount: total * rule.rate } : { rule: null, amount: 0 };
}
