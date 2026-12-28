export type ApplianceCategory = 'washing-machine' | 'refrigerator' | 'ac';

export interface SparePartImage {
  _id?: string;
  filename: string;
  url: string;
  alt?: string;
  imageId?: string;
  displayUrl?: string;
  thumbUrl?: string;
  deleteUrl?: string;
  provider?: string;
}

export interface SparePart {
  _id: string;
  name: string;
  slug: string;
  description: string;
  applianceCategory: ApplianceCategory;
  compatibleBrand: string;
  compatibleModel: string;
  condition: string;
  availabilityCount: number;
  images: SparePartImage[];
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInfo {
  slug: ApplianceCategory;
  label: string;
  shortLabel: string;
  image: string;
  count: number;
  availableCount: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface SparePartListResponse {
  success: boolean;
  data: SparePart[];
  pagination: Pagination;
}

export interface SparePartQuery {
  q?: string;
  category?: string;
  availability?: string;
  condition?: string;
  brand?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface SparePartPayload {
  name: string;
  description: string;
  applianceCategory: ApplianceCategory;
  compatibleBrand?: string;
  compatibleModel?: string;
  condition?: string;
  availabilityCount: number;
  images?: File[];
}

export const CATEGORY_LABELS: Record<ApplianceCategory, string> = {
  'washing-machine': 'Washing Machine',
  refrigerator: 'Refrigerator',
  ac: 'AC',
};

export const CATEGORY_ASSETS: Record<ApplianceCategory, string> = {
  'washing-machine': 'assets/Sample Images/machine image/Top-Loading-Washing-Machine-2.png',
  refrigerator: 'assets/Sample Images/machine image/fridge-2.jpg',
  ac: 'assets/Sample Images/machine image/split-ac-2.webp',
};
