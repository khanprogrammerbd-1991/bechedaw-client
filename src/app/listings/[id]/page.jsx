"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import toast from "react-hot-toast";

function ListingDetailsContent() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;

  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ordering, setOrdering] = useState(false);

  // 1. Fetch single listing details when page opens or `id` changes
  useEffect(() => {
    const fetchListing = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch(`/listings/${id}`);
        setListing(res?.data || null);
      } catch (err) {
        setError(err.message || "Could not load listing details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchListing();
    }
  }, [id]);

  // 2. Fetch seller reviews once we know who the seller is (listing.sellerId)
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await apiFetch(`/reviews/seller/${listing.sellerId}`);
        setReviews(res?.data || []);
      } catch {
        setReviews([]);
      }
    };

    if (listing?.sellerId) {
      fetchReviews();
    }
  }, [listing?.sellerId]);

  // 3. Place an order (Buyer clicks "Buy Now")
  const handleBuyNow = async () => {
    if (!user) {
      toast.error("Please log in to place an order.");
      router.push("/login");
      return;
    }

    setOrdering(true);
    try {
      await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify({ listingId: listing._id }),
      });
      toast.success("Order placed! Redirecting to your orders...");
      router.push(
        user.role === "seller"
          ? "/dashboard/seller/purchases"
          : "/dashboard/user/orders"
      );
    } catch (err) {
      toast.error(err.message || "Failed to place order.");
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="skeleton h-96 w-full rounded-box" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="alert alert-error">
          <span>{error || "Listing not found."}</span>
        </div>
        <Link href="/listings" className="btn btn-outline btn-sm mt-4">
          ← Back to Listings
        </Link>
      </div>
    );
  }

  const images =
    listing.images?.length > 0
      ? listing.images
      : ["https://placehold.co/800x600?text=Bechedaw+Item"];
  const isOwner = user && user.id === listing.sellerId;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <Link href="/listings" className="link link-hover text-sm">
        ← Back to Browse Listings
      </Link>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left: Image Gallery */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-box border border-base-300 bg-base-200">
            <Image
              src={images[activeImage]}
              alt={listing.title}
              width={800}
              height={384}
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              unoptimized
              className="h-96 w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                    activeImage === idx ? "border-primary" : "border-base-300"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${listing.title} ${idx + 1}`}
                    width={80}
                    height={64}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Buy Action */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {listing.condition && (
              <span className="badge badge-outline capitalize">
                {listing.condition}
              </span>
            )}
            <span className="badge badge-ghost">
              {listing.location || "Bangladesh"}
            </span>
            {typeof listing.views === "number" && (
              <span className="text-xs text-base-content/60">
                {listing.views} views
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold">{listing.title}</h1>

          <p className="text-3xl font-bold text-primary">
            ৳{Number(listing.price).toLocaleString()}
          </p>

          <div className="divider my-2" />

          <div>
            <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-base-content/60">
              Description
            </h2>
            <p className="whitespace-pre-line text-base-content/85">
              {listing.description}
            </p>
          </div>

          <div className="pt-4">
            {isOwner ? (
              <div className="alert alert-info text-sm">
                <span>This is your own listing. You cannot buy it.</span>
              </div>
            ) : listing.isSold ? (
              <button disabled className="btn btn-disabled w-full">
                Sold Out
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={ordering}
                className="btn btn-primary w-full"
              >
                {ordering ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  "Buy Now"
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Seller Reviews Section */}
      <section className="space-y-4 border-t border-base-300 pt-8">
        <h2 className="text-2xl font-bold">
          Seller Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="text-sm text-base-content/70">
            No reviews for this seller yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="card border border-base-300 bg-base-100 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    {review.reviewerName || "Verified Buyer"}
                  </span>
                  <span className="badge badge-warning badge-sm">
                    {review.rating} / 5 ★
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-base-content/80">
                    {review.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ListingDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="skeleton h-96 w-full rounded-box" />
        </div>
      }
    >
      <ListingDetailsContent />
    </Suspense>
  );
}
