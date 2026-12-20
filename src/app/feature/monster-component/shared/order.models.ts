// 壞版本（before）與改善版本（after）共用的資料模型，
// 讓兩邊的差異只在「職責怎麼擺」，而不是資料長得不一樣。

export type OrderStatus = 'OPEN' | 'SHIPPED' | 'CANCELLED';

export interface Order {
  id: number;
  customerId: number;
  status: OrderStatus;
  total: number;
  archived: boolean;
}

export interface Customer {
  id: number;
  name: string;
  type: 'VIP' | 'REGULAR';
  orders: number;
  region: 'EU' | 'US' | 'APAC';
  active: boolean;
}

export interface ShippingEvent {
  at: string;
  description: string;
}

export interface Payment {
  id: string;
  method: 'CARD' | 'TRANSFER';
  amount: number;
}

export interface Permissions {
  canEdit: boolean;
  canDelete: boolean;
  canViewPayments: boolean;
}
