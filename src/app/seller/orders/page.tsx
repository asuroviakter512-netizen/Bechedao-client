
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Order {
  _id: string;
  buyer?: {
    name?: string;
    email?: string;
  };
  product?: {
    title?: string;
  };
  quantity?: number;
  totalPrice?: number;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  shippingAddress?: string;
  createdAt?: string;
}

function getOrders(data: unknown): Order[] {
  if (Array.isArray(data)) {
    return data as Order[];
  }

  if (data && typeof data === "object") {
    const result = data as Record<string, unknown>;

    if (Array.isArray(result.orders)) {
      return result.orders as Order[];
    }

    if (Array.isArray(result.data)) {
      return result.data as Order[];
    }
  }

  return [];
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response: unknown = await apiFetch("/orders/seller-orders");
      setOrders(getOrders(response));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load orders"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOrders();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadOrders]);

  const updateOrderStatus = async (
    orderId: string,
    status: string
  ) => {
    try {
      setUpdatingId(orderId);

      await apiFetch(`/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update order"
      );
    } finally {
      setUpdatingId("");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <p className="text-center text-gray-600">Loading orders...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Manage orders received from your customers.
            </p>
          </div>

          <button
            onClick={() => void loadOrders()}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Orders</p>
          <h2 className="mt-1 text-3xl font-bold text-emerald-600">
            {orders.length}
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-gray-800">
              No customer orders found.
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Your customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-xl bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {order.product?.title || "Product"}
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                      Order ID: {order._id}
                    </p>
                  </div>

                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium capitalize text-emerald-700">
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <strong>Buyer:</strong>{" "}
                    {order.buyer?.name || "N/A"}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {order.buyer?.email || "N/A"}
                  </p>

                  <p>
                    <strong>Quantity:</strong>{" "}
                    {order.quantity ?? "N/A"}
                  </p>

                  <p>
                    <strong>Total:</strong> ৳
                    {order.totalPrice ?? order.totalAmount ?? 0}
                  </p>

                  <p>
                    <strong>Payment:</strong>{" "}
                    {order.paymentStatus || "N/A"}
                  </p>

                  <p>
                    <strong>Shipping Address:</strong>{" "}
                    {order.shippingAddress || "N/A"}
                  </p>

                  <p>
                    <strong>Order Date:</strong>{" "}
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4">
                  <label
                    htmlFor={`status-${order._id}`}
                    className="text-sm font-medium text-gray-700"
                  >
                    Update Status:
                  </label>

                  <select
                    id={`status-${order._id}`}
                    value={order.status || "pending"}
                    disabled={updatingId === order._id}
                    onChange={(event) =>
                      void updateOrderStatus(
                        order._id,
                        event.target.value
                      )
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>

                  {updatingId === order._id && (
                    <span className="text-sm text-gray-500">
                      Updating...
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
