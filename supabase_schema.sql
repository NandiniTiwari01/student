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
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer','seller','admin')),
  phone_number text,
  display_name text,
  college text,
  avatar text,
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
  category text NOT NULL CHECK (category IN ('Textbooks','Electronics','Furniture','Clothing','Dorm Essentials','Bikes & Scooters','Other')),
  price numeric NOT NULL CHECK (price > 0),
  image_url text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold')),
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- RLS (ROW LEVEL SECURITY) POLICIES
-- ============================================

-- Enable RLS on tables that need it
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES TABLE POLICIES
-- ============================================
-- Allow public read access to profiles
CREATE POLICY "public_read_profiles" 
  ON public.profiles 
  FOR SELECT USING (true);

-- Users can insert their own profile
CREATE POLICY "profiles_insert_own" 
  ON public.profiles 
  FOR INSERT TO authenticated 
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles_update_own" 
  ON public.profiles 
  FOR UPDATE TO authenticated 
  USING (auth.uid() = id);

-- ============================================
-- PRODUCTS TABLE POLICIES
-- ============================================
-- Anyone can view available products
CREATE POLICY "public_select_products" 
  ON public.products 
  FOR SELECT USING (true);

-- Authenticated users can insert products
CREATE POLICY "insert_own_product" 
  ON public.products 
  FOR INSERT TO authenticated 
  WITH CHECK (auth.uid() = seller_id);

-- Users can update their own products, admins can update any
CREATE POLICY "update_own_or_admin" 
  ON public.products 
  FOR UPDATE TO authenticated 
  USING (auth.uid() = seller_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Users can delete their own products, admins can delete any
CREATE POLICY "delete_own_or_admin" 
  ON public.products 
  FOR DELETE TO authenticated 
  USING (auth.uid() = seller_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');


-- ============================================
-- DB TRIGGER FOR NEW USERS
-- ============================================
-- This function will be called by a trigger when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, phone_number, college, avatar, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'phone_number',
    NEW.raw_user_meta_data->>'college',
    NEW.raw_user_meta_data->>'avatar',
    'buyer' -- Default role
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create the trigger that calls the function
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ============================================
-- STORAGE BUCKET & POLICIES
-- ============================================
-- Create a public bucket for product images if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('product_images', 'product_images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to their own folder in product_images
CREATE POLICY "authenticated_can_upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK ( bucket_id = 'product_images' AND auth.uid()::text = (storage.foldername(name))[1] );

-- Allow public read access to all objects in product_images bucket
CREATE POLICY "public_read_product_images"
  ON storage.objects FOR SELECT
  USING ( bucket_id = 'product_images' );

-- Users can update/delete their own uploads
CREATE POLICY "users_can_manage_own_images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING ( bucket_id = 'product_images' AND auth.uid()::text = (storage.foldername(name))[1] );

CREATE POLICY "users_can_delete_own_images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING ( bucket_id = 'product_images' AND auth.uid()::text = (storage.foldername(name))[1] );


-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_seller ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ============================================
-- SETUP COMPLETE
-- ============================================
