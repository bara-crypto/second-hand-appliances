import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SearchBar } from '../../components/search-bar/search-bar';
import { SparePartCard } from '../../components/spare-part-card/spare-part-card';
import { Loading } from '../../components/loading/loading';
import { SparePartService } from '../../services/spare-part.service';
import { SiteConfigService } from '../../services/site-config.service';
import { CategoryInfo, CATEGORY_ASSETS, CATEGORY_LABELS, SparePart } from '../../models/spare-part.model';
import { ContactInfo, DEFAULT_CONTACT } from '../../models/contact.model';

const FALLBACK_CATEGORIES: CategoryInfo[] = (
  Object.keys(CATEGORY_LABELS) as Array<keyof typeof CATEGORY_LABELS>
).map((slug) => ({
  slug,
  label: `${CATEGORY_LABELS[slug]} Spare Parts`,
  shortLabel: CATEGORY_LABELS[slug],
  image: CATEGORY_ASSETS[slug],
  count: 0,
  availableCount: 0,
}));

@Component({
  selector: 'app-landing-page',
  imports: [RouterLink, SearchBar, SparePartCard, Loading],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage implements OnInit {
  private readonly sparePartService = inject(SparePartService);
  private readonly configService = inject(SiteConfigService);
  private readonly router = inject(Router);

  categories: CategoryInfo[] = FALLBACK_CATEGORIES;
  featuredParts: SparePart[] = [];
  contact: ContactInfo = DEFAULT_CONTACT;
  loading = true;
  error = '';

  ngOnInit(): void {
    this.configService.getConfig().subscribe((result) => {
      if (result.contact) this.contact = result.contact;
    });

    this.sparePartService.categories().subscribe({
      next: (response) => {
        this.categories = FALLBACK_CATEGORIES.map((fallback) => {
          const live = response.data.find((item) => item.slug === fallback.slug);
          return live ? { ...fallback, count: live.count, availableCount: live.availableCount } : fallback;
        });
      },
      error: () => {},
    });

    this.sparePartService.list({ limit: 8, sort: 'availability-desc' }).subscribe({
      next: (response) => {
        this.featuredParts = response.data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load spare parts right now. Please try again later.';
        this.loading = false;
      },
    });
  }

  onSearch(term: string): void {
    this.router.navigate(['/search'], term ? { queryParams: { q: term } } : {});
  }

  categoryImage(category: CategoryInfo): string {
    return this.configService.resolveImage(category.image);
  }

  onImageError(event: Event, category: CategoryInfo): void {
    const element = event.target as HTMLImageElement;
    if (!element.src.includes('Top-Loading-Washing-Machine-2.png')) {
      element.src = this.configService.resolveImage(CATEGORY_ASSETS[category.slug]);
    }
  }
}
