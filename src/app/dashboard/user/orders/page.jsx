"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import toast from "react-hot-toast";

export default function UserOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/orders/my-orders");
      setOrders(res?.data || []);
    } catch (err) {
      setError(err.message || "Could not load your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadInitialOrders = async () => {
      try {
        const res = await apiFetch("/orders/my-orders");
        if (!ignore) {
          setOrders(res?.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Could not load your orders.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialOrders();

    return () => {
      ignore = true;
    };
  }, []);

  const handlePayNow = async (orderId) => {
    setPayingId(orderId);
    try {
      const res = await apiFetch("/payments/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ orderId }),
      });

      if (res?.url) {
        window.location.assign(res.url);
      } else {
        toast.error("Could not start Stripe checkout session.");
      }
    } catch (err) {
      toast.error(err.message || "Payment failed to initialize.");
    } finally {
      setPayingId(null);
    }
  };

  const handleMarkDelivered = async (orderId) => {
    setUpdatingId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "delivered" }),
      });
      toast.success("Order marked as delivered!");
      await fetchOrders();
    } catch (err) {
      toast.error(err.message || "Could not update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="text-sm text-base-content/70">
            Track your purchases, complete Stripe payments, and confirm deliveries.
          </p>
        </div>
        <Link href="/listings" className="btn btn-outline btn-sm">
          Browse More Items
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton h-28 w-full rounded-box" />
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 p-12 text-center">
          <p className="text-base-content/70">
            You haven&apos;t placed any orders yet.
          </p>
          <Link href="/listings" className="btn btn-primary btn-sm mt-4">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order._id}
              className="card border border-base-300 bg-base-100 p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold">
                    {order.listingTitle || "Marketplace Item"}
                  </h2>
                  <p className="text-sm font-bold text-primary">
                    ৳{Number(order.amount).toLocaleString()}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="badge badge-outline badge-sm capitalize">
                      Order: {order.orderStatus || "pending"}
                    </span>
                    <span
                      className={`badge badge-sm capitalize ${
                        order.paymentStatus === "paid"
                          ? "badge-success"
                          : "badge-warning"
                      }`}
                    >
                      Payment: {order.paymentStatus || "unpaid"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.paymentStatus !== "paid" && (
                    <button
                      type="button"
                      disabled={payingId === order._id}
                      onClick={() => handlePayNow(order._id)}
                      className="btn btn-primary btn-sm"
                    >
                      {payingId === order._id ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : (
                        "Pay with Stripe"
                      )}
                    </button>
                  )}

                  {order.orderStatus === "shipped" && (
                    <button
                      type="button"
                      disabled={updatingId === order._id}
                      onClick={() => handleMarkDelivered(order._id)}
                      className="btn btn-success btn-sm"
                    >
                      {updatingId === order._id ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : (
                        "Mark as Delivered"
                      )}
                    </button>
                  )}

                  <Link
                    href={`/listings/${order.listingId}`}
                    className="btn btn-ghost btn-sm"
                  >
                    View Item
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
