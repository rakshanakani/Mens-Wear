import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <h3 className="font-serif text-2xl font-bold text-white">
            KORA <span className="text-brand-500">MEN</span>
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-stone-400">
            Contemporary Indian menswear crafted with breathable fabrics, tailored fits, and
            timeless silhouettes for the modern man.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-wider text-white uppercase">Shop</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-400">
            <li>
              <Link to="/shop?category=shirts" className="hover:text-white">
                Tailored Shirts
              </Link>
            </li>
            <li>
              <Link to="/shop?category=t-shirts" className="hover:text-white">
                Supima T-Shirts
              </Link>
            </li>
            <li>
              <Link to="/shop?category=jeans" className="hover:text-white">
                Selvedge Denim
              </Link>
            </li>
            <li>
              <Link to="/shop?category=ethnic-wear" className="hover:text-white">
                Festive Ethnic
              </Link>
            </li>
            <li>
              <Link to="/shop?category=shoes" className="hover:text-white">
                Leather Footwear
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-wider text-white uppercase">Account</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-400">
            <li>
              <Link to="/profile" className="hover:text-white">
                My Profile
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-white">
                Track Orders
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-white">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white">
                Sign In / Register
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-wider text-white uppercase">
            Customer Care
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-400">
            <li>Mumbai · Bengaluru · New Delhi</li>
            <li>support@koramen.in</li>
            <li>Mon – Sat: 10:00 AM – 7:00 PM IST</li>
            <li className="pt-1 text-xs text-stone-500">
              100% Secure Payments via Razorpay &amp; UPI
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 px-4 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} Kora Men Apparel Pvt. Ltd. All rights reserved.
      </div>
    </footer>
  );
}
