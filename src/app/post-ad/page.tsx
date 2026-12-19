
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function PostAdPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    condition: "used",
    images: "",
    location: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const images = form.images
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean);

    if (images.length === 0) {
      setError("Please provide at least one product image URL.");
      return;
    }

    if (Number(form.price) < 0 || !Number.isFinite(Number(form.price))) {
      setError("Please enter a valid product price.");
      return;
    }

    setLoading(true);

    try {
      const result = await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          category: form.category,
          condition: form.condition,
          images,
          location: form.location.trim(),
        }),
      });

      if (result.success) {
        setSuccess("Your ad has been submitted for admin approval!");

        setForm({
          title: "",
          description: "",
          price: "",
          category: "",
          condition: "used",
          images: "",
          location: "",
        });

        setTimeout(() => {
          router.push("/seller");
        }, 1800);
      } else {
        setError(result.message || "Could not submit your ad.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-3xl font-black text-[#102a43]">
            Bechedaw<span className="text-emerald-500">.</span>
          </Link>

          <Link
            href="/seller"
            className="rounded-lg bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
          >
            ← Seller Dashboard
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-3xl px-5 py-12">
        <div className="mb-8 text-center">
          <p className="text-xs font-extrabold tracking-[0.2em] text-emerald-600">
            SELL ON BECHEDAW
          </p>

          <h1 className="mt-3 text-3xl font-black text-[#102a43] sm:text-4xl">
            Post Your Advertisement
          </h1>

          <p className="mt-3 text-slate-500">
            Add your product details and connect with potential buyers.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-9"
        >
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              {success}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Product Title *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={120}
              placeholder="Example: Samsung Galaxy A52"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={5}
              maxLength={3000}
              placeholder="Describe your product..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Price (৳) *
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                placeholder="12000"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Category *
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="">Select Category</option>
                <option value="Cars & Vehicles">Cars & Vehicles</option>
                <option value="Fashion & Dress">Fashion & Dress</option>
                <option value="Home & Living">Home & Living</option>
                <option value="Electronics">Electronics</option>
                <option value="Mobile Phones">Mobile Phones</option>
                <option value="Furniture">Furniture</option>
                <option value="Sports">Sports</option>
                <option value="Books">Books</option>
                <option value="Others">Others</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Product Condition *
            </label>
            <select
              name="condition"
              value={form.condition}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
            >
              <option value="new">New</option>
              <option value="used">Used</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Product Image URL(s) *
            </label>
            <textarea
              name="images"
              value={form.images}
              onChange={handleChange}
              required
              rows={3}
              placeholder="https://example.com/image.jpg"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
            <p className="mt-2 text-xs text-slate-500">
              Add direct image URLs. For multiple images, separate URLs with commas.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Product Location *
            </label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              required
              placeholder="Example: Mirpur, Dhaka"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Your advertisement will remain pending until an admin reviews and
            approves it.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 px-6 py-4 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Advertisement →"}
          </button>
        </form>
      </section>

      <footer className="bg-[#102a43] px-5 py-7 text-center text-sm text-slate-400">
        © 2026 Bechedaw. All rights reserved.
      </footer>
    </main>
  );
}
