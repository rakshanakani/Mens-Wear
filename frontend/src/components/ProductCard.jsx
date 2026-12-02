import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { calcDiscountPercent, formatINR, handleImageError, FALLBACK_IMAGE } from '../lib/utils';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const isWishlisted = wishlistIds.has(product.id);
  const discount = calcDiscountPercent(product.price, product.discount_price);
  const displayPrice = product.discount_price || product.price;
  const imageUrl = product.images?.[0] || product.primary_image || FALLBACK_IMAGE;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl"
    >
      {/* Image Container with hover zoom */}
      <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              -{discount}%
            </span>
          )}
          {product.is_new_arrival && (
            <span className="rounded-full bg-stone-900/85 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
              New
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm backdrop-blur-sm transition hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-stone-700'}`}
          />
        </button>

        {/* Quick Add button */}
        <button
          onClick={() =>
            addToCart(
              product.id,
              1,
              product.sizes?.[0] || 'M',
              product.colors?.[0] || 'Black'
            )
          }
          disabled={product.stock <= 0}
          className="absolute right-3 bottom-3 left-3 flex translate-y-2 items-center justify-center gap-2 rounded-xl bg-stone-900/95 py-2.5 text-xs font-semibold text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-brand-600 disabled:bg-stone-400"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          {product.stock > 0 ? 'Quick Add' : 'Out of Stock'}
        </button>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="font-medium uppercase tracking-wider">{product.brand}</span>
            <span className="flex items-center gap-0.5 text-amber-600">
              <Star className="h-3 w-3 fill-amber-500" />
              {Number(product.rating || 4.5).toFixed(1)}
            </span>
          </div>
          <Link
            to={`/product/${product.id}`}
            className="mt-1 line-clamp-1 text-sm font-semibold text-stone-900 hover:text-brand-600"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-stone-900">{formatINR(displayPrice)}</span>
            {discount > 0 && (
              <span className="text-xs text-stone-400 line-through">{formatINR(product.price)}</span>
            )}
          </div>
          {product.colors?.length > 0 && (
            <span className="text-[11px] font-medium text-stone-400">
              {product.colors.length} {product.colors.length === 1 ? 'color' : 'colors'}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
