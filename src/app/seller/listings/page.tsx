
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: "new" | "used";
  images: string[];
  location: string;
  status: "pending" | "approved" | "rejected";
}
function getProducts(data: unknown): Product[] {
  if (Array.isArray(data)) {
    return data as Product[];
  }

  if (data && typeof data === "object") {
    const result = data as Record<string, unknown>;

    if (Array.isArray(result.products)) {
      return result.products as Product[];
    }

    if (Array.isArray(result.data)) {
      return result.data as Product[];
    }
  }

  return [];
}


export default function MyListingsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    try {
      const result = await apiFetch("/products/my-products");
      setProducts(getProducts(result.data));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  const timer = setTimeout(() => {
    void loadProducts();
  }, 0);

  return () => clearTimeout(timer);
}, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      setMessage("Product deleted successfully!");
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await apiFetch(`/products/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editing.title,
          description: editing.description,
          price: Number(editing.price),
          category: editing.category,
          condition: editing.condition,
          images: editing.images,
          location: editing.location,
        }),
      });

      setMessage("Product updated successfully!");
      setEditing(null);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <main className="p-10 text-center">Loading your listings...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold uppercase tracking-widest text-emerald-600">
              Seller Center
            </p>
            <h1 className="mt-2 text-3xl font-black text-slate-900">
              My Listings
            </h1>
            <p className="mt-2 text-slate-500">
              Manage your products, edit details and delete listings.
            </p>
          </div>

          <a
            href="/seller"
            className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white"
          >
            Seller Dashboard
          </a>
        </div>

        {error && <p className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        {message && <p className="mb-4 rounded-xl bg-emerald-50 p-4 text-emerald-700">{message}</p>}

        {editing && (
          <form onSubmit={handleUpdate} className="mb-8 space-y-4 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Edit Product</h2>

            <input
              required
              className="w-full rounded-lg border p-3"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder="Product title"
            />

            <textarea
              required
              className="w-full rounded-lg border p-3"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              placeholder="Description"
              rows={4}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                type="number"
                min="0"
                className="rounded-lg border p-3"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                placeholder="Price"
              />

              <input
                required
                className="rounded-lg border p-3"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="Category"
              />

              <select
                className="rounded-lg border p-3"
                value={editing.condition}
                onChange={(e) => setEditing({ ...editing, condition: e.target.value as "new" | "used" })}
              >
                <option value="new">New</option>
                <option value="used">Used</option>
              </select>

              <input
                required
                className="rounded-lg border p-3"
                value={editing.location}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                placeholder="Location"
              />
            </div>

            <textarea
              className="w-full rounded-lg border p-3"
              value={editing.images.join(", ")}
              onChange={(e) => setEditing({
                ...editing,
                images: e.target.value.split(",").map((v) => v.trim()).filter(Boolean),
              })}
              placeholder="Image URLs separated by commas"
              rows={2}
            />

            <div className="flex gap-3">
              <button disabled={saving} className="rounded-lg bg-emerald-600 px-5 py-3 font-bold text-white">
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg bg-slate-200 px-5 py-3 font-bold">
                Cancel
              </button>
            </div>
          </form>
        )}

        <h2 className="mb-5 text-xl font-black text-slate-900">
          Your Products ({products.length})
        </h2>

        {products.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-slate-600">You have not added any products yet.</p>
            <a href="/seller" className="mt-4 inline-block font-bold text-emerald-600">
              + Add Product
            </a>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article key={product._id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
                {product.images?.[0] ? (
                  <img src={product.images[0]} alt={product.title} className="h-52 w-full object-cover" />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-slate-100 text-slate-400">
                    No Product Image
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-emerald-600">{product.category}</span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold capitalize">
                      {product.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-black">{product.title}</h3>
                  <p className="mt-2 text-xl font-black text-emerald-600">
                    ৳{product.price?.toLocaleString("en-BD")}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">{product.location}</p>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => setEditing(product)}
                      className="flex-1 rounded-lg bg-blue-50 py-2 font-bold text-blue-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => void handleDelete(product._id)}
                      className="flex-1 rounded-lg bg-red-50 py-2 font-bold text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
