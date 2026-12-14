import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product',
  imports: [],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class Product {
  private readonly acRoute = inject(ActivatedRoute);
  readonly slug = signal(this.acRoute.snapshot.params['slug']);
  ngOnInit(){
    console.log();
  }


}
