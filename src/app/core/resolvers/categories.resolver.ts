// src/app/core/resolvers/categories.resolver.ts
import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ProductService } from '../services/product.service';

export const categoriesResolver: ResolveFn<string[]> = (
  route,
  state
): Observable<string[]> => {
  const productService = inject(ProductService);
  console.log('🔄 Categories resolver executing');
  
  return productService.getAllCategories().pipe(
    catchError(() => {
      console.log('⚠️ Categories failed, using defaults');
      return of(['electronics', 'jewelery', "men's clothing", "women's clothing"]);
    })
  );
};