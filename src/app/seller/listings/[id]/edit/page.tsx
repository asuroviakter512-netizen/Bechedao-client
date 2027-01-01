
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

  const loadProducts = async () => {
    try {
      const result = await apiFetch("/products/my-products");
      setProducts(getProducts(result.data));
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load products"
      );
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
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await apiFetch(`/products/${id}`, {
        method: "DELETE",
      });

      setMessage("Product deleted successfully!");
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed"
      );
    }
  };

  if (loading) {
    return (
      <main className="p-10 text-center">
        Loading your listings...
      </main>
    );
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

          <div className="flex flex-wrap gap-3">
            <a
              href="/seller/listings/create"
              className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white"
            >
              + Add Product
            </a>

            <a
              href="/seller"
              className="rounded-xl bg-slate-800 px-5 py-3 font-bold text-white"
            >
              Seller Dashboard
            </a>
          </div>
        </div>

        {error && (
          <p className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-4 rounded-xl bg-emerald-50 p-4 text-emerald-700">
            {message}
          </p>
        )}

        <h2 className="mb-5 text-xl font-black text-slate-900">
          Your Products ({products.length})
        </h2>

        {products.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-slate-600">
              You have not added any products yet.
            </p>

            <a
              href="/seller/listings/create"
              className="mt-4 inline-block font-bold text-emerald-600"
            >
              + Add Product
            </a>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-slate-100 text-slate-400">
                    No Product Image
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-emerald-600">
                      {product.category}
                    </span>

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold capitalize">
                      {product.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-black">
                    {product.title}
                  </h3>

                  <p className="mt-2 text-xl font-black text-emerald-600">
                    ৳{product.price?.toLocaleString("en-BD")}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    {product.location}
                  </p>

                  <div className="mt-5 flex gap-3">
                    <a
                      href={`/seller/listings/${product._id}/edit`}
                      className="flex-1 rounded-lg bg-blue-50 py-2 text-center font-bold text-blue-700"
                    >
                      Edit
                    </a>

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
