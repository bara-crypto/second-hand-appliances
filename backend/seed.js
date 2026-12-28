require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/database');
const SparePart = require('./models/SparePart');
const { uploadImageToImgbb } = require('./utils/imgbb');

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

const parts = [
  {
    slug: 'washing-machine-drum-spider-ifb-7kg',
    name: 'Drum Spider for IFB 7kg Washing Machine',
    description: 'Replacement drum spider suitable for IFB 7kg front-load washing machines (6205 / 6206 series). Tested and cleaned before listing. Please confirm your model number before enquiring.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'IFB',
    compatibleModel: '6205, 6206 (7kg)',
    condition: 'Used - Good',
    availabilityCount: 3,
    images: ['assets/Sample Images/Drum-Spider-Compatible-with-IFB-7kg-6205-6206.webp'],
  },
  {
    slug: 'lg-semi-automatic-pcb-wp950m-wp1022m',
    name: 'LG Semi-Automatic PCB (WP950M / WP1022M)',
    description: 'Washed and tested main control PCB for LG semi-automatic washing machines. Check the part code on your existing board to confirm compatibility.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'LG',
    compatibleModel: 'WP950M, WP1022M',
    condition: 'Refurbished',
    availabilityCount: 5,
    images: ['assets/Sample Images/LG-Semi-Automatic-PCB-WP950M-WP1022M-768x770.webp'],
  },
  {
    slug: 'samsung-dryer-spin-motor',
    name: 'Samsung Dryer / Spin Motor',
    description: 'Genuine pre-owned spin and dryer motor removed from a working Samsung washing machine. Suitable for selected Samsung semi-automatic and front-load models.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'Samsung',
    compatibleModel: 'Selected Samsung models',
    condition: 'Used - Good',
    availabilityCount: 2,
    images: ['assets/Sample Images/SAMSUNG-DRYER-MOTOR-SPIN-MOTOR-768x770.webp'],
  },
  {
    slug: 'samsung-washing-machine-wash-motor',
    name: 'Samsung Washing Machine Wash Motor',
    description: 'Original wash motor in working condition, cleaned and checked. Contact us with your complete model number to verify fitment.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'Samsung',
    compatibleModel: 'Selected Samsung models',
    condition: 'Used - Good',
    availabilityCount: 1,
    images: ['assets/Sample Images/SAMSUNG-WASHING-MACHINE-WASH-MOTOR.webp'],
  },
  {
    slug: 'universal-spin-bellow',
    name: 'Universal Spin Bellow',
    description: 'Rubber spin bellow suitable for many top-loading washing machines. Durable replacement part available in limited stock.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'Universal',
    compatibleModel: 'Most top-load machines',
    condition: 'New',
    availabilityCount: 12,
    images: ['assets/Sample Images/Spin-Bellow-Universal-768x770.webp'],
  },
  {
    slug: 'samsung-spin-timer',
    name: 'Spin Timer for Samsung (Red / Sky Blue)',
    description: '5-minute spin timer in red and sky-blue colour coding for compatible Samsung washing machines.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'Samsung',
    compatibleModel: 'Colour code red / sky blue',
    condition: 'Used - Good',
    availabilityCount: 4,
    images: ['assets/Sample Images/Spin-Timer-Suitable-For-Samsung-Colour-Code-Red-And-Sky-Blue-5-Minutes-768x770.webp'],
  },
  {
    slug: '3-pin-pressure-sensor-videocon-electrolux-kelvinator',
    name: '3-Pin Pressure Sensor (Videocon / Electrolux / Kelvinator)',
    description: 'Washing machine water-level pressure sensor with three pins. Fits selected Videocon, Electrolux, and Kelvinator models.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'Videocon / Electrolux / Kelvinator',
    compatibleModel: 'Selected 3-pin models',
    condition: 'Used - Good',
    availabilityCount: 6,
    images: ['assets/Sample Images/WASHING-MACHINE-3PIN-PRESSURE-SENSOR-SUITABLE-FOR-VIDEOCON-_-ELECTROLUX_Kelvinator-768x770.webp'],
  },
  {
    slug: 'universal-washing-machine-belt',
    name: 'Universal Washing Machine Drive Belt',
    description: 'Drive belt suitable for Videocon, LG, Onida, Samsung, Whirlpool, Electrolux, Godrej, and Haier washing machines. Check belt size before ordering.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'Universal',
    compatibleModel: 'Videocon, LG, Onida, Samsung, Whirlpool, Electrolux, Godrej, Haier',
    condition: 'New',
    availabilityCount: 8,
    images: ['assets/Sample Images/Washing-Machine-Belt-Suitable-For-VideoconL.G.OnidaSamsungWhirlpoolElectroluxGodrejHaier.webp'],
  },
  {
    slug: 'whirlpool-splash-pcb-fp55-aqua',
    name: 'Whirlpool Splash PCB (FP55 Aqua)',
    description: 'Control PCB recovered from a working Whirlpool FP55 Aqua washing machine, cleaned and tested for splash-proof operation.',
    applianceCategory: 'washing-machine',
    compatibleBrand: 'Whirlpool',
    compatibleModel: 'FP55 Aqua',
    condition: 'Refurbished',
    availabilityCount: 0,
    images: ['assets/Sample Images/Whirlpool-Splash-PCB-FP55-Aqua-768x770.webp'],
  },
  {
    slug: 'godrej-compressor-type-g1',
    name: 'Godrej Compressor (Type G1)',
    description: 'Pre-owned compressor removed from a working appliance. Ideal for refrigerator or AC repair after testing by a qualified technician.',
    applianceCategory: 'refrigerator',
    compatibleBrand: 'Godrej',
    compatibleModel: 'Type G1',
    condition: 'Used - Good',
    availabilityCount: 2,
    images: ['assets/Sample Images/Godrej-Compressor-Type-G-1-768x770.webp'],
  },
  {
    slug: 'refrigerator-shelf-and-tray-set',
    name: 'Refrigerator Shelf & Tray Set',
    description: 'Replacement interior shelf and tray set for selected single-door and double-door refrigerators. Contact us with dimensions for availability.',
    applianceCategory: 'refrigerator',
    compatibleBrand: 'Multiple brands',
    compatibleModel: 'Selected models',
    condition: 'Used - Good',
    availabilityCount: 0,
    images: ['assets/Sample Images/machine image/refrigerator-1.png'],
  },
  {
    slug: 'split-ac-remote-and-control-board',
    name: 'Split AC Remote & Control Board',
    description: 'Working remote handset and indoor control board for selected split air conditioners. Enquire with your AC model for matching parts.',
    applianceCategory: 'ac',
    compatibleBrand: 'Multiple brands',
    compatibleModel: 'Selected split ACs',
    condition: 'Used - Good',
    availabilityCount: 3,
    images: ['assets/Sample Images/machine image/AC-1.png'],
  },
  {
    slug: 'ac indoor-fan-motor-and-blower',
    name: 'AC Indoor Fan Motor & Blower',
    description: 'Indoor unit fan motor and blower assembly from a working split AC. Technician verification recommended before installation.',
    applianceCategory: 'ac',
    compatibleBrand: 'Multiple brands',
    compatibleModel: 'Selected 1 / 1.5 ton split ACs',
    condition: 'Refurbished',
    availabilityCount: 1,
    images: ['assets/Sample Images/machine image/split-ac-2.webp'],
  },
];

const resolveLocalImage = (assetUrl) => {
  const relative = assetUrl.replace(/^assets\//, '');
  return path.resolve(__dirname, '..', 'frontend', 'src', 'assets', relative);
};

const toImageDoc = async (assetUrl, alt) => {
  if (/^https?:\/\//i.test(assetUrl)) {
    return { filename: assetUrl.split('/').pop() || 'image', url: assetUrl, alt, provider: 'imgbb' };
  }

  if (assetUrl.startsWith('assets/Sample Images/machine image/')) {
    return { filename: assetUrl.split('/').pop(), url: assetUrl, alt, provider: 'local' };
  }

  const filePath = resolveLocalImage(assetUrl);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Local image not found for seed: ${assetUrl} (${filePath})`);
  }

  const ext = path.extname(filePath).toLowerCase();
  const buffer = fs.readFileSync(filePath);
  const uploaded = await uploadImageToImgbb(
    { buffer, originalname: path.basename(filePath), mimetype: MIME_TYPES[ext] || 'image/jpeg' },
    { alt, filename: path.basename(filePath) }
  );
  return { ...uploaded, alt, provider: 'imgbb' };
};

const seed = async () => {
  try {
    await connectDB();
    for (const item of parts) {
      const existing = await SparePart.findOne({ slug: item.slug }).select('images');
      const existingImages = existing?.images || [];
      const canReuse =
        item.images.length === existingImages.length &&
        existingImages.length > 0 &&
        existingImages.every((img) => typeof img.url === 'string' && /^https?:\/\//i.test(img.url));

      const images = canReuse
        ? existingImages.map((img) => (img.toObject ? img.toObject() : img))
        : await Promise.all(item.images.map((url) => toImageDoc(url, item.name)));

      await SparePart.findOneAndUpdate(
        { slug: item.slug },
        { $set: { ...item, images } },
        { upsert: true, new: true, runValidators: true }
      );
      console.log(`${canReuse ? 'Kept' : 'Uploaded'} images for: ${item.slug}`);
    }
    console.log(`Seeded ${parts.length} spare parts.`);
    console.log('No reviews were created (fake reviews are never generated).');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
