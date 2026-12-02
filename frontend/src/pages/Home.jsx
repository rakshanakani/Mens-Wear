import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Truck, RefreshCw, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { handleImageError, FALLBACK_IMAGE } from '../lib/utils';
import AnimatedBackground from '../components/AnimatedBackground';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [email, setEmail] = useState('');

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.categories || [])).catch(() => {});
    api
      .get('/products?newArrivals=true&limit=4')
      .then((r) => setNewArrivals(r.data.products || []))
      .catch(() => {});
    api
      .get('/products?bestSellers=true&limit=4')
      .then((r) => setBestSellers(r.data.products || []))
      .catch(() => {});
  }, []);

  function handleNewsletter(e) {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Welcome to WearVibe! Check your inbox for 10% off.');
    setEmail('');
  }

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION WITH ANIMATED BACKGROUND */}
      <section className="relative isolate overflow-hidden py-16 sm:py-24">
        <AnimatedBackground variant="light" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50/80 px-3.5 py-1 text-xs font-semibold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" />
              AUTUMN / WINTER COLLECTION
            </span>
            <h1 className="mt-5 font-serif text-4xl leading-tight font-bold text-stone-950 sm:text-6xl">
              Tailored for the <span className="text-brand-600">Modern Indian</span> Wardrobe.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-stone-600 sm:text-lg">
              Breathable Egyptian cotton shirts, heavyweight Supima tees, raw selvedge denim, and
              handcrafted ethnic wear — designed in Mumbai, delivered across India.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:bg-brand-600"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?category=ethnic-wear"
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/80 px-7 py-3.5 text-sm font-semibold text-stone-900 backdrop-blur-sm transition hover:bg-white"
              >
                Explore Ethnic
              </Link>
            </div>

            {/* Trust strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-stone-200/80 pt-6 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-brand-600" />
                Free Shipping ₹1,999+
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-brand-600" />
                14-Day Easy Returns
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-600" />
                100% Authentic Craft
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=700&q=80"
                alt="Menswear editorial"
                onError={handleImageError}
                className="h-72 w-full rounded-3xl object-cover shadow-xl sm:h-96"
              />
              <img
                src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&q=80"
                alt="Tailored suit"
                onError={handleImageError}
                className="mt-8 h-72 w-full rounded-3xl object-cover shadow-xl sm:h-96"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* LUXURY CRAFT & FABRIC STRIP */}
      <section className="border-y border-stone-200 bg-stone-950 py-3.5 text-stone-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 text-xs font-medium tracking-[0.2em] uppercase sm:justify-between">
          <span>Egyptian Combed Cotton</span>
          <span className="hidden text-brand-500 sm:inline">•</span>
          <span>13.5 oz Raw Selvedge Denim</span>
          <span className="hidden text-brand-500 sm:inline">•</span>
          <span>Handloom Chanderi &amp; Khadi</span>
          <span className="hidden text-brand-500 sm:inline">•</span>
          <span>Goodyear-Welted Leather</span>
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-stone-500">Curated essentials for every occasion</p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-brand-600 hover:underline">
            View All →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.slice(0, 5).map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-stone-200 shadow-sm transition-shadow hover:shadow-xl"
              >
                <img
                  src={cat.image_url || FALLBACK_IMAGE}
                  alt={cat.name}
                  loading="lazy"
                  onError={handleImageError}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-base font-bold">{cat.name}</h3>
                  <p className="text-xs text-stone-300">{cat.product_count || 0} Styles</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              New Arrivals
            </h2>
            <p className="mt-1 text-sm text-stone-500">Fresh drops added this week</p>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-sm font-semibold text-brand-600 hover:underline"
          >
            Explore New →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* OFFERS BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-3xl bg-stone-900 px-6 py-12 text-white shadow-xl sm:px-14"
        >
          <div className="relative z-10 max-w-xl">
            <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              Limited Time Offer
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
              Flat 25% Off Festive &amp; Formal Edit
            </h2>
            <p className="mt-3 text-sm text-stone-300 sm:text-base">
              Upgrade your wedding and boardroom wardrobe with Italian-cut suits, Bandhgalas, and
              Goodyear-welted boots.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/shop?category=formal-wear"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-stone-950 transition hover:bg-brand-500 hover:text-white"
              >
                Shop Formal Edit
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?category=shoes"
                className="inline-flex items-center gap-2 rounded-full border border-stone-600 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
              >
                Explore Footwear
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* SHOP BY OCCASION LOOKBOOK */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Dressed for Every Occasion
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Curated style edits tailored for the modern Indian lifestyle
          </p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              title: 'Boardroom Sharp',
              subtitle: '2-Ply Twill Shirts & Italian Suits',
              img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
              to: '/shop?category=formal-wear',
            },
            {
              title: 'Weekend Street',
              subtitle: '400 GSM Hoodies & Selvedge Denim',
              img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
              to: '/shop?category=hoodies',
            },
            {
              title: 'Festive Heritage',
              subtitle: 'Chanderi Silk Kurtas & Bandhgalas',
              img: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80',
              to: '/shop?category=ethnic-wear',
            },
          ].map((edit, idx) => (
            <motion.div
              key={edit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <Link
                to={edit.to}
                className="group relative block aspect-[4/3] overflow-hidden rounded-3xl bg-stone-200 shadow-sm"
              >
                <img
                  src={edit.img}
                  alt={edit.title}
                  loading="lazy"
                  onError={handleImageError}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-5 left-5 text-white">
                  <p className="text-xs font-medium text-amber-300 uppercase tracking-wider">
                    {edit.subtitle}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-bold">{edit.title}</h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              Best Sellers
            </h2>
            <p className="mt-1 text-sm text-stone-500">Most loved by 50,000+ men across India</p>
          </div>
          <Link
            to="/shop?sort=popular"
            className="text-sm font-semibold text-brand-600 hover:underline"
          >
            View All →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-y border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Trusted by Modern Gentlemen
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                name: 'Arjun Mehta',
                city: 'Mumbai',
                quote:
                  'The Alabaster Oxford Shirt fits better than bespoke shirts twice the price. Zero shrinkage after 10 washes.',
              },
              {
                name: 'Rohan Deshmukh',
                city: 'Bengaluru',
                quote:
                  'Ordered the Raw Selvedge Jeans and Chelsea Boots. Packaging felt luxury and delivery took just 48 hours.',
              },
              {
                name: 'Kabir Sharma',
                city: 'New Delhi',
                quote:
                  'Wore the Chanderi Silk Kurta Set for my brother’s sangeet — lightweight, breathable, and got endless compliments.',
              },
            ].map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-6 shadow-sm"
              >
                <div className="flex gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-stone-700">“{t.quote}”</p>
                <div className="mt-4 text-xs font-semibold text-stone-900">
                  {t.name} · <span className="font-normal text-stone-500">{t.city}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
          Join the WearVibe Style Club
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Get early access to seasonal drops and an instant 10% welcome code.
        </p>
        <form onSubmit={handleNewsletter} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm outline-none focus:border-brand-500"
          />
          <button
            type="submit"
            className="rounded-full bg-stone-900 px-8 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}
