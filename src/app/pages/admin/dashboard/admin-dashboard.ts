import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { SparePartService } from '../../../services/spare-part.service';
import { ReviewService } from '../../../services/review.service';
import { SiteConfigService } from '../../../services/site-config.service';
import {
  ApplianceCategory,
  CATEGORY_ASSETS,
  CATEGORY_LABELS,
  CategoryInfo,
  SparePart,
} from '../../../models/spare-part.model';
import { Review } from '../../../models/review.model';

interface PartForm {
  name: string;
  description: string;
  applianceCategory: ApplianceCategory;
  compatibleBrand: string;
  compatibleModel: string;
  condition: string;
  availabilityCount: number;
}

const EMPTY_FORM: PartForm = {
  name: '',
  description: '',
  applianceCategory: 'washing-machine',
  compatibleBrand: '',
  compatibleModel: '',
  condition: '',
  availabilityCount: 0,
};

@Component({
  selector: 'app-admin-dashboard',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly sparePartService = inject(SparePartService);
  private readonly reviewService = inject(ReviewService);
  private readonly configService = inject(SiteConfigService);
  private readonly router = inject(Router);

  activeTab: 'parts' | 'form' | 'categories' | 'reviews' = 'parts';
  parts: SparePart[] = [];
  categories: CategoryInfo[] = [];
  reviews: Review[] = [];
  loading = true;
  saving = false;
  error = '';
  success = '';

  editingId: string | null = null;
  editingPart: SparePart | null = null;
  form: PartForm = { ...EMPTY_FORM };
  selectedFiles: File[] = [];
  availabilityDrafts: Record<string, number> = {};
  readonly categoryLabels = CATEGORY_LABELS;
  readonly categoryAssets = CATEGORY_ASSETS;

  ngOnInit(): void {
    this.loadParts();
    this.loadCategories();
  }

  get adminName(): string {
    return this.auth.currentAdmin()?.name || 'Administrator';
  }

  get categoryKeys(): ApplianceCategory[] {
    return ['washing-machine', 'refrigerator', 'ac'];
  }

  categoryLabel(slug: string): string {
    return CATEGORY_LABELS[slug as ApplianceCategory] || slug;
  }

  reviewPartName(review: Review): string {
    const ref = review.sparePartId;
    return ref && typeof ref === 'object' ? ref.name : 'Unknown spare part';
  }

  imageUrl(url?: string): string {
    return this.configService.resolveImage(url);
  }

  onImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    const fallback = this.configService.resolveImage(undefined);
    if (!element.src.endsWith(fallback)) element.src = fallback;
  }

  loadParts(): void {
    this.loading = true;
    this.sparePartService.list({ limit: 50, sort: 'recent' }).subscribe({
      next: (res) => {
        this.parts = res.data || [];
        this.availabilityDrafts = {};
        this.parts.forEach((part) => (this.availabilityDrafts[part._id] = part.availabilityCount));
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load spare parts.';
        this.loading = false;
      },
    });
  }

  loadCategories(): void {
    this.sparePartService.categories().subscribe({
      next: (res) => (this.categories = res.data || []),
      error: () => {},
    });
  }

  loadReviews(): void {
    this.error = '';
    this.reviewService.listAll().subscribe({
      next: (res) => (this.reviews = res.data || []),
      error: () => (this.error = 'Unable to load reviews.'),
    });
  }

  switchTab(tab: 'parts' | 'form' | 'categories' | 'reviews'): void {
    this.activeTab = tab;
    this.error = '';
    this.success = '';
    if (tab === 'parts') this.loadParts();
    if (tab === 'categories') this.loadCategories();
    if (tab === 'reviews') this.loadReviews();
  }

  startCreate(): void {
    this.editingId = null;
    this.editingPart = null;
    this.form = { ...EMPTY_FORM };
    this.selectedFiles = [];
    this.error = '';
    this.success = '';
    this.activeTab = 'form';
  }

  startEdit(part: SparePart): void {
    this.editingId = part._id;
    this.editingPart = part;
    this.form = {
      name: part.name,
      description: part.description,
      applianceCategory: part.applianceCategory,
      compatibleBrand: part.compatibleBrand || '',
      compatibleModel: part.compatibleModel || '',
      condition: part.condition || '',
      availabilityCount: part.availabilityCount,
    };
    this.selectedFiles = [];
    this.error = '';
    this.success = '';
    this.activeTab = 'form';
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const invalid = files.find((file) => !allowed.includes(file.type));
    const tooLarge = files.find((file) => file.size > 5 * 1024 * 1024);

    if (invalid) {
      this.error = 'Only JPG, PNG, WEBP, and GIF images are allowed.';
      input.value = '';
      return;
    }
    if (tooLarge) {
      this.error = 'Each image must be 5 MB or smaller.';
      input.value = '';
      return;
    }
    if (this.selectedFiles.length + files.length > 10) {
      this.error = 'A maximum of 10 images can be uploaded at once.';
      input.value = '';
      return;
    }
    this.error = '';
    this.selectedFiles = [...this.selectedFiles, ...files];
    input.value = '';
  }

  removeSelectedFile(index: number): void {
    this.selectedFiles = this.selectedFiles.filter((_, i) => i !== index);
  }

  savePart(): void {
    this.error = '';
    this.success = '';
    if (this.form.name.trim().length < 2 || this.form.description.trim().length < 5) {
      this.error = 'Enter a name (2+ characters) and description (5+ characters).';
      return;
    }
    if (!Number.isInteger(Number(this.form.availabilityCount)) || Number(this.form.availabilityCount) < 0) {
      this.error = 'Availability count must be a non-negative whole number.';
      return;
    }

    const payload = {
      ...this.form,
      name: this.form.name.trim(),
      description: this.form.description.trim(),
      availabilityCount: Number(this.form.availabilityCount),
      images: this.selectedFiles,
    };

    this.saving = true;
    const request = this.editingId
      ? this.sparePartService.update(this.editingId, payload)
      : this.sparePartService.create(payload);

    request.subscribe({
      next: (res) => {
        this.saving = false;
        this.success = res.message || 'Spare part saved.';
        this.selectedFiles = [];
        if (this.editingId) {
          this.editingPart = res.data;
          this.loadParts();
        } else {
          this.form = { ...EMPTY_FORM };
          this.loadParts();
          this.activeTab = 'parts';
        }
      },
      error: (err) => {
        this.saving = false;
        this.error = err?.error?.message || 'Unable to save spare part.';
      },
    });
  }

  saveAvailability(part: SparePart): void {
    const count = Number(this.availabilityDrafts[part._id]);
    if (!Number.isInteger(count) || count < 0) {
      this.error = 'Availability count must be a non-negative whole number.';
      return;
    }
    this.error = '';
    this.sparePartService.updateAvailability(part._id, count).subscribe({
      next: () => {
        part.availabilityCount = count;
        this.success = 'Availability updated.';
      },
      error: (err) => (this.error = err?.error?.message || 'Unable to update availability.'),
    });
  }

  deleteImage(part: SparePart, imageId?: string): void {
    if (!imageId || !confirm('Remove this image?')) return;
    this.sparePartService.removeImage(part._id, imageId).subscribe({
      next: (res) => {
        part.images = res.data.images;
        if (this.editingPart?._id === part._id) this.editingPart = res.data;
        this.success = 'Image removed.';
      },
      error: (err) => (this.error = err?.error?.message || 'Unable to remove image.'),
    });
  }

  deletePart(part: SparePart): void {
    if (!confirm(`Delete "${part.name}" and all of its images and reviews?`)) return;
    this.sparePartService.delete(part._id).subscribe({
      next: () => {
        this.success = 'Spare part deleted.';
        if (this.editingId === part._id) {
          this.editingId = null;
          this.editingPart = null;
          this.form = { ...EMPTY_FORM };
        }
        this.loadParts();
      },
      error: (err) => (this.error = err?.error?.message || 'Unable to delete spare part.'),
    });
  }

  updateReviewStatus(review: Review, status: Review['status']): void {
    this.reviewService.moderate(review._id, status).subscribe({
      next: (res) => {
        review.status = res.data.status;
        this.success = 'Review status updated.';
      },
      error: (err) => (this.error = err?.error?.message || 'Unable to moderate review.'),
    });
  }

  deleteReview(review: Review): void {
    if (!confirm('Delete this review permanently?')) return;
    this.reviewService.delete(review._id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter((item) => item._id !== review._id);
        this.success = 'Review deleted.';
      },
      error: (err) => (this.error = err?.error?.message || 'Unable to delete review.'),
    });
  }

  logout(): void {
    this.auth.logout().subscribe();
    this.router.navigate(['/admin/login']);
  }
}
