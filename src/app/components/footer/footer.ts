import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteConfigService } from '../../services/site-config.service';
import { ContactInfo, DEFAULT_CONTACT } from '../../models/contact.model';
import { WebsitePromo } from '../website-promo/website-promo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, WebsitePromo],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer implements OnInit {
  private readonly configService = inject(SiteConfigService);
  contact: ContactInfo = DEFAULT_CONTACT;
  readonly year = new Date().getFullYear();

  ngOnInit(): void {
    this.configService.getConfig().subscribe((result) => {
      if (result.contact) this.contact = result.contact;
    });
  }
}
