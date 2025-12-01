import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { ProductService, ProductDTO } from '../../../core/services/product.service';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingComponent],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: ProductDTO | null = null;
  loading: boolean = false;
  error = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    // Get resolved data - this ALWAYS updates on route change
    this.route.data.subscribe(data => {
      this.product = data['product'];
    });
  }

  hasRating(): boolean {
    return !!(this.product?.rating && 
              this.product.rating.rate != null && 
              this.product.rating.count != null);
  }
}