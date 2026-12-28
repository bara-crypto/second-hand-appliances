import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Loading } from '../../components/loading/loading';
import { SparePartService } from '../../services/spare-part.service';
import { ReviewService } from '../../services/review.service';
import { SiteConfigService } from '../../services/site-config.service';
import { CATEGORY_LABELS, SparePart } from '../../models/spare-part.model';
import { Review } from '../../models/review.model';
import { ContactInfo, DEFAULT_CONTACT } from '../../models/contact.model';

@Component({
  selector: 'app-spare-part-details',
  imports: [FormsModule, RouterLink, Loading],
  templateUrl: './spare-part-details.html',
  styleUrl: './spare-part-details.css',
})
export class SparePartDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly sparePartService = inject(SparePartService);
  private readonly reviewService = inject(ReviewService);
  private readonly configService = inject(SiteConfigService);

  part: SparePart | null = null;
  contact: ContactInfo = DEFAULT_CONTACT;
  reviews: Review[] = [];
  averageRating: number | null = null;
  selectedImage = '';
  loading = true;
  error = '';

  reviewName = '';
  reviewRating = 5;
  reviewComment = '';
  reviewSubmitting = false;
  reviewError = '';
  reviewSuccess = '';

  ngOnInit(): void {
    this.configService.getConfig().subscribe((result) => {
      if (result.contact) this.contact = result.contact;
    });

    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) this.loadPart(id);
    });
  }

  get categoryLabel(): string {
    return this.part ? (CATEGORY_LABELS[this.part.applianceCategory] || this.part.applianceCategory) : '';
  }

  get availabilityText(): string {
    if (!this.part) return '';
    if (this.part.availabilityCount <= 0) return 'Currently Out of Stock';
    return `Available: ${this.part.availabilityCount} ${this.part.availabilityCount === 1 ? 'unit' : 'units'}`;
  }

  get isAvailable(): boolean {
    return !!this.part && this.part.availabilityCount > 0;
  }

  get enquiryMailto(): string {
    if (!this.part) return `mailto:${this.contact.email}`;
    const subject = encodeURIComponent(`Enquiry about ${this.part.name}`);
    const body = encodeURIComponent(
      `Hello, I would like to enquire about the availability and compatibility of "${this.part.name}".\nMy appliance model: `
    );
    return `mailto:${this.contact.email}?subject=${subject}&body=${body}`;
  }

  imageUrl(url?: string): string {
    return this.configService.resolveImage(url);
  }

  onImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    const fallback = this.configService.resolveImage(undefined);
    if (!element.src.endsWith(fallback)) element.src = fallback;
  }

  submitReview(): void {
    this.reviewError = '';
    this.reviewSuccess = '';
    if (this.reviewName.trim().length < 2) {
      this.reviewError = 'Please enter your name (at least 2 characters).';
      return;
    }
    if (this.reviewComment.trim().length < 3) {
      this.reviewError = 'Please write a short review (at least 3 characters).';
      return;
    }
    if (!this.part) return;

    this.reviewSubmitting = true;
    this.reviewService
      .submit(this.part._id, {
        customerName: this.reviewName.trim(),
        rating: Number(this.reviewRating),
        comment: this.reviewComment.trim(),
      })
      .subscribe({
        next: () => {
          this.reviewSubmitting = false;
          this.reviewSuccess = 'Thank you! Your review has been submitted and is now visible.';
          this.reviewName = '';
          this.reviewComment = '';
          this.reviewRating = 5;
          this.loadReviews(this.part!._id);
        },
        error: (err) => {
          this.reviewSubmitting = false;
          this.reviewError = err?.error?.message || 'Unable to submit your review. Please try again.';
        },
      });
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  stars(rating: number): number[] {
    return Array.from({ length: Math.min(5, Math.max(0, rating)) }, (_, i) => i);
  }

  private loadPart(id: string): void {
    this.loading = true;
    this.error = '';
    this.part = null;
    this.reviews = [];
    this.sparePartService.getById(id).subscribe({
      next: (response) => {
        this.part = response.data;
        this.selectedImage = this.imageUrl(this.part.images?.[0]?.url);
        this.loadReviews(this.part._id);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.status === 404
          ? 'This spare part could not be found. It may have been removed.'
          : 'Unable to load spare part details. Please try again later.';
        this.loading = false;
      },
    });
  }

  private loadReviews(sparePartId: string): void {
    this.reviewService.getForSparePart(sparePartId).subscribe({
      next: (response) => {
        this.reviews = response.data || [];
        this.averageRating = response.stats?.averageRating ?? null;
      },
      error: () => {},
    });
  }
}
