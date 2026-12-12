import { DecimalPipe } from '@angular/common';
import { Component, input, signal } from '@angular/core';
type Product = { name: string; price: number; discount?: number };
@Component({
  selector: 'app-product-card',
  imports: [DecimalPipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  save() {
    return Promise.resolve(true);
  }
  readonly product = input.required<Product>();
  protected side = signal(2);
  protected price = signal(1200);
    protected tw(strings: TemplateStringsArray, ...values: unknown[]): string {
    return strings.reduce((acc, s, i) => {
      const v = values[i];
      if (v === undefined) return acc + s;
      const text = typeof v === 'number' ? v.toLocaleString('zh-TW') : String(v);
      return acc + s + text;
    }, '');
  }
}
