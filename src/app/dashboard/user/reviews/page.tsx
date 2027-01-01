
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

interface Review {
  _id: string;
  order: string | { _id: string };
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  product?: {
    _id?: string;
    title?: string;
  };
  seller?: {
    name?: string;
  };
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiFetch("/reviews/my-reviews");

      if (!result.success) {
        throw new Error(result.message || "Failed to load reviews");
      }

      const data = result.data as
        | Review[]
        | { reviews?: Review[] };

      setReviews(
        Array.isArray(data) ? data : data?.reviews || []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load reviews"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadReviews();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadReviews]);

  const deleteReview = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const result = await apiFetch(
        `/reviews/my-reviews/${reviewId}`,
        {
          method: "DELETE",
        }
      );

      if (!result.success) {
        throw new Error(result.message || "Failed to delete review");
      }

      setReviews((previous) =>
        previous.filter((review) => review._id !== reviewId)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete review"
      );
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <p>Loading your reviews...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard/user"
          className="mb-5 inline-block text-blue-600 hover:underline"
        >
          ← Back to Buyer Dashboard
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            My Reviews
          </h1>
          <p className="mt-2 text-gray-600">
            View and manage your submitted product reviews.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-5 rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-gray-500">Total Reviews</p>
          <p className="mt-1 text-3xl font-bold text-gray-800">
            {reviews.length}
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h2 className="text-lg font-semibold text-gray-700">
              No Reviews Yet
            </h2>
            <p className="mt-2 text-gray-500">
              You can review a product after its order is delivered and paid.
            </p>
            <Link
              href="/dashboard/user/orders"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              View My Orders
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="rounded-xl bg-white p-5 shadow"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {review.product?.title || "Product Review"}
                    </h2>

                    {review.seller?.name && (
                      <p className="mt-1 text-sm text-gray-500">
                        Seller: {review.seller.name}
                      </p>
                    )}
                  </div>

                  <span
                    className={`h-fit rounded-full px-3 py-1 text-sm font-medium ${
                      review.isApproved
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {review.isApproved ? "Approved" : "Pending Approval"}
                  </span>
                </div>

                <div className="mt-3 text-xl text-yellow-500">
                  {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
                  {"☆".repeat(
                    5 - Math.max(0, Math.min(5, review.rating))
                  )}
                </div>

                <p className="mt-3 text-gray-700">
                  {review.comment}
                </p>

                <p className="mt-3 text-sm text-gray-500">
                  Submitted:{" "}
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>

                <div className="mt-4">
                  <button
                    onClick={() => deleteReview(review._id)}
                    className="rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Delete Review
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
