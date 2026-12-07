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
  protected tw(content: TemplateStringsArray, ...args: any[]){
    // content 由 args 隔開
    return `NT$ ${args[0]} / 件`
  }
}
