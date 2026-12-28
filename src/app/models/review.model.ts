export interface Review {
  _id: string;
  sparePartId: string | { _id: string; name: string; applianceCategory: string };
  customerName: string;
  rating: number;
  comment: string;
  status: 'approved' | 'pending' | 'rejected';
  createdAt: string;
}

export interface ReviewStats {
  averageRating: number | null;
  totalReviews: number;
}

export interface ReviewListResponse {
  success: boolean;
  data: Review[];
  stats?: ReviewStats;
}
