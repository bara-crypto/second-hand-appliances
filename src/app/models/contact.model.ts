export interface ContactInfo {
  phone: string;
  phoneHref: string;
  email: string;
  mapEmbedUrl: string;
  mapLinkUrl: string;
}

export const DEFAULT_CONTACT: ContactInfo = {
  phone: '+91 9790568002',
  phoneHref: 'tel:+919790568002',
  email: 'universalaircons1991@gmail.com',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3891.2375962262886!2d79.4116660793457!3d12.763076300000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52d3da4dd173cb%3A0x3baff615fc914e54!2sUniversal%20Aircon!5e0!3m2!1sen!2sin!4v1798371879199!5m2!1sen!2sin',
  mapLinkUrl: 'https://maps.app.goo.gl/BXRZcc2vm4RPk8xh9',
};
