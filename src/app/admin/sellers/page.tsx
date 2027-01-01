
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Seller {
  _id: string;
  name: string;
  email: string;
  role: "buyer" | "seller" | "admin";
  isApproved: boolean;
  sellerStatus?: "not-applied" | "pending" | "approved" | "rejected";
  accountStatus?: "active" | "suspended";
  businessName?: string;
  businessDescription?: string;
  businessContact?: string;
  createdAt: string;
  productStats?: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
  };
}

type FilterStatus = "all" | "pending" | "approved" | "rejected" | "suspended";

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [activeMenuId, setActiveMenuId] = useState("");
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("all");

  const loadSellers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiFetch("/admin/sellers?page=1&limit=50");
      setSellers(result.data as Seller[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sellers.");
    } finally {
      setLoading(false);
    }
  }, []);
useEffect(() => {
  let cancelled = false;

  const fetchSellers = async () => {
    try {
      const result = await apiFetch("/admin/sellers?page=1&limit=50");

      if (!cancelled) {
        setSellers(result.data as Seller[]);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error ? err.message : "Failed to load sellers."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void fetchSellers();

  return () => {
    cancelled = true;
  };
}, []);
  const getStatus = (seller: Seller) => {
    if (seller.accountStatus === "suspended") return "Suspended";
    if (seller.sellerStatus === "pending") return "Pending";
    if (seller.sellerStatus === "rejected") return "Rejected";
    if (seller.role === "seller" && seller.isApproved) return "Approved";
    return "Pending";
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "Rejected":
      case "Suspended":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const filteredSellers = useMemo(() => {
    return sellers.filter((seller) => {
      const status = getStatus(seller).toLowerCase();
      const matchesSearch =
        seller.name.toLowerCase().includes(search.toLowerCase()) ||
        seller.email.toLowerCase().includes(search.toLowerCase()) ||
        (seller.businessName || "").toLowerCase().includes(search.toLowerCase());

      const matchesFilter = filter === "all" || status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [sellers, search, filter]);

  const counts = {
    all: sellers.length,
    pending: sellers.filter((s) => getStatus(s) === "Pending").length,
    approved: sellers.filter((s) => getStatus(s) === "Approved").length,
    rejected: sellers.filter((s) => getStatus(s) === "Rejected").length,
    suspended: sellers.filter((s) => getStatus(s) === "Suspended").length,
  };

  const performAction = async (
    seller: Seller,
    endpoint: string,
    method: "PATCH",
    successMessage: string
  ) => {
    try {
      setProcessingId(seller._id);
      setActiveMenuId("");
      setError("");
      setMessage("");

      await apiFetch(endpoint, { method });

      setMessage(successMessage);
      if (selectedSeller?._id === seller._id) {
        setSelectedSeller(null);
      }
      await loadSellers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setProcessingId("");
    }
  };

  const handleApprove = async (seller: Seller) => {
    if (!window.confirm(`Approve ${seller.name} as a seller?`)) return;

    await performAction(
      seller,
      `/admin/sellers/${seller._id}/approve`,
      "PATCH",
      "Seller approved successfully."
    );
  };

  const handleReject = async (seller: Seller) => {
    if (!window.confirm(`Reject ${seller.name}'s seller application?`)) return;

    await performAction(
      seller,
      `/admin/sellers/${seller._id}/reject`,
      "PATCH",
      "Seller application rejected successfully."
    );
  };

  const handleSuspend = async (seller: Seller) => {
    if (!window.confirm(`Suspend ${seller.name}'s account?`)) return;

    await performAction(
      seller,
      `/admin/users/${seller._id}/suspend`,
      "PATCH",
      "Seller account suspended successfully."
    );
  };

  const handleActivate = async (seller: Seller) => {
    if (!window.confirm(`Activate ${seller.name}'s account?`)) return;

    await performAction(
      seller,
      `/admin/users/${seller._id}/activate`,
      "PATCH",
      "Seller account activated successfully."
    );
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Seller Management
            </h1>
            <p className="mt-2 text-gray-500">
              Review seller applications and manage seller accounts.
            </p>
          </div>

          <button
            onClick={loadSellers}
            disabled={loading}
            className="rounded-lg bg-pink-600 px-5 py-2.5 font-medium text-white hover:bg-pink-700 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Sellers"}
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

        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          {([
            ["all", "Total Sellers"],
            ["pending", "Pending"],
            ["approved", "Approved"],
            ["rejected", "Rejected"],
            ["suspended", "Suspended"],
          ] as [FilterStatus, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-xl border p-4 text-left shadow-sm transition ${
                filter === key
                  ? "border-pink-500 bg-pink-50"
                  : "border-gray-200 bg-white hover:border-pink-300"
              }`}
            >
              <p className="text-sm text-gray-500">{label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {counts[key]}
              </p>
            </button>
          ))}
        </div>

        <div className="mb-5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search seller by name, email or business..."
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-pink-500"
          />
        </div>

        {loading ? (
          <p className="rounded-xl bg-white p-6 shadow-sm">
            Loading sellers...
          </p>
        ) : filteredSellers.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-gray-500 shadow-sm">
            No sellers found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-4">Seller</th>
                  <th className="p-4">Business</th>
                  <th className="p-4">Products</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSellers.map((seller) => {
                  const status = getStatus(seller);
                  const isPending = status === "Pending";

                  return (
                    <tr key={seller._id} className="border-t hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-semibold text-gray-900">
                          {seller.name}
                        </p>
                        <p className="text-gray-500">{seller.email}</p>
                      </td>

                      <td className="p-4">
                        {seller.businessName || "Not provided"}
                      </td>

                      <td className="p-4">
                        {seller.productStats?.totalProducts ?? 0}
                        <p className="text-xs text-gray-500">
                          {seller.productStats?.approvedProducts ?? 0} approved
                        </p>
                      </td>

                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(status)}`}>
                          {status}
                        </span>
                      </td>

                      <td className="p-4">
                        {new Date(seller.createdAt).toLocaleDateString()}
                      </td>

                      <td className="relative p-4">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(
                              activeMenuId === seller._id ? "" : seller._id
                            )
                          }
                          disabled={processingId === seller._id}
                          className="rounded-lg px-3 py-1 text-xl font-bold text-gray-600 hover:bg-gray-200"
                          aria-label={`Manage ${seller.name}`}
                        >
                          ⋮
                        </button>

                        {activeMenuId === seller._id && (
                          <div className="absolute right-8 top-10 z-20 w-48 rounded-xl border border-gray-200 bg-white py-2 shadow-xl">
                            <button
                              onClick={() => {
                                setSelectedSeller(seller);
                                setActiveMenuId("");
                              }}
                              className="block w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100"
                            >
                              View Details
                            </button>

                            {isPending && (
                              <>
                                <button
                                  onClick={() => handleApprove(seller)}
                                  className="block w-full px-4 py-2 text-left text-green-700 hover:bg-green-50"
                                >
                                  Approve Seller
                                </button>
                                <button
                                  onClick={() => handleReject(seller)}
                                  className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50"
                                >
                                  Reject Seller
                                </button>
                              </>
                            )}

                            {status !== "Rejected" && (
                              seller.accountStatus === "suspended" ? (
                                <button
                                  onClick={() => handleActivate(seller)}
                                  className="block w-full px-4 py-2 text-left text-green-700 hover:bg-green-50"
                                >
                                  Activate Seller
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleSuspend(seller)}
                                  className="block w-full px-4 py-2 text-left text-orange-600 hover:bg-orange-50"
                                >
                                  Suspend Seller
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {selectedSeller && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedSeller(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Seller Details
                </h2>
                <button
                  onClick={() => setSelectedSeller(null)}
                  className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100"
                >
                  ×
                </button>
              </div>

              <div className="space-y-3 text-sm text-gray-700">
                <p><strong>Name:</strong> {selectedSeller.name}</p>
                <p><strong>Email:</strong> {selectedSeller.email}</p>
                <p><strong>Business:</strong> {selectedSeller.businessName || "Not provided"}</p>
                <p><strong>Contact:</strong> {selectedSeller.businessContact || "Not provided"}</p>
                <p><strong>Status:</strong> {getStatus(selectedSeller)}</p>
                <p><strong>Total Products:</strong> {selectedSeller.productStats?.totalProducts ?? 0}</p>
                <p><strong>Approved Products:</strong> {selectedSeller.productStats?.approvedProducts ?? 0}</p>
                <p><strong>Pending Products:</strong> {selectedSeller.productStats?.pendingProducts ?? 0}</p>
                <p><strong>Joined:</strong> {new Date(selectedSeller.createdAt).toLocaleString()}</p>
                {selectedSeller.businessDescription && (
                  <p>
                    <strong>Business Description:</strong>{" "}
                    {selectedSeller.businessDescription}
                  </p>
                )}
              </div>

              <button
                onClick={() => setSelectedSeller(null)}
                className="mt-6 w-full rounded-lg bg-pink-600 px-4 py-2.5 font-medium text-white hover:bg-pink-700"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
