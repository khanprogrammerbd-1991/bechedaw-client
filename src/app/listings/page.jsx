"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";

export default function BrowseListingsPage() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter & Pagination States
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Load categories once for the filter dropdown
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await apiFetch("/categories");
        setCategories(res?.data || []);
      } catch {
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);  // empty dependency array means this runs only once when the component mounts

  // Load listings whenever search, category, sort, or page changes
  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        params.set("page", page);
        params.set("limit", 9);
        if (search) params.set("search", search);
        if (category) params.set("category", category);
        if (sort) params.set("sort", sort);

        const res = await apiFetch(`/listings?${params.toString()}`);
        setListings(res?.data || []);
        setTotalPages(res?.pagination?.totalPages || 1);
      } catch (err) {
        setError(err.message || "Could not load listings.");
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [search, category, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Browse Listings</h1>
        <p className="mt-1 text-sm text-base-content/70">
          Explore verified pre-owned products across Bangladesh.
        </p>
      </div>

      {/* Filters & Search Bar */}
      <div className="mb-8 grid grid-cols-1 gap-4 rounded-box border border-base-300 bg-base-100 p-4 md:grid-cols-12">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 md:col-span-5">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search phones, laptops, bikes..."
            className="input input-bordered w-full input-sm"
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
        </form>

        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="select select-bordered select-sm w-full"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="select select-bordered select-sm w-full"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="md:col-span-1">
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-ghost btn-sm w-full"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton h-80 w-full rounded-box" />
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 p-12 text-center">
          <p className="text-base-content/70">
            No listings match your search or filters.
          </p>
          <button onClick={handleReset} className="btn btn-outline btn-sm mt-4">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => (
            <ListingCard key={item._id} listing={item} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn btn-outline btn-sm"
          >
            ← Previous
          </button>
          <span className="text-sm font-medium">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn btn-outline btn-sm"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
 