import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SearchBar } from '../../components/search-bar/search-bar';
import { SparePartCard } from '../../components/spare-part-card/spare-part-card';
import { Loading } from '../../components/loading/loading';
import { SparePartService } from '../../services/spare-part.service';
import { Pagination, SparePart } from '../../models/spare-part.model';

@Component({
  selector: 'app-search-page',
  imports: [FormsModule, SearchBar, SparePartCard, Loading, RouterLink],
  templateUrl: './search-page.html',
  styleUrl: './search-page.css',
})
export class SearchPage implements OnInit {
  private readonly service = inject(SparePartService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  q = '';
  category = 'all';
  availability = 'all';
  condition = 'all';
  brand = 'all';
  sort = 'recent';
  page = 1;
  readonly limit = 12;

  parts: SparePart[] = [];
  brands: string[] = [];
  pagination: Pagination = { total: 0, page: 1, limit: 12, pages: 0 };
  loading = true;
  error = '';

  ngOnInit(): void {
    this.service.brands().subscribe({
      next: (res) => (this.brands = res.data || []),
      error: () => {},
    });

    this.route.queryParamMap.subscribe((params) => {
      this.q = params.get('q') || '';
      this.category = params.get('category') || 'all';
      this.availability = params.get('availability') || 'all';
      this.condition = params.get('condition') || 'all';
      this.brand = params.get('brand') || 'all';
      this.sort = params.get('sort') || 'recent';
      this.page = Math.max(1, Number(params.get('page')) || 1);
      this.load();
    });
  }

  onSearch(term: string): void {
    this.q = term;
    this.page = 1;
    this.syncUrl();
  }

  clearSearch(): void {
    this.q = '';
    this.category = 'all';
    this.availability = 'all';
    this.condition = 'all';
    this.brand = 'all';
    this.sort = 'recent';
    this.page = 1;
    this.syncUrl();
  }

  onFilterChange(): void {
    this.page = 1;
    this.syncUrl();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.pagination.pages || page === this.page) return;
    this.page = page;
    this.syncUrl();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get pages(): number[] {
    return Array.from({ length: this.pagination.pages }, (_, index) => index + 1);
  }

  private syncUrl(): void {
    const queryParams: Record<string, string | number> = {};
    if (this.q) queryParams['q'] = this.q;
    if (this.category !== 'all') queryParams['category'] = this.category;
    if (this.availability !== 'all') queryParams['availability'] = this.availability;
    if (this.condition !== 'all') queryParams['condition'] = this.condition;
    if (this.brand !== 'all') queryParams['brand'] = this.brand;
    if (this.sort !== 'recent') queryParams['sort'] = this.sort;
    if (this.page > 1) queryParams['page'] = this.page;
    this.router.navigate(['/search'], { queryParams, replaceUrl: true });
  }

  private load(): void {
    this.loading = true;
    this.error = '';
    this.service
      .list({
        q: this.q,
        category: this.category,
        availability: this.availability,
        condition: this.condition,
        brand: this.brand,
        sort: this.sort,
        page: this.page,
        limit: this.limit,
      })
      .subscribe({
        next: (response) => {
          this.parts = response.data || [];
          this.pagination = response.pagination;
          this.loading = false;
        },
        error: () => {
          this.error = 'Unable to load spare parts. Please check your connection and try again.';
          this.parts = [];
          this.loading = false;
        },
      });
  }
}
