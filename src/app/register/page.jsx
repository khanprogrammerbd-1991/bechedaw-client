"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    image: "",
    role: "user",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, password, image, role } = formData;

    if (!name.trim() || !email.trim() || !password) {
      toast.error("Name, email, and password are required.");
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
    if (!passwordRegex.test(password)) {
      toast.error(
        "Password must be at least 6 characters with uppercase and lowercase letters."
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: image.trim() || undefined,
        role,
      });

      if (error) {
        toast.error(error.message || "Registration failed.");
        return;
      }

      if (role === "seller") {
        toast.success("Seller account created! Awaiting admin approval.");
        router.push("/dashboard/seller");
      } else {
        toast.success("Account created successfully!");
        router.push("/dashboard/user");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-10">
      <div className="card w-full border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body">
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-sm text-base-content/70">
            Join Bechedaw.com to buy or sell pre-owned goods safely.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">I want to</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, role: "user" }))}
                  className={`btn btn-sm ${
                    formData.role === "user" ? "btn-primary" : "btn-outline"
                  }`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, role: "seller" }))}
                  className={`btn btn-sm ${
                    formData.role === "seller" ? "btn-primary" : "btn-outline"
                  }`}
                >
                  Sell
                </button>
              </div>
              {formData.role === "seller" && (
                <p className="mt-1 text-xs text-warning">
                  Seller accounts require admin approval before listing items.
                </p>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Full Name</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your full name"
                className="input input-bordered w-full"
                required
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Email</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input input-bordered w-full"
                required
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Password</span>
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 6 chars, upper & lowercase"
                className="input input-bordered w-full"
                required
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Profile Image URL (Optional)</span>
              </label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://..."
                className="input input-bordered w-full"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="link link-primary font-medium">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
