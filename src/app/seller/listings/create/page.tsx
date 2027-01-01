
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function CreateListingPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Books");
  const [condition, setCondition] = useState<"new" | "used">("new");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const imageList = images
      .split(/\n|,/)
      .map((image) => image.trim())
      .filter(Boolean);

    if (!title.trim() || !description.trim() || !price || !location.trim() || imageList.length === 0) {
      setError("Please fill in all required fields and add at least one image URL.");
      return;
    }

    if (Number(price) < 0 || !Number.isFinite(Number(price))) {
      setError("Please enter a valid price.");
      return;
    }

    setLoading(true);

    try {
      const result = await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          condition,
          price: Number(price),
          location: location.trim(),
          images: imageList,
        }),
      });

      setMessage(
        result.message || "Product submitted for admin approval!"
      );

      setTimeout(() => {
        router.push("/seller/listings");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create listing."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <button
        type="button"
        onClick={() => router.push("/seller/listings")}
        className="mb-6 text-sm font-medium text-blue-600 hover:underline"
      >
        ← Back to My Listings
      </button>

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold">Create New Listing</h1>
        <p className="mb-6 text-sm text-gray-500">
          Add your product details and submit it for admin approval.
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Product Title *
            </label>
            <input
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter product title"
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Description *
            </label>
            <textarea
              required
              maxLength={3000}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product"
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            >
              <option>Books</option>
              <option>Electronics</option>
              <option>Fashion & Dress</option>
              <option>Home & Living</option>
              <option>Cars & Vehicles</option>
              <option>Sports</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Condition *
            </label>
            <select
              value={condition}
              onChange={(e) =>
                setCondition(e.target.value as "new" | "used")
              }
              className="w-full rounded-lg border px-3 py-2"
            >
              <option value="new">New</option>
              <option value="used">Used</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Price (৳) *
            </label>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter product price"
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Location *
            </label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Example: Rangpur, Bangladesh"
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Product Image URLs *
            </label>
            <textarea
              required
              rows={3}
              value={images}
              onChange={(e) => setImages(e.target.value)}
              placeholder={"Paste image URL(s), one per line"}
              className="w-full rounded-lg border px-3 py-2"
            />
            <p className="mt-1 text-xs text-gray-500">
              Add at least one image URL. Multiple URLs can be added on separate lines.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Product"}
          </button>
        </form>
      </div>
    </div>
  );
}
