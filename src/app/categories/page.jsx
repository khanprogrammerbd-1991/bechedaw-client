"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadCategories = async () => {
      try {
        const res = await apiFetch("/categories");
        if (!ignore) {
          setCategories(res?.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Could not load categories.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Browse by Category</h1>
        <p className="mt-2 text-sm text-base-content/70">
          Pick a category to explore verified pre-owned listings.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton h-28 w-full rounded-box" />
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 p-10 text-center text-sm text-base-content/70">
          No categories available right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/listings?category=${cat._id}`}
              className="card border border-base-300 bg-base-100 p-6 shadow-sm transition-all hover:border-primary hover:shadow-md"
            >
              <h2 className="text-lg font-semibold">{cat.name}</h2>
              <p className="mt-1 text-xs text-base-content/70">
                {cat.description || "Explore approved items in this category."}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
