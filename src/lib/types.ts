export type User = {
  id: string;
  name: string;
  email: string;
  college: string;
  phone: string; // For WhatsApp
  avatar: string; // URL or identifier from placeholder images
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
