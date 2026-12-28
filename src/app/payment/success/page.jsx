"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("order_id");

  const [status, setStatus] = useState("verifying"); // "verifying" | "success" | "error"
  const [message, setMessage] = useState("Verifying your payment with Stripe...");

  useEffect(() => {
    let ignore = false;

    const verifyPayment = async () => {
      if (!sessionId || !orderId) {
        if (!ignore) {
          setStatus("error");
          setMessage("Missing payment session or order information.");
        }
        return;
      }

      try {
        const res = await apiFetch("/payments/verify", {
          method: "POST",
          body: JSON.stringify({ sessionId, orderId }),
        });

        if (!ignore) {
          setStatus("success");
          setMessage(
            res?.message || "Payment verified successfully! Your order is confirmed."
          );
        }
      } catch (err) {
        if (!ignore) {
          setStatus("error");
          setMessage(
            err.message || "Could not verify payment. Please contact support."
          );
        }
      }
    };

    verifyPayment();

    return () => {
      ignore = true;
    };
  }, [sessionId, orderId]);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-lg items-center px-4 py-10">
      <div className="card w-full border border-base-300 bg-base-100 p-8 text-center shadow-sm">
        {status === "verifying" && (
          <div className="space-y-4">
            <span className="loading loading-spinner loading-lg text-primary" />
            <h1 className="text-2xl font-bold">Verifying Payment</h1>
            <p className="text-sm text-base-content/70">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <div className="badge badge-success badge-lg mx-auto">Paid</div>
            <h1 className="text-2xl font-bold text-success">
              Payment Successful!
            </h1>
            <p className="text-sm text-base-content/80">{message}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              <Link href="/dashboard/user/orders" className="btn btn-primary btn-sm">
                View My Orders
              </Link>
              <Link href="/listings" className="btn btn-outline btn-sm">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4">
            <div className="badge badge-error badge-lg mx-auto">Failed</div>
            <h1 className="text-2xl font-bold text-error">
              Verification Issue
            </h1>
            <p className="text-sm text-base-content/80">{message}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              <Link href="/dashboard/user/orders" className="btn btn-primary btn-sm">
                Back to My Orders
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-lg items-center justify-center px-4 py-10">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
