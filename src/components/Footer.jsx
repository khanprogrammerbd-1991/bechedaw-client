import Link from "next/link";
import { Mail, MapPin, ShieldCheck, Clock } from "lucide-react";

export default function Footer() {



  return (
    <footer className="mt-16 border-t border-base-300 bg-base-200 text-base-content">
      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Column 1: Brand & Trust Badge */}
        <div className="space-y-3">
          <Link href="/" className="text-2xl font-bold tracking-tight text-primary">
            Bechedaw<span className="text-base-content">.com</span>
          </Link>
          <p className="text-sm leading-relaxed text-base-content/75">
            Bangladesh&apos;s trusted community marketplace for buying and selling
            verified pre-owned goods safely.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-medium text-success">
            <ShieldCheck className="h-4 w-4" />
            <span>Admin-Verified Listings</span>
          </div>
        </div>

        {/* Column 2: Marketplace Links */}
        <nav aria-label="Marketplace links" className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-base-content">
            Marketplace
          </h2>
          <ul className="space-y-2 text-sm text-base-content/75">
            <li>
              <Link href="/listings" className="link link-hover hover:text-primary">
                Browse Listings
              </Link>
            </li>
            <li>
              <Link href="/categories" className="link link-hover hover:text-primary">
                All Categories
              </Link>
            </li>
            <li>
              <Link href="/register" className="link link-hover hover:text-primary">
                Become a Seller
              </Link>
            </li>
            <li>
              <Link href="/login" className="link link-hover hover:text-primary">
                Sign In
              </Link>
            </li>
          </ul>
        </nav>

        {/* Column 3: Company Links */}
        <nav aria-label="Company links" className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-base-content">
            Company
          </h2>
          <ul className="space-y-2 text-sm text-base-content/75">
            <li>
              <Link href="/about" className="link link-hover hover:text-primary">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="link link-hover hover:text-primary">
                Contact Support
              </Link>
            </li>
            <li>
              <Link href="/dashboard/user/orders" className="link link-hover hover:text-primary">
                Track Orders
              </Link>
            </li>
            <li>
              <Link href="/dashboard/seller" className="link link-hover hover:text-primary">
                Seller Dashboard
              </Link>
            </li>
          </ul>
        </nav>

        {/* Column 4: Support Info */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-base-content">
            Support
          </h2>
          <ul className="space-y-2.5 text-sm text-base-content/75">
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>support@bechedaw.com</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>Chattogram, Bangladesh</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>Sat – Thu, 9:00 AM – 6:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-base-300 bg-base-300/40">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-base-content/70 sm:flex-row">
          <p>&copy; 2026 Bechedaw.com. All rights reserved.</p>
          <p>Secured with Stripe Checkout &amp; Server-Verified Payments.</p>
        </div>
      </div>
    </footer>
  );
}
