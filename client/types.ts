// client/src/types.ts
export interface Variant {
  id: number;
  color: string | null;
  size: string | null;
  stock: number;
}

export interface Category {
  id: number;
  name: string;
}

export interface ProductImage {   // ⬅️ ՆՈՐ
  id: number;
  url: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  imageUrl: string | null;
  discountPercent: number | null;
  showDiscount: boolean;
  showColor: boolean;
  showSize: boolean;
  category: Category | null;
  variants: Variant[];
  images: ProductImage[];  
}