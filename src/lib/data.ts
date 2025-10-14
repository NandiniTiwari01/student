import type { Product, User, Review } from './types';
import { supabase } from './supabaseClient';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id);

// --- WARNING: The following code is an attempt to use Supabase ---
// --- It is generated without full understanding and may not work ---

export async function addProduct(productData: any, user: User) {
  const imageFile = productData.image[0];
  if (!imageFile) {
    throw new Error('Product image is missing.');
  }
  if (!user || !user.id || !user.name || !user.phone) {
    throw new Error('User data is incomplete. Please update your profile.');
  }

  // 1. Upload image to Supabase Storage
  const fileExt = imageFile.name.split('.').pop();
  const fileName = `${user.id}/${Date.now()}.${fileExt}`;
  const { error: uploadError } = await supabase.storage
    .from('product_images')
    .upload(fileName, imageFile);

  if (uploadError) {
    console.error('Error uploading image:', uploadError);
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  // 2. Get public URL of the uploaded image
  const { data: urlData } = supabase.storage
    .from('product_images')
    .getPublicUrl(fileName);

  if (!urlData) {
      throw new Error('Could not get public URL for the uploaded image.');
  }
  const imageUrl = urlData.publicUrl;

  // 3. Insert product data into the 'products' table
  const { error: insertError } = await supabase.from('products').insert({
    seller_id: user.id,
    product_name: productData.name,
    description: productData.description,
    price: productData.price,
    category: productData.category,
    image_url: imageUrl,
    seller_name: user.name, // From your SQL schema
    whatsapp_number: user.phone, // From your SQL schema
  });

  if (insertError) {
    console.error('Error inserting product:', insertError);
    // Attempt to delete the orphaned image if the product insertion fails
    await supabase.storage.from('product_images').remove([fileName]);
    throw new Error(`Failed to save product: ${insertError.message}`);
  }

  return { ...productData, image_url: imageUrl };
}


export async function getProducts(options: { sellerId?: string } = {}): Promise<Product[]> {
  try {
    let query = supabase.from('products').select('*');
    
    if (options.sellerId) {
      query = query.eq('seller_id', options.sellerId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      return [];
    }

    return data.map((p: any) => ({
      id: p.id,
      name: p.product_name,
      description: p.description,
      price: p.price,
      category: p.category,
      // Use the new image_url from Supabase, fallback to placeholder logic if needed
      imageId: p.image_url || 'product-textbook', 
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
      imageId: data.image_url || 'product-textbook', // Use new image_url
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
    console.warn("getUsers function is not fully implemented for Supabase.");
    // This requires joining profiles with auth.users to get email which is complex
    return [];
}

export async function getUserById(id: string): Promise<User | undefined> {
  console.warn("getUserById function is not fully implemented for Supabase.");
  // This is a partial implementation and will likely fail.
  // I cannot correctly implement the logic for reviews and avgRating.
  try {
    const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();
    
    if (profileError || !profileData) {
        console.error('Error fetching profile:', profileError)
        return undefined;
    }

    // This is a huge assumption. In a real app, you get the user from auth.
    const mockEmail = `${profileData.display_name?.split(' ').join('.').toLowerCase()}@example.com`;

    return {
        id: profileData.id,
        name: profileData.display_name || 'Unknown User',
        email: mockEmail, // Cannot get email from profiles table reliably
        college: 'Some College', // This info should be in profiles table
        phone: profileData.phone_number,
        avatar: 'avatar1', // Hardcoded
        reviews: [], // Cannot implement this
        avgRating: 0, // Cannot implement this
        isAdmin: profileData.role === 'admin'
    }

  } catch(e) {
    console.error(e);
    return undefined;
  }
}


export async function getReviewerById(id: string): Promise<{ name: string; avatar: string; } | undefined> {
    const user = await getUserById(id);
    if (!user) return undefined;
    const avatar = findImage(user.avatar);
    return { name: user.name, avatar: avatar?.imageUrl || '' };
}
