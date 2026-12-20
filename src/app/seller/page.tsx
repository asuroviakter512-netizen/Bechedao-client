
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface DashboardData {
  totalProducts?: number;
  totalOrders?: number;
  totalRevenue?: number;
}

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

interface Order {
  _id: string;
  quantity: number;
  price: number;
  totalAmount: number;
  shippingAddress: string;
  phone: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed";
  createdAt: string;
  buyer?: {
    name?: string;
    email?: string;
  };
  product?: {
    title?: string;
    price?: number;
    images?: string[];
  };
}

const imageLibrary = {
  bag: "https://res.cloudinary.com/izw1drd5/image/upload/f_auto,q_auto/samples/ecommerce/leather-bag-gray.jpg",
  bicycle:
    "https://res.cloudinary.com/izw1drd5/image/upload/f_auto,q_auto/samples/people/bicycle.jpg",
  harley:
    "https://res.cloudinary.com/izw1drd5/image/upload/f_auto,q_auto/2016-harley-davidson-fat-boy-special_827x510_51452671705",
  samsung:
    "https://res.cloudinary.com/izw1drd5/image/upload/f_auto,q_auto/81S533RgkwL._AC_SL1500_",
  samsungExtra:
    "https://res.cloudinary.com/izw1drd5/image/upload/f_auto,q_auto/31_DSC_3754-2026-02-18-12-48-57_optimized",
  macbook:
    "https://res.cloudinary.com/izw1drd5/image/upload/f_auto,q_auto/MacBook-Air-2018-Core-i5-8GB-256GB-13.3_-Retina-Laptop-Digital-Computer-7-e1772211647935",
  dress:
    "https://res.cloudinary.com/izw1drd5/image/upload/f_auto,q_auto/colorful-collection-female-dresses-hangers-retail-shop-elegant-woman-clothes-store-variety-big-colorful-collection-439916812",
};

const initialForm = {
  title: "",
  description: "",
  price: "",
  category: "",
  condition: "new",
  images: "",
  location: "",
};

function getProductImages(product: Product): string[] {
  const title = product.title.toLowerCase();

  if (title.includes("dress")) return [imageLibrary.dress];
  if (title.includes("macbook")) return [imageLibrary.macbook];
  if (title.includes("harley")) return [imageLibrary.harley];
  if (title.includes("bicycle")) return [imageLibrary.bicycle];

  if (title.includes("leather") || title.includes("bag")) {
    return [imageLibrary.bag];
  }

  if (title.includes("samsung") || title.includes("galaxy")) {
    return [imageLibrary.samsung, imageLibrary.samsungExtra];
  }

  return (product.images || [])
    .map((image) => {
      const markdownMatch = image.match(/\]\((https?:\/\/[^)]+)\)/);
      const urlMatch = image.match(/https?:\/\/\S+/);
      const url = markdownMatch?.[1] || urlMatch?.[0] || image;

      return url
        .replace(/\\_/g, "_")
        .replace(/[)\]]+$/g, "")
        .trim();
    })
    .filter(
      (image) =>
        image.startsWith("http://") || image.startsWith("https://")
    );
}

function getArrayData<T>(data: unknown): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }

  if (data && typeof data === "object") {
    const objectData = data as Record<string, unknown>;

    if (Array.isArray(objectData.products)) {
      return objectData.products as T[];
    }

    if (Array.isArray(objectData.orders)) {
      return objectData.orders as T[];
    }

    if (Array.isArray(objectData.data)) {
      return objectData.data as T[];
    }
  }

  return [];
}

function getDashboardData(data: unknown): DashboardData | null {
  if (!data || typeof data !== "object") {
    return null;
  }

  const objectData = data as Record<string, unknown>;

  const dashboard =
    objectData.dashboard && typeof objectData.dashboard === "object"
      ? objectData.dashboard as Record<string, unknown>
      : objectData;

  return {
    totalProducts:
      typeof dashboard.totalProducts === "number"
        ? dashboard.totalProducts
        : undefined,
    totalOrders:
      typeof dashboard.totalOrders === "number"
        ? dashboard.totalOrders
        : undefined,
    totalRevenue:
      typeof dashboard.totalRevenue === "number"
        ? dashboard.totalRevenue
        : undefined,
  };
}

export default function SellerDashboard() {
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const loadData = async () => {
    try {
      const [dashboard, productResult, orderResult] = await Promise.all([
        apiFetch("/seller/dashboard"),
        apiFetch("/products/my-products"),
        apiFetch("/orders/seller-orders"),
      ]);

      setStats(getDashboardData(dashboard.data));
      setProducts(getArrayData<Product>(productResult.data));
      setOrders(getArrayData<Order>(orderResult.data));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        images: form.images
          .split(",")
          .map((image) => image.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await apiFetch(`/products/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        setMessage("Product updated and submitted for approval!");
      } else {
        await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setMessage("Product submitted for admin approval!");
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setForm({
      title: product.title,
      description: product.description,
      price: String(product.price),
      category: product.category,
      condition: product.condition,
      images: getProductImages(product).join(", "),
      location: product.location,
    });

    setEditingId(product._id);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      setMessage("Product deleted successfully!");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleOrderStatus = async (
    orderId: string,
    status: string
  ) => {
    setUpdatingOrder(orderId);
    setError("");
    setMessage("");

    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setMessage(`Order status updated to ${status}!`);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update order"
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  const cancelForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-slate-600">
          Loading seller dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
              Seller Center
            </p>

            <h1 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl">
              Seller Dashboard
            </h1>

            <p className="mt-2 text-slate-500">
              Manage your products and sales.
            </p>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                cancelForm();
              } else {
                setShowForm(true);
                setMessage("");
              }
            }}
            className="rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            {showForm ? "Cancel" : "+ Add Product"}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {message}
          </div>
        )}

        <div className="mb-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Total Products
            </p>
            <p className="mt-3 text-3xl font-black text-slate-900">
              {stats?.totalProducts ?? products.length}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Your listed products
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Total Orders
            </p>
            <p className="mt-3 text-3xl font-black text-slate-900">
              {stats?.totalOrders ?? orders.length}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Customer orders
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Total Revenue
            </p>
            <p className="mt-3 text-3xl font-black text-emerald-600">
              ৳{(stats?.totalRevenue ?? 0).toLocaleString("en-BD")}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Your total earnings
            </p>
          </div>
        </div>

        <section className="mb-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Customer Orders ({orders.length})
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View orders and update their delivery status.
              </p>
            </div>

            <button
              onClick={() => void loadData()}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              Refresh Orders
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
              <p className="font-semibold text-slate-600">
                No customer orders found.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const nextStatus: Record<string, string> = {
                  pending: "confirmed",
                  confirmed: "shipped",
                  shipped: "delivered",
                };

                const next = nextStatus[order.status];

                return (
                  <article
                    key={order._id}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black text-slate-900">
                          {order.product?.title || "Product"}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Order ID: {order._id}
                        </p>

                        <p className="mt-3 text-sm text-slate-600">
                          Buyer: {order.buyer?.name || "Unknown buyer"}
                        </p>

                        <p className="text-sm text-slate-600">
                          Email: {order.buyer?.email || "Not available"}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-2xl font-black text-emerald-600">
                          ৳{(order.totalAmount ?? 0).toLocaleString("en-BD")}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          Quantity: {order.quantity}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-bold uppercase text-slate-400">
                          Order Status
                        </p>
                        <p className="mt-1 font-bold capitalize text-slate-800">
                          {order.status}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-slate-400">
                          Payment Status
                        </p>
                        <p className="mt-1 font-bold capitalize text-slate-800">
                          {order.paymentStatus}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-slate-400">
                          Shipping Address
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {order.shippingAddress}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-slate-400">
                          Phone
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {order.phone}
                        </p>
                      </div>
                    </div>

                    {next && (
                      <div className="mt-5 border-t border-slate-100 pt-5">
                        <button
                          onClick={() =>
                            void handleOrderStatus(order._id, next)
                          }
                          disabled={updatingOrder === order._id}
                          className="w-full rounded-xl bg-emerald-600 px-5 py-3 font-bold capitalize text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                          {updatingOrder === order._id
                            ? "Updating..."
                            : `Mark as ${next}`}
                        </button>
                      </div>
                    )}

                    {order.status === "delivered" && (
                      <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
                        This order has been delivered.
                      </p>
                    )}

                    {order.status === "cancelled" && (
                      <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                        This order has been cancelled.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
          >
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Provide accurate information about your product.
              </p>
            </div>

            <input
              required
              maxLength={120}
              placeholder="Product title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
            />

            <textarea
              required
              maxLength={3000}
              placeholder="Product description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              rows={4}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                type="number"
                min="0"
                step="0.01"
                placeholder="Price (BDT)"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              />

              <input
                required
                placeholder="Category"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              />

              <select
                value={form.condition}
                onChange={(e) =>
                  setForm({
                    ...form,
                    condition: e.target.value as "new" | "used",
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white p-3"
              >
                <option value="new">New</option>
                <option value="used">Used</option>
              </select>

              <input
                required
                placeholder="Location"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              />
            </div>

            <textarea
              required
              placeholder="Image URLs (separate multiple URLs with commas)"
              value={form.images}
              onChange={(e) =>
                setForm({ ...form, images: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              rows={3}
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Product"
                  : "Submit Product"}
            </button>
          </form>
        )}

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                My Products ({products.length})
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage your advertisements and product listings.
              </p>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
              <p className="text-slate-500">
                You have not added any products yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const productImages = getProductImages(product);

                return (
                  <article
                    key={product._id}
                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-56 overflow-hidden bg-slate-100">
                      {productImages[0] ? (
                        <img
                          src={productImages[0]}
                          alt={product.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.src =
                              "https://placehold.co/800x600?text=Image+Unavailable";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-400">
                          No Product Image
                        </div>
                      )}

                      <span
                        className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          product.status === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : product.status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {product.status}
                      </span>

                      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold capitalize text-slate-700">
                        {product.condition}
                      </span>
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">
                        {product.category}
                      </p>

                      <h3 className="mt-2 min-h-12 text-lg font-black text-slate-900">
                        {product.title}
                      </h3>

                      <p className="mt-2 text-2xl font-black text-emerald-600">
                        ৳{product.price.toLocaleString("en-BD")}
                      </p>

                      <p className="mt-3 text-sm text-slate-500">
                        <span className="mr-1">📍</span>
                        {product.location}
                      </p>

                      {productImages.length > 1 && (
                        <p className="mt-2 text-xs text-slate-400">
                          {productImages.length} product images available
                        </p>
                      )}

                      <div className="mt-5 flex gap-3 border-t border-slate-100 pt-4">
                        <button
                          onClick={() => handleEdit(product)}
                          className="flex-1 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => void handleDelete(product._id)}
                          className="flex-1 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
