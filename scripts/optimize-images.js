// تصاویر اصلی Wikimedia Commons را به WebP محلی و بهینه تبدیل می‌کنم.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'tmp', 'candidates');
const outRoot = path.join(root, 'public', 'assets', 'images');
const manifest = JSON.parse(fs.readFileSync(path.join(srcDir, 'manifest.json'), 'utf8'));

const products = [
  { slug: 'parker-jotter-steel', source: 'Parker-jotter.jpg' },
  { slug: 'parker-vector-black', source: 'Parker_Vector_in_Black.jpg' },
  { slug: 'lamy-safari-trio', source: 'Lamy_Vista_Lamy_Safari_and_Lamy_AL-star.jpg' },
  { slug: 'pilot-urban-black', source: 'Pilot_Urban_MR_Retro_Pop_M_Fountain_Pen_no_clip_.jpg' },
  { slug: 'parker-jotter-duo', source: '2_parker_jotter.JPG' },
  { slug: 'waterman-preface-black', source: 'Waterman_preface_closed.jpg' },
  { slug: 'waterman-concorde-set', source: 'WATERMAN_CONCORDE.jpg' },
  { slug: 'wancher-luxury-set', source: 'Wancher_Premium_Japanese_Fountain_Pens_heritage_collections.jpg' },
  { slug: 'parker-sheaffer-duo', source: 'Parker_Jotter_Sheaffer_Sentinel_ballpoints.jpg' },
  { slug: 'jinhao-159', source: 'Jinhao_159_fountain_pen_with_Ambitious_35_mm_nib.jpg' },
  { slug: 'parker-fountain-cartridge', source: 'Parker_Fountain_pen.jpg' },
  { slug: 'waterman-vintage', source: 'Old_waterman_pen.jpg' },
  { slug: 'jinhao-500-blue', source: 'Jinhao_500_30194107204_.jpg' },
  { slug: 'colorful-fountain-set', source: 'All_my_fountain_Pens_4474661498_.jpg' },
  { slug: 'lamy-color-set', source: 'LamySafari.jpg' },
  { slug: 'colorful-daily-pens', source: 'Fountain_Regular_Pens_3482598809_.jpg' },
  { slug: 'purple-promo-pen', source: 'Limited_2004-edition_Parker_Jotter_with_dome_shaped_button_and_purple_barrel.png' },
  { slug: 'promotional-duo', source: 'Two_promotional_ballpoint_pens_from_the_German_fur_industry.jpg' },
  { slug: 'tesco-promo-pen', source: 'Tesco_Restaurant_Chatham_promotional_ballpoint_pen.jpg' },
  { slug: 'midkent-promo-pen', source: 'Mid-Kent_College_promotional_pen_with_contact_number_01634_402020.jpg' },
  { slug: 'notebook-hardcover-classic', source: 'Brunnen_Kompagnon.jpg' },
  { slug: 'notebook-softcover-minimal', source: 'Baron_Fig_2017_Unsplash_.jpg' },
  { slug: 'notebook-spiral-daily', source: 'Life_Planner_Unsplash_Y-8VPGLW86A_.jpg' },
  { slug: 'notebook-rhodia-orange', source: 'Rhodia_notebooks.jpg' },
  { slug: 'notebook-pocket-leather', source: 'Leather_notebook_Unsplash_.jpg' },
];

const banners = [
  { slug: 'hero-nib', source: 'Fountain-pen-nib_white1.jpg', width: 1600, height: 1100 },
  { slug: 'desk-editorial', source: 'Reading_materials_on_a_desk_with_glasses_a_pen_and_an_apple_nearby.jpg', width: 1600, height: 900 },
  { slug: 'cozy-desk', source: 'A_white_desk_is_arranged_in_a_cozy_room.jpg', width: 1600, height: 900 },
  { slug: 'notebook-writing', source: 'The_New_Redesigned_Jotter.jpg', width: 1600, height: 900 },
  { slug: 'luxury-collection', source: 'Wancher_Premium_Japanese_Fountain_Pens_heritage_collections.jpg', width: 1600, height: 900 },
  { slug: 'colorful-collection', source: 'All_my_fountain_Pens_4474661498_.jpg', width: 1600, height: 900 },
];

const categories = [
  { slug: 'everyday', source: 'Fountain_Regular_Pens_3482598809_.jpg' },
  { slug: 'luxury', source: 'Wancher_Premium_Japanese_Fountain_Pens_heritage_collections.jpg' },
  { slug: 'classic', source: 'Old_waterman_pen.jpg' },
  { slug: 'colorful', source: 'All_my_fountain_Pens_4474661498_.jpg' },
  { slug: 'promotional', source: 'Two_promotional_ballpoint_pens_from_the_German_fur_industry.jpg' },
  { slug: 'notebooks', source: 'Notebooks-cambridge_Unsplash_.jpg' },
];

const cream = '#f7f3ea';

function normalizeTitle(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findMeta(source) {
  const key = normalizeTitle(source);
  const entry = manifest.find((m) => normalizeTitle(m.title) === key);
  return entry || { title: source, page: '', license: 'UNKNOWN', artist: '' };
}

async function main() {
  for (const dir of ['products', 'banners', 'categories']) {
    fs.mkdirSync(path.join(outRoot, dir), { recursive: true });
  }

  const attribution = [];

  for (const p of products) {
    const src = path.join(srcDir, p.source);
    if (!fs.existsSync(src)) throw new Error(`missing ${src}`);
    const out = path.join(outRoot, 'products', `${p.slug}.webp`);
    await sharp(src)
      .rotate()
      .flatten({ background: cream })
      .resize({ width: 900, height: 900, fit: 'contain', background: cream })
      .sharpen({ sigma: 0.6 })
      .webp({ quality: 84, effort: 5 })
      .toFile(out);

    // از همان عکس یک برش نزدیک می‌گیرم برای تصویر دوم گالری.
    await sharp(src)
      .rotate()
      .flatten({ background: cream })
      .resize({ width: 1400, height: 1400, fit: 'cover', position: 'centre' })
      .sharpen({ sigma: 0.7 })
      .webp({ quality: 84, effort: 5 })
      .toFile(path.join(outRoot, 'products', `${p.slug}-detail.webp`));

    attribution.push({ kind: 'محصول', file: `products/${p.slug}.webp`, meta: findMeta(p.source) });
  }

  for (const b of banners) {
    await sharp(path.join(srcDir, b.source))
      .rotate()
      .resize({ width: b.width, height: b.height, fit: 'cover', position: 'centre' })
      .webp({ quality: 82, effort: 5 })
      .toFile(path.join(outRoot, 'banners', `${b.slug}.webp`));
    attribution.push({ kind: 'بنر', file: `banners/${b.slug}.webp`, meta: findMeta(b.source) });
  }

  for (const c of categories) {
    await sharp(path.join(srcDir, c.source))
      .rotate()
      .resize({ width: 900, height: 700, fit: 'cover', position: 'centre' })
      .webp({ quality: 82, effort: 5 })
      .toFile(path.join(outRoot, 'categories', `${c.slug}.webp`));
    attribution.push({ kind: 'دسته‌بندی', file: `categories/${c.slug}.webp`, meta: findMeta(c.source) });
  }

  const licenseUrls = {
    'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
    'Public domain': 'https://creativecommons.org/publicdomain/mark/1.0/',
    'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
    'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
    'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
    'CC BY-SA 2.0 de': 'https://creativecommons.org/licenses/by-sa/2.0/de/',
    'CC BY-SA 2.5': 'https://creativecommons.org/licenses/by-sa/2.5/',
    'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
    'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  };

  const rows = attribution
    .map(
      (a) =>
        `| \`${a.file}\` | ${a.meta.title.replace(/\|/g, '\\|')} | ${(a.meta.artist || 'نامشخص').replace(/\s*\n+\s*/g, ' ').replace(/\|/g, '\\|')} | [${a.meta.license}](${licenseUrls[a.meta.license] || '#'}) | [صفحه اصلی](${a.meta.page}) |`
    )
    .join('\n');

  const md = `# منابع تصاویر (IMAGE SOURCES)

تصاویر این پروژه از Wikimedia Commons گرفته شده‌اند و مجوز آزاد دارند. فایل‌های اصلی را با \`sharp\` به WebP تبدیل کردم، برش دادم و بهینه کردم تا فروشگاه سریع باز شود و به لینک خارجی وابسته نباشد.

> تاریخ دریافت: ۲۰۲۶-۱۱-۲۱ — ابزار: \`scripts/optimize-images.js\`  
> فایل‌های اصلی در ZIP نیستند؛ فقط خروجی WebP داخل \`public/assets/images\` قرار دارد.

## جدول منابع

| فایل محلی | عنوان اصلی | عکاس / پدیدآورنده | مجوز | منبع |
|---|---|---|---|---|
${rows}

## توضیح مجوزها

- **CC0 / Public Domain:** استفاده آزاد و بدون نیاز به ذکر منبع؛ با این حال منبع را نوشتم.
- **CC BY:** استفاده آزاد با ذکر نام پدیدآورنده.
- **CC BY-SA:** استفاده آزاد با ذکر نام پدیدآورنده و انتشار اقتباس زیر همان مجوز. تغییر اندازه و تبدیل فرمت هم اقتباس حساب می‌شود.

## چه تغییری روی عکس‌ها دادم؟

1. اندازه را به ابعاد کارت محصول، بنر یا دسته‌بندی رساندم.
2. به WebP با کیفیت ۸۲ تا ۸۴ تبدیل کردم.
3. به عکس‌های محصول یک حاشیه کرم یکنواخت اضافه کردم تا کارت‌ها هم‌شکل شوند.
4. از همان عکس اصلی یک برش مرکزی گرفتم و به‌عنوان تصویر دوم گالری گذاشتم.

## نکته

تصاویر فقط برای نمایش آموزشی محصولات هستند. این فروشگاه پروژه دانشگاهی است و نمایندگی رسمی برندهای نمایش‌داده‌شده نیست.
`;

  fs.writeFileSync(path.join(root, 'IMAGE_SOURCES.md'), md);
  console.log(`Optimized ${products.length * 2} product images, ${banners.length} banners, ${categories.length} category images.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
