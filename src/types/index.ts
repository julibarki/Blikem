export interface CategoryItem {
  id: string;
  name: string;
  description?: string;
  order?: number;
}

export type ProductCategory = string;

export interface Product {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  sku: string;
  brand: string;
  description: string;
  specs: {
    label: string;
    value: string;
  }[];
  priceRetail?: number;
  priceWholesale?: number;
  image: string;
  fallbackGradient: string;
  inStock?: boolean;
  stockQuantity?: number;
  minWholesaleQty?: number;
  isFeatured?: boolean;
  isVisible?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ProjectAdviceForm {
  name: string;
  company?: string;
  email: string;
  phone: string;
  projectType: 'residencial' | 'comercial' | 'industrial' | 'iluminacion' | 'otro';
  stage: 'anteproyecto' | 'en_obra' | 'remodelacion' | 'mantenimiento';
  details: string;
  needsLuminaryCalculation?: boolean;
}
