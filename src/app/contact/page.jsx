"use client";

import { useState } from "react";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      toast.success("Message received! Our support team will get back to you soon.");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setSubmitting(false);
    }, 600);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Contact Us</h1>
        <p className="mt-2 text-sm text-base-content/70">
          Have a question about an order, seller approval, or listing? Send us a message.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        {/* Left: Support Info */}
        <section className="card space-y-4 border border-base-300 bg-base-100 p-6 md:col-span-5">
          <h2 className="text-xl font-semibold">Support Details</h2>
          <div className="space-y-3 text-sm text-base-content/80">
            <div>
              <p className="font-semibold text-base-content">Email</p>
              <p>support@bechedaw.com</p>
            </div>
            <div>
              <p className="font-semibold text-base-content">Location</p>
              <p>Chattogram, Bangladesh</p>
            </div>
            <div>
              <p className="font-semibold text-base-content">Support Hours</p>
              <p>Saturday – Thursday, 9:00 AM – 6:00 PM (BST)</p>
            </div>
          </div>
        </section>

        {/* Right: Contact Form */}
        <section className="card border border-base-300 bg-base-100 p-6 md:col-span-7">
          <h2 className="mb-4 text-xl font-semibold">Send a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Name *</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className="input input-bordered input-sm w-full"
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Email *</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="input input-bordered input-sm w-full"
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Subject</span>
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Order help, seller inquiry..."
                className="input input-bordered input-sm w-full"
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Message *</span>
              </label>
              <textarea
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                className="textarea textarea-bordered w-full"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-sm"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                "Send Message"
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
