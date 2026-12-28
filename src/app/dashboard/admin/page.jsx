"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminDashboardPage() {
  const [pendingSellers, setPendingSellers] = useState([]);
  const [pendingListings, setPendingListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  // Helper used after approving/rejecting to pull fresh lists from Atlas
  const refreshAdminData = async () => {
    try {
      const [sellersRes, listingsRes] = await Promise.all([
        apiFetch("/seller-applications?status=pending"),
        apiFetch("/listings?status=pending"),
      ]);
      setPendingSellers(sellersRes?.data || []);
      setPendingListings(listingsRes?.data || []);
    } catch (err) {
      toast.error(err.message || "Could not refresh admin queues.");
    }
  };

  // Load both pending queues once when the Admin page opens
  useEffect(() => {
    let ignore = false;

    const loadAdminData = async () => {
      try {
        const [sellersRes, listingsRes] = await Promise.all([
          apiFetch("/seller-applications?status=pending"),
          apiFetch("/listings?status=pending"),
        ]);

        if (!ignore) {
          setPendingSellers(sellersRes?.data || []);
          setPendingListings(listingsRes?.data || []);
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

  const handleSellerDecision = async (sellerId, status) => {
    setActionId(sellerId);
    try {
      await apiFetch(`/seller-applications/${sellerId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "approved"
          ? "Seller approved successfully!"
          : "Seller application rejected."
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
          : "Listing rejected."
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
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Moderation Dashboard</h1>
          <p className="text-sm text-base-content/70">
            Review pending seller applications and approve new product listings.
          </p>
        </div>
        <Link href="/listings" className="btn btn-outline btn-sm">
          View Marketplace
        </Link>
      </div>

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
