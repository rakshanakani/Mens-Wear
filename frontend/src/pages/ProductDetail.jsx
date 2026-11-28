import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Truck, ShieldCheck } from 'lucide-react';
import api from '../lib/api';
import { calcDiscountPercent, formatINR, handleImageError, FALLBACK_IMAGE } from '../lib/utils';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50, active: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    api
      .get(`/products/${id}`)
      .then((r) => {
        const prod = r.data.product;
        setProduct(prod);
        setRelated(r.data.related || []);
        setSelectedSize(prod.sizes?.[0] || 'M');
        setSelectedColor(prod.colors?.[0] || 'Black');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold">Product not found</h2>
        <Link to="/shop" className="mt-4 inline-block text-brand-600 underline">
          Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [FALLBACK_IMAGE];
  const discount = calcDiscountPercent(product.price, product.discount_price);
  const finalPrice = product.discount_price || product.price;
  const isWishlisted = wishlistIds.has(product.id);

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y, active: true });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image Gallery with Zoom */}
        <div className="space-y-4">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomPos((p) => ({ ...p, active: false }))}
            className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-stone-100"
          >
            <img
              src={images[activeImage]}
              alt={product.name}
              onError={handleImageError}
              style={
                zoomPos.active
                  ? {
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      transform: 'scale(1.6)',
                    }
                  : undefined
              }
              className="h-full w-full cursor-zoom-in object-cover transition-transform duration-200"
            />
          </div>

          <div className="grid grid-cols-4 gap-3">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`aspect-square overflow-hidden rounded-xl border-2 transition ${
                  activeImage === i ? 'border-brand-600' : 'border-transparent opacity-70'
                }`}
              >
                <img
                  src={img}
                  alt=""
                  onError={handleImageError}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-3 text-xs font-semibold tracking-wider text-stone-500 uppercase">
            <span>{product.brand}</span>
            <span>·</span>
            <Link to={`/shop?category=${product.category_slug}`} className="text-brand-600">
              {product.category_name}
            </Link>
          </div>

          <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-700">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-stone-500">({product.sales_count} orders)</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-stone-900">{formatINR(finalPrice)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-stone-400 line-through">
                  {formatINR(product.price)}
                </span>
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-stone-500">Inclusive of all taxes</p>

          <p className="mt-6 leading-relaxed text-stone-600">{product.description}</p>

          {/* Size Selector */}
          <div className="mt-6">
            <label className="text-sm font-semibold text-stone-900">Select Size</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`min-w-[48px] rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                    selectedSize === s
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white text-stone-800 hover:border-stone-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div className="mt-5">
            <label className="text-sm font-semibold text-stone-900">
              Color: <span className="font-normal text-stone-600">{selectedColor}</span>
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedColor === c
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex gap-3">
            <button
              onClick={() => addToCart(product.id, 1, selectedSize, selectedColor)}
              disabled={product.stock <= 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-stone-900 py-4 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:bg-stone-400"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
            </button>
            <button
              onClick={() => toggleWishlist(product.id)}
              className="flex h-13 w-13 items-center justify-center rounded-full border border-stone-300 bg-white px-4 transition hover:border-stone-900"
              aria-label="Wishlist"
            >
              <Heart
                className={`h-5 w-5 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-stone-700'}`}
              />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-stone-200 bg-white p-4 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-brand-600" />
              Dispatches within 24 hours
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              Easy 14-day size exchange
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-2xl font-bold text-stone-900">You May Also Like</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
