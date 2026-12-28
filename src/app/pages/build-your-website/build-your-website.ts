import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-build-your-website',
  imports: [RouterLink],
  templateUrl: './build-your-website.html',
  styleUrl: './build-your-website.css',
})
export class BuildYourWebsite {
  readonly builtSiteUrl = '/';

  readonly linkedinUrl = 'https://www.linkedin.com/in/sanjaybalusd';
  readonly email = 'balac6796@gmail.com';
  readonly phone = '+91 9894138765';
  readonly phoneHref = 'tel:+919894138765';
}
