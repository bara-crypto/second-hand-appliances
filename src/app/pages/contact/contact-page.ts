import { Component, inject, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteConfigService } from '../../services/site-config.service';
import { ContactInfo, DEFAULT_CONTACT } from '../../models/contact.model';

@Component({
  selector: 'app-contact-page',
  imports: [RouterLink],
  templateUrl: './contact-page.html',
  styleUrl: './contact-page.css',
})
export class ContactPage implements OnInit {
  private readonly configService = inject(SiteConfigService);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);

  contact: ContactInfo = DEFAULT_CONTACT;
  mapUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(DEFAULT_CONTACT.mapEmbedUrl);
  enquiryPart = '';

  ngOnInit(): void {
    this.configService.getConfig().subscribe((result) => {
      if (result.contact) {
        this.contact = result.contact;
        this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(result.contact.mapEmbedUrl);
      }
    });
    this.route.queryParamMap.subscribe((params) => {
      this.enquiryPart = params.get('part') || '';
    });
  }

  get enquiryMailto(): string {
    if (!this.enquiryPart) return `mailto:${this.contact.email}`;
    const subject = encodeURIComponent(`Enquiry about ${this.enquiryPart}`);
    return `mailto:${this.contact.email}?subject=${subject}`;
  }
}
