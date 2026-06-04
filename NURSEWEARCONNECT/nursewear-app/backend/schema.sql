-- NurseWear Connect Database Schema (PostgreSQL)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users / Profiles
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'student' CHECK (role IN ('student', 'nurse', 'vendor', 'admin')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended')),
  business_name TEXT,
  location TEXT,
  business_description TEXT,
  avatar_url TEXT,
  measurements JSONB DEFAULT '{"bust": "0", "waist": "0", "hips": "0"}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO categories (name) VALUES
  ('Scrubs'), ('Lab Coats'), ('Jackets'), ('Shoes'), ('Accessories')
ON CONFLICT DO NOTHING;

-- Products
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  vendor_id UUID REFERENCES users(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  gender TEXT CHECK (gender IN ('Male', 'Female', 'Unisex')) DEFAULT 'Unisex',
  price_kes INTEGER NOT NULL,
  rating NUMERIC DEFAULT 0.0,
  reviews_count INTEGER DEFAULT 0,
  tag TEXT,
  images TEXT[] DEFAULT '{}',
  description TEXT,
  material TEXT DEFAULT 'High-quality, breathable fabric designed for all-day comfort.',
  features TEXT[] DEFAULT '{}',
  in_stock BOOLEAN DEFAULT TRUE,
  stock_count INTEGER DEFAULT 0,
  available_sizes TEXT[] DEFAULT '{"XS","S","M","L","XL","XXL"}',
  available_colors JSONB DEFAULT '[]',
  sub_category TEXT,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  total_amount NUMERIC NOT NULL,
  shipping_address TEXT NOT NULL,
  currency TEXT DEFAULT 'KES',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','processing','ready','delivered','cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) NOT NULL,
  quantity INTEGER NOT NULL,
  size TEXT,
  color TEXT,
  embroidery_details TEXT,
  custom_measurements JSONB,
  price_at_purchase NUMERIC NOT NULL
);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id UUID REFERENCES users(id) NOT NULL,
  receiver_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  product_id UUID REFERENCES products(id) NOT NULL,
  vendor_id UUID REFERENCES users(id),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5) NOT NULL,
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) NOT NULL,
  payment_method TEXT DEFAULT 'M-Pesa',
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending','completed','failed')),
  mpesa_receipt TEXT,
  amount NUMERIC NOT NULL,
  phone_number TEXT,
  transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Favorites
CREATE TABLE IF NOT EXISTS favorites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  product_id UUID REFERENCES products(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Seed demo admin
INSERT INTO users (full_name, email, phone_number, password_hash, role) VALUES
  ('Admin User', 'admin@nursewear.co.ke', '+254700000000', '$2a$10$rIC3nJdX5f3G7QC.8E9u8.3QZb0bF/pEQ4tYxcvDWVJHkl3qPsTDm', 'admin')
ON CONFLICT DO NOTHING;

-- Seed sample products
INSERT INTO products (name, category, gender, price_kes, rating, reviews_count, tag, description, in_stock, available_sizes, stock_count, featured) VALUES
  ('UEAB Sky-Blue Scrub Set', 'Scrubs', 'Unisex', 3500, 4.8, 124, 'BESTSELLER', 'University of Eastern Africa Baraton official sky-blue scrub set with embroidery slot for name and logo. Breathable cotton blend.', TRUE, '{"XS","S","M","L","XL","XXL"}', 50, TRUE),
  ('Clinical Lab Coat', 'Lab Coats', 'Unisex', 2800, 4.6, 87, 'NEW', 'Professional white lab coat suitable for clinical sessions. Features front pockets and durable stitching.', TRUE, '{"S","M","L","XL","XXL"}', 30, TRUE),
  ('Surgical Scrub Top', 'Scrubs', 'Female', 1800, 4.5, 56, NULL, 'Comfortable women''s surgical scrub top with side pockets. Available in multiple colours.', TRUE, '{"XS","S","M","L","XL"}', 40, FALSE),
  ('Men''s Scrub Trousers', 'Scrubs', 'Male', 1600, 4.3, 42, NULL, 'Durable men''s drawstring scrub trousers. Elastic waistband with deep pockets.', TRUE, '{"S","M","L","XL","XXL"}', 35, FALSE),
  ('Theatre Clogs', 'Shoes', 'Unisex', 2200, 4.7, 91, 'TOP RATED', 'Anti-slip theatre clogs ideal for clinical environments. Easy to clean.', TRUE, '{"36","37","38","39","40","41","42","43","44","45"}', 25, FALSE),
  ('Nursing Jacket', 'Jackets', 'Female', 3200, 4.4, 33, NULL, 'Warm nursing jacket for cold wards. Full zipper with badge loop.', TRUE, '{"XS","S","M","L","XL"}', 20, FALSE),
  ('Stethoscope Holder', 'Accessories', 'Unisex', 450, 4.2, 18, NULL, 'Clip-on stethoscope holder for scrubs. Durable plastic clip.', TRUE, '{"One Size"}', 100, FALSE),
  ('Unisex Full Scrub Set', 'Scrubs', 'Unisex', 4500, 4.9, 203, 'PREMIUM', 'Complete scrub set (top + trousers). Custom embroidery available. Moisture-wicking fabric.', TRUE, '{"XS","S","M","L","XL","XXL"}', 60, TRUE)
ON CONFLICT DO NOTHING;
