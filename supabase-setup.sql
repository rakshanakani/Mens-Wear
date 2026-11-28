-- ============================================================================
-- KORA MEN - Combined Supabase (PostgreSQL) Schema + Seed Script
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT DEFAULT 'Customer',
  phone TEXT,
  address_line1 TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE IF NOT EXISTS public.categories (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.products (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id BIGINT REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  discount_price NUMERIC(10, 2),
  sizes TEXT[] NOT NULL DEFAULT ARRAY['S','M','L','XL'],
  colors TEXT[] NOT NULL DEFAULT ARRAY['Black','Navy'],
  images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  stock INT NOT NULL DEFAULT 0,
  rating NUMERIC(3, 2) DEFAULT 4.5,
  sales_count INT DEFAULT 0,
  is_new_arrival BOOLEAN DEFAULT FALSE,
  is_best_seller BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'out_of_stock')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  subtotal NUMERIC(10, 2) NOT NULL,
  shipping_fee NUMERIC(10, 2) DEFAULT 0,
  total_amount NUMERIC(10, 2) NOT NULL,
  shipping_name TEXT NOT NULL,
  shipping_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_city TEXT NOT NULL,
  shipping_state TEXT NOT NULL,
  shipping_pincode TEXT NOT NULL,
  payment_method TEXT DEFAULT 'razorpay',
  payment_status TEXT DEFAULT 'pending',
  order_status TEXT DEFAULT 'placed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  quantity INT NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  selected_size TEXT,
  selected_color TEXT
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users read own orders" ON public.orders;
CREATE POLICY "Users read own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users create own orders" ON public.orders;
CREATE POLICY "Users create own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Seed Categories
INSERT INTO public.categories (name, slug, description, image_url, is_featured) VALUES
('Shirts', 'shirts', 'Crisp Oxford, linen, and tailored casual shirts.', 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80', TRUE),
('T-Shirts', 't-shirts', 'Heavyweight Supima cotton tees and polos.', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80', TRUE),
('Jeans', 'jeans', 'Selvedge, slim-tapered, and stretch denim.', 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80', TRUE),
('Trousers', 'trousers', 'Tailored chinos, pleated trousers, and cargos.', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80', FALSE),
('Jackets', 'jackets', 'Bomber, denim, leather, and quilted jackets.', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80', TRUE),
('Hoodies', 'hoodies', '380 GSM French terry hoodies and pullovers.', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80', FALSE),
('Formal Wear', 'formal-wear', 'Sharp two-piece suits, blazers, and tuxedos.', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80', TRUE),
('Ethnic Wear', 'ethnic-wear', 'Handloom kurtas, Bandhgalas, and Nehru vests.', 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80', TRUE),
('Shoes', 'shoes', 'Chelsea boots, loafers, and minimal sneakers.', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80', TRUE),
('Accessories', 'accessories', 'Watches, full-grain belts, wallets, sunglasses.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Seed Products
INSERT INTO public.products (category_id, name, brand, description, price, discount_price, sizes, colors, images, stock, rating, sales_count, is_new_arrival, is_best_seller)
SELECT c.id, p.name, p.brand, p.description, p.price, p.discount_price, p.sizes, p.colors, p.images, p.stock, p.rating, p.sales_count, p.is_new_arrival, p.is_best_seller
FROM (
  VALUES
  ('shirts', 'Alabaster Oxford Button-Down Shirt', 'Kora Signature', '100% combed Egyptian cotton Oxford weave with mother-of-pearl buttons.', 2499, 1799, ARRAY['S','M','L','XL','XXL'], ARRAY['White','Sky Blue','Navy'], ARRAY['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80'], 45, 4.75, 142, TRUE, TRUE),
  ('shirts', 'Coastal Linen Resort Shirt', 'Bombay Thread', 'Breathable European flax linen shirt ideal for humid Indian summers.', 2799, 2199, ARRAY['S','M','L','XL'], ARRAY['Beige','Olive','White'], ARRAY['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=80'], 32, 4.65, 98, TRUE, FALSE),
  ('t-shirts', 'Supima Heavyweight Crew Neck Tee', 'Kora Signature', '240 GSM ultra-soft Supima cotton jersey that holds its collar shape.', 1299, 999, ARRAY['S','M','L','XL','XXL'], ARRAY['Black','White','Sage','Navy'], ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80'], 85, 4.85, 310, FALSE, TRUE),
  ('jeans', 'Raw Indigo Selvedge Slim Jeans', 'Deccan Denim', '13.5 oz red-line selvedge denim with 1% elastane for mobility.', 3999, 2999, ARRAY['30','32','34','36','38'], ARRAY['Raw Indigo'], ARRAY['https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80'], 42, 4.85, 195, FALSE, TRUE),
  ('jackets', 'Cafe Racer Full-Grain Leather Jacket', 'Kora Signature', 'Supple lambskin leather jacket with YKK antique brass zippers.', 12999, 9999, ARRAY['S','M','L','XL'], ARRAY['Black','Espresso'], ARRAY['https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'], 14, 4.90, 84, FALSE, TRUE),
  ('hoodies', '400 GSM Heavyweight Fleece Hoodie', 'Vanguard Street', 'Ultra-dense combed cotton fleece hoodie with double-lined hood.', 2999, 2299, ARRAY['S','M','L','XL','XXL'], ARRAY['Black','Heather Grey','Forest Green'], ARRAY['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80'], 55, 4.85, 240, TRUE, TRUE),
  ('formal-wear', 'Midnight Navy Two-Piece Italian Suit', 'Savile & Sons', 'Half-canvas Super 110s wool-blend suit with notch lapels.', 14999, 11999, ARRAY['38','40','42','44'], ARRAY['Midnight Navy','Charcoal'], ARRAY['https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=800&q=80'], 16, 4.90, 112, FALSE, TRUE),
  ('ethnic-wear', 'Chanderi Silk Embroidered Kurta Set', 'Urban Khadi', 'Lustrous Chanderi silk-cotton kurta with delicate tonal zari embroidery.', 4999, 3899, ARRAY['S','M','L','XL','XXL'], ARRAY['Ivory','Mustard','Teal'], ARRAY['https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'], 30, 4.85, 175, TRUE, TRUE),
  ('shoes', 'Goodyear-Welted Leather Chelsea Boots', 'Kora Signature', 'Full-grain burnished calfskin Chelsea boots with stacked leather sole.', 6999, 5499, ARRAY['UK 7','UK 8','UK 9','UK 10','UK 11'], ARRAY['Tan','Black','Espresso'], ARRAY['https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80'], 24, 4.85, 148, FALSE, TRUE),
  ('accessories', 'Chronograph Sapphire Steel Watch', 'Kora Signature', '41mm brushed 316L stainless steel case with sapphire crystal.', 8999, 6999, ARRAY['One Size'], ARRAY['Silver/Blue','Black/Gold'], ARRAY['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80'], 18, 4.90, 164, TRUE, TRUE)
) AS p(cat_slug, name, brand, description, price, discount_price, sizes, colors, images, stock, rating, sales_count, is_new_arrival, is_best_seller)
JOIN public.categories c ON c.slug = p.cat_slug;
