export interface MediaAsset {
  id: string;
  src: string;
  alt: string;
  aspectRatio: '16:9' | '4:3';
  category: string;
  caption: string;
}

/**
 * Centralized photography manifest.
 * Replace any image URL here or via the Admin Dashboard media manager.
 */
export const MEDIA_LIBRARY = {
  heroBiryani: {
    id: 'hero-biryani',
    src: '/src/assets/images/hero_dum_biryani_1796229179992.jpg',
    alt: 'Saffron-layered Pakistani Chicken Dum Biryani served steaming in a hand-hammered copper pot',
    aspectRatio: '16:9' as const,
    category: 'Biryani',
    caption: 'Hand-hammered copper pot Chicken Dum Biryani finished with saffron and caramelized onions',
  },
  chickenPulao: {
    id: 'chicken-pulao',
    src: '/src/assets/images/dish_chicken_pulao_1796229179727.jpg',
    alt: 'Aromatic Yakhni Chicken Pulao in stoneware bowl with mint raita and fresh kachumber salad',
    aspectRatio: '4:3' as const,
    category: 'Pulao',
    caption: 'Slow-simmered Yakhni Chicken Pulao served with fresh green mint raita and kachumber',
  },
  bbqPlatter: {
    id: 'bbq-platter',
    src: '/src/assets/images/dish_bbq_platter_1796229180628.jpg',
    alt: 'Charcoal-grilled Pakistani BBQ platter featuring Chicken Tikka, Malai Boti, and Seekh Kebabs with mint and tamarind chutneys',
    aspectRatio: '4:3' as const,
    category: 'BBQ',
    caption: 'Live-coal BBQ platter with Chicken Tikka, Malai Boti, Seekh Kebabs, and house chutneys',
  },
  chickenKarahi: {
    id: 'chicken-karahi',
    src: '/src/assets/images/dish_chicken_karahi_1796229180814.jpg',
    alt: 'Traditional Lahori Chicken Karahi in an iron wok topped with ginger juliennes and green chilies beside garlic naan',
    aspectRatio: '4:3' as const,
    category: 'Chicken Specials',
    caption: 'Wok-seared Lahori Chicken Karahi garnished with ginger and served with blistered naan',
  },
  drinksDesserts: {
    id: 'drinks-desserts',
    src: '/src/assets/images/dish_drinks_desserts_1796229181949.jpg',
    alt: 'Chilled Mint Margarita, pistachio-topped Mango Lassi, and clay bowl of Shahi Kheer with almonds and silver leaf',
    aspectRatio: '4:3' as const,
    category: 'Drinks & Desserts',
    caption: 'Fresh Mint Margarita, Mango Lassi, and slow-reduced Shahi Kheer with pistachios',
  },
  kitchenCraft: {
    id: 'kitchen-craft',
    src: '/src/assets/images/kitchen_charcoal_craft_1796229182699.jpg',
    alt: 'Master grill chef tending skewers of marinated chicken boti and seekh kebabs over glowing charcoal embers',
    aspectRatio: '16:9' as const,
    category: 'Experience',
    caption: 'Inside the kitchen: skewered boti and kebabs seared over live hardwood charcoal embers',
  },
} satisfies Record<string, MediaAsset>;

export const GALLERY_ASSETS: MediaAsset[] = [
  MEDIA_LIBRARY.heroBiryani,
  MEDIA_LIBRARY.bbqPlatter,
  MEDIA_LIBRARY.chickenKarahi,
  MEDIA_LIBRARY.chickenPulao,
  MEDIA_LIBRARY.drinksDesserts,
  MEDIA_LIBRARY.kitchenCraft,
];
