
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Buyer {
  name: string;
  email: string;
}

interface Product {
  _id: string;
  title: string;
  price: number;
  category: string;
  condition: "new" | "used";
  images: string[];
  location: string;
  seller?: { name: string };
}

interface OrderProduct {
  _id: string;
  title: string;
  price: number;
  images?: string[];
}

interface Order {
  _id: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  product: OrderProduct | string;
}

interface Review {
  _id: string;
  order: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  product?: { title: string };
  seller?: { name: string };
}

interface DashboardData {
  buyer: Buyer;
  totalAvailableProducts: number;
  totalCategories: number;
  totalOrders: number;
  totalWishlist: number;
  totalAmountSpent: number;
  recentProducts: Product[];
  recentOrders?: Order[];
}

interface ReviewForm {
  rating: number;
  comment: string;
}

export default function BuyerDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewForms, setReviewForms] = useState<Record<string, ReviewForm>>(
    {}
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [submittingOrderId, setSubmittingOrderId] = useState("");
  const [deletingReviewId, setDeletingReviewId] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResult, orderResult, reviewResult] =
        await Promise.all([
          apiFetch("/buyer/dashboard"),
          apiFetch("/orders/my-orders"),
          apiFetch("/reviews/my-reviews"),
        ]);

      setDashboard(dashboardResult.data as DashboardData);

      setOrders(
        Array.isArray(orderResult.data) ? orderResult.data : []
      );

      setReviews(
        Array.isArray(reviewResult.data) ? reviewResult.data : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load buyer dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  const updateReviewForm = (
    orderId: string,
    field: keyof ReviewForm,
    value: string | number
  ) => {
    setReviewForms((previous) => ({
      ...previous,
      [orderId]: {
        rating: previous[orderId]?.rating ?? 5,
        comment: previous[orderId]?.comment ?? "",
        [field]: value,
      },
    }));
  };

  const submitReview = async (orderId: string) => {
    const form = reviewForms[orderId] || {
      rating: 5,
      comment: "",
    };

    if (form.rating < 1 || form.rating > 5) {
      setActionError("Please select a rating between 1 and 5.");
      return;
    }

    if (!form.comment.trim()) {
      setActionError("Please write your review comment.");
      return;
    }

    try {
      setSubmittingOrderId(orderId);
      setActionError("");
      setActionMessage("");

      const result = await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({
          orderId,
          rating: form.rating,
          comment: form.comment.trim(),
        }),
      });

      setActionMessage(
        result.message ||
          "Review submitted successfully. Waiting for admin approval."
      );

      setReviewForms((previous) => ({
        ...previous,
        [orderId]: { rating: 5, comment: "" },
      }));

      const reviewResult = await apiFetch("/reviews/my-reviews");

      setReviews(
        Array.isArray(reviewResult.data) ? reviewResult.data : []
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to submit review."
      );
    } finally {
      setSubmittingOrderId("");
    }
  };

  const deleteReview = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setDeletingReviewId(reviewId);
      setActionError("");
      setActionMessage("");

      const result = await apiFetch(
        `/reviews/my-reviews/${reviewId}`,
        { method: "DELETE" }
      );

      setReviews((previous) =>
        previous.filter((review) => review._id !== reviewId)
      );

      setActionMessage(result.message || "Review deleted successfully.");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete review."
      );
    } finally {
      setDeletingReviewId("");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-lg text-gray-600">
          Loading Buyer Dashboard...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">
            Buyer Dashboard
          </h1>

          <p className="mt-4 text-red-600">{error}</p>

          <button
            onClick={() => void loadDashboard()}
            className="mt-5 rounded-lg bg-pink-600 px-5 py-2.5 text-white hover:bg-pink-700"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  if (!dashboard) return null;

  const reviewedOrderIds = new Set(
    reviews.map((review) => String(review.order))
  );

  const stats = [
    {
      label: "Available Products",
      value: dashboard.totalAvailableProducts ?? 0,
    },
    {
      label: "Categories",
      value: dashboard.totalCategories ?? 0,
    },
    {
      label: "My Orders",
      value: dashboard.totalOrders ?? orders.length,
    },
    {
      label: "My Wishlist",
      value: dashboard.totalWishlist ?? 0,
    },
    {
      label: "Total Amount Spent",
      value: `৳${Number(
        dashboard.totalAmountSpent || 0
      ).toLocaleString("en-BD")}`,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-medium text-pink-600">
              Bechedaw Marketplace
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Buyer Dashboard
            </h1>

            <p className="mt-2 text-gray-500">
              Welcome back, {dashboard.buyer?.name || "Buyer"}!
            </p>
          </div>

          <button
            onClick={() => void loadDashboard()}
            className="rounded-lg bg-pink-600 px-5 py-2.5 text-white hover:bg-pink-700"
          >
            Refresh Dashboard
          </button>
        </div>

        {actionMessage && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
            {actionMessage}
          </div>
        )}

        {actionError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {actionError}
          </div>
        )}

        <section className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">{stat.label}</p>

              <p className="mt-3 text-2xl font-bold text-gray-900">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            My Profile
          </h2>

          <div className="mt-4 space-y-2 text-gray-600">
            <p>
              <strong>Name:</strong> {dashboard.buyer?.name || "N/A"}
            </p>

            <p>
              <strong>Email:</strong> {dashboard.buyer?.email || "N/A"}
            </p>

            <p>
              <strong>Role:</strong> Buyer
            </p>
          </div>
        </section>

        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-gray-900">
              My Orders & Reviews
            </h2>

            <p className="mt-1 text-gray-500">
              Review products after your order has been delivered and paid.
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
              You have not placed any orders yet.
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const product =
                  typeof order.product === "object"
                    ? order.product
                    : null;

                const alreadyReviewed = reviewedOrderIds.has(order._id);

                const canReview =
                  order.status === "delivered" &&
                  order.paymentStatus === "paid";

                const form = reviewForms[order._id] || {
                  rating: 5,
                  comment: "",
                };

                return (
                  <article
                    key={order._id}
                    className="rounded-xl bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {product?.title || "Product"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          Order ID: {order._id}
                        </p>

                        <p className="mt-2 font-semibold text-pink-600">
                          ৳{Number(order.totalAmount || 0).toLocaleString("en-BD")}
                        </p>
                      </div>

                      <div className="space-y-2 text-sm">
                        <p>
                          Order Status:{" "}
                          <span className="font-semibold capitalize text-gray-800">
                            {order.status}
                          </span>
                        </p>

                        <p>
                          Payment:{" "}
                          <span className="font-semibold capitalize text-gray-800">
                            {order.paymentStatus}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-gray-100 pt-5">
                      {alreadyReviewed ? (
                        <p className="font-medium text-green-700">
                          ✓ Review already submitted for this order.
                        </p>
                      ) : canReview ? (
                        <div>
                          <h4 className="font-bold text-gray-900">
                            Rate this product
                          </h4>

                          <div className="mt-3 flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  updateReviewForm(order._id, "rating", star)
                                }
                                className={`text-3xl transition ${
                                  star <= form.rating
                                    ? "text-yellow-400"
                                    : "text-gray-300"
                                }`}
                                aria-label={`Rate ${star} stars`}
                              >
                                ★
                              </button>
                            ))}
                          </div>

                          <p className="mt-1 text-sm text-gray-500">
                            {form.rating} out of 5 stars
                          </p>

                          <textarea
                            value={form.comment}
                            onChange={(event) =>
                              updateReviewForm(
                                order._id,
                                "comment",
                                event.target.value
                              )
                            }
                            placeholder="Write your experience about this product..."
                            maxLength={1000}
                            rows={4}
                            className="mt-4 w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
                          />

                          <p className="mt-1 text-right text-xs text-gray-400">
                            {form.comment.length}/1000 characters
                          </p>

                          <button
                            type="button"
                            disabled={submittingOrderId === order._id}
                            onClick={() => void submitReview(order._id)}
                            className="mt-3 rounded-lg bg-pink-600 px-5 py-2.5 font-medium text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {submittingOrderId === order._id
                              ? "Submitting..."
                              : "Submit Review"}
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">
                          You can submit a review after this order is delivered
                          and payment is completed.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-gray-900">
              My Reviews
            </h2>

            <p className="mt-1 text-gray-500">
              Manage your submitted product reviews.
            </p>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
              You have not submitted any reviews yet.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-xl bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {review.product?.title || "Product Review"}
                      </h3>

                      <div className="mt-2 text-xl text-yellow-400">
                        {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
                        <span className="text-gray-300">
                          {"★".repeat(
                            5 - Math.max(0, Math.min(5, review.rating))
                          )}
                        </span>
                      </div>

                      <p className="mt-3 text-gray-600">
                        {review.comment}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        Submitted:{" "}
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>

                      <p
                        className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          review.isApproved
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {review.isApproved
                          ? "Approved"
                          : "Waiting for Approval"}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={deletingReviewId === review._id}
                      onClick={() => void deleteReview(review._id)}
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingReviewId === review._id
                        ? "Deleting..."
                        : "Delete Review"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-gray-900">
              Latest Products
            </h2>

            <p className="mt-1 text-gray-500">
              Explore the latest available marketplace products.
            </p>
          </div>

          {!dashboard.recentProducts?.length ? (
            <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
              No products available yet.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {dashboard.recentProducts.map((product) => (
                <article
                  key={product._id}
                  className="overflow-hidden rounded-xl bg-white shadow-sm"
                >
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-gray-100 text-gray-400">
                      No Image
                    </div>
                  )}

                  <div className="p-4">
                    <h3 className="font-bold text-gray-900">
                      {product.title}
                    </h3>

                    <p className="mt-2 text-xl font-bold text-pink-600">
                      ৳{Number(product.price || 0).toLocaleString("en-BD")}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      {product.category} · {product.condition}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {product.location}
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                      Seller: {product.seller?.name || "Unknown"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
