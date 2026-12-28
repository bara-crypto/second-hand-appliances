import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SparePart, CATEGORY_LABELS } from '../../models/spare-part.model';
import { SiteConfigService } from '../../services/site-config.service';

@Component({
  selector: 'app-spare-part-card',
  imports: [RouterLink],
  templateUrl: './spare-part-card.html',
  styleUrl: './spare-part-card.css',
})
export class SparePartCard {
  @Input({ required: true }) part!: SparePart;
  private readonly config = inject(SiteConfigService);

  get categoryLabel(): string {
    return CATEGORY_LABELS[this.part.applianceCategory] || this.part.applianceCategory;
  }

  get imageUrl(): string {
    return this.config.resolveImage(this.part.images?.[0]?.url);
  }

  get isAvailable(): boolean {
    return this.part.availabilityCount > 0;
  }

  get availabilityText(): string {
    if (!this.isAvailable) return 'Currently Out of Stock';
    return `Available: ${this.part.availabilityCount} ${this.part.availabilityCount === 1 ? 'unit' : 'units'}`;
  }

  onImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    if (!element.src.endsWith(this.config.resolveImage(undefined))) {
      element.src = this.config.resolveImage(undefined);
    }
  }
}
