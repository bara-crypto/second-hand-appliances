import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DotLottieComponent } from 'ngx-lottie/dotlottie-web';

@Component({
  selector: 'app-build-your-website',
  imports: [RouterLink, DotLottieComponent],
  templateUrl: './build-your-website.html',
  styleUrl: './build-your-website.css',
})
export class BuildYourWebsite {
  readonly animationSrc = 'assets/About Developer/Website Design Animation.lottie';

  readonly builtSiteUrl = '/';

  readonly linkedinUrl = 'https://www.linkedin.com/in/sanjaybalusd';
  readonly email = 'balac6796@gmail.com';
  readonly phone = '+91 9894138765';
  readonly phoneHref = 'tel:+919894138765';
}
