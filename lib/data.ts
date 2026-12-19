export const SITE = {
  name: "Автошук",
  url: "https://avtoshuk.com",
  tagline: "Агрегатор пошуку автозапчастин, розборок і СТО в Україні",
};

export type City = { slug: string; name: string; in: string; riaSlug: string };
export const cities: City[] = [
  { slug: "kyiv", name: "Київ", in: "у Києві", riaSlug: "city-kyev" },
  { slug: "lviv", name: "Львів", in: "у Львові", riaSlug: "city-lvov" },
  { slug: "dnipro", name: "Дніпро", in: "у Дніпрі", riaSlug: "city-dnepropetrovsk" },
  { slug: "odesa", name: "Одеса", in: "в Одесі", riaSlug: "city-odessa" },
  { slug: "kharkiv", name: "Харків", in: "у Харкові", riaSlug: "city-kharkov" },
  { slug: "zaporizhzhia", name: "Запоріжжя", in: "у Запоріжжі", riaSlug: "city-zaporozhe" },
  { slug: "vinnytsia", name: "Вінниця", in: "у Вінниці", riaSlug: "city-vinnica" },
  { slug: "poltava", name: "Полтава", in: "у Полтаві", riaSlug: "city-poltava" },
  { slug: "chernihiv", name: "Чернігів", in: "у Чернігові", riaSlug: "city-chernigov" },
  { slug: "cherkasy", name: "Черкаси", in: "у Черкасах", riaSlug: "city-cherkassy" },
  { slug: "zhytomyr", name: "Житомир", in: "у Житомирі", riaSlug: "city-zhitomir" },
  { slug: "sumy", name: "Суми", in: "у Сумах", riaSlug: "city-sumy" },
  { slug: "khmelnytskyi", name: "Хмельницький", in: "у Хмельницькому", riaSlug: "city-hmelnickij" },
  { slug: "rivne", name: "Рівне", in: "у Рівному", riaSlug: "city-rovno" },
  { slug: "ivano-frankivsk", name: "Івано-Франківськ", in: "в Івано-Франківську", riaSlug: "city-ivano-frankovsk" },
  { slug: "ternopil", name: "Тернопіль", in: "у Тернополі", riaSlug: "city-ternopol" },
  { slug: "lutsk", name: "Луцьк", in: "у Луцьку", riaSlug: "city-luck" },
  { slug: "uzhhorod", name: "Ужгород", in: "в Ужгороді", riaSlug: "city-uzhgorod" },
  { slug: "mykolaiv", name: "Миколаїв", in: "у Миколаєві", riaSlug: "city-nikolaev" },
  { slug: "chernivtsi", name: "Чернівці", in: "у Чернівцях", riaSlug: "city-chernovcy" },
];

export type Brand = { slug: string; name: string; models: { slug: string; name: string; years: string }[] };
export const brands: Brand[] = [
  {
    slug: "volkswagen",
    name: "Volkswagen",
    models: [
      { slug: "passat-b6", name: "Passat B6", years: "2005–2010" },
      { slug: "passat-b7", name: "Passat B7", years: "2010–2014" },
      { slug: "golf-5", name: "Golf 5", years: "2003–2008" },
      { slug: "golf-7", name: "Golf 7", years: "2012–2020" },
      { slug: "tiguan", name: "Tiguan", years: "2007–н.ч." },
      { slug: "jetta", name: "Jetta", years: "2010–н.ч." },
    ],
  },
  {
    slug: "skoda",
    name: "Skoda",
    models: [
      { slug: "octavia-a7", name: "Octavia A7", years: "2013–2020" },
      { slug: "octavia-a5", name: "Octavia A5", years: "2004–2013" },
      { slug: "fabia", name: "Fabia", years: "2007–н.ч." },
      { slug: "superb", name: "Superb", years: "2008–н.ч." },
    ],
  },
  {
    slug: "toyota",
    name: "Toyota",
    models: [
      { slug: "camry-xv50", name: "Camry XV50", years: "2011–2017" },
      { slug: "corolla-e150", name: "Corolla E150", years: "2006–2013" },
      { slug: "rav4", name: "RAV4", years: "2005–н.ч." },
    ],
  },
  {
    slug: "renault",
    name: "Renault",
    models: [
      { slug: "megane-3", name: "Megane 3", years: "2008–2016" },
      { slug: "logan", name: "Logan", years: "2004–н.ч." },
      { slug: "duster", name: "Duster", years: "2010–н.ч." },
      { slug: "scenic-3", name: "Scenic 3", years: "2009–2016" },
    ],
  },
  {
    slug: "bmw",
    name: "BMW",
    models: [
      { slug: "3-e90", name: "3 Series E90", years: "2004–2013" },
      { slug: "5-e60", name: "5 Series E60", years: "2003–2010" },
      { slug: "x5-e70", name: "X5 E70", years: "2006–2013" },
    ],
  },
  {
    slug: "audi",
    name: "Audi",
    models: [
      { slug: "a4-b8", name: "A4 B8", years: "2007–2015" },
      { slug: "a6-c6", name: "A6 C6", years: "2004–2011" },
      { slug: "q5", name: "Q5", years: "2008–н.ч." },
    ],
  },
  {
    slug: "ford",
    name: "Ford",
    models: [
      { slug: "focus-3", name: "Focus 3", years: "2011–2018" },
      { slug: "fusion", name: "Fusion", years: "2012–2020" },
      { slug: "kuga", name: "Kuga", years: "2008–н.ч." },
    ],
  },
  {
    slug: "opel",
    name: "Opel",
    models: [
      { slug: "astra-j", name: "Astra J", years: "2009–2015" },
      { slug: "insignia", name: "Insignia", years: "2008–н.ч." },
      { slug: "zafira-b", name: "Zafira B", years: "2005–2014" },
    ],
  },
  {
    slug: "hyundai",
    name: "Hyundai",
    models: [
      { slug: "tucson", name: "Tucson", years: "2004–н.ч." },
      { slug: "elantra", name: "Elantra", years: "2010–н.ч." },
      { slug: "sonata", name: "Sonata", years: "2010–н.ч." },
    ],
  },
  {
    slug: "daewoo",
    name: "Daewoo / ЗАЗ",
    models: [
      { slug: "lanos", name: "Lanos", years: "1997–н.ч." },
      { slug: "sens", name: "Sens", years: "2004–н.ч." },
    ],
  },
];

export type Category = {
  slug: string;
  name: string;
  searchWord: string;
  priceRange: string;
  topBrands: string[];
  tip: string;
};
export const categories: Category[] = [
  {
    slug: "galmivni-kolodky",
    name: "Гальмівні колодки",
    searchWord: "гальмівні колодки",
    priceRange: "600–2 500 ₴",
    topBrands: ["Brembo", "TRW", "ATE", "Ferodo", "Bosch", "Sangsin"],
    tip: "Міняйте колодки, коли товщина накладки менша за 3 мм. Передні зношуються у 1,5–2 рази швидше за задні. Гальмівні колодки краще купувати новими.",
  },
  {
    slug: "masliani-filtry",
    name: "Масляні фільтри",
    searchWord: "масляний фільтр",
    priceRange: "150–650 ₴",
    topBrands: ["MANN-FILTER", "Mahle", "Bosch", "WIX", "Purflux"],
    tip: "Масляний фільтр міняють разом із моторною оливою кожні 10–15 тис. км або раз на рік. Завжди перевіряйте діаметр ущільнювального кільця за VIN.",
  },
  {
    slug: "pidviska",
    name: "Підвіска та ходова",
    searchWord: "амортизатори важелі підвіска",
    priceRange: "500–4 500 ₴",
    topBrands: ["Lemförder", "TRW", "Sachs", "KYB", "Febi", "MOOG"],
    tip: "Стукіт на нерівностях найчастіше означає зношені стійки стабілізатора або сайлентблоки. Після заміни важелів чи наконечників обов'язково зробіть розвал-сходження.",
  },
  {
    slug: "akumuliatory",
    name: "Акумулятори",
    searchWord: "акумулятор авто",
    priceRange: "2 200–7 500 ₴",
    topBrands: ["Varta", "Bosch", "Exide", "Mutlu", "Banner", "Topla"],
    tip: "Середній строк служби АКБ — 4–6 років. Перед покупкою звіряйте ємність (Ah), пусковий струм (EN), габарити та полярність клем.",
  },
  {
    slug: "remin-grm",
    name: "Ремінь ГРМ",
    searchWord: "комплект ГРМ",
    priceRange: "1 800–6 500 ₴",
    topBrands: ["Gates", "Continental (ContiTech)", "INA", "Dayco", "SKF"],
    tip: "Ремінь ГРМ міняють у комплекті з роликами, натяжником і помпою кожні 60–90 тис. км. Обрив може призвести до капремонту двигуна.",
  },
  {
    slug: "svichky",
    name: "Свічки запалювання",
    searchWord: "свічки запалювання",
    priceRange: "120–700 ₴ / шт.",
    topBrands: ["NGK", "Denso", "Bosch", "Champion", "Beru"],
    tip: "Нікелеві свічки міняють кожні 30 тис. км, іридієві служать 60–100 тис. км. Не перетягуйте при монтажі та перевіряйте калильне число.",
  },
];

export const services = [
  "Діагностика авто",
  "Ремонт підвіски",
  "Заміна масла та фільтрів",
  "Шиномонтаж",
  "Ремонт двигуна",
  "Розвал-сходження",
  "Автоелектрик",
  "Авторозборка",
];

export type Business = {
  slug: string;
  name: string;
  type: "aggregator" | "shop" | "sto" | "rozbirka";
  url: string;
  cities: string[];
  brands: string[];
  premium: boolean;
  description: string;
};

export const businesses: Business[] = [
  {
    slug: "avtopro-ua",
    name: "Avtopro.ua",
    type: "aggregator",
    url: "https://avtopro.ua/",
    cities: ["kyiv", "lviv", "dnipro", "odesa", "kharkiv"],
    brands: brands.map((b) => b.slug),
    premium: true,
    description:
      "Найбільший український агрегатор автозапчастин (23 млн+ позицій). Порівняння цін від тисяч продавців, каталог авторозборок і «Безпечна угода».",
  },
  {
    slug: "exist-ua",
    name: "EXIST.UA",
    type: "shop",
    url: "https://exist.ua/uk/",
    cities: ["kyiv", "lviv", "dnipro", "odesa", "kharkiv"],
    brands: brands.map((b) => b.slug),
    premium: true,
    description:
      "Національна мережа з 25+ магазинів в Україні, підбір за VIN-кодом, доставка Новою поштою та повернення товару протягом 30 днів.",
  },
  {
    slug: "dok-ua",
    name: "dok.ua",
    type: "shop",
    url: "https://dok.ua/ua",
    cities: ["kyiv", "lviv", "dnipro", "odesa", "kharkiv"],
    brands: brands.map((b) => b.slug),
    premium: false,
    description:
      "Інтернет-магазин автозапчастин із перевіркою сумісності кожної деталі спеціалістами та функцією «Гараж» для вашого авто.",
  },
  {
    slug: "ria-zapchastyny",
    name: "Запчастини RIA.com",
    type: "rozbirka",
    url: "https://zapchasti.ria.com/uk/",
    cities: ["kyiv", "lviv", "dnipro", "odesa", "kharkiv"],
    brands: brands.map((b) => b.slug),
    premium: true,
    description:
      "6,3 млн+ оголошень про нові та б/у автозапчастини від перевірених інтернет-магазинів, авторозборок і приватних продавців.",
  },
];

export const typeLabels = {
  aggregator: "Агрегатор",
  shop: "Мережа магазинів",
  sto: "СТО",
  rozbirka: "Розборки й б/у",
} as const;

export const cityBySlug = (s: string) => cities.find((c) => c.slug === s);
export const brandBySlug = (s: string) => brands.find((b) => b.slug === s);
export const categoryBySlug = (s: string) => categories.find((c) => c.slug === s);
