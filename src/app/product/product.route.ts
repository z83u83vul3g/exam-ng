import { Routes } from "@angular/router";
import { Product } from "./product";

export const productRoutes: Routes = [
    {
        path: 'products/:slug',
        component: Product,
    }
];
