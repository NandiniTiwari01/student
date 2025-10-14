import type { Product, User, Review } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id);

const users: User[] = [];

const reviews: Review[] = [];

const products: Product[] = [];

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
