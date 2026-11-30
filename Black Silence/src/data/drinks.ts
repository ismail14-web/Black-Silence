export interface Category {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  haloClass: string;
  coverImage: string;
}

export interface Drink {
  id: string;
  categoryId: string;
  name: string;
  shortName: string;
  price: number;
  size: string;
  notes: string;
  shortNotes: string;
  haloClass: string;
  checkoutHaloClass: string;
  image: string;
  alt: string;
  featured?: boolean;
}

export interface HeroProduct {
  id: string;
  drinkId: string;
  displayName: string;
  bgBase: string;
  bgGlowPrimary: string;
  bgGlowSecondary: string;
  textHex: string;
  info: string;
  image: string;
  alt: string;
  elemTopRight: {
    src: string;
    alt: string;
    className: string;
  };
  elemBottomLeft: {
    src: string;
    alt: string;
    className: string;
  };
}

export interface CartItem {
  drinkId: string;
  quantity: number;
}

export type FulfillmentMode = 'pickup' | 'delivery';

export type OrderStatus = 'received' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface OrderLineItem {
  drinkId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  mode: FulfillmentMode;
  status: OrderStatus;
  scheduledDay: string;
  scheduledTime: string;
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  items: OrderLineItem[];
  cloudFoam: boolean;
  total: number;
  createdAt: string;
}

export const CLOUD_FOAM_PRICE = 6;

const IMG_MATCHA = '/assets/aistudio/matcha__d7525608.webp';
const IMG_FRAPPE = '/assets/aistudio/frappe__f748a200.webp';
const IMG_DARK_SILENCE = '/assets/aistudio/signatures_2cdbe746.webp';
const IMG_MOJITO = '/assets/aistudio/mojito__af32f1ad.webp';

const IMG_PISTACHIO =
  'https://lh3.googleusercontent.com/aida/ALJJyrBPWqXF8cIF3FDlMGJKgdAzbVzrbBps7nZCcSlvOKi64OCnwS2COpcHnOKfegGWACV6W0M06f5E9dAHB-jGPLDWZuaivDOZerDwFjZSoxM_HLwsUI5MwH0jMQlgugrRdmloeUyPQewCX0HV7Fyk3X7fkXbbM1wSIc6qjrOv-_0sgDy3vX8Yzs5PDKIFYaL7cPUYHgONpj27_MBzSRejMWf23eeT8mZs18wBbrkHDu4ovWvnhrlbT9CoOAA';
const IMG_RUBY =
  'https://lh3.googleusercontent.com/aida/ALJJyrBsoLrKUARJbnsVR3JwAXtDaIFZPYr9dhzdqeCy-Ak-CpYmVrCJHmW81vZ-wNTeyjtx5jXl1t6-bK6gpL3Lr7cJU3nI8HVdHLZ9tQrC_SgJjBVpcYhC00L4Y7FoLUP31wNjPblK4kJQhR2xbVpHRdMKGlTvxUA9z63b_XmGNumU9tJIqXqrnr8azcOVDObBSmdoG1ruH7yFG9rSfbHimd0Bm5H4QepO5TM5xOq0QJaJinm4Zg';
const IMG_GOLDEN =
  'https://lh3.googleusercontent.com/aida/ALJJyrCk3SAzSTpg8VWDCpAXjqvr-qPfdUUetWZGU9Fhc1gsRTwRhSv60WanWZNtSqEqTqPVymd9lEb1GdbAyWQqQAB7uOVN3YylVM3Sa4t8Nh590zhxXQDdYrZfLJfoxqBqSRW1G_xNfLcNMrHLMLqmTf_S0whw7H2LJFubdT8UDvsH2wV1aXOInYwjpMeO8CIddoeYi7QPR1YYwwh4OVuWJlV6FONKczKjiGhKL4KqPfD1zeOlWT7z';
const IMG_BLACK_FOREST =
  'https://lh3.googleusercontent.com/aida/ALJJyrCf-hygiMsDjXG4muBxwuUG2N-y59zhIi5yf3tk3LChvKNwm2BShoDV4tUcz7a9vHMq1BDYImBhFRuYNd2eEWmhbkH3LuW66_35lFtxSQz8dPFYGJy7qB88fAV7vi7tLKE90UeLVXMLcYmeJWGuFLTYu8aTsZfb5Yq_ubqmNYQY_l1XUnd4phcBeq1NO_wzc9DDZFypgdQCJ3emFmqZ301lBXL-zGp3hQkw_mi9fomjpe35qOBu';
const IMG_CINEMA =
  'https://lh3.googleusercontent.com/aida/ALJJyrBZDp6Tk90qN-HU85SLknAvDZVw20Udfsvxv9EZZ6_Ge-KEDN20R3Kqse7xXc7BiBWlZ6o2t7PZPN5uXiQE2S0CPVZIF6dBnaPg3C8HyIj_XZ3BcJYoKo1k_3Ac-dewGpPAl_pMG2JxFJLtycZ8Zm3m1AqJsBA1bTcxrpHuBjJbm9baQWe0woGWvJBpqUxQxpXfJ8AN7pWriGPXJjeh3x4Ap36B5RwikzpBQP6P4VgeoryGN_rO';
const IMG_SPANISH =
  'https://lh3.googleusercontent.com/aida/ALJJyrC6dwEch-Oh_9LcjS7diXcSQ1b3icOGHmMO25ZiL1ADpiGeWSQr6jjwrQCLacRCEbprNHBoRk8DnEmBcj78yRp36UQRlaJTkjI2PZtZoe98VnV-4pjDv9TOPDLkhfGvF61LzR8w9Oxi93ySMh3EPr4qTr3ZIrG12lQY7BzFfMfTCXE-8zrzIE-DoUEoE3cBBxSTSqxmMrMI4jJg5Hla3W8bDsk0e8-QW4cgXxOXqkwT4sjm1qYkHcDn3Rog';

export const PRESET_DRINK_IMAGES = [
  { label: 'Matcha Cup', url: IMG_MATCHA },
  { label: 'Caramel Frappe', url: IMG_FRAPPE },
  { label: 'Dark Silence', url: IMG_DARK_SILENCE },
  { label: 'Blue Mojito', url: IMG_MOJITO },
  { label: 'Medina Pistachio', url: IMG_PISTACHIO },
  { label: 'Ruby Latte', url: IMG_RUBY },
  { label: 'Golden Latte', url: IMG_GOLDEN },
  { label: 'Black Forest', url: IMG_BLACK_FOREST },
  { label: 'Cinema Latte', url: IMG_CINEMA },
  { label: 'Spanish Iced Latte', url: IMG_SPANISH },
];

export const HERO_PRODUCTS: HeroProduct[] = [
  {
    id: 'matcha',
    drinkId: 'matcha-cup',
    displayName: 'Matcha',
    bgBase: '#1C3622',
    bgGlowPrimary: '#3D6E43',
    bgGlowSecondary: '#74A366',
    textHex: '#FAF7F2',
    info: '28dh · 16oz grande · ceremonial matcha & cloud foam',
    image: IMG_MATCHA,
    alt: 'Matcha Cup iced signature drink with cloud foam',
    elemTopRight: {
      src: '/assets/aistudio/Gemini_Generated_Image_advt2advt2advt2a-removebg-preview_786991d9.png',
      alt: 'Bamboo matcha whisk and matcha powder splash',
      className:
        '-top-2 -right-8 sm:-top-5 sm:-right-22 lg:-right-28 w-36 sm:w-52 lg:w-64',
    },
    elemBottomLeft: {
      src: '/assets/aistudio/Gemini_Generated_Image_m906f9m906f9m906-removebg-preview_ca65a88d.png',
      alt: 'Ceremonial matcha powder mound and green tea leaves',
      className:
        'bottom-3 -left-8 sm:bottom-5 sm:-left-22 lg:-left-28 w-36 sm:w-52 lg:w-64',
    },
  },
  {
    id: 'caramel-crunch',
    drinkId: 'caramel-crunch-frappe',
    displayName: 'Caramel Crunch',
    bgBase: '#452310',
    bgGlowPrimary: '#945826',
    bgGlowSecondary: '#D19352',
    textHex: '#FAF7F2',
    info: '28dh · 16oz grande · caramel crunch & whipped cream',
    image: IMG_FRAPPE,
    alt: 'Caramel Crunch Frappe topped with whipped cream and caramel drizzle',
    elemTopRight: {
      src: '/assets/aistudio/elem_frappe__2b47ec4a.webp',
      alt: 'Salted caramel ribbon and caramel cube',
      className:
        '-top-2 -right-8 sm:-top-5 sm:-right-20 lg:-right-26 w-32 sm:w-44 lg:w-56',
    },
    elemBottomLeft: {
      src: '/assets/aistudio/elem-frappe_38cedd84.webp',
      alt: 'Caramel cubes and roasted coffee beans',
      className:
        'bottom-3 -left-8 sm:bottom-5 sm:-left-24 lg:-left-32 w-36 sm:w-52 lg:w-64',
    },
  },
  {
    id: 'dark-silence',
    drinkId: 'dark-silence',
    displayName: 'Dark Silence',
    bgBase: '#120A07',
    bgGlowPrimary: '#3A2016',
    bgGlowSecondary: '#6B4330',
    textHex: '#FAF7F2',
    info: '28dh · 16oz grande · double espresso & cloud foam',
    image: IMG_DARK_SILENCE,
    alt: 'Signature Dark Silence iced coffee layered with cream and cloud foam',
    elemTopRight: {
      src: '/assets/aistudio/Gemini_Generated_Image_9x7ugc9x7ugc9x7u-removebg-preview_bf03bdb9.png',
      alt: 'Cream splash and roasted espresso beans',
      className:
        '-top-1 -right-8 sm:-top-3 sm:-right-22 lg:-right-28 w-36 sm:w-52 lg:w-64',
    },
    elemBottomLeft: {
      src: '/assets/aistudio/Gemini_Generated_Image_dxo4spdxo4spdxo4-removebg-preview_d8e1e897.png',
      alt: 'Roasted coffee beans and fine espresso grounds',
      className:
        'bottom-3 -left-8 sm:bottom-5 sm:-left-22 lg:-left-28 w-36 sm:w-52 lg:w-64',
    },
  },
  {
    id: 'mojito',
    drinkId: 'blue-mojito',
    displayName: 'Mojito',
    bgBase: '#0A2638',
    bgGlowPrimary: '#195E80',
    bgGlowSecondary: '#3E9AB8',
    textHex: '#FAF7F2',
    info: '28dh · 16oz grande · blue curaçao, fresh mint & ice',
    image: IMG_MOJITO,
    alt: 'Blue Mojito iced cooler with fresh mint leaves',
    elemTopRight: {
      src: '/assets/aistudio/Gemini_Generated_Image_pyy7czpyy7czpyy7-removebg-preview_910cb46e.png',
      alt: 'Sparkling water splash and fresh mint leaves',
      className:
        '-top-2 -right-8 sm:-top-5 sm:-right-22 lg:-right-28 w-36 sm:w-52 lg:w-64',
    },
    elemBottomLeft: {
      src: '/assets/aistudio/Gemini_Generated_Image_dnaldzdnaldzdnal-removebg-preview_6a77e89f.png',
      alt: 'Crystal ice cubes and fresh mint leaves',
      className:
        'bottom-3 -left-8 sm:bottom-5 sm:-left-22 lg:-left-28 w-36 sm:w-52 lg:w-64',
    },
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'our-matcha',
    slug: 'our-matcha',
    name: 'Our Matcha',
    subtitle: 'Uji ceremonial blends',
    description: 'First-harvest ceremonial Uji matcha whisked to order with silky milk and salted cloud foam.',
    haloClass: 'bg-halo-pistachio',
    coverImage: IMG_MATCHA,
  },
  {
    id: 'the-chocolatier',
    slug: 'the-chocolatier',
    name: 'The Chocolatier',
    subtitle: 'Fondu & cocoa artistry',
    description: 'Melted Belgian dark chocolate, blanc ganache swirls, and cold-velvet cacao pours.',
    haloClass: 'bg-halo-cocoa',
    coverImage: IMG_BLACK_FOREST,
  },
  {
    id: 'the-frappes',
    slug: 'the-frappes',
    name: 'The Frappes',
    subtitle: 'Blended crunch & cream',
    description: 'Ice-whipped signature frappes finished with whipped cream domes and salted caramel ribbons.',
    haloClass: 'bg-halo-caramel',
    coverImage: IMG_FRAPPE,
  },
  {
    id: 'the-mojitos',
    slug: 'the-mojitos',
    name: 'The Mojitos',
    subtitle: 'Botanical sparkling ice',
    description: 'Crisp sparkling refreshers muddled with garden mint, citrus zest, and botanical syrups.',
    haloClass: 'bg-[#CFE3EC]',
    coverImage: IMG_MOJITO,
  },
  {
    id: 'the-signatures',
    slug: 'the-signatures',
    name: 'The Signatures',
    subtitle: 'House original icons',
    description: 'Black Silence Co. original layered creations that define our bar in Marrakech and Casablanca.',
    haloClass: 'bg-halo-ruby',
    coverImage: IMG_DARK_SILENCE,
  },
  {
    id: 'ice-coffee',
    slug: 'ice-coffee',
    name: 'Ice Coffee',
    subtitle: 'Cold ristretto pours',
    description: 'Double ristretto shots pulled over crystal ice with condensed milk, caramel, and foam.',
    haloClass: 'bg-halo-vanilla',
    coverImage: IMG_SPANISH,
  },
  {
    id: 'the-classics',
    slug: 'the-classics',
    name: 'The Classics',
    subtitle: 'Timeless espresso craft',
    description: 'Balanced, pure coffee-bar essentials crafted for slow mornings and late-evening focus.',
    haloClass: 'bg-halo-golden',
    coverImage: IMG_GOLDEN,
  },
];

export const INITIAL_DRINKS: Drink[] = [
  // 1. Our Matcha
  {
    id: 'matcha-cup',
    categoryId: 'our-matcha',
    name: 'Matcha Cup',
    shortName: 'Matcha Cup',
    price: 28,
    size: '16oz grande',
    notes: 'ceremonial matcha, cold milk, cloud foam',
    shortNotes: 'matcha, cloud foam',
    haloClass: 'bg-halo-pistachio',
    checkoutHaloClass: 'bg-halo-pistachio/60',
    image: IMG_MATCHA,
    alt: 'Matcha Cup iced signature drink with cloud foam',
    featured: true,
  },
  {
    id: 'strawberry-matcha',
    categoryId: 'our-matcha',
    name: 'Strawberry Matcha Cloud',
    shortName: 'Strawberry Matcha',
    price: 32,
    size: '16oz grande',
    notes: 'house strawberry purée, uji matcha, oat milk',
    shortNotes: 'strawberry, matcha',
    haloClass: 'bg-halo-ruby',
    checkoutHaloClass: 'bg-halo-ruby/60',
    image: IMG_RUBY,
    alt: 'Strawberry Matcha Cloud layered drink',
  },
  {
    id: 'pistachio-matcha',
    categoryId: 'our-matcha',
    name: 'Pistachio Matcha Velvet',
    shortName: 'Pistachio Matcha',
    price: 32,
    size: '16oz grande',
    notes: 'medina pistachio cream, ceremonial matcha, ice',
    shortNotes: 'pistachio, matcha',
    haloClass: 'bg-halo-pistachio',
    checkoutHaloClass: 'bg-halo-pistachio/60',
    image: IMG_PISTACHIO,
    alt: 'Pistachio Matcha Velvet drink',
  },
  {
    id: 'vanilla-matcha',
    categoryId: 'our-matcha',
    name: 'Madagascar Vanilla Matcha',
    shortName: 'Vanilla Matcha',
    price: 30,
    size: '16oz grande',
    notes: 'vanilla bean infusion, ceremonial matcha, foam',
    shortNotes: 'vanilla, matcha',
    haloClass: 'bg-halo-vanilla',
    checkoutHaloClass: 'bg-halo-vanilla/80',
    image: IMG_MATCHA,
    alt: 'Madagascar Vanilla Matcha drink',
  },

  // 2. The Chocolatier
  {
    id: 'chocolat-fondu-blanc',
    categoryId: 'the-chocolatier',
    name: 'Chocolat Fondu x Blanc',
    shortName: 'Chocolat Fondu',
    price: 32,
    size: '12oz / 16oz',
    notes: 'melted belgian dark chocolate, blanc ganache, steamed velvet',
    shortNotes: 'fondu, chocolat blanc',
    haloClass: 'bg-halo-cocoa',
    checkoutHaloClass: 'bg-halo-cocoa/70',
    image: IMG_DARK_SILENCE,
    alt: 'Chocolat Fondu x Chocolat Blanc signature cocoa cup',
    featured: true,
  },
  {
    id: 'black-forest',
    categoryId: 'the-chocolatier',
    name: 'Black Forest Cocoa',
    shortName: 'Black Forest',
    price: 28,
    size: '16oz grande',
    notes: 'red fruit purée, dark chocolate shards, cloud foam',
    shortNotes: 'red fruit, cocoa',
    haloClass: 'bg-halo-berry',
    checkoutHaloClass: 'bg-halo-berry/70',
    image: IMG_BLACK_FOREST,
    alt: 'Black Forest iced drink with red fruit purée and chocolate shavings',
  },
  {
    id: 'white-velvet-mocha',
    categoryId: 'the-chocolatier',
    name: 'White Velvet Mocha',
    shortName: 'White Velvet Mocha',
    price: 30,
    size: '16oz grande',
    notes: 'white chocolate cream, single ristretto, ice',
    shortNotes: 'white cocoa, espresso',
    haloClass: 'bg-halo-vanilla',
    checkoutHaloClass: 'bg-halo-vanilla/80',
    image: IMG_SPANISH,
    alt: 'White Velvet Mocha iced chocolate drink',
  },
  {
    id: 'praline-cacao',
    categoryId: 'the-chocolatier',
    name: 'Hazelnut Praline Cacao',
    shortName: 'Praline Cacao',
    price: 32,
    size: '16oz grande',
    notes: 'roasted hazelnut praline, dark cocoa, whipped cream',
    shortNotes: 'praline, dark cocoa',
    haloClass: 'bg-halo-caramel',
    checkoutHaloClass: 'bg-halo-caramel/70',
    image: IMG_FRAPPE,
    alt: 'Hazelnut Praline Cacao drink',
  },

  // 3. The Frappes
  {
    id: 'caramel-crunch-frappe',
    categoryId: 'the-frappes',
    name: 'Caramel Crunch Frappe',
    shortName: 'Caramel Crunch',
    price: 28,
    size: '16oz grande',
    notes: 'espresso blend, caramel crunch, whipped cream',
    shortNotes: 'caramel crunch, cream',
    haloClass: 'bg-halo-caramel',
    checkoutHaloClass: 'bg-halo-caramel/70',
    image: IMG_FRAPPE,
    alt: 'Caramel Crunch Frappe topped with whipped cream and caramel drizzle',
    featured: true,
  },
  {
    id: 'cinema-frappe',
    categoryId: 'the-frappes',
    name: 'Cinema Caramel Frappe',
    shortName: 'Cinema Frappe',
    price: 30,
    size: '16oz grande',
    notes: 'buttered popcorn syrup, salted caramel, whipped dome',
    shortNotes: 'popcorn, caramel',
    haloClass: 'bg-halo-golden',
    checkoutHaloClass: 'bg-halo-golden/80',
    image: IMG_CINEMA,
    alt: 'Cinema Caramel Frappe with popcorn notes',
  },
  {
    id: 'mocha-fudge-frappe',
    categoryId: 'the-frappes',
    name: 'Mocha Fudge Frappe',
    shortName: 'Mocha Fudge',
    price: 30,
    size: '16oz grande',
    notes: 'double espresso, cocoa fudge swirl, whipped cream',
    shortNotes: 'cocoa fudge, cream',
    haloClass: 'bg-halo-cocoa',
    checkoutHaloClass: 'bg-halo-cocoa/70',
    image: IMG_FRAPPE,
    alt: 'Mocha Fudge Frappe drink',
  },
  {
    id: 'pistachio-frappe',
    categoryId: 'the-frappes',
    name: 'Pistachio Cream Frappe',
    shortName: 'Pistachio Frappe',
    price: 32,
    size: '16oz grande',
    notes: 'roasted pistachio butter, vanilla cream, blended ice',
    shortNotes: 'pistachio, cream',
    haloClass: 'bg-halo-pistachio',
    checkoutHaloClass: 'bg-halo-pistachio/60',
    image: IMG_PISTACHIO,
    alt: 'Pistachio Cream Frappe drink',
  },

  // 4. The Mojitos
  {
    id: 'blue-mojito',
    categoryId: 'the-mojitos',
    name: 'Blue Mojito',
    shortName: 'Blue Mojito',
    price: 28,
    size: '16oz grande',
    notes: 'blue curaçao, fresh garden mint, sparkling ice',
    shortNotes: 'blue curaçao, fresh mint',
    haloClass: 'bg-[#CFE3EC]',
    checkoutHaloClass: 'bg-[#CFE3EC]/70',
    image: IMG_MOJITO,
    alt: 'Blue Mojito iced cooler with fresh mint leaves',
    featured: true,
  },
  {
    id: 'ruby-berry-mojito',
    categoryId: 'the-mojitos',
    name: 'Ruby Berry Mojito',
    shortName: 'Ruby Mojito',
    price: 28,
    size: '16oz grande',
    notes: 'crushed strawberries, lime, mint, sparkling water',
    shortNotes: 'strawberry, fresh mint',
    haloClass: 'bg-halo-ruby',
    checkoutHaloClass: 'bg-halo-ruby/60',
    image: IMG_RUBY,
    alt: 'Ruby Berry Mojito iced cooler',
  },
  {
    id: 'passion-citrus-mojito',
    categoryId: 'the-mojitos',
    name: 'Golden Passion Mojito',
    shortName: 'Passion Mojito',
    price: 30,
    size: '16oz grande',
    notes: 'passion fruit nectar, fresh mint, sparkling citrus',
    shortNotes: 'passion fruit, mint',
    haloClass: 'bg-halo-golden',
    checkoutHaloClass: 'bg-halo-golden/80',
    image: IMG_GOLDEN,
    alt: 'Golden Passion Mojito sparkling refresher',
  },
  {
    id: 'classic-mint-mojito',
    categoryId: 'the-mojitos',
    name: 'Emerald Lime Mojito',
    shortName: 'Emerald Mojito',
    price: 25,
    size: '16oz grande',
    notes: 'fresh pressed lime, garden mint, crushed crystal ice',
    shortNotes: 'lime, crushed mint',
    haloClass: 'bg-halo-pistachio',
    checkoutHaloClass: 'bg-halo-pistachio/60',
    image: IMG_MOJITO,
    alt: 'Emerald Lime Mojito drink',
  },

  // 5. The Signatures
  {
    id: 'dark-silence',
    categoryId: 'the-signatures',
    name: 'Signature Dark Silence',
    shortName: 'Dark Silence',
    price: 28,
    size: '16oz grande',
    notes: 'double espresso, cream cascade, salted cloud foam',
    shortNotes: 'espresso, cloud foam',
    haloClass: 'bg-halo-cocoa',
    checkoutHaloClass: 'bg-halo-cocoa/70',
    image: IMG_DARK_SILENCE,
    alt: 'Signature Dark Silence iced coffee layered with cream and cloud foam',
    featured: true,
  },
  {
    id: 'medina-pistachio',
    categoryId: 'the-signatures',
    name: 'Medina Pistachio',
    shortName: 'Medina Pistachio',
    price: 28,
    size: '16oz grande',
    notes: 'espresso, cold milk, pistachio purée, cloud foam',
    shortNotes: 'pistachio, cloud foam',
    haloClass: 'bg-halo-pistachio',
    checkoutHaloClass: 'bg-halo-pistachio/60',
    image: IMG_PISTACHIO,
    alt: 'Medina Pistachio iced signature drink with cloud foam',
  },
  {
    id: 'ruby-latte',
    categoryId: 'the-signatures',
    name: 'Ruby Latte',
    shortName: 'Ruby Latte',
    price: 28,
    size: '16oz grande',
    notes: 'espresso, milk, strawberry purée, cloud foam',
    shortNotes: 'strawberry, cloud foam',
    haloClass: 'bg-halo-ruby',
    checkoutHaloClass: 'bg-halo-ruby/60',
    image: IMG_RUBY,
    alt: 'Ruby Latte iced signature drink with strawberry purée',
  },
  {
    id: 'golden-latte',
    categoryId: 'the-signatures',
    name: 'Golden Latte',
    shortName: 'Golden Latte',
    price: 28,
    size: '16oz grande',
    notes: 'espresso, salted caramel, vanilla, cloud foam',
    shortNotes: 'caramel, vanilla',
    haloClass: 'bg-halo-golden',
    checkoutHaloClass: 'bg-halo-golden/80',
    image: IMG_GOLDEN,
    alt: 'Golden Latte iced signature drink with caramel and vanilla',
  },

  // 6. Ice Coffee
  {
    id: 'spanish-iced-latte',
    categoryId: 'ice-coffee',
    name: 'Spanish Iced Latte',
    shortName: 'Spanish Latte',
    price: 25,
    size: '16oz grande',
    notes: 'double espresso, cold milk, sweet condensed milk',
    shortNotes: 'condensed milk, ice',
    haloClass: 'bg-halo-vanilla',
    checkoutHaloClass: 'bg-halo-vanilla/80',
    image: IMG_SPANISH,
    alt: 'Spanish Iced Latte with condensed milk',
  },
  {
    id: 'cinema-latte',
    categoryId: 'ice-coffee',
    name: 'Cinema Iced Latte',
    shortName: 'Cinema Latte',
    price: 28,
    size: '16oz grande',
    notes: 'popcorn glaze, caramel, espresso, cloud foam',
    shortNotes: 'popcorn, caramel',
    haloClass: 'bg-halo-caramel',
    checkoutHaloClass: 'bg-halo-caramel/70',
    image: IMG_CINEMA,
    alt: 'Cinema Latte iced coffee with popcorn and caramel',
  },
  {
    id: 'iced-dark-americano',
    categoryId: 'ice-coffee',
    name: 'Iced Double Americano',
    shortName: 'Iced Americano',
    price: 22,
    size: '16oz grande',
    notes: 'double origin espresso pulled slow over crystal ice',
    shortNotes: 'double shot, ice',
    haloClass: 'bg-halo-cocoa',
    checkoutHaloClass: 'bg-halo-cocoa/70',
    image: IMG_DARK_SILENCE,
    alt: 'Iced Double Americano drink',
  },
  {
    id: 'iced-caramel-macchiato',
    categoryId: 'ice-coffee',
    name: 'Iced Caramel Macchiato',
    shortName: 'Caramel Macchiato',
    price: 27,
    size: '16oz grande',
    notes: 'vanilla milk, ristretto pour, golden caramel drizzle',
    shortNotes: 'vanilla, caramel',
    haloClass: 'bg-halo-golden',
    checkoutHaloClass: 'bg-halo-golden/80',
    image: IMG_GOLDEN,
    alt: 'Iced Caramel Macchiato drink',
  },

  // 7. The Classics
  {
    id: 'classic-flat-white',
    categoryId: 'the-classics',
    name: 'Velvet Flat White',
    shortName: 'Flat White',
    price: 24,
    size: '8oz / 12oz',
    notes: 'double ristretto with micro-textured steamed milk',
    shortNotes: 'ristretto, microfoam',
    haloClass: 'bg-halo-vanilla',
    checkoutHaloClass: 'bg-halo-vanilla/80',
    image: IMG_SPANISH,
    alt: 'Velvet Flat White espresso classic',
  },
  {
    id: 'classic-cortado',
    categoryId: 'the-classics',
    name: 'Silence Cortado',
    shortName: 'Cortado',
    price: 20,
    size: '6oz',
    notes: 'equal parts bold house espresso and silky warm milk',
    shortNotes: 'espresso, warm milk',
    haloClass: 'bg-halo-cocoa',
    checkoutHaloClass: 'bg-halo-cocoa/70',
    image: IMG_DARK_SILENCE,
    alt: 'Silence Cortado espresso drink',
  },
  {
    id: 'classic-golden-latte',
    categoryId: 'the-classics',
    name: 'Classic Vanilla Latte',
    shortName: 'Vanilla Latte',
    price: 26,
    size: '12oz',
    notes: 'espresso blend, madagascar vanilla, steamed milk',
    shortNotes: 'vanilla, espresso',
    haloClass: 'bg-halo-golden',
    checkoutHaloClass: 'bg-halo-golden/80',
    image: IMG_GOLDEN,
    alt: 'Classic Vanilla Latte drink',
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'BS-4812',
    mode: 'pickup',
    status: 'preparing',
    scheduledDay: 'Today',
    scheduledTime: 'ASAP (15 min)',
    customerName: 'Salma Bennani',
    phone: '+212 661 248 910',
    address: 'Pickup · 42 Rue Jean Jaurès, Gauthier',
    notes: 'Light ice on the Mojito',
    items: [
      {
        drinkId: 'matcha-cup',
        name: 'Matcha Cup',
        price: 28,
        quantity: 1,
        image: IMG_MATCHA,
      },
      {
        drinkId: 'blue-mojito',
        name: 'Blue Mojito',
        price: 28,
        quantity: 1,
        image: IMG_MOJITO,
      },
    ],
    cloudFoam: true,
    total: 62,
    createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: 'BS-4809',
    mode: 'delivery',
    status: 'ready',
    scheduledDay: 'Today',
    scheduledTime: '17:30',
    customerName: 'Youssef El Mansouri',
    phone: '+212 662 884 120',
    address: '18 Bd d’Anfa, Apt 6 · Casablanca',
    items: [
      {
        drinkId: 'dark-silence',
        name: 'Signature Dark Silence',
        price: 28,
        quantity: 2,
        image: IMG_DARK_SILENCE,
      },
      {
        drinkId: 'chocolat-fondu-blanc',
        name: 'Chocolat Fondu x Blanc',
        price: 32,
        quantity: 1,
        image: IMG_DARK_SILENCE,
      },
    ],
    cloudFoam: false,
    total: 88,
    createdAt: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
  },
];

export const INITIAL_CART: CartItem[] = [
  { drinkId: 'matcha-cup', quantity: 1 },
  { drinkId: 'blue-mojito', quantity: 1 },
];

export function getDrinkById(id: string, drinksList: Drink[] = INITIAL_DRINKS): Drink {
  return drinksList.find((d) => d.id === id) ?? drinksList[0] ?? INITIAL_DRINKS[0];
}
