import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from '././features/auth/login/login.component';
import { RegisterComponent } from '././features/auth/register/register.component';
import { DashboardComponent } from '././features/dashboard/dashboard.component';
import { ProductDetailComponent } from '././features/products/product-detail/product-detail.component';
import { productResolver } from '././core/resolvers/product.resolver';
import { productsResolver } from './core/resolvers/products.resolver';
import { categoriesResolver } from './core/resolvers/categories.resolver';
import { ProductListComponent } from './features/products/product-list/product-list.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },

  // ✅ PROTECTED ROUTES (auth required)
  {
    path: 'dashboard',
    component: DashboardComponent,
    resolve: {
      productsData: productsResolver,
      categories: categoriesResolver
    },
    canActivate: [authGuard]
  },
  {
    path: 'product/:id',
    component: ProductDetailComponent,
    resolve: { product: productResolver },
    canActivate: [authGuard]
  },
  {
    path: 'products',
    component: ProductListComponent,
    canActivate: [authGuard],
    resolve: {
      productsData: productsResolver,
      categories: categoriesResolver
    }
  },

  // ✅ DEFAULT REDIRECT
  {
    path: '',
    redirectTo: 'login',  // CHANGED: Redirect to login first, not dashboard
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'login'
  }
];