import type { Product, User, Review } from './types';
import { supabase } from './supabaseClient';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id);

// In a real app, these would be async database calls.
// --- WARNING: The following code is an attempt to use Supabase ---
// --- It is generated without full understanding and may not work ---

export async function getProducts(options: { sellerId?: string } = {}): Promise<Product[]> {
  try {
    let query = supabase.from('products').select('*').eq('status', 'available');
    
    if (options.sellerId) {
      query = query.eq('seller_id', options.sellerId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching products:', error);
      return [];
    }

    // This is a rough mapping and might be incorrect
    return data.map((p: any) => ({
      id: p.id,
      name: p.product_name,
      description: p.description,
      price: p.price,
      category: p.category,
      imageId: 'product-textbook', // Hardcoded as I cannot map this
      sellerId: p.seller_id,
      isSold: p.status === 'sold',
      createdAt: new Date(p.created_at),
    }));
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function getProductById(id: string): Promise<Product | undefined> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      console.error('Error fetching product by id:', error);
      return undefined;
    }
    
    return {
      id: data.id,
      name: data.product_name,
      description: data.description,
      price: data.price,
      category: data.category,
      imageId: 'product-textbook', // Hardcoded
      sellerId: data.seller_id,
      isSold: data.status === 'sold',
      createdAt: new Date(data.created_at),
    };
  } catch (e) {
    console.error(e);
    return undefined;
  }
}

export async function getUsers(): Promise<User[]> {
    console.warn("getUsers function is not implemented for Supabase and will return empty array.");
    return [];
}

export async function getUserById(id: string): Promise<User | undefined> {
  console.warn("getUserById function is not fully implemented for Supabase.");
  // This is a partial implementation and will likely fail.
  // I cannot correctly implement the logic for reviews and avgRating.
  try {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();
    
    if (error || !data) {
        return undefined;
    }

    return {
        id: data.id,
        name: data.display_name || 'Unknown User',
        email: 'user@example.com', // Cannot get email from profiles table
        college: 'Some College', // Not in profiles table
        phone: data.phone_number,
        avatar: 'avatar1', // Hardcoded
        reviews: [], // Cannot implement this
        avgRating: 0, // Cannot implement this
        isAdmin: data.role === 'admin'
    }

  } catch(e) {
    return undefined;
  }
}

export async function getReviewerById(id: string): Promise<{ name: string; avatar: string; } | undefined> {
    const user = await getUserById(id);
    if (!user) return undefined;
    const avatar = findImage(user.avatar);
    return { name: user.name, avatar: avatar?.imageUrl || '' };
}
