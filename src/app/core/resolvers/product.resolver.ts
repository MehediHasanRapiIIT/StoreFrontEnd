// product.resolver.ts
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { Observable } from 'rxjs';
import { ProductService, ProductDTO } from '../services/product.service';
import { inject } from '@angular/core';


export const productResolver: ResolveFn<ProductDTO> = (
  route: ActivatedRouteSnapshot
): Observable<ProductDTO> => {
  const productService = inject(ProductService);
  const id = Number(route.paramMap.get('id'));
  return productService.getProductById(id);
};