export const SITE = {
  name: "Автошук",
  url: "https://avtoshuk.com",
  tagline: "Автозапчастини, розборки та СТО по всій Україні",
};

export type City = { slug: string; name: string; in: string };
export const cities: City[] = [
  { slug: "kyiv", name: "Київ", in: "у Києві" },
  { slug: "lviv", name: "Львів", in: "у Львові" },
  { slug: "dnipro", name: "Дніпро", in: "у Дніпрі" },
  { slug: "odesa", name: "Одеса", in: "в Одесі" },
  { slug: "kharkiv", name: "Харків", in: "у Харкові" },
];

export type Brand = { slug: string; name: string; models: { slug: string; name: string; years: string }[] };
export const brands: Brand[] = [
  { slug: "volkswagen", name: "Volkswagen", models: [
    { slug: "passat-b6", name: "Passat B6", years: "2005–2010" },
    { slug: "golf-5", name: "Golf 5", years: "2003–2008" },
    { slug: "tiguan", name: "Tiguan", years: "2007–н.ч." },
  ]},
  { slug: "skoda", name: "Skoda", models: [
    { slug: "octavia-a7", name: "Octavia A7", years: "2013–2020" },
    { slug: "octavia-a5", name: "Octavia A5", years: "2004–2013" },
    { slug: "fabia", name: "Fabia", years: "2007–н.ч." },
  ]},
  { slug: "toyota", name: "Toyota", models: [
    { slug: "camry-xv50", name: "Camry XV50", years: "2011–2017" },
    { slug: "corolla-e150", name: "Corolla E150", years: "2006–2013" },
    { slug: "rav4", name: "RAV4", years: "2005–н.ч." },
  ]},
  { slug: "renault", name: "Renault", models: [
    { slug: "megane-3", name: "Megane 3", years: "2008–2016" },
    { slug: "logan", name: "Logan", years: "2004–н.ч." },
    { slug: "duster", name: "Duster", years: "2010–н.ч." },
  ]},
  { slug: "bmw", name: "BMW", models: [
    { slug: "3-e90", name: "3 Series E90", years: "2004–2013" },
    { slug: "5-e60", name: "5 Series E60", years: "2003–2010" },
    { slug: "x5-e70", name: "X5 E70", years: "2006–2013" },
  ]},
  { slug: "daewoo", name: "Daewoo / ЗАЗ", models: [
    { slug: "lanos", name: "Lanos", years: "1997–н.ч." },
    { slug: "sens", name: "Sens", years: "2004–н.ч." },
  ]},
];

export type Category = { slug: string; name: string; tip: string };
export const categories: Category[] = [
  { slug: "galmivni-kolodky", name: "Гальмівні колодки", tip: "Міняйте колодки, коли товщина накладки менша за 3 мм. Передні зношуються швидше за задні, зазвичай у 1,5–2 рази." },
  { slug: "masliani-filtry", name: "Масляні фільтри", tip: "Масляний фільтр міняють разом із маслом кожні 10–15 тис. км або раз на рік." },
  { slug: "pidviska", name: "Підвіска", tip: "Стукіт на нерівностях найчастіше означає зношені стійки стабілізатора чи опорні підшипники." },
  { slug: "akumuliatory", name: "Акумулятори", tip: "Середній строк служби акумулятора 4–6 років. Взимку слабкий акумулятор виявляється першим." },
  { slug: "remin-grm", name: "Ремінь ГРМ", tip: "Ремінь ГРМ міняють у комплекті з роликами й помпою, зазвичай кожні 60–90 тис. км. Обрив може пошкодити двигун." },
  { slug: "svichky", name: "Свічки запалювання", tip: "Звичайні свічки міняють кожні 30 тис. км, іридієві служать до 60–100 тис. км." },
];

export const services = ["Діагностика", "Ремонт підвіски", "Заміна масла", "Шиномонтаж", "Ремонт двигуна", "Розвал-сходження"];

export type Business = {
  slug: string; name: string; type: "sto" | "rozbirka" | "shop";
  city: string; address: string; phone: string; brands: string[];
  services: string[]; premium: boolean; description: string;
};
export const businesses: Business[] = [
  { slug: "avtomaister-kyiv", name: "АвтоМайстер", type: "sto", city: "kyiv", address: "вул. Прикладна, 1", phone: "+380 44 000 00 01", brands: ["volkswagen", "skoda"], services: ["Діагностика", "Ремонт підвіски", "Заміна масла"], premium: true, description: "Тестова картка. СТО з гарантією на роботи." },
  { slug: "rozbirka-lviv", name: "Розборка Захід", type: "rozbirka", city: "lviv", address: "вул. Прикладна, 2", phone: "+380 32 000 00 02", brands: ["toyota", "renault"], services: [], premium: false, description: "Тестова картка. Б/у запчастини з Європи." },
  { slug: "stolitsia-sto", name: "Столиця СТО", type: "sto", city: "kyiv", address: "пр. Прикладний, 10", phone: "+380 44 000 00 03", brands: ["bmw"], services: ["Діагностика", "Ремонт двигуна"], premium: false, description: "Тестова картка. Спеціалізація: BMW." },
  { slug: "dnipro-detail", name: "Дніпро Деталь", type: "shop", city: "dnipro", address: "вул. Прикладна, 5", phone: "+380 56 000 00 04", brands: ["daewoo", "renault"], services: [], premium: true, description: "Тестова картка. Магазин нових запчастин." },
  { slug: "odesa-shyna", name: "Одеса Шина", type: "sto", city: "odesa", address: "вул. Прикладна, 7", phone: "+380 48 000 00 05", brands: [], services: ["Шиномонтаж", "Розвал-сходження"], premium: false, description: "Тестова картка. Шиномонтаж і сходження." },
  { slug: "kharkiv-motor", name: "Харків Мотор", type: "rozbirka", city: "kharkiv", address: "вул. Прикладна, 9", phone: "+380 57 000 00 06", brands: ["volkswagen", "skoda", "bmw"], services: [], premium: false, description: "Тестова картка. Розборка німецьких авто." },
];

export const typeLabels = { sto: "СТО", rozbirka: "Розборка", shop: "Магазин" } as const;

export const cityBySlug = (s: string) => cities.find((c) => c.slug === s);
export const brandBySlug = (s: string) => brands.find((b) => b.slug === s);
export const categoryBySlug = (s: string) => categories.find((c) => c.slug === s);
