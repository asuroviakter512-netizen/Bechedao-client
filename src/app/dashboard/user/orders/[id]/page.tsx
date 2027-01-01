
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface Product {
  _id: string;
  title: string;
  price: number;
  images?: string[];
  category?: string;
  description?: string;
  condition?: string;
  location?: string;
}

interface Seller {
  name: string;
  email: string;
}

interface Order {
  _id: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  quantity: number;
  shippingAddress?: string;
  phone?: string;
  createdAt: string;
  updatedAt?: string;
  product: Product | string;
  seller?: Seller;
}

interface Review {
  _id: string;
  order: string | { _id: string };
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen p-6">
          <p>Loading order details...</p>
        </main>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}

function OrderDetailsContent() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiFetch(`/orders/${orderId}`);

      if (!result.success || !result.data) {
        throw new Error(result.message || "Failed to load order details");
      }

      setOrder(result.data as Order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load order details"
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  const loadReviews = useCallback(async () => {
    try {
      setReviewError("");

      const result = await apiFetch("/reviews/my-reviews");

      if (!result.success) {
        throw new Error(result.message || "Failed to load reviews");
      }

      const data = result.data as Review[] | { reviews?: Review[] };

      setReviews(
        Array.isArray(data) ? data : data?.reviews || []
      );
    } catch (err) {
      setReviewError(
        err instanceof Error
          ? err.message
          : "Failed to load reviews"
      );
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOrder();
      void loadReviews();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadOrder, loadReviews]);

  const existingReview = reviews.find((review) => {
    if (typeof review.order === "string") {
      return review.order === orderId;
    }

    return review.order?._id === orderId;
  });

  const markDelivered = async () => {
    try {
      setUpdating(true);
      setError("");
      setMessage("");

      const result = await apiFetch(
        `/orders/${orderId}/mark-delivered`,
        {
          method: "PATCH",
        }
      );

      if (!result.success) {
        throw new Error(result.message || "Could not update order");
      }

      setMessage("Order marked as delivered successfully.");
      await loadOrder();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update order"
      );
    } finally {
      setUpdating(false);
    }
  };

  const submitReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!comment.trim()) {
      setReviewError("Please write your review.");
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewError("");
      setReviewMessage("");

      const result = await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({
          orderId,
          rating,
          comment: comment.trim(),
        }),
      });

      if (!result.success) {
        throw new Error(result.message || "Failed to submit review");
      }

      setReviewMessage("Your review has been submitted successfully.");
      setComment("");
      setRating(5);

      await loadReviews();
    } catch (err) {
      setReviewError(
        err instanceof Error
          ? err.message
          : "Failed to submit review"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen p-6">
        <p>Loading order details...</p>
      </main>
    );
  }

  if (error && !order) {
    return (
      <main className="min-h-screen p-6">
        <p className="mb-4 text-red-600">{error}</p>
        <Link
          href="/dashboard/user/orders"
          className="text-blue-600 underline"
        >
          Back to Orders
        </Link>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-screen p-6">
        <p>Order not found.</p>
        <Link
          href="/dashboard/user/orders"
          className="text-blue-600 underline"
        >
          Back to Orders
        </Link>
      </main>
    );
  }

  const product =
    typeof order.product === "object" ? order.product : null;

  const timeline = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
  ];

  const currentStatusIndex = timeline.indexOf(order.status);

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard/user/orders"
          className="mb-6 inline-block text-blue-600 hover:underline"
        >
          ← Back to Orders
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Order Details
          </h1>
          <p className="mt-2 break-all text-sm text-gray-500">
            Order ID: {order._id}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </div>
        )}

        <section className="mb-6 rounded-xl bg-white p-5 shadow">
          <h2 className="mb-4 text-lg font-semibold">
            Product Information
          </h2>

          {product ? (
            <div className="flex flex-col gap-4 sm:flex-row">
              {product.images?.[0] && (
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="h-32 w-32 rounded-lg object-cover"
                />
              )}

              <div>
                <h3 className="text-lg font-semibold">
                  {product.title}
                </h3>
                <p className="mt-1 text-gray-600">
                  Price: ৳{product.price.toLocaleString()}
                </p>

                {product.category && (
                  <p className="text-gray-600">
                    Category: {product.category}
                  </p>
                )}

                {product.condition && (
                  <p className="text-gray-600">
                    Condition: {product.condition}
                  </p>
                )}

                {product.location && (
                  <p className="text-gray-600">
                    Location: {product.location}
                  </p>
                )}

                {product.description && (
                  <p className="mt-2 text-sm text-gray-600">
                    {product.description}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-gray-600">
              Product information is unavailable.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl bg-white p-5 shadow">
          <h2 className="mb-4 text-lg font-semibold">
            Order Timeline
          </h2>

          <div className="space-y-3">
            {timeline.map((status, index) => (
              <div key={status} className="flex items-center gap-3">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-sm text-white ${
                    currentStatusIndex >= index
                      ? "bg-green-600"
                      : "bg-gray-300"
                  }`}
                >
                  {currentStatusIndex >= index ? "✓" : index + 1}
                </div>

                <span
                  className={`capitalize ${
                    currentStatusIndex >= index
                      ? "font-semibold text-green-700"
                      : "text-gray-500"
                  }`}
                >
                  {status}
                </span>
              </div>
            ))}

            {order.status === "cancelled" && (
              <p className="font-semibold text-red-600">
                Order Cancelled
              </p>
            )}
          </div>
        </section>

        <section className="mb-6 rounded-xl bg-white p-5 shadow">
          <h2 className="mb-3 text-lg font-semibold">
            Seller Information
          </h2>

          {order.seller ? (
            <>
              <p>Name: {order.seller.name}</p>
              <p>Email: {order.seller.email}</p>
            </>
          ) : (
            <p className="text-gray-500">
              Seller information unavailable.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl bg-white p-5 shadow">
          <h2 className="mb-3 text-lg font-semibold">
            Shipping Information
          </h2>

          <p>Address: {order.shippingAddress || "Not available"}</p>
          <p>Phone: {order.phone || "Not available"}</p>
          <p>Quantity: {order.quantity ?? 1}</p>
        </section>

        <section className="mb-6 rounded-xl bg-white p-5 shadow">
          <h2 className="mb-3 text-lg font-semibold">
            Payment Summary
          </h2>

          <p className="mb-2">
            Total Amount:{" "}
            <span className="font-semibold">
              ৳{order.totalAmount.toLocaleString()}
            </span>
          </p>

          <p>
            Payment Status:{" "}
            <span className="font-semibold capitalize">
              {order.paymentStatus}
            </span>
          </p>

          <p className="mt-2">
            Order Status:{" "}
            <span className="font-semibold capitalize">
              {order.status}
            </span>
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Order Date:{" "}
            {new Date(order.createdAt).toLocaleDateString()}
          </p>
        </section>

        {order.status === "shipped" &&
          order.paymentStatus === "paid" && (
            <button
              onClick={markDelivered}
              disabled={updating}
              className="mb-6 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updating ? "Updating..." : "Mark as Delivered"}
            </button>
          )}

        {order.status === "delivered" && (
          <p className="mb-6 rounded-lg bg-green-100 p-4 font-semibold text-green-700">
            Order Delivered
          </p>
        )}

        <section className="rounded-xl bg-white p-5 shadow">
          <h2 className="mb-4 text-lg font-semibold">
            Product Review
          </h2>

          {reviewError && (
            <p className="mb-3 rounded-lg bg-red-100 p-3 text-red-700">
              {reviewError}
            </p>
          )}

          {reviewMessage && (
            <p className="mb-3 rounded-lg bg-green-100 p-3 text-green-700">
              {reviewMessage}
            </p>
          )}

          {existingReview ? (
            <div>
              <p className="mb-2 font-semibold text-green-700">
                You have already submitted a review for this order.
              </p>

              <p className="mb-2 text-yellow-500">
                {"★".repeat(existingReview.rating)}
                {"☆".repeat(5 - existingReview.rating)}
              </p>

              <p className="text-gray-700">
                {existingReview.comment}
              </p>

              <p className="mt-3 text-sm text-gray-500">
                Review Status:{" "}
                {existingReview.isApproved
                  ? "Approved"
                  : "Pending Approval"}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Submitted:{" "}
                {new Date(existingReview.createdAt).toLocaleDateString()}
              </p>
            </div>
          ) : order.status === "delivered" &&
            order.paymentStatus === "paid" ? (
            <form onSubmit={submitReview} className="space-y-4">
              <p className="text-sm text-gray-600">
                Share your experience with this product.
              </p>

              <div>
                <label className="mb-2 block font-medium">
                  Your Rating
                </label>

                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-3xl ${
                        star <= rating
                          ? "text-yellow-500"
                          : "text-gray-300"
                      }`}
                      aria-label={`Rate ${star} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="mb-2 block font-medium"
                >
                  Your Review
                </label>

                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  placeholder="Write your experience..."
                  className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          ) : (
            <p className="text-gray-600">
              You can submit a review after this order is delivered and payment is completed.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
