
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface MonthlyRevenue {
  year: number;
  month: number;
  revenue: number;
  transactions: number;
}

interface MonthlyOrder {
  year: number;
  month: number;
  orders: number;
}

interface CategoryStat {
  category: string;
  totalProducts: number;
  totalViews: number;
}

interface OrderStatusStat {
  status: string;
  count: number;
}

interface PaymentMethodStat {
  method: string;
  totalTransactions: number;
  totalAmount: number;
}

interface SellerStat {
  approved: boolean;
  count: number;
}

interface DashboardStats {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  approvedSellers: number;
  pendingSellers: number;
  totalProducts: number;
  pendingProducts: number;
  approvedProducts: number;
  rejectedProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalPayments: number;
  paidPayments: number;
  totalRevenue: number;
  monthlyRevenue: MonthlyRevenue[];
  monthlyOrders: MonthlyOrder[];
  categoryStats: CategoryStat[];
  orderStatusStats: OrderStatusStat[];
  paymentMethodStats: PaymentMethodStat[];
  sellerStats: SellerStat[];
}

interface SellerApplication {
  _id: string;
  name: string;
  email: string;
  sellerStatus: string;
  businessName?: string;
  businessDescription?: string;
  businessContact?: string;
  sellerApplicationDate?: string;
}

const formatMoney = (value: number) =>
  `৳ ${Number(value || 0).toLocaleString("en-BD")}`;

const monthName = (month: number) =>
  new Date(2000, month - 1).toLocaleString("en", {
    month: "short",
  });

function AnalyticsBar({
  label,
  value,
  max,
  suffix = "",
}: {
  label: string;
  value: number;
  max: number;
  suffix?: string;
}) {
  const width = max > 0 ? (value / max) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-bold text-slate-900">
          {value.toLocaleString("en-BD")}{suffix}
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [applicationLoading, setApplicationLoading] = useState(true);
  const [error, setError] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [message, setMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setError("");
      const result = await apiFetch("/admin/dashboard");
      setStats(result.data as DashboardStats);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadApplications = useCallback(async () => {
    try {
      setApplicationError("");

      const result = await apiFetch("/admin/users");

      const users = Array.isArray(result.data)
        ? (result.data as SellerApplication[])
        : [];

      setApplications(
        users.filter((user) => user.sellerStatus === "pending")
      );
    } catch (err) {
      setApplicationError(
        err instanceof Error
          ? err.message
          : "Failed to load seller applications."
      );
    } finally {
      setApplicationLoading(false);
    }
  }, []);

  // Load data after the effect has completed.
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDashboard();
      void loadApplications();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadDashboard, loadApplications]);

  const handleSellerAction = async (
    id: string,
    action: "approve" | "reject"
  ) => {
    const confirmed = window.confirm(
      action === "approve"
        ? "Are you sure you want to approve this seller?"
        : "Are you sure you want to reject this seller application?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(`${id}-${action}`);
      setMessage("");
      setApplicationError("");

      const result = await apiFetch(`/admin/sellers/${id}/${action}`, {
        method: "PATCH",
      });

      setMessage(
        result.message || `Seller application ${action}d successfully.`
      );

      await Promise.all([loadDashboard(), loadApplications()]);
    } catch (err) {
      setApplicationError(
        err instanceof Error ? err.message : "Seller action failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  const cards = [
    { title: "Total Users", value: stats?.totalUsers ?? 0 },
    { title: "Total Buyers", value: stats?.totalBuyers ?? 0 },
    { title: "Total Sellers", value: stats?.totalSellers ?? 0 },
    { title: "Approved Sellers", value: stats?.approvedSellers ?? 0 },
    { title: "Pending Sellers", value: stats?.pendingSellers ?? 0 },
    { title: "Total Products", value: stats?.totalProducts ?? 0 },
    { title: "Pending Products", value: stats?.pendingProducts ?? 0 },
    { title: "Approved Products", value: stats?.approvedProducts ?? 0 },
    { title: "Rejected Products", value: stats?.rejectedProducts ?? 0 },
    { title: "Total Orders", value: stats?.totalOrders ?? 0 },
    { title: "Pending Orders", value: stats?.pendingOrders ?? 0 },
    { title: "Completed Orders", value: stats?.completedOrders ?? 0 },
    { title: "Total Payments", value: stats?.totalPayments ?? 0 },
    { title: "Paid Payments", value: stats?.paidPayments ?? 0 },
  ];

  const monthlyRevenue = stats?.monthlyRevenue ?? [];
  const monthlyOrders = stats?.monthlyOrders ?? [];
  const categoryStats = stats?.categoryStats ?? [];
  const orderStatusStats = stats?.orderStatusStats ?? [];
  const paymentMethodStats = stats?.paymentMethodStats ?? [];
  const sellerStats = stats?.sellerStats ?? [];

  const maxRevenue = Math.max(0, ...monthlyRevenue.map((item) => item.revenue));
  const maxOrders = Math.max(0, ...monthlyOrders.map((item) => item.orders));
  const maxProducts = Math.max(0, ...categoryStats.map((item) => item.totalProducts));
  const maxStatus = Math.max(0, ...orderStatusStats.map((item) => item.count));
  const maxPayments = Math.max(0, ...paymentMethodStats.map((item) => item.totalTransactions));
  const maxSellers = Math.max(0, ...sellerStats.map((item) => item.count));

  return (
    <main className="min-h-screen bg-slate-50 p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="font-bold text-emerald-600">
            BECHEDAW ADMINISTRATION
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor marketplace performance and manage seller applications.
          </p>
        </div>

        {loading && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            Loading dashboard analytics...
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 p-5 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && stats && (
          <>
            <section className="mb-8 rounded-2xl bg-slate-900 p-7 text-white shadow-sm">
              <p className="text-sm font-semibold text-slate-300">
                TOTAL REVENUE
              </p>

              <h2 className="mt-3 text-4xl font-black">
                {formatMoney(stats.totalRevenue)}
              </h2>

              <p className="mt-3 text-sm text-slate-300">
                Total revenue from paid transactions.
              </p>
            </section>

            <section>
              <h2 className="mb-5 text-xl font-extrabold text-slate-900">
                Marketplace Overview
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {cards.map((card) => (
                  <div
                    key={card.title}
                    className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
                  >
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <p className="mt-3 text-3xl font-black text-slate-900">
                      {card.value.toLocaleString("en-BD")}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Seller Applications */}
            <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Seller Applications
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Review and manage pending seller applications.
                  </p>
                </div>

                <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-700">
                  {applications.length} Pending
                </span>
              </div>

              {message && (
                <div className="mb-5 rounded-lg bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                  {message}
                </div>
              )}

              {applicationError && (
                <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  {applicationError}
                </div>
              )}

              {applicationLoading ? (
                <p className="py-8 text-center text-slate-500">
                  Loading seller applications...
                </p>
              ) : applications.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-8 text-center text-slate-500">
                  No pending seller applications.
                </p>
              ) : (
                <div className="space-y-5">
                  {applications.map((seller) => (
                    <div
                      key={seller._id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            {seller.businessName || "Business name not provided"}
                          </h3>

                          <p className="mt-1 text-sm text-slate-600">
                            Applicant: {seller.name}
                          </p>

                          <p className="text-sm text-slate-600">
                            Email: {seller.email}
                          </p>

                          <p className="text-sm text-slate-600">
                            Contact: {seller.businessContact || "Not provided"}
                          </p>
                        </div>

                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                          Pending
                        </span>
                      </div>

                      <div className="mt-4">
                        <p className="text-sm font-semibold text-slate-700">
                          Business Description
                        </p>

                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                          {seller.businessDescription || "No description provided."}
                        </p>
                      </div>

                      {seller.sellerApplicationDate && (
                        <p className="mt-3 text-xs text-slate-400">
                          Applied:{" "}
                          {new Date(
                            seller.sellerApplicationDate
                          ).toLocaleDateString()}
                        </p>
                      )}

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={actionLoading !== ""}
                          onClick={() =>
                            void handleSellerAction(seller._id, "approve")
                          }
                          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {actionLoading === `${seller._id}-approve`
                            ? "Approving..."
                            : "Approve Seller"}
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading !== ""}
                          onClick={() =>
                            void handleSellerAction(seller._id, "reject")
                          }
                          className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {actionLoading === `${seller._id}-reject`
                            ? "Rejecting..."
                            : "Reject Application"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-10 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-xl font-extrabold text-slate-900">
                  Monthly Revenue
                </h2>

                {monthlyRevenue.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No monthly revenue data available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {monthlyRevenue.map((item) => (
                      <AnalyticsBar
                        key={`${item.year}-${item.month}`}
                        label={`${monthName(item.month)} ${item.year}`}
                        value={item.revenue}
                        max={maxRevenue}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-xl font-extrabold text-slate-900">
                  Monthly Orders
                </h2>

                {monthlyOrders.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No monthly order data available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {monthlyOrders.map((item) => (
                      <AnalyticsBar
                        key={`${item.year}-${item.month}`}
                        label={`${monthName(item.month)} ${item.year}`}
                        value={item.orders}
                        max={maxOrders}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-xl font-extrabold text-slate-900">
                  Product Category Statistics
                </h2>

                {categoryStats.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No category data available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {categoryStats.map((item) => (
                      <div key={item.category}>
                        <AnalyticsBar
                          label={item.category}
                          value={item.totalProducts}
                          max={maxProducts}
                        />

                        <p className="mt-1 text-xs text-slate-400">
                          {item.totalViews.toLocaleString("en-BD")} views
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-xl font-extrabold text-slate-900">
                  Order Status Distribution
                </h2>

                {orderStatusStats.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No order status data available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {orderStatusStats.map((item) => (
                      <AnalyticsBar
                        key={item.status}
                        label={item.status}
                        value={item.count}
                        max={maxStatus}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-xl font-extrabold text-slate-900">
                  Payment Method Statistics
                </h2>

                {paymentMethodStats.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No payment method data available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {paymentMethodStats.map((item) => (
                      <div key={item.method}>
                        <AnalyticsBar
                          label={item.method}
                          value={item.totalTransactions}
                          max={maxPayments}
                        />

                        <p className="mt-1 text-xs text-slate-400">
                          Amount: {formatMoney(item.totalAmount)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-xl font-extrabold text-slate-900">
                  Seller Approval Statistics
                </h2>

                {sellerStats.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No seller statistics available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {sellerStats.map((item) => (
                      <AnalyticsBar
                        key={String(item.approved)}
                        label={
                          item.approved
                            ? "Approved Sellers"
                            : "Pending Sellers"
                        }
                        value={item.count}
                        max={maxSellers}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
          © 2026 Bechedaw. Admin Analytics Dashboard.
        </footer>
      </div>
    </main>
  );
}
