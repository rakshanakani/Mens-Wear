import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Search,
  ShieldCheck,
  LogOut,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import BrandLogo from './BrandLogo';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, signOut } = useAuth();
  const { cartCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileOpen(false);
    }
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-600' : 'text-stone-700 hover:text-stone-950'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/85 backdrop-blur-md">
      {/* Top announcement bar */}
      <div className="bg-stone-900 px-4 py-1.5 text-center text-xs font-medium tracking-wide text-stone-100">
        FREE EXPRESS SHIPPING ACROSS INDIA ON ORDERS ABOVE ₹1,999 · EASY 14-DAY RETURNS
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Brand Logo */}
        <Link to="/" className="flex items-center transition-transform hover:scale-[1.02]">
          <BrandLogo variant="dark" />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop All
          </NavLink>
          <NavLink to="/shop?category=shirts" className={navLinkClass}>
            Shirts
          </NavLink>
          <NavLink to="/shop?category=ethnic-wear" className={navLinkClass}>
            Ethnic
          </NavLink>
          <NavLink to="/shop?category=shoes" className={navLinkClass}>
            Footwear
          </NavLink>
          <NavLink to="/track-order" className={navLinkClass}>
            Track Order
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-white transition hover:bg-brand-600"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} className="relative hidden lg:block">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shirts, denim..."
              className="w-48 rounded-full border border-stone-200 bg-stone-100/70 py-1.5 pl-9 pr-3 text-sm text-stone-800 outline-none transition focus:w-60 focus:border-brand-500 focus:bg-white"
            />
            <Search className="absolute top-2 left-3 h-4 w-4 text-stone-400" />
          </form>

          <Link
            to="/cart"
            className="relative rounded-full p-2 text-stone-700 transition hover:bg-stone-100"
            aria-label="Shopping Bag"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-1">
              <Link
                to="/orders"
                className="hidden rounded-full p-2 text-stone-700 transition hover:bg-stone-100 sm:inline-flex"
                title="My Orders"
              >
                <Package className="h-5 w-5" />
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-1.5 rounded-full border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-800 transition hover:bg-stone-100"
              >
                <User className="h-4 w-4 text-brand-600" />
                <span className="hidden max-w-[90px] truncate sm:inline">
                  {user?.name?.split(' ')[0]}
                </span>
              </Link>
              <button
                onClick={signOut}
                className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100 hover:text-red-600"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-stone-900 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="relative mb-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-lg border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
            />
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
          </form>
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Home
            </Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Shop All
            </Link>
            <Link
              to="/shop?category=shirts"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium"
            >
              Shirts
            </Link>
            <Link
              to="/shop?category=ethnic-wear"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium"
            >
              Ethnic Wear
            </Link>
            <Link
              to="/orders"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium"
            >
              My Orders
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-brand-600"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
