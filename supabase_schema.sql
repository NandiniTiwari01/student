-- ============================================
-- STUDENT BAZAR - COMPLETE SUPABASE SCHEMA
-- ============================================
-- Run this entire script in the Supabase SQL Editor
-- to set up your database for the Student Bazar app
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Profiles table (stores role & phone)
-- This table links to auth.users and stores additional user information
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('buyer','seller','admin')),
  phone_number text,
  display_name text,
  created_at timestamptz DEFAULT now()
);

-- Products table (sellers' listings)
-- Stores all product information including seller details and status
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  seller_name text NOT NULL,
  whatsapp_number text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('Books','Electronics','Clothing','Furniture','Sports','Other')),
  price numeric NOT NULL CHECK (price > 0),
  image_url text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold')),
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- TRIGGER FUNCTION FOR NEW USER PROFILES
-- ============================================

-- Function to create a new profile for a new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, display_name)
  VALUES (new.id, 'buyer', new.raw_user_meta_data->>'name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created in auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on tables
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PRODUCTS TABLE POLICIES
-- ============================================

-- Policy: Anyone can view available products (public read)
CREATE POLICY "public_select_products"
  ON public.products
  FOR SELECT
  USING (true);

-- Policy: Authenticated users can insert products (seller_id must match auth.uid())
CREATE POLICY "insert_own_product"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = seller_id);

-- Policy: Users can update their own products, admins can update any
CREATE POLICY "update_own_or_admin"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = seller_id 
    OR EXISTS (
      SELECT 1 FROM public.profiles p 
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- Policy: Users can delete their own products, admins can delete any
CREATE POLICY "delete_own_or_admin"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = seller_id 
    OR EXISTS (
      SELECT 1 FROM public.profiles p 
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ============================================
-- PROFILES TABLE POLICIES
-- ============================================

-- Policy: Users can insert their own profile
CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Users can view their own profile and public profiles
CREATE POLICY "profiles_select_own_and_public"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR role = 'seller');

-- Policy for public read access for debugging (can be removed in production)
-- CREATE POLICY "public_read_for_debugging" ON public.profiles FOR SELECT USING (true);


-- ============================================
-- STORAGE BUCKET SETUP
-- ============================================
-- Note: You need to create this bucket in the Supabase Dashboard
-- Go to Storage > Create bucket > Name: "product_images" > Set as Public

-- If running this script after creating the bucket, you can set policies:
-- Run these commands after creating the bucket in the Dashboard

-- Allow authenticated users to upload to their own folder
INSERT INTO storage.buckets (id, name, public)
VALUES ('product_images', 'product_images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policy: Allow authenticated users to upload files
CREATE POLICY "authenticated_can_upload"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product_images');

-- Storage policy: Allow public read access to product images
CREATE POLICY "public_can_read"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'product_images');

-- Storage policy: Users can update/delete their own uploads
CREATE POLICY "users_can_manage_own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product_images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "users_can_delete_own"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'product_images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Index on products for faster filtering by status
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);

-- Index on products for faster filtering by seller
CREATE INDEX IF NOT EXISTS idx_products_seller ON public.products(seller_id);

-- Index on products for faster category filtering
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);

-- Index on profiles for faster role lookups
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ============================================
-- INITIAL ADMIN USER (OPTIONAL)
-- ============================================
-- After creating your first user account, you can promote them to admin:
-- UPDATE public.profiles SET role = 'admin' WHERE id = 'YOUR_USER_ID';

-- ============================================
-- SETUP COMPLETE
-- ============================================
-- Your Student Bazar database is now ready!
-- 
-- Next steps:
-- 1. If you haven't already, create the 'product_images' storage bucket in Supabase Dashboard and make it PUBLIC.
-- 2. Run this updated SQL script in your Supabase SQL Editor.
-- 3. Set your environment variables in your app (.env file).
-- 4. Try signing up a new user!
