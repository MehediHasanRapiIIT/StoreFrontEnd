import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ProductService, ProductDTO, PaginatedResponse } from '../../../core/services/product.service';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LoadingComponent],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: ProductDTO[] = [];
  categories: string[] = [];
  selectedCategory = '';
  currentPage = 0;
  totalPages = 1;
  isLastPage = false;
  pageSize = 12;
  loading = false; // No initial loading needed!
  error = '';
  showModal = false;
  editingProduct: ProductDTO | null = null;
  formData = {
    title: '',
    price: 0,
    category: '',
    description: '',
    image: ''
  };
  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    console.log('📦 Product list initialized');
    
    // Get resolved data - this will ALWAYS be available
    this.route.data.pipe(takeUntil(this.destroy$)).subscribe(data => {
      console.log('✅ Resolved data received:', data);
      
      // Set categories from resolver
      if (data['categories']) {
        this.categories = data['categories'];
        console.log('📂 Categories loaded:', this.categories);
      }
      
      // Set products from resolver
      if (data['productsData']) {
        const response: PaginatedResponse<ProductDTO> = data['productsData'];
        this.products = response.content;
        this.totalPages = response.totalPages;
        this.isLastPage = response.isLast;
        this.currentPage = response.pageNumber;
        console.log('✅ Products loaded:', this.products.length);
      }
    });
  }

  loadProducts() {
    console.log('📦 Loading products - page:', this.currentPage);
    this.loading = true;
    this.error = '';

    const observable = this.selectedCategory
      ? this.productService.getProductsByCategory(this.selectedCategory, this.currentPage, this.pageSize)
      : this.productService.getAllProducts(this.currentPage, this.pageSize);

    observable.pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('✅ Products loaded:', response.content.length);
        this.products = response.content;
        this.totalPages = response.totalPages;
        this.isLastPage = response.isLast;
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Failed to load products:', err);
        this.error = 'Failed to load products. Please try again.';
        this.loading = false;
      }
    });
  }

  filterByCategory() {
    console.log('🔍 Filtering by category:', this.selectedCategory);
    this.currentPage = 0;
    this.loadProducts();
  }

  nextPage() {
    if (!this.isLastPage) {
      this.currentPage++;
      console.log('➡️ Going to page:', this.currentPage + 1);
      this.loadProducts();
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      console.log('⬅️ Going to page:', this.currentPage + 1);
      this.loadProducts();
    }
  }

  openAddModal() {
    this.editingProduct = null;
    this.formData = { title: '', price: 0, category: '', description: '', image: '' };
    this.showModal = true;
  }

  editProduct(product: ProductDTO) {
    this.editingProduct = product;
    this.formData = {
      title: product.title,
      price: product.price,
      category: product.category,
      description: product.description,
      image: product.image
    };
    this.showModal = true;
  }

  saveProduct() {
    if (!this.formData.title || !this.formData.category || !this.formData.description || !this.formData.image) {
      this.error = 'Please fill all fields';
      return;
    }

    if (this.editingProduct) {

     // UPDATE EXISTING PRODUCT
      this.productService.updateProduct(this.editingProduct.id, this.formData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (updatedProduct) => {
            console.log('✅ Product updated:', updatedProduct);
            
            //UPDATE THE PRODUCT IN THE LOCAL ARRAY
            const index = this.products.findIndex(p => p.id === this.editingProduct!.id);
            if (index !== -1) {
              this.products[index] = {
                ...this.products[index],
                ...this.formData
              };
            }
            
            this.showModal = false;
            this.editingProduct = null;
            this.error = '';
          },
          error: (err) => {
            console.error('❌ Failed to update product:', err);
            this.error = 'Failed to update product';
          }
        }); 
    } else {

      this.productService.addProduct(this.formData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (newProduct) => {
            console.log('✅ Product added:', newProduct);
            
            //ADD THE NEW PRODUCT TO THE LOCAL ARRAY
            // FakeStore API returns a mock ID, so we'll use a timestamp-based ID
            const productToAdd: ProductDTO = {
              id: Date.now(), // Temporary unique ID
              ...this.formData,
              rating: null
            };
            
            // Add to beginning of array
            this.products.unshift(productToAdd);
            
            // If we exceed page size, remove the last item
            if (this.products.length > this.pageSize) {
              this.products.pop();
            }
            
            this.showModal = false;
            this.error = '';
          },
          error: (err) => {
            console.error('❌ Failed to add product:', err);
            this.error = 'Failed to add product';
          }
        });
    }
  }


deleteProduct(id: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            console.log('Product deleted');
            
            //REMOVE THE PRODUCT FROM THE LOCAL ARRAY
            this.products = this.products.filter(p => p.id !== id);
            
            // If page is empty and not the first page, go back one page
            if (this.products.length === 0 && this.currentPage > 0) {
              this.currentPage--;
              this.loadProducts();
            }
          },
          error: (err) => {
            console.error('❌ Failed to delete product:', err);
            this.error = 'Failed to delete product';
          }
        });
    }
  }


  closeModal() {
    this.showModal = false;
    this.error = '';
  }

  ngOnDestroy() {
    console.log('🗑️ Product list destroyed');
    this.destroy$.next();
    this.destroy$.complete();
  }
}