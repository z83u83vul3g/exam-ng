import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ProductCard } from './product-card/product-card';
import { ProfileForm } from './profile-form/profile-form';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ProductCard, ProfileForm],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('exam-v20');
}
