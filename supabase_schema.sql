--
-- Profiles Table
-- Stores public-facing user data.
--
CREATE TABLE public.profiles (
  id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  updated_at timestamptz,
  display_name text,
  avatar text,
  college text,
  phone_number text,
  role text DEFAULT 'student'
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Policies for Profiles Table
--
CREATE POLICY "Public profiles are viewable by everyone."
ON public.profiles FOR SELECT
USING (true);

CREATE POLICY "Users can insert their own profile."
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile."
ON public.profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

--
-- Function and Trigger to create a profile on new user signup
--
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar, college, phone_number, role)
  VALUES (
    new.id,
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'avatar',
    new.raw_user_meta_data ->> 'college',
    new.raw_user_meta_data ->> 'phone_number',
    'student'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

--
-- Products Table
-- Stores product listings.
--
CREATE TABLE public.products (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  seller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  description text,
  price numeric NOT NULL CHECK (price > 0),
  category text NOT NULL CHECK (category IN ('Textbooks', 'Electronics', 'Furniture', 'Clothing', 'Dorm Essentials', 'Bikes & Scooters', 'Other')),
  image_url text,
  status text NOT NULL DEFAULT 'available',
  seller_name text,
  whatsapp_number text
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

--
-- Policies for Products Table
--
CREATE POLICY "Products are viewable by everyone."
ON public.products FOR SELECT
USING (true);

CREATE POLICY "Users can insert their own products."
ON public.products FOR INSERT
WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can update their own products."
ON public.products FOR UPDATE
USING (auth.uid() = seller_id)
WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can delete their own products."
ON public.products FOR DELETE
USING (auth.uid() = seller_id);

--
-- Product Images Storage Bucket
--
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product_images', 'product_images', true, 5242880, '{"image/jpeg","image/png","image/webp"}')
ON CONFLICT (id) DO NOTHING;

--
-- Policies for Product Images Bucket
--
CREATE POLICY "Anyone can view product images."
ON storage.objects FOR SELECT
USING (bucket_id = 'product_images');

CREATE POLICY "Authenticated users can upload product images."
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product_images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own product images."
ON storage.objects FOR DELETE
USING (bucket_id = 'product_images' AND owner = auth.uid());
