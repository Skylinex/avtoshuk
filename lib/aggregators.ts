export type Aggregator = {
  slug: string;
  name: string;
  shortName: string;
  url: string;
  badge: string;
  focus: "new" | "used" | "both";
  focusLabel: string;
  catalogSize: string;
  description: string;
  features: string[];
  searchUrl: (query: string) => string;
};

const q = (s: string) => encodeURIComponent(s.trim());

export const aggregators: Aggregator[] = [
  {
    slug: "avtopro",
    name: "Avtopro.ua",
    shortName: "Avtopro",
    url: "https://avtopro.ua/",
    badge: "№1 агрегатор",
    focus: "both",
    focusLabel: "Нові та б/у",
    catalogSize: "23 млн+ позицій",
    description:
      "Найбільший агрегатор автозапчастин в Україні: порівняння цін тисяч продавців, каталог авторозборок і захист покупки «Безпечна угода».",
    features: ["Безпечна угода", "Каталог розборок", "Пошук за OEM-номером"],
    searchUrl: (query) => `https://www.google.com/search?q=${q(`site:avtopro.ua ${query}`)}`,
  },
  {
    slug: "exist",
    name: "EXIST.UA",
    shortName: "EXIST",
    url: "https://exist.ua/uk/",
    badge: "Мережа 25+ міст",
    focus: "new",
    focusLabel: "Нові запчастини",
    catalogSize: "15 млн+ товарів",
    description:
      "Велика всеукраїнська мережа з фізичними магазинами, підбором за VIN-кодом, оригінальними каталогами та поверненням 30 днів.",
    features: ["Підбір за VIN", "Самовивіз у магазинах", "Повернення 30 днів"],
    searchUrl: (query) => `https://exist.ua/uk/search/?query=${q(query)}`,
  },
  {
    slug: "dok",
    name: "dok.ua",
    shortName: "dok.ua",
    url: "https://dok.ua/ua",
    badge: "Перевірка сумісності",
    focus: "new",
    focusLabel: "Нові запчастини",
    catalogSize: "Повний каталог ТО",
    description:
      "Спеціалізований магазин із функцією «Гараж» та перевіркою кожного замовлення спеціалістами на сумісність із вашим авто.",
    features: ["Функція «Гараж»", "Перевірка менеджером", "Пошук за VIN"],
    searchUrl: (query) => `https://www.google.com/search?q=${q(`site:dok.ua ${query}`)}`,
  },
  {
    slug: "ria",
    name: "Запчастини RIA.com",
    shortName: "RIA Запчастини",
    url: "https://zapchasti.ria.com/uk/",
    badge: "Топ для б/у",
    focus: "both",
    focusLabel: "Б/у та нові",
    catalogSize: "6,3 млн+ оголошень",
    description:
      "Великий маркетплейс від AUTO.RIA: багато перевірених авторозборок і приватних продавців із доставкою Новою поштою.",
    features: ["Перевірені продавці", "Багато розборок", "Фільтр за авто"],
    searchUrl: (query) => `https://zapchasti.ria.com/uk/search/?q=${q(query)}`,
  },
  {
    slug: "rozetka",
    name: "ROZETKA Авто",
    shortName: "ROZETKA",
    url: "https://auto.rozetka.com.ua/ua/avtozapchasti/c4630454/",
    badge: "Швидка доставка",
    focus: "new",
    focusLabel: "Нові + автотовари",
    catalogSize: "Сотні тисяч товарів",
    description:
      "Зручна доставка у відділення ROZETKA, оплата частинами, відгуки покупців — добре підходить для олив, фільтрів, АКБ і витратників.",
    features: ["Оплата частинами", "Відгуки з фото", "Точки видачі"],
    searchUrl: (query) => `https://rozetka.com.ua/ua/search/?text=${q(query)}`,
  },
  {
    slug: "prom",
    name: "Prom.ua",
    shortName: "Prom.ua",
    url: "https://prom.ua/ua/Avtozapchasti",
    badge: "Тисячі магазинів",
    focus: "both",
    focusLabel: "Нові та б/у",
    catalogSize: "Мільйони пропозицій",
    description:
      "Маркетплейс із тисячами українських продавців і розборок: часто тут можна знайти вигідну ціну або рідкісну деталь.",
    features: ["Пром-оплата", "Відгуки про продавців", "Широкий вибір"],
    searchUrl: (query) => `https://prom.ua/ua/search?search_term=${q(query)}`,
  },
  {
    slug: "olx",
    name: "OLX Автозапчастини",
    shortName: "OLX",
    url: "https://www.olx.ua/uk/zapchasti-dlya-transporta/",
    badge: "Приватні й розборки",
    focus: "used",
    focusLabel: "Переважно б/у",
    catalogSize: "Сотні тисяч оголошень",
    description:
      "Найбільша дошка оголошень в Україні: вигідно шукати б/у кузовні деталі, диски, фари та запчастини від місцевих розборок.",
    features: ["OLX Доставка", "Локальні продавці", "Торг із власником"],
    searchUrl: (query) =>
      `https://www.olx.ua/uk/zapchasti-dlya-transporta/q-${encodeURIComponent(
        query.trim().toLowerCase().replace(/\s+/g, "-")
      )}/`,
  },
];

export const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${q(query)}`;
