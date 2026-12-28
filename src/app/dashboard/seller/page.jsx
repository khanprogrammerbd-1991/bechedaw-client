"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import toast from "react-hot-toast";

export default function SellerDashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;

  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "",
    condition: "used",
    location: "",
    description: "",
    imageUrl: "",
  });

  // Helper used after creating or deleting a listing
  const refreshMyListings = async () => {
    try {
      const res = await apiFetch("/listings/my-listings");
      setListings(res?.data || []);
    } catch (err) {
      toast.error(err.message || "Could not refresh listings.");
    }
  };

   // Load categories and seller's listings independently on page mount
  useEffect(() => {
    let ignore = false;

    const loadCategories = async () => {
      try {
        const categoriesRes = await apiFetch("/categories");
        if (!ignore) {
          setCategories(categoriesRes?.data || []);
        }
      } catch (err) {
        if (!ignore) {
          toast.error(err.message || "Could not load categories.");
        }
      }
    };

    const loadMyListings = async () => {
      try {
        const listingsRes = await apiFetch("/listings/my-listings");
        if (!ignore) {
          setListings(listingsRes?.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Could not load your listings.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCategories();
    loadMyListings();

    return () => {
      ignore = true;
    };
  }, []);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.price ||
      !formData.category ||
      !formData.description.trim()
    ) {
      toast.error("Please fill in title, price, category, and description.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        price: Number(formData.price),
       categoryId: formData.category,
        condition: formData.condition,
        location: formData.location.trim() || "Bangladesh",
        description: formData.description.trim(),
        images: formData.imageUrl.trim() ? [formData.imageUrl.trim()] : [],
      };

      await apiFetch("/listings", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      toast.success("Listing submitted! Awaiting admin approval.");
      setFormData({
        title: "",
        price: "",
        category: "",
        condition: "used",
        location: "",
        description: "",
        imageUrl: "",
      });
      await refreshMyListings();
    } catch (err) {
      toast.error(err.message || "Could not create listing.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (listingId) => {
    setDeletingId(listingId);
    try {
      await apiFetch(`/listings/${listingId}`, {
        method: "DELETE",
      });
      toast.success("Listing deleted.");
      await refreshMyListings();
    } catch (err) {
      toast.error(err.message || "Could not delete listing.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <p className="text-sm text-base-content/70">
            Create new listings and track approval status.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/listings" className="btn btn-outline btn-sm">
            View Marketplace
          </Link>
        </div>
      </div>

      {/* Pending Approval Notice */}
      {user?.sellerStatus === "pending" && (
        <div className="alert alert-warning text-sm">
          <span>
            Your seller account is currently <strong>pending admin approval</strong>.
            You will be able to publish listings once approved.
          </span>
        </div>
      )}

      {/* Create New Listing Form */}
      <section className="card border border-base-300 bg-base-100 p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold">Create New Listing</h2>
        <form
          onSubmit={handleCreateListing}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Title *</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., iPhone 13 Pro 256GB"
              className="input input-bordered input-sm w-full"
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Price (BDT) *</span>
            </label>
            <input
              type="number"
              name="price"
              min="1"
              value={formData.price}
              onChange={handleChange}
              placeholder="e.g., 55000"
              className="input input-bordered input-sm w-full"
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Category *</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="select select-bordered select-sm w-full"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Condition</span>
            </label>
            <select
              name="condition"
              value={formData.condition}
              onChange={handleChange}
              className="select select-bordered select-sm w-full"
            >
              <option value="used">Used</option>
              <option value="new">New</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Location</span>
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Chattogram"
              className="input input-bordered input-sm w-full"
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Image URL</span>
            </label>
            <input
              type="url"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/photo.jpg"
              className="input input-bordered input-sm w-full"
            />
          </div>

          <div className="form-control md:col-span-2">
            <label className="label">
              <span className="label-text font-medium">Description *</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              placeholder="Describe item condition, included accessories, warranty..."
              className="textarea textarea-bordered w-full"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-sm"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                "Submit Listing"
              )}
            </button>
          </div>
        </form>
      </section>

      {/* My Listings Table / List */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">My Listings ({listings.length})</h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton h-20 w-full rounded-box" />
            ))}
          </div>
        ) : error ? (
          <div className="alert alert-error">
            <span>{error}</span>
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-box border border-dashed border-base-300 p-10 text-center text-sm text-base-content/70">
            You have not created any listings yet. Use the form above to submit your first item.
          </div>
        ) : (
          <div className="space-y-3">
            {listings.map((item) => (
              <article
                key={item._id}
                className="card border border-base-300 bg-base-100 p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm font-bold text-primary">
                      ৳{Number(item.price).toLocaleString()}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`badge badge-sm capitalize ${
                          item.status === "approved"
                            ? "badge-success"
                            : item.status === "rejected"
                            ? "badge-error"
                            : "badge-warning"
                        }`}
                      >
                        {item.status || "pending"}
                      </span>
                      {item.isSold && (
                        <span className="badge badge-neutral badge-sm">Sold</span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/listings/${item._id}`}
                      className="btn btn-ghost btn-sm"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      disabled={deletingId === item._id}
                      onClick={() => handleDelete(item._id)}
                      className="btn btn-error btn-outline btn-sm"
                    >
                      {deletingId === item._id ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : (
                        "Delete"
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
