
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Seller {
  _id: string;
  name: string;
  email: string;
}

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: "new" | "used";
  images: string[];
  seller: Seller;
  location: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [rejectingId, setRejectingId] = useState("");
  const [reason, setReason] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiFetch("/admin/products/pending");
      setProducts(result.data as Product[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load pending products."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProducts();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadProducts]);

  const handleApprove = async (id: string) => {
    if (!window.confirm("Are you sure you want to approve this product?")) {
      return;
    }

    try {
      setProcessingId(id);
      setError("");
      setMessage("");

      await apiFetch(`/admin/products/${id}/approve`, {
        method: "PATCH",
      });

      setMessage("Product approved successfully.");
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Product approval failed."
      );
    } finally {
      setProcessingId("");
    }
  };

  const handleReject = async (id: string) => {
    if (!reason.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    if (!window.confirm("Are you sure you want to reject this product?")) {
      return;
    }

    try {
      setProcessingId(id);
      setError("");
      setMessage("");

      await apiFetch(`/admin/products/${id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() }),
      });

      setMessage("Product rejected successfully.");
      setRejectingId("");
      setReason("");
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Product rejection failed."
      );
    } finally {
      setProcessingId("");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Pending Products
            </h1>
            <p className="mt-2 text-gray-500">
              Review, approve or reject seller products.
            </p>
          </div>

          <button
            onClick={loadProducts}
            disabled={loading}
            className="rounded-lg bg-pink-600 px-5 py-2.5 font-medium text-white hover:bg-pink-700 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Products"}
          </button>
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="rounded-xl bg-white p-6 shadow-sm">
            Loading pending products...
          </p>
        ) : products.length === 0 ? (
          <p className="rounded-xl bg-white p-6 shadow-sm">
            No pending products found.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <article
                key={product._id}
                className="overflow-hidden rounded-xl bg-white shadow-sm"
              >
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-gray-100 text-gray-400">
                    No image available
                  </div>
                )}

                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold text-gray-900">
                      {product.title}
                    </h2>
                    <span className="shrink-0 rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
                      Pending
                    </span>
                  </div>

                  <p className="text-xl font-bold text-pink-600">
                    ৳{product.price.toLocaleString("en-BD")}
                  </p>

                  <p className="text-sm text-gray-600">
                    {product.description}
                  </p>

                  <div className="space-y-1 text-sm text-gray-600">
                    <p>
                      <strong>Category:</strong> {product.category}
                    </p>
                    <p>
                      <strong>Condition:</strong> {product.condition}
                    </p>
                    <p>
                      <strong>Location:</strong> {product.location}
                    </p>
                    <p>
                      <strong>Seller:</strong>{" "}
                      {product.seller?.name || "Unknown"}
                    </p>
                    <p>
                      <strong>Email:</strong>{" "}
                      {product.seller?.email || "Unavailable"}
                    </p>
                    <p>
                      <strong>Submitted:</strong>{" "}
                      {new Date(product.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {rejectingId === product._id ? (
                    <div className="space-y-3 border-t pt-4">
                      <textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="Enter rejection reason..."
                        rows={3}
                        className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-pink-500"
                      />

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReject(product._id)}
                          disabled={processingId === product._id}
                          className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {processingId === product._id
                            ? "Rejecting..."
                            : "Confirm Reject"}
                        </button>

                        <button
                          onClick={() => {
                            setRejectingId("");
                            setReason("");
                            setError("");
                          }}
                          className="rounded-lg border px-3 py-2 text-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-3 border-t pt-4">
                      <button
                        onClick={() => handleApprove(product._id)}
                        disabled={processingId === product._id}
                        className="flex-1 rounded-lg bg-green-600 px-3 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => {
                          setRejectingId(product._id);
                          setReason("");
                          setError("");
                        }}
                        disabled={processingId === product._id}
                        className="flex-1 rounded-lg bg-red-600 px-3 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
