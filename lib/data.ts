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
      { slug: "passat-b8", name: "Passat B8", years: "2014–2023" },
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
      { slug: "kodiaq", name: "Kodiaq", years: "2016–н.ч." },
    ],
  },
  {
    slug: "toyota",
    name: "Toyota",
    models: [
      { slug: "camry-xv50", name: "Camry XV50", years: "2011–2017" },
      { slug: "corolla-e150", name: "Corolla E150", years: "2006–2013" },
      { slug: "rav4", name: "RAV4", years: "2005–н.ч." },
      { slug: "land-cruiser-prado", name: "Land Cruiser Prado", years: "2009–н.ч." },
    ],
  },
  {
    slug: "renault",
    name: "Renault",
    models: [
      { slug: "megane-3", name: "Megane 3", years: "2008–2016" },
      { slug: "megane-4", name: "Megane 4", years: "2016–н.ч." },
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
      { slug: "3-f30", name: "3 Series F30", years: "2011–2019" },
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
      { slug: "a6-c7", name: "A6 C7", years: "2011–2018" },
      { slug: "q5", name: "Q5", years: "2008–н.ч." },
    ],
  },
  {
    slug: "mercedes-benz",
    name: "Mercedes-Benz",
    models: [
      { slug: "e-class-w212", name: "E-Class W212", years: "2009–2016" },
      { slug: "c-class-w204", name: "C-Class W204", years: "2007–2014" },
      { slug: "sprinter", name: "Sprinter", years: "2006–н.ч." },
      { slug: "ml-gle", name: "ML / GLE", years: "2011–н.ч." },
    ],
  },
  {
    slug: "ford",
    name: "Ford",
    models: [
      { slug: "focus-3", name: "Focus 3", years: "2011–2018" },
      { slug: "fusion", name: "Fusion", years: "2012–2020" },
      { slug: "kuga", name: "Kuga / Escape", years: "2008–н.ч." },
    ],
  },
  {
    slug: "opel",
    name: "Opel",
    models: [
      { slug: "astra-j", name: "Astra J", years: "2009–2015" },
      { slug: "insignia", name: "Insignia", years: "2008–н.ч." },
      { slug: "zafira-b", name: "Zafira B", years: "2005–2014" },
      { slug: "vivaro", name: "Vivaro", years: "2001–н.ч." },
    ],
  },
  {
    slug: "hyundai",
    name: "Hyundai",
    models: [
      { slug: "tucson", name: "Tucson", years: "2004–н.ч." },
      { slug: "elantra", name: "Elantra", years: "2010–н.ч." },
      { slug: "sonata", name: "Sonata", years: "2010–н.ч." },
      { slug: "santa-fe", name: "Santa Fe", years: "2006–н.ч." },
    ],
  },
  {
    slug: "kia",
    name: "Kia",
    models: [
      { slug: "sportage", name: "Sportage", years: "2004–н.ч." },
      { slug: "ceed", name: "Ceed", years: "2006–н.ч." },
      { slug: "optima", name: "Optima", years: "2010–2020" },
      { slug: "sorento", name: "Sorento", years: "2009–н.ч." },
    ],
  },
  {
    slug: "nissan",
    name: "Nissan",
    models: [
      { slug: "qashqai", name: "Qashqai", years: "2007–н.ч." },
      { slug: "rogue-x-trail", name: "Rogue / X-Trail", years: "2014–н.ч." },
      { slug: "leaf", name: "Leaf", years: "2010–н.ч." },
    ],
  },
  {
    slug: "mazda",
    name: "Mazda",
    models: [
      { slug: "mazda-6", name: "Mazda 6", years: "2007–н.ч." },
      { slug: "mazda-3", name: "Mazda 3", years: "2009–н.ч." },
      { slug: "cx-5", name: "CX-5", years: "2012–н.ч." },
    ],
  },
  {
    slug: "honda",
    name: "Honda",
    models: [
      { slug: "civic", name: "Civic", years: "2006–н.ч." },
      { slug: "accord", name: "Accord", years: "2008–н.ч." },
      { slug: "cr-v", name: "CR-V", years: "2007–н.ч." },
    ],
  },
  {
    slug: "mitsubishi",
    name: "Mitsubishi",
    models: [
      { slug: "outlander", name: "Outlander", years: "2006–н.ч." },
      { slug: "lancer-x", name: "Lancer X", years: "2007–2017" },
      { slug: "pajero", name: "Pajero", years: "2006–н.ч." },
    ],
  },
  {
    slug: "peugeot",
    name: "Peugeot",
    models: [
      { slug: "308", name: "308", years: "2007–н.ч." },
      { slug: "3008", name: "3008", years: "2009–н.ч." },
      { slug: "partner", name: "Partner", years: "2008–н.ч." },
    ],
  },
  {
    slug: "citroen",
    name: "Citroën",
    models: [
      { slug: "c4", name: "C4", years: "2010–н.ч." },
      { slug: "berlingo", name: "Berlingo", years: "2008–н.ч." },
      { slug: "c5", name: "C5", years: "2008–н.ч." },
    ],
  },
  {
    slug: "volvo",
    name: "Volvo",
    models: [
      { slug: "xc60", name: "XC60", years: "2008–н.ч." },
      { slug: "xc90", name: "XC90", years: "2002–н.ч." },
      { slug: "v60", name: "V60", years: "2010–н.ч." },
    ],
  },
  {
    slug: "subaru",
    name: "Subaru",
    models: [
      { slug: "forester", name: "Forester", years: "2008–н.ч." },
      { slug: "outback", name: "Outback", years: "2009–н.ч." },
    ],
  },
  {
    slug: "suzuki",
    name: "Suzuki",
    models: [
      { slug: "vitara", name: "Vitara", years: "2015–н.ч." },
      { slug: "sx4", name: "SX4", years: "2006–н.ч." },
    ],
  },
  {
    slug: "chevrolet",
    name: "Chevrolet",
    models: [
      { slug: "aveo", name: "Aveo", years: "2004–н.ч." },
      { slug: "lacetti", name: "Lacetti", years: "2004–2013" },
      { slug: "cruze", name: "Cruze", years: "2009–2019" },
    ],
  },
  {
    slug: "lexus",
    name: "Lexus",
    models: [
      { slug: "rx", name: "RX", years: "2009–н.ч." },
      { slug: "nx", name: "NX", years: "2014–н.ч." },
      { slug: "es", name: "ES", years: "2012–н.ч." },
    ],
  },
  {
    slug: "jeep",
    name: "Jeep",
    models: [
      { slug: "cherokee", name: "Cherokee", years: "2014–н.ч." },
      { slug: "grand-cherokee", name: "Grand Cherokee", years: "2011–н.ч." },
      { slug: "compass", name: "Compass", years: "2017–н.ч." },
    ],
  },
  {
    slug: "dodge",
    name: "Dodge",
    models: [
      { slug: "journey", name: "Journey", years: "2009–2020" },
      { slug: "charger", name: "Charger", years: "2011–н.ч." },
    ],
  },
  {
    slug: "tesla",
    name: "Tesla",
    models: [
      { slug: "model-3", name: "Model 3", years: "2017–н.ч." },
      { slug: "model-y", name: "Model Y", years: "2020–н.ч." },
      { slug: "model-s", name: "Model S", years: "2012–н.ч." },
    ],
  },
  {
    slug: "seat",
    name: "SEAT",
    models: [
      { slug: "leon", name: "Leon", years: "2012–н.ч." },
      { slug: "ibiza", name: "Ibiza", years: "2008–н.ч." },
    ],
  },
  {
    slug: "fiat",
    name: "Fiat",
    models: [
      { slug: "doblo", name: "Doblo", years: "2005–н.ч." },
      { slug: "500", name: "500", years: "2007–н.ч." },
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

export const cityBySlug = (s: string) => cities.find((c) => c.slug === s);
export const brandBySlug = (s: string) => brands.find((b) => b.slug === s);
export const categoryBySlug = (s: string) => categories.find((c) => c.slug === s);
