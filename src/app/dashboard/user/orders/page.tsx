
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

interface Product {
  _id: string;
  title: string;
  price: number;
  images?: string[];
}

interface Order {
  _id: string;
  product: Product | string;
  quantity: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiFetch("/orders/my-orders");

      if (!result?.success) {
        throw new Error(result?.message || "Failed to load orders.");
      }

      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadOrders]);

  const getProduct = (product: Product | string) =>
    typeof product === "object" && product !== null ? product : null;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
      case "paid":
        return "bg-green-100 text-green-700";
      case "shipped":
      case "confirmed":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600">Loading your orders...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link
              href="/dashboard/user"
              className="text-sm text-blue-600 hover:underline"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold text-gray-900 mt-3">
              My Orders
            </h1>

            <p className="text-gray-500 mt-1">
              View and track all your purchases.
            </p>
          </div>

          <button
            onClick={loadOrders}
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Refresh Orders
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!error && orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No orders yet
            </h2>
            <p className="text-gray-500 mt-2">
              Your purchases will appear here.
            </p>

            <Link
              href="/"
              className="inline-block mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b">
              <h2 className="font-semibold text-gray-800">
                All Orders ({orders.length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Order Status</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {orders.map((order) => {
                    const product = getProduct(order.product);

                    return (
                      <tr key={order._id} className="text-sm">
                        <td className="p-4 min-w-48">
                          <p className="font-medium text-gray-900">
                            {product?.title || "Product unavailable"}
                          </p>
                          <p className="text-gray-500 mt-1">
                            Quantity: {order.quantity}
                          </p>
                        </td>

                        <td className="p-4 text-gray-600">
                          {order._id}
                        </td>

                        <td className="p-4 font-semibold text-gray-900 whitespace-nowrap">
                          ৳{Number(order.totalAmount).toLocaleString("en-BD")}
                        </td>

                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.paymentStatus)}`}
                          >
                            {order.paymentStatus}
                          </span>
                        </td>

                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="p-4 text-gray-600 whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleDateString("en-BD")}
                        </td>

                        <td className="p-4">
                          <Link
                            href={`/dashboard/user/orders/${order._id}`}
                            className="text-blue-600 font-medium hover:underline whitespace-nowrap"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
