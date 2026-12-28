"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminDashboardPage() {
  const [pendingSellers, setPendingSellers] = useState([]);
  const [pendingListings, setPendingListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  // Add Category form state
  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const refreshAdminData = async () => {
    try {
      const [sellersRes, listingsRes, categoriesRes] = await Promise.all([
        apiFetch("/seller-applications/pending-users"),
        apiFetch("/listings?status=pending"),
        apiFetch("/categories"),
      ]);
      setPendingSellers(sellersRes?.data || []);
      setPendingListings(listingsRes?.data || []);
      setCategories(categoriesRes?.data || []);
    } catch (err) {
      toast.error(err.message || "Could not refresh admin data.");
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadAdminData = async () => {
      try {
        const [sellersRes, listingsRes, categoriesRes] = await Promise.all([
          apiFetch("/seller-applications/pending-users"),
          apiFetch("/listings?status=pending"),
          apiFetch("/categories"),
        ]);

        if (!ignore) {
          setPendingSellers(sellersRes?.data || []);
          setPendingListings(listingsRes?.data || []);
          setCategories(categoriesRes?.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Could not load admin dashboard.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadAdminData();

    return () => {
      ignore = true;
    };
  }, []);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      toast.error("Please enter a category name.");
      return;
    }

    setCreatingCategory(true);
    try {
      await apiFetch("/categories", {
        method: "POST",
        body: JSON.stringify({
          name: categoryName.trim(),
          description: categoryDesc.trim(),
        }),
      });
      toast.success("Category created!");
      setCategoryName("");
      setCategoryDesc("");
      await refreshAdminData();
    } catch (err) {
      toast.error(err.message || "Could not create category.");
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleSellerDecision = async (sellerId, status) => {
    setActionId(sellerId);
    try {
      await apiFetch(`/seller-applications/pending-users/${sellerId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      toast.success(
        status === "approved"
          ? "Seller approved successfully!"
          : "Seller application rejected.",
      );
      await refreshAdminData();
    } catch (err) {
      toast.error(err.message || "Failed to update seller status.");
    } finally {
      setActionId(null);
    }
  };

  const handleListingDecision = async (listingId, status) => {
    setActionId(listingId);
    try {
      await apiFetch(`/listings/${listingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "approved"
          ? "Listing is now live on the marketplace!"
          : "Listing rejected.",
      );
      await refreshAdminData();
    } catch (err) {
      toast.error(err.message || "Failed to update listing status.");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Moderation Dashboard</h1>
          <p className="text-sm text-base-content/70">
            Manage categories, approve sellers, and moderate listings.
          </p>
        </div>
        <Link href="/listings" className="btn btn-outline btn-sm">
          View Marketplace
        </Link>
      </div>

      {/* Add Category Section */}
      <section className="card border border-base-300 bg-base-100 p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold">
          Manage Categories ({categories.length})
        </h2>
        <form
          onSubmit={handleCreateCategory}
          className="grid grid-cols-1 gap-3 md:grid-cols-12"
        >
          <input
            type="text"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="Category name (e.g., Electronics)"
            className="input input-bordered input-sm md:col-span-4"
          />
          <input
            type="text"
            value={categoryDesc}
            onChange={(e) => setCategoryDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="input input-bordered input-sm md:col-span-6"
          />
          <button
            type="submit"
            disabled={creatingCategory}
            className="btn btn-primary btn-sm md:col-span-2"
          >
            {creatingCategory ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              "Add Category"
            )}
          </button>
        </form>

        {categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span key={cat._id} className="badge badge-outline badge-md">
                {cat.name}
              </span>
            ))}
          </div>
        )}
      </section>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton h-24 w-full rounded-box" />
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : (
        <>
          {/* Section 1: Pending Sellers */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold">
              Pending Sellers ({pendingSellers.length})
            </h2>
            {pendingSellers.length === 0 ? (
              <div className="rounded-box border border-dashed border-base-300 p-8 text-center text-sm text-base-content/70">
                No pending seller applications right now.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingSellers.map((seller) => (
                  <article
                    key={seller._id}
                    className="card border border-base-300 bg-base-100 p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="font-semibold">
                          {seller.name || "Applicant"}
                        </h3>
                        <p className="text-xs text-base-content/70">
                          {seller.email}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={actionId === seller._id}
                          onClick={() =>
                            handleSellerDecision(seller._id, "approved")
                          }
                          className="btn btn-success btn-sm"
                        >
                          {actionId === seller._id ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            "Approve"
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={actionId === seller._id}
                          onClick={() =>
                            handleSellerDecision(seller._id, "rejected")
                          }
                          className="btn btn-error btn-outline btn-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Section 2: Pending Listings */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold">
              Pending Listings ({pendingListings.length})
            </h2>
            {pendingListings.length === 0 ? (
              <div className="rounded-box border border-dashed border-base-300 p-8 text-center text-sm text-base-content/70">
                No pending listings waiting for review.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingListings.map((item) => (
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
                        <p className="text-xs text-base-content/70">
                          {item.location || "Bangladesh"} •{" "}
                          <span className="capitalize">{item.condition}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/listings/${item._id}`}
                          className="btn btn-ghost btn-sm"
                        >
                          Preview
                        </Link>
                        <button
                          type="button"
                          disabled={actionId === item._id}
                          onClick={() =>
                            handleListingDecision(item._id, "approved")
                          }
                          className="btn btn-success btn-sm"
                        >
                          {actionId === item._id ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            "Approve"
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={actionId === item._id}
                          onClick={() =>
                            handleListingDecision(item._id, "rejected")
                          }
                          className="btn btn-error btn-outline btn-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
