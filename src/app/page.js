"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";

export default function HomePage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedListings = async () => {
      try {
        const res = await apiFetch("/listings?limit=6");
        setListings(res?.data || []);
      } catch (err) {
        setError(err.message || "Could not load featured listings.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedListings();
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10">
      {/* 1. Hero Section */}
      <section className="rounded-box border border-base-300 bg-base-200 px-6 py-16 text-center">
        <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">
          Buy &amp; Sell Pre-Owned Goods Safely Across Bangladesh
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-base-content/75 sm:text-lg">
          Verified sellers, server-protected Stripe checkout, and trusted reviews
          after delivery—all in one community marketplace.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/listings" className="btn btn-primary btn-md">
            Browse Listings
          </Link>
          <Link href="/register" className="btn btn-outline btn-md">
            Start Selling
          </Link>
        </div>
      </section>

      {/* 2. Featured Listings (Dynamic from Backend) */}
      <section aria-labelledby="featured-heading">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 id="featured-heading" className="text-2xl font-bold">
              Featured Listings
            </h2>
            <p className="text-sm text-base-content/70">
              Latest approved items ready to buy right now.
            </p>
          </div>
          <Link href="/listings" className="link link-primary text-sm font-medium">
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton h-80 w-full rounded-box" />
            ))}
          </div>
        ) : error ? (
          <div className="alert alert-error">
            <span>{error}</span>
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-box border border-dashed border-base-300 p-10 text-center">
            <p className="text-base-content/70">
              No approved listings yet. Check back soon or become our first seller!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>

      {/* 3. How It Works */}
      <section aria-labelledby="how-heading" className="pb-6">
        <h2 id="how-heading" className="mb-6 text-center text-2xl font-bold">
          How It Works
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="card border border-base-300 bg-base-100 p-6">
            <span className="badge badge-primary mb-3">Step 1</span>
            <h3 className="text-lg font-semibold">Browse Verified Items</h3>
            <p className="mt-2 text-sm text-base-content/70">
              Every listing is reviewed and approved by an admin before it goes live.
            </p>
          </div>

          <div className="card border border-base-300 bg-base-100 p-6">
            <span className="badge badge-primary mb-3">Step 2</span>
            <h3 className="text-lg font-semibold">Pay Securely with Stripe</h3>
            <p className="mt-2 text-sm text-base-content/70">
              Order prices are locked server-side from the database—zero tampering.
            </p>
          </div>

          <div className="card border border-base-300 bg-base-100 p-6">
            <span className="badge badge-primary mb-3">Step 3</span>
            <h3 className="text-lg font-semibold">Receive &amp; Review</h3>
            <p className="mt-2 text-sm text-base-content/70">
              Confirm delivery and leave one verified review to help the community.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
