export type Lang = 'en' | 'fr' | 'ar';

export type Localized = Record<Lang, string>;

export type CategoryId =
  | 'seating'
  | 'tables'
  | 'lighting'
  | 'decor'
  | 'storage'
  | 'bedroom'
  | 'accessories';

export type CategoryFilter = 'all' | CategoryId;

export type ProductOption = {
  id: string;
  name: Localized;
  hex: string;
  roughness?: number;
  metalness?: number;
};

export type ProductCustomization = {
  /** Mesh role that receives the selected colour. */
  colorRole: string;
  /** Mesh role that receives the selected material. */
  materialRole?: string;
  defaultColor: string;
  defaultMaterial?: string;
};

export type HotspotConfig = {
  position: [number, number, number];
  camera: [number, number, number];
  target: [number, number, number];
};

export type Product = {
  id: string;
  slug: string;
  category: CategoryId;
  collectionIds: string[];
  name: Localized;
  tagline: Localized;
  description: Localized;
  price: number;
  currency: 'MAD';
  /** Swap these image paths for supplied photography when it is available. */
  image: string;
  imageAlt: Localized;
  /** Path is set only when the GLB has been generated and verified. */
  model?: string;
  /** Camera position for the isolated product viewer. */
  viewerCamera?: [number, number, number];
  customize?: ProductCustomization;
  dimensions: {
    width: number;
    depth: number;
    height: number;
    seatHeight?: number;
  };
  materials: Localized;
  colors: ProductOption[];
  materialOptions?: ProductOption[];
  availability: 'in_stock' | 'made_to_order';
  featured: boolean;
  isNew?: boolean;
  createdAt: string;
  showroom?: HotspotConfig;
};

export type Collection = {
  id: string;
  slug: string;
  name: Localized;
  tagline: Localized;
  description: Localized;
  image: string;
};

export type CartItem = {
  key: string;
  productId: string;
  quantity: number;
  colorId: string;
  materialId?: string;
};

export type CartLine = CartItem & {
  product: Product;
  lineTotal: number;
};
