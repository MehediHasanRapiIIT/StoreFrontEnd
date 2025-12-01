import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductService, PaginatedResponse, ProductDTO } from '../services/product.service';

export const productsResolver: ResolveFn<PaginatedResponse<ProductDTO>> = (
  route,
  state
): Observable<PaginatedResponse<ProductDTO>> => {
  const productService = inject(ProductService);
  console.log('🔄 Products resolver executing');
  return productService.getAllProducts(0, 10);
};