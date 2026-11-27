const bcrypt = require('bcryptjs');
const config = require('../config');
const { calculateShipping, generateOrderNumber } = require('../utils/helpers');

const categories = [
  {
    name: 'خودکار روزمره',
    slug: 'everyday',
    description: 'خودکارهای روان، بادوام و مقرون‌به‌صرفه برای نوشتن‌های روزانه، دانشگاه و محل کار.',
  },
  {
    name: 'خودکار لوکس و هدیه',
    slug: 'luxury',
    description: 'خودکارهای فلزی، ست‌های هدیه و اقلام خاص برای مناسبت‌های مهم و هدیه‌دادن.',
  },
  {
    name: 'خودکار کلاسیک و قلم',
    slug: 'classic',
    description: 'قلم‌های جوهر، خودکارهای کلاسیک و طرح‌های وینتیج برای دوست‌داران نوشتن سنتی.',
  },
  {
    name: 'خودکار رنگی و فانتزی',
    slug: 'colorful',
    description: 'رنگ‌های شاد، طرح‌های خلاقانه و مجموعه‌های رنگی برای دفتر، ژورنال و یادداشت‌برداری.',
  },
  {
    name: 'خودکار تبلیغاتی',
    slug: 'promotional',
    description: 'خودکارهای اقتصادی و مناسب چاپ لوگو برای هدیه سازمانی، نمایشگاه و رویدادها.',
  },
  {
    name: 'دفتر و دفترچه',
    slug: 'notebooks',
    description: 'دفترهای یادداشت، دفترچه جیبی و دفتر طراحی با کاغذ مرغوب و انتخاب تعداد برگ.',
  },
];

const products = [
  {
    slug: 'parker-jotter-steel',
    name: 'خودکار پارکر جوتِر استیل',
    category: 'everyday',
    price: 685000,
    stock: 32,
    image: '/assets/images/products/parker-jotter-steel.webp',
    brand: 'پارکر',
    material: 'استیل با روکش کروم',
    inkColor: 'آبی',
    tipSize: '۰.۷ میلی‌متر',
    warranty: 24,
    featured: true,
    sold: 142,
    description:
      'خودکار پارکر جوتِر با بدنه استیل و مکانیزم فشاری، یکی از محبوب‌ترین خودکارهای روزمره است. وزن متعادل و گیره فلزی آن، نوشتن طولانی را راحت می‌کند. این مدل با کارتریج استاندارد پارکر سازگار است.',
  },
  {
    slug: 'parker-vector-black',
    name: 'خودکار پارکر وکتور مشکی',
    category: 'everyday',
    price: 520000,
    stock: 41,
    image: '/assets/images/products/parker-vector-black.webp',
    brand: 'پارکر',
    material: 'پلاستیک مقاوم',
    inkColor: 'مشکی',
    tipSize: '۰.۷ میلی‌متر',
    warranty: 18,
    featured: false,
    sold: 98,
    description:
      'پارکر وکتور با طراحی باریک و سبک، انتخاب مناسبی برای دانشجویان و کسانی است که ساعت‌ها می‌نویسند. جوهره‌روان و بدنه مقاوم آن، تجربه‌ای بدون وقفه می‌سازد.',
  },
  {
    slug: 'lamy-safari-trio',
    name: 'ست سه‌گانه لامی سافاری، ویستا و آل‌استار',
    category: 'everyday',
    price: 2450000,
    stock: 12,
    image: '/assets/images/products/lamy-safari-trio.webp',
    brand: 'لامی',
    material: 'ABS و آلومینیوم',
    inkColor: 'آبی',
    tipSize: 'F',
    warranty: 24,
    featured: true,
    sold: 61,
    description:
      'مجموعه‌ای از سه خودکار محبوب لامی: سافاری، ویستا شفاف و آل‌استار. هر سه دارای گیره فنری، بدنه ارگونومیک و نوک فولادی هستند. مناسب برای کسانی که می‌خواهند چند تجربه نوشتن متفاوت را امتحان کنند.',
  },
  {
    slug: 'pilot-urban-black',
    name: 'خودکار پایلوت اربن مشکی',
    category: 'everyday',
    price: 1690000,
    stock: 18,
    image: '/assets/images/products/pilot-urban-black.webp',
    brand: 'پایلوت',
    material: 'فلز با روکش مات',
    inkColor: 'مشکی',
    tipSize: 'M',
    warranty: 24,
    featured: false,
    sold: 37,
    description:
      'پایلوت اربن با بدنه فلزی مات و الگوی تزئینی روی گریپ، حس یک خودکار گران‌قیمت را در قیمتی منطقی ارائه می‌دهد. نوک فولادی M آن برای امضا و نوشتن روزمره عالی است.',
  },
  {
    slug: 'waterman-preface-black',
    name: 'خودکار واترمن پریفِیس مشکی-طلایی',
    category: 'luxury',
    price: 4850000,
    stock: 7,
    image: '/assets/images/products/waterman-preface-black.webp',
    brand: 'واترمن',
    material: 'فلز با روکش طلایی',
    inkColor: 'مشکی',
    tipSize: 'M',
    warranty: 36,
    featured: true,
    sold: 23,
    description:
      'واترمن پریفِیس ترکیبی از ظرافت فرانسوی و مهندسی دقیق است. بدنه مشکی براق با جزئیات طلایی، آن را به یک خودکار رسمی و هدیه‌ای شایسته تبدیل می‌کند. ارائه‌شده در جعبه هدیه واترمن.',
    options: [
      {
        name: 'رنگ بدنه',
        slug: 'body-color',
        kind: 'body_color',
        values: [
          { label: 'مشکی-طلایی', value: 'black-gold', color: '#1c1a17', delta: 0 },
          { label: 'مشکی-کروم', value: 'black-chrome', color: '#3a3f45', delta: 0 },
          { label: 'سرمه‌ای-طلایی', value: 'navy-gold', color: '#15233f', delta: 120000 },
        ],
      },
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        values: [
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
          { label: 'آبی', value: 'blue', color: '#1f4e9c', delta: 0 },
        ],
      },
    ],
  },
  {
    slug: 'waterman-concorde-set',
    name: 'ست هدیه واترمن کنکورد',
    category: 'luxury',
    price: 8900000,
    stock: 4,
    image: '/assets/images/products/waterman-concorde-set.webp',
    brand: 'واترمن',
    material: 'فلز با آبکاری طلایی',
    inkColor: 'مشکی',
    tipSize: 'M',
    warranty: 36,
    featured: false,
    sold: 11,
    description:
      'ست هدیه واترمن کنکورد شامل خودکار و مداد مکانیکی در جعبه مخملی است. طراحی کلاسیک و آبکاری طلایی، این ست را برای هدیه‌های سازمانی و مناسبت‌های ویژه مناسب می‌کند.',
    options: [
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        values: [
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
          { label: 'آبی', value: 'blue', color: '#1f4e9c', delta: 0 },
        ],
      },
    ],
  },
  {
    slug: 'wancher-luxury-set',
    name: 'ست لوکس وَنچر ژاپن',
    category: 'luxury',
    price: 12500000,
    stock: 2,
    image: '/assets/images/products/wancher-luxury-set.webp',
    brand: 'وَنچر',
    material: 'ابونیت و رزین دست‌ساز',
    inkColor: 'مشکی',
    tipSize: 'M',
    warranty: 60,
    featured: false,
    sold: 6,
    description:
      'ست کلکسیونی وَنچر با بدنه‌های دست‌ساز ژاپنی و جعبه چوبی. هر قلم دارای الگوی منحصربه‌فرد است و برای کلکسیونرها و علاقه‌مندان به قلم‌های هنری طراحی شده است.',
  },
  {
    slug: 'parker-jotter-duo',
    name: 'ست دو نفره پارکر جوتِر',
    category: 'everyday',
    price: 1450000,
    stock: 20,
    image: '/assets/images/products/parker-jotter-duo.webp',
    brand: 'پارکر',
    material: 'استیل',
    inkColor: 'آبی',
    tipSize: '۰.۷ میلی‌متر',
    warranty: 24,
    featured: false,
    sold: 55,
    description:
      'دو خودکار پارکر جوتِر با بدنه استیل و مکانیزم فشاری؛ یکی برای میز کار و یکی برای کیف. این ست اقتصادی، هدیه‌ای کاربردی برای همکاران و دانشجویان است.',
  },
  {
    slug: 'parker-sheaffer-duo',
    name: 'ست دو نفره پارکر و شیفر',
    category: 'everyday',
    price: 1250000,
    stock: 15,
    image: '/assets/images/products/parker-sheaffer-duo.webp',
    brand: 'پارکر / شیفر',
    material: 'فلز',
    inkColor: 'آبی',
    tipSize: '۰.۷ میلی‌متر',
    warranty: 18,
    featured: false,
    sold: 44,
    description:
      'ترکیبی از دو خودکار خوش‌دست فلزی از برندهای پارکر و شیفر. بدنه‌های باریک و گیره‌های محکم، آن‌ها را برای استفاده روزانه و جیبی مناسب می‌کند.',
  },
  {
    slug: 'jinhao-159',
    name: 'قلم جوهر جینهاو ۱۵۹',
    category: 'classic',
    price: 1280000,
    stock: 18,
    image: '/assets/images/products/jinhao-159.webp',
    brand: 'جینهاو',
    material: 'رزین براق',
    inkColor: 'آبی',
    tipSize: 'M',
    warranty: 12,
    featured: true,
    sold: 52,
    description:
      'جینهاو ۱۵۹ با بدنه بزرگ و متعادل، یکی از محبوب‌ترین قلم‌های اقتصادی برای شروع دنیای قلم جوهر است. نوک فولادی M و مکانیزم پیستونی، نوشتنی نرم و پیوسته ارائه می‌دهد.',
    options: [
      {
        name: 'رنگ بدنه',
        slug: 'body-color',
        kind: 'body_color',
        values: [
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
          { label: 'آبی نفتی', value: 'petrol-blue', color: '#1f3a4d', delta: 0 },
          { label: 'قرمز شرابی', value: 'burgundy', color: '#6b1f2a', delta: 45000 },
        ],
      },
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        values: [
          { label: 'آبی', value: 'blue', color: '#1f4e9c', delta: 0 },
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
        ],
      },
    ],
  },
  {
    slug: 'parker-fountain-cartridge',
    name: 'قلم پارکر با کارتریج',
    category: 'classic',
    price: 2150000,
    stock: 11,
    image: '/assets/images/products/parker-fountain-cartridge.webp',
    brand: 'پارکر',
    material: 'فلز و رزین',
    inkColor: 'آبی',
    tipSize: 'M',
    warranty: 24,
    featured: false,
    sold: 28,
    description:
      'قلم جوهر پارکر با سیستم کارتریج، شروع آسانی برای استفاده از قلم جوهر دارد. بدنه فلزی و نوک صیقلی آن، خطی یکنواخت و حرفه‌ای روی کاغذ می‌گذارد.',
    options: [
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        values: [
          { label: 'آبی', value: 'blue', color: '#1f4e9c', delta: 0 },
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
          { label: 'قهوه‌ای', value: 'brown', color: '#5a3a26', delta: 25000 },
        ],
      },
    ],
  },
  {
    slug: 'waterman-vintage',
    name: 'قلم وینتیج واترمن',
    category: 'classic',
    price: 3600000,
    stock: 3,
    image: '/assets/images/products/waterman-vintage.webp',
    brand: 'واترمن',
    material: 'رزین مارپیچ',
    inkColor: 'آبی',
    tipSize: 'M',
    warranty: 12,
    featured: false,
    sold: 9,
    description:
      'قطعه‌ای برای دوست‌داران قلم‌های کلاسیک؛ بدنه رزین مارپیچ با الگوی قهوه‌ای-کهربایی و جزئیات طلایی. این قلم حس نوشتن با ابزارهای قدیمی و ارزشمند را زنده می‌کند.',
  },
  {
    slug: 'jinhao-500-blue',
    name: 'قلم جینهاو ۵۰۰ آبی',
    category: 'classic',
    price: 980000,
    stock: 21,
    image: '/assets/images/products/jinhao-500-blue.webp',
    brand: 'جینهاو',
    material: 'رزین',
    inkColor: 'آبی',
    tipSize: 'M',
    warranty: 12,
    featured: false,
    sold: 33,
    description:
      'جینهاو ۵۰۰ با بدنه آبی مرمری و جزئیات طلایی، ظاهری کلاسیک و قیمتی مناسب دارد. مناسب برای تمرین خوش‌نویسی و نوشتن روزمره با قلم جوهر.',
    options: [
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        values: [
          { label: 'آبی', value: 'blue', color: '#1f4e9c', delta: 0 },
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
          { label: 'سبز', value: 'green', color: '#2f6b4f', delta: 20000 },
        ],
      },
    ],
  },
  {
    slug: 'colorful-fountain-set',
    name: 'مجموعه قلم‌های رنگی',
    category: 'colorful',
    price: 1850000,
    stock: 8,
    image: '/assets/images/products/colorful-fountain-set.webp',
    brand: 'مجموعه پن استور',
    material: 'فلز و پلاستیک',
    inkColor: 'چند‌رنگ',
    tipSize: 'M',
    warranty: 12,
    featured: false,
    sold: 19,
    description:
      'مجموعه‌ای از قلم‌های رنگی با بدنه‌های فلزی و شفاف برای طرفداران ژورنال‌نویسی و دفترهای رنگی. هر قلم رنگ و شخصیت خودش را دارد.',
  },
  {
    slug: 'lamy-color-set',
    name: 'ست خودکار رنگی لامی',
    category: 'colorful',
    price: 2200000,
    stock: 10,
    image: '/assets/images/products/lamy-color-set.webp',
    brand: 'لامی',
    material: 'ABS مقاوم',
    inkColor: 'چند‌رنگ',
    tipSize: 'F',
    warranty: 24,
    featured: true,
    sold: 41,
    description:
      'مجموعه‌ای چشم‌نواز از خودکارهای لامی در رنگ‌های شاد و بدنه مات. هر خودکار دارای گیره فنری و نوک فولادی است و تجربه‌ای سبک و روان می‌سازد.',
  },
  {
    slug: 'colorful-daily-pens',
    name: 'خودکار رنگی روزمره',
    category: 'colorful',
    price: 320000,
    stock: 46,
    image: '/assets/images/products/colorful-daily-pens.webp',
    brand: 'پن استور',
    material: 'پلاستیک',
    inkColor: 'چند‌رنگ',
    tipSize: '۰.۷ میلی‌متر',
    warranty: 6,
    featured: false,
    sold: 120,
    description:
      'بسته‌ای از خودکارهای رنگی سبک برای یادداشت‌برداری، هایلایت و دفترهای دانشگاهی. جوهر روان و بدنه ارگونومیک، نوشتن طولانی را راحت می‌کند.',
  },
  {
    slug: 'purple-promo-pen',
    name: 'خودکار بنفش تبلیغاتی',
    category: 'colorful',
    price: 145000,
    stock: 60,
    image: '/assets/images/products/purple-promo-pen.webp',
    brand: 'پن استور',
    material: 'پلاستیک',
    inkColor: 'بنفش',
    tipSize: '۱.۰ میلی‌متر',
    warranty: 3,
    featured: false,
    sold: 85,
    description:
      'خودکار سبک با بدنه بنفش براق و نوک ۱ میلی‌متری؛ مناسب هدیه، نمایشگاه و استفاده روزمره. امکان چاپ لوگو برای سفارش‌های عمده وجود دارد.',
    options: [
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        values: [
          { label: 'بنفش', value: 'purple', color: '#6d3a8f', delta: 0 },
          { label: 'آبی', value: 'blue', color: '#1f4e9c', delta: 0 },
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
        ],
      },
    ],
  },
  {
    slug: 'promotional-duo',
    name: 'ست خودکار تبلیغاتی دو عددی',
    category: 'promotional',
    price: 185000,
    stock: 100,
    image: '/assets/images/products/promotional-duo.webp',
    brand: 'پن استور',
    material: 'پلاستیک',
    inkColor: 'آبی',
    tipSize: '۱.۰ میلی‌متر',
    warranty: 3,
    featured: false,
    sold: 210,
    description:
      'دو خودکار تبلیغاتی با بدنه مشکی و جزئیات قرمز؛ گزینه‌ای اقتصادی برای هدیه سازمانی و رویدادها. جوهر آبی روان و درپوش محکم دارد.',
  },
  {
    slug: 'tesco-promo-pen',
    name: 'خودکار تبلیغاتی تسکو',
    category: 'promotional',
    price: 95000,
    stock: 120,
    image: '/assets/images/products/tesco-promo-pen.webp',
    brand: 'تسکو',
    material: 'پلاستیک',
    inkColor: 'آبی',
    tipSize: '۱.۰ میلی‌متر',
    warranty: 3,
    featured: false,
    sold: 160,
    description:
      'خودکار تبلیغاتی ساده و سبک با بدنه سفید و آبی. مناسب برای چاپ لوگو، توزیع در نمایشگاه و هدیه‌های کوچک سازمانی.',
    options: [
      {
        name: 'رنگ بدنه',
        slug: 'body-color',
        kind: 'body_color',
        values: [
          { label: 'سفید-آبی', value: 'white-blue', color: '#e8eef7', delta: 0 },
          { label: 'سفید-قرمز', value: 'white-red', color: '#f3e3e3', delta: 0 },
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 5000 },
        ],
      },
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        values: [
          { label: 'آبی', value: 'blue', color: '#1f4e9c', delta: 0 },
          { label: 'مشکی', value: 'black', color: '#1b1b1b', delta: 0 },
        ],
      },
    ],
  },
  {
    slug: 'midkent-promo-pen',
    name: 'خودکار تبلیغاتی مید کنت',
    category: 'promotional',
    price: 120000,
    stock: 80,
    image: '/assets/images/products/midkent-promo-pen.webp',
    brand: 'مید کنت',
    material: 'پلاستیک',
    inkColor: 'آبی',
    tipSize: '۱.۰ میلی‌متر',
    warranty: 3,
    featured: false,
    sold: 70,
    description:
      'خودکار تبلیغاتی با بدنه نقره‌ای و طراحی مینیمال. گزینه‌ای حرفه‌ای برای هدیه‌های سازمانی و چاپ لوگو در تیراژ بالا.',
    options: [
      {
        name: 'رنگ بدنه',
        slug: 'body-color',
        kind: 'body_color',
        values: [
          { label: 'نقره‌ای', value: 'silver', color: '#c9ccd1', delta: 0 },
          { label: 'مشکی مات', value: 'matte-black', color: '#252525', delta: 10000 },
          { label: 'سفید صدفی', value: 'pearl-white', color: '#f1eee7', delta: 10000 },
        ],
      },
    ],
  },
  {
    slug: 'notebook-hardcover-classic',
    name: 'دفتر یادداشت جلد سخت کلاسیک',
    category: 'notebooks',
    price: 285000,
    stock: 42,
    image: '/assets/images/products/notebook-hardcover-classic.webp',
    brand: 'برونن',
    material: 'جلد سخت با روکش چرمی',
    inkColor: null,
    tipSize: null,
    warranty: 0,
    featured: true,
    sold: 73,
    description:
      'دفتر یادداشت با جلد سخت و روکش چرمی، صحافی دوخته و کاغذ کرم ۸۰ گرمی. برای یادداشت‌های روزانه، جلسه و هدیه مناسب است و در چهار حجم ۴۰، ۶۰، ۸۰ و ۱۰۰ برگ عرضه می‌شود.',
    options: [
      {
        name: 'تعداد برگ',
        slug: 'page-count',
        kind: 'page_count',
        values: [
          { label: '۴۰ برگ', value: '40', delta: 0 },
          { label: '۶۰ برگ', value: '60', delta: 45000 },
          { label: '۸۰ برگ', value: '80', delta: 85000 },
          { label: '۱۰۰ برگ', value: '100', delta: 120000 },
        ],
      },
    ],
  },
  {
    slug: 'notebook-softcover-minimal',
    name: 'دفتر یادداشت سافت‌کاور مینیمال',
    category: 'notebooks',
    price: 185000,
    stock: 68,
    image: '/assets/images/products/notebook-softcover-minimal.webp',
    brand: 'بارون فیگ',
    material: 'جلد مقوایی نرم',
    inkColor: null,
    tipSize: null,
    warranty: 0,
    featured: false,
    sold: 96,
    description:
      'دفتر سافت‌کاور با طراحی مینیمال و کاغذ سفید خط‌دار. سبک و انعطاف‌پذیر است و در کیف و کوله جای کمی می‌گیرد. تعداد برگ را می‌توانید هنگام خرید انتخاب کنید.',
    options: [
      {
        name: 'تعداد برگ',
        slug: 'page-count',
        kind: 'page_count',
        values: [
          { label: '۴۰ برگ', value: '40', delta: 0 },
          { label: '۶۰ برگ', value: '60', delta: 30000 },
          { label: '۸۰ برگ', value: '80', delta: 55000 },
          { label: '۱۰۰ برگ', value: '100', delta: 80000 },
        ],
      },
    ],
  },
  {
    slug: 'notebook-spiral-daily',
    name: 'دفتر یادداشت فنری روزانه',
    category: 'notebooks',
    price: 145000,
    stock: 85,
    image: '/assets/images/products/notebook-spiral-daily.webp',
    brand: 'پن استور',
    material: 'جلد پلاستیکی و فنر فلزی',
    inkColor: null,
    tipSize: null,
    warranty: 0,
    featured: false,
    sold: 120,
    description:
      'دفتر فنری با باز شدن کامل و نوشتن راحت روی هر صفحه. کاغذ سفید ۷۰ گرمی و جلد پلاستیکی مقاوم دارد و برای دانشگاه، محل کار و برنامه‌ریزی روزانه مناسب است.',
    options: [
      {
        name: 'تعداد برگ',
        slug: 'page-count',
        kind: 'page_count',
        values: [
          { label: '۴۰ برگ', value: '40', delta: 0 },
          { label: '۶۰ برگ', value: '60', delta: 25000 },
          { label: '۸۰ برگ', value: '80', delta: 45000 },
          { label: '۱۰۰ برگ', value: '100', delta: 65000 },
        ],
      },
    ],
  },
  {
    slug: 'notebook-rhodia-orange',
    name: 'دفتر یادداشت رودیا نارنجی',
    category: 'notebooks',
    price: 240000,
    stock: 37,
    image: '/assets/images/products/notebook-rhodia-orange.webp',
    brand: 'رودیا',
    material: 'جلد ضدآب و کاغذ گراف',
    inkColor: null,
    tipSize: null,
    warranty: 0,
    featured: false,
    sold: 54,
    description:
      'دفتر یادداشت رودیا با جلد نارنجی ضدآب، صحافی فنری و کاغذ گراف ۵ میلی‌متری. انتخاب مناسبی برای مهندسی، طراحی و یادداشت‌های فنی است.',
    options: [
      {
        name: 'تعداد برگ',
        slug: 'page-count',
        kind: 'page_count',
        values: [
          { label: '۴۰ برگ', value: '40', delta: 0 },
          { label: '۶۰ برگ', value: '60', delta: 35000 },
          { label: '۸۰ برگ', value: '80', delta: 65000 },
          { label: '۱۰۰ برگ', value: '100', delta: 95000 },
        ],
      },
    ],
  },
  {
    slug: 'notebook-pocket-leather',
    name: 'دفترچه جیبی چرمی',
    category: 'notebooks',
    price: 165000,
    stock: 52,
    image: '/assets/images/products/notebook-pocket-leather.webp',
    brand: 'پن استور',
    material: 'جلد چرم طبیعی',
    inkColor: null,
    tipSize: null,
    warranty: 0,
    featured: false,
    sold: 88,
    description:
      'دفترچه جیبی با جلد چرم طبیعی و بند نگه‌دارنده. برای یادداشت‌های سریع، شماره‌ها و لیست کارهای روزانه طراحی شده و در جیب یا کیف جای می‌گیرد.',
    options: [
      {
        name: 'تعداد برگ',
        slug: 'page-count',
        kind: 'page_count',
        values: [
          { label: '۴۰ برگ', value: '40', delta: 0 },
          { label: '۶۰ برگ', value: '60', delta: 25000 },
          { label: '۸۰ برگ', value: '80', delta: 45000 },
          { label: '۱۰۰ برگ', value: '100', delta: 65000 },
        ],
      },
    ],
  },
];

function isoDaysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace('T', ' ');
}

function seedDatabase(db, options = {}) {
  const { withDemoOrders = true } = options;
  const existing = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (existing > 0) return { seeded: false };

  const adminHash = bcrypt.hashSync(config.admin.password, 10);
  const demoHash = bcrypt.hashSync(config.demo.password, 10);

  const run = db.transaction(() => {
    const insertUser = db.prepare(`
      INSERT INTO users (first_name, last_name, phone, email, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const adminId = insertUser.run(
      'مدیر',
      'پن استور',
      config.admin.phone,
      config.admin.email,
      adminHash,
      'admin',
      isoDaysAgo(120)
    ).lastInsertRowid;

    const demoId = insertUser.run(
      'سارا',
      'محمدی',
      config.demo.phone,
      config.demo.email,
      demoHash,
      'customer',
      isoDaysAgo(45)
    ).lastInsertRowid;

    const insertCategory = db.prepare(
      'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)'
    );
    const categoryIds = {};
    for (const c of categories) {
      categoryIds[c.slug] = insertCategory.run(c.name, c.slug, c.description).lastInsertRowid;
    }

    const insertProduct = db.prepare(`
      INSERT INTO products
        (category_id, name, slug, description, price, stock, image, brand, material,
         ink_color, tip_size, warranty_months, is_featured, is_active, sold_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);
    const insertImage = db.prepare(
      'INSERT INTO product_images (product_id, image, alt, sort_order) VALUES (?, ?, ?, ?)'
    );
    const insertOption = db.prepare(
      `INSERT INTO product_options (product_id, name, slug, kind, is_required, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const insertOptionValue = db.prepare(
      `INSERT INTO product_option_values
         (option_id, label, value, color_hex, price_delta, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    );

    const productMap = {};
    products.forEach((p, index) => {
      const id = insertProduct.run(
        categoryIds[p.category],
        p.name,
        p.slug,
        p.description,
        p.price,
        p.stock,
        p.image,
        p.brand,
        p.material,
        p.inkColor,
        p.tipSize,
        p.warranty,
        p.featured ? 1 : 0,
        p.sold,
        isoDaysAgo(60 - index * 2)
      ).lastInsertRowid;
      productMap[p.slug] = { id, ...p, stock: p.stock, sold: p.sold };
      insertImage.run(id, p.image, p.name, 0);
      insertImage.run(
        id,
        p.image.replace(/\.webp$/, '-detail.webp'),
        `نمای نزدیک ${p.name}`,
        1
      );
      if (p.options) {
        p.options.forEach((group, groupIndex) => {
          const optionId = insertOption.run(
            id,
            group.name,
            group.slug,
            group.kind,
            1,
            groupIndex
          ).lastInsertRowid;
          group.values.forEach((value, valueIndex) => {
            insertOptionValue.run(
              optionId,
              value.label,
              value.value,
              value.color,
              value.delta,
              valueIndex
            );
          });
        });
      }
    });

    if (withDemoOrders) {
      const insertOrder = db.prepare(`
        INSERT INTO orders
          (user_id, order_number, total_amount, shipping_cost, final_amount, status,
           payment_status, stock_reserved, recipient_name, phone, email, province, city,
           address, postal_code, description, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 'paid', 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertItem = db.prepare(`
        INSERT INTO order_items
          (order_id, product_id, product_name, unit_price, quantity, subtotal, variant_key)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const insertItemOption = db.prepare(`
        INSERT INTO order_item_options
          (order_item_id, option_id, option_value_id, option_name, value_label,
           value_hex, price_delta, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertPayment = db.prepare(`
        INSERT INTO payments (order_id, amount, authority, reference_id, gateway, status, created_at, verified_at)
        VALUES (?, ?, ?, ?, 'sandbox', 'paid', ?, ?)
      `);
      const insertHistory = db.prepare(
        'INSERT INTO order_status_history (order_id, status, note, created_at) VALUES (?, ?, ?, ?)'
      );
      const decStock = db.prepare(
        'UPDATE products SET stock = stock - ?, sold_count = sold_count + ? WHERE id = ?'
      );

      const demoOrders = [
        {
          days: 5,
          status: 'delivered',
          items: [
            { slug: 'jinhao-159', qty: 1, options: [{ kind: 'ink_color', value: 'blue' }] },
            { slug: 'colorful-daily-pens', qty: 2 },
            {
              slug: 'notebook-hardcover-classic',
              qty: 1,
              options: [{ kind: 'page_count', value: '80' }],
            },
          ],
          note: 'تحویل به مشتری در تهران',
        },
        {
          days: 3,
          status: 'processing',
          items: [
            {
              slug: 'waterman-preface-black',
              qty: 1,
              options: [
                { kind: 'body_color', value: 'black-gold' },
                { kind: 'ink_color', value: 'black' },
              ],
            },
          ],
          note: 'در حال آماده‌سازی برای ارسال',
        },
        {
          days: 1,
          status: 'shipped',
          items: [
            { slug: 'lamy-color-set', qty: 1 },
            { slug: 'purple-promo-pen', qty: 3, options: [{ kind: 'ink_color', value: 'purple' }] },
          ],
          note: 'تحویل به پست — کد رهگیری ۲۴۵۹۸۷',
        },
      ];

      const findOptionValue = db.prepare(
        `SELECT po.id AS option_id, po.name AS option_name, po.sort_order,
                pov.id AS option_value_id, pov.label AS value_label,
                pov.color_hex, pov.price_delta
         FROM product_options po
         JOIN product_option_values pov ON pov.option_id = po.id
         WHERE po.product_id = ? AND po.kind = ? AND pov.value = ?`
      );

      for (const [i, order] of demoOrders.entries()) {
        const lines = order.items.map((item) => {
          const p = productMap[item.slug];
          const selections = (item.options || []).map((option) => {
            const row = findOptionValue.get(p.id, option.kind, option.value);
            if (!row) throw new Error(`گزینه نمونه پیدا نشد: ${item.slug}/${option.value}`);
            return row;
          });
          const unitPrice = p.price + selections.reduce((sum, option) => sum + option.price_delta, 0);
          return {
            p,
            qty: item.qty,
            unitPrice,
            subtotal: unitPrice * item.qty,
            selections,
            variantKey: selections
              .map((option) => `${option.option_id}:${option.option_value_id}`)
              .sort()
              .join('|'),
          };
        });
        const subtotal = lines.reduce((sum, line) => sum + line.subtotal, 0);
        const shipping = calculateShipping(subtotal);
        const total = subtotal + shipping;
        const createdAt = isoDaysAgo(order.days);
        const orderNumber = generateOrderNumber(db);
        const orderId = insertOrder.run(
          demoId,
          orderNumber,
          subtotal,
          shipping,
          total,
          order.status,
          'سارا محمدی',
          config.demo.phone,
          config.demo.email,
          'تهران',
          'تهران',
          'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
          '1965738492',
          i === 0 ? 'لطفاً پیش از ارسال تماس بگیرید.' : '',
          createdAt,
          createdAt
        ).lastInsertRowid;

        for (const line of lines) {
          const orderItemId = insertItem.run(
            orderId,
            line.p.id,
            line.p.name,
            line.unitPrice,
            line.qty,
            line.subtotal,
            line.variantKey
          ).lastInsertRowid;
          line.selections.forEach((option, index) => {
            insertItemOption.run(
              orderItemId,
              option.option_id,
              option.option_value_id,
              option.option_name,
              option.value_label,
              option.color_hex,
              option.price_delta,
              index
            );
          });
          decStock.run(line.qty, line.qty, line.p.id);
          productMap[line.p.slug].stock -= line.qty;
          productMap[line.p.slug].sold += line.qty;
        }

        insertPayment.run(
          orderId,
          total,
          `SBX-DEMO-${orderNumber}`,
          `REF-DEMO-${orderNumber.slice(-6)}`,
          createdAt,
          createdAt
        );
        insertHistory.run(orderId, 'pending_payment', 'سفارش ثبت شد و در انتظار پرداخت قرار گرفت.', createdAt);
        insertHistory.run(orderId, 'paid', 'پرداخت آزمایشی با موفقیت تأیید شد.', createdAt);
        insertHistory.run(orderId, 'processing', 'سفارش برای آماده‌سازی به انبار ارسال شد.', createdAt);
        if (order.status === 'shipped' || order.status === 'delivered') {
          insertHistory.run(orderId, 'shipped', 'سفارش تحویل پست شد.', createdAt);
        }
        if (order.status === 'delivered') {
          insertHistory.run(orderId, 'delivered', order.note, createdAt);
        }
      }
    }

    return { adminId, demoId, productCount: products.length };
  });

  const result = run();
  return { seeded: true, ...result };
}

module.exports = { seedDatabase, products, categories };
