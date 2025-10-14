import type { Product, User, Review } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id);

const users: User[] = [
  {
    id: 'user1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    college: 'State University',
    phone: '1234567890',
    avatar: 'avatar1',
    reviews: [],
    avgRating: 4.5,
    isAdmin: false,
  },
  {
    id: 'user2',
    name: 'Bob Williams',
    email: 'bob@example.com',
    college: 'City College',
    phone: '0987654321',
    avatar: 'avatar2',
    reviews: [],
    avgRating: 4.8,
    isAdmin: false,
  },
  {
    id: 'admin',
    name: 'Admin User',
    email: 'admin@studentbazar.com',
    college: 'Platform Admin',
    phone: '5555555555',
    avatar: 'avatar6',
    reviews: [],
    avgRating: 5,
    isAdmin: true,
  }
];

const reviews: Review[] = [
    { id: 'review1', reviewerId: 'user2', rating: 5, comment: 'Great seller, fast communication!', createdAt: new Date('2023-10-20T10:00:00Z')},
    { id: 'review2', reviewerId: 'user1', rating: 4, comment: 'Item was as described. Would buy from again.', createdAt: new Date('2023-10-21T14:30:00Z')}
];

users[0].reviews = [reviews[0]];
users[1].reviews = [reviews[1]];


const products: Product[] = [
  {
    id: 'prod1',
    name: 'Advanced Calculus Textbook',
    description: 'Slightly used textbook for MATH301. No highlighting or notes. Latest edition.',
    price: 65.00,
    category: 'Textbooks',
    imageId: 'product-textbook',
    sellerId: 'user1',
    isSold: false,
    createdAt: new Date('2023-10-22T09:00:00Z'),
  },
  {
    id: 'prod2',
    name: 'MacBook Air M1',
    description: '2020 model, 8GB RAM, 256GB SSD. Works perfectly, minor scratch on the corner. Includes charger.',
    price: 750.00,
    category: 'Electronics',
    imageId: 'product-laptop',
    sellerId: 'user2',
    isSold: false,
    createdAt: new Date('2023-10-21T18:00:00Z'),
  },
  {
    id: 'prod3',
    name: 'IKEA Desk Chair',
    description: 'Black ergonomic desk chair. Good for long study sessions. Wheels are a bit worn.',
    price: 40.00,
    category: 'Furniture',
    imageId: 'product-chair',
    sellerId: 'user1',
    isSold: true,
    createdAt: new Date('2023-10-20T11:00:00Z'),
  },
  {
    id: 'prod4',
    name: 'University Hoodie',
    description: 'Official university branded hoodie, size Medium. Barely worn.',
    price: 25.00,
    category: 'Clothing',
    imageId: 'product-hoodie',
    sellerId: 'user2',
    isSold: false,
    createdAt: new Date('2023-10-22T14:00:00Z'),
  },
  {
    id: 'prod5',
    name: 'LED Desk Lamp',
    description: 'Bright, flexible neck LED lamp with 3 color modes. Perfect for late-night studying.',
    price: 15.00,
    category: 'Dorm Essentials',
    imageId: 'product-lamp',
    sellerId: 'user1',
    isSold: false,
    createdAt: new Date('2023-10-21T10:00:00Z'),
  },
  {
    id: 'prod6',
    name: 'City Commuter Bike',
    description: 'Single-speed bike, great for getting around campus. Recently serviced.',
    price: 120.00,
    category: 'Bikes & Scooters',
    imageId: 'product-bike',
    sellerId: 'user2',
    isSold: false,
    createdAt: new Date('2023-10-19T15:00:00Z'),
  },
  {
    id: 'prod7',
    name: 'Noise-Cancelling Headphones',
    description: 'Sony WH-1000XM3. Excellent condition, comes with case and all accessories.',
    price: 150.00,
    category: 'Electronics',
    imageId: 'product-headphones',
    sellerId: 'user1',
    isSold: false,
    createdAt: new Date('2023-10-22T16:00:00Z'),
  },
    {
    id: 'prod8',
    name: 'Canvas Backpack',
    description: 'Durable backpack with laptop compartment. Fits up to a 15-inch laptop.',
    price: 30.00,
    category: 'Other',
    imageId: 'product-backpack',
    sellerId: 'user2',
    isSold: false,
    createdAt: new Date('2023-10-22T12:00:00Z'),
  },
];

// In a real app, these would be async database calls.
export async function getProducts(options: { sellerId?: string } = {}): Promise<Product[]> {
  await new Promise(resolve => setTimeout(resolve, 200));
  if (options.sellerId) {
    return products.filter(p => p.sellerId === options.sellerId);
  }
  return products;
}
export async function getProductById(id: string): Promise<Product | undefined> {
  await new Promise(resolve => setTimeout(resolve, 200));
  return products.find(p => p.id === id);
}

export async function getUsers(): Promise<User[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return users;
}

export async function getUserById(id: string): Promise<User | undefined> {
  await new Promise(resolve => setTimeout(resolve, 200));
  return users.find(u => u.id === id);
}

export async function getReviewerById(id: string): Promise<{ name: string; avatar: string; } | undefined> {
    const user = await getUserById(id);
    if (!user) return undefined;
    const avatar = findImage(user.avatar);
    return { name: user.name, avatar: avatar?.imageUrl || '' };
}
