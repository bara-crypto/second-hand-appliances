const APPLIANCE_CATEGORIES = [
  {
    slug: 'washing-machine',
    label: 'Washing Machine Spare Parts',
    shortLabel: 'Washing Machine',
    image: 'assets/Sample Images/machine image/Top-Loading-Washing-Machine-2.png',
  },
  {
    slug: 'refrigerator',
    label: 'Refrigerator Spare Parts',
    shortLabel: 'Refrigerator',
    image: 'assets/Sample Images/machine image/fridge-2.jpg',
  },
  {
    slug: 'ac',
    label: 'AC Spare Parts',
    shortLabel: 'AC',
    image: 'assets/Sample Images/machine image/split-ac-2.webp',
  },
];

const CATEGORY_SLUGS = APPLIANCE_CATEGORIES.map((category) => category.slug);

const CONTACT_INFO = {
  phone: '+91 9790568002',
  phoneHref: 'tel:+919790568002',
  email: 'universalaircons1991@gmail.com',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3891.2375962262886!2d79.4116660793457!3d12.763076300000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52d3da4dd173cb%3A0x3baff615fc914e54!2sUniversal%20Aircon!5e0!3m2!1sen!2sin!4v1798371879199!5m2!1sen!2sin',
  mapLinkUrl: 'https://maps.app.goo.gl/BXRZcc2vm4RPk8xh9',
};

module.exports = { APPLIANCE_CATEGORIES, CATEGORY_SLUGS, CONTACT_INFO };
