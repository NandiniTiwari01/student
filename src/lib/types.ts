export type User = {
  id: string;
  name: string;
  email: string;
  college: string;
  phone: string; // For WhatsApp
  avatar: string; // URL or identifier from placeholder images
  reviews: Review[];
  avgRating: number;
  isAdmin: boolean;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageId: string; // id from placeholder images OR a full URL from Supabase
  sellerId: string;
  isSold: boolean;
  createdAt: Date;
};

export type Review = {
  id: string;
  reviewerId: string;
  rating: number; // 1-5
  comment: string;
  createdAt: Date;
};
