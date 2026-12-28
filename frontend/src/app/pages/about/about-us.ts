import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WebsitePromo } from '../../components/website-promo/website-promo';

interface AboutImage {
  src: string;
  title: string;
}

@Component({
  selector: 'app-about-us',
  imports: [RouterLink],
  templateUrl: './about-us.html',
  styleUrl: './about-us.css',
})
export class AboutUs {
  readonly stats = [
    { value: '5', label: 'Members', detail: 'A dedicated team handling enquiries, parts, and service.' },
    { value: '25 years', label: 'Field Experience', detail: 'Decades of hands-on work with second-hand appliance spares.' },
    { value: 'LG · Samsung · Whirlpool · IBM · BOSCH · etc.', label: 'Appliance Types', detail: 'Spare parts across major appliance brands and models.' },
  ];

  readonly images: AboutImage[] = [
    { src: 'assets/About us images/shop front image.png', title: 'Universal Aircons — shop front' },
    { src: 'assets/About us images/shop closest front image.png', title: 'Closer view of the shop frontage' },
    { src: 'assets/About us images/shop close closest front image.png', title: 'Close-up of the shop entrance' },
    { src: 'assets/About us images/owner repairing machine.png', title: 'Owner repairing an appliance' },
    { src: "assets/About us images/shop Machine's image - 2.png", title: 'Second-hand appliance machines in the shop (2)' },
    { src: "assets/About us images/shop Machine's image - 3.png", title: 'Second-hand appliance machines in the shop (3)' },
  ];
}
