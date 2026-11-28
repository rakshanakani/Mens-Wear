import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, X } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', 'UK 8', 'UK 9', 'UK 10'];
const COLORS = ['Black', 'White', 'Navy', 'Olive', 'Charcoal', 'Beige', 'Indigo', 'Tan'];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const brand = searchParams.get('brand') || '';
  const size = searchParams.get('size') || '';
  const color = searchParams.get('color') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      ...(category && { category }),
      ...(search && { search }),
      ...(brand && { brand }),
      ...(size && { size }),
      ...(color && { color }),
      ...(minPrice && { minPrice }),
      ...(maxPrice && { maxPrice }),
      sort,
      page: String(page),
      limit: '12',
    });

    api
      .get(`/products?${params.toString()}`)
      .then((r) => {
        setProducts(r.data.products || []);
        setBrands(r.data.brands || []);
        setPagination(r.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .finally(() => setLoading(false));
  }, [category, search, brand, size, color, minPrice, maxPrice, sort, page]);

  function updateFilter(key, val) {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  }

  function clearAll() {
    setSearchParams({});
  }

  const filterSidebar = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-stone-900">Filters</h3>
        <button onClick={clearAll} className="text-xs font-medium text-brand-600 hover:underline">
          Reset All
        </button>
      </div>

      {/* Category */}
      <div>
        <h4 className="mb-2 font-semibold text-stone-800">Category</h4>
        <select
          value={category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 outline-none focus:border-brand-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div>
        <h4 className="mb-2 font-semibold text-stone-800">Brand</h4>
        <select
          value={brand}
          onChange={(e) => updateFilter('brand', e.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 outline-none focus:border-brand-500"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="mb-2 font-semibold text-stone-800">Price Range (₹)</h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-1.5 outline-none focus:border-brand-500"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-1.5 outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Size */}
      <div>
        <h4 className="mb-2 font-semibold text-stone-800">Size</h4>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => updateFilter('size', size === s ? '' : s)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                size === s
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <h4 className="mb-2 font-semibold text-stone-800">Color</h4>
        <div className="flex flex-wrap gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => updateFilter('color', color === c ? '' : c)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                color === c
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">Men’s Collection</h1>
          <p className="mt-1 text-sm text-stone-500">{pagination.total} styles available</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
          >
            <option value="newest">Newest First</option>
            <option value="popular">Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            onClick={() => setMobileFilters(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium lg:hidden"
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-4">
        {/* Desktop Sidebar */}
        <aside className="hidden rounded-2xl border border-stone-200 bg-white p-5 lg:block lg:self-start">
          {filterSidebar}
        </aside>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-96 animate-pulse rounded-2xl bg-stone-200" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white py-16 text-center">
              <p className="text-stone-600">No products match your selected filters.</p>
              <button
                onClick={clearAll}
                className="mt-4 rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {[...Array(pagination.totalPages)].map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        onClick={() => updateFilter('page', String(pNum))}
                        className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                          page === pNum
                            ? 'bg-stone-900 text-white'
                            : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 lg:hidden">
          <div className="h-full w-80 overflow-y-auto bg-white p-6">
            <div className="mb-4 flex justify-end">
              <button onClick={() => setMobileFilters(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
