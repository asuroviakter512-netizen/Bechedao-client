
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface AdminUser {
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
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [activeMenuId, setActiveMenuId] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  // Initial users loading
  useEffect(() => {
    let cancelled = false;

    const fetchUsers = async () => {
      try {
        const result = await apiFetch("/admin/users?page=1&limit=50");

        if (!cancelled) {
          setUsers(result.data as AdminUser[]);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load users."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh users
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiFetch("/admin/users?page=1&limit=50");
      setUsers(result.data as AdminUser[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Common action handler
  const performAction = async (
    userId: string,
    endpoint: string,
    method: "PATCH" | "DELETE",
    successMessage: string
  ) => {
    try {
      setProcessingId(userId);
      setError("");
      setMessage("");
      setActiveMenuId("");

      await apiFetch(endpoint, { method });

      setMessage(successMessage);

      if (selectedUser?._id === userId) {
        setSelectedUser(null);
      }

      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Action failed."
      );
    } finally {
      setProcessingId("");
    }
  };

  // Approve seller
  const handleApprove = async (user: AdminUser) => {
    if (!window.confirm(`Approve ${user.name} as a seller?`)) return;

    await performAction(
      user._id,
      `/admin/sellers/${user._id}/approve`,
      "PATCH",
      "Seller approved successfully."
    );
  };

  // Reject seller
  const handleReject = async (user: AdminUser) => {
    if (!window.confirm(`Reject ${user.name}'s seller application?`)) return;

    await performAction(
      user._id,
      `/admin/sellers/${user._id}/reject`,
      "PATCH",
      "Seller application rejected successfully."
    );
  };

  // Suspend user
  const handleSuspend = async (user: AdminUser) => {
    if (!window.confirm(`Suspend ${user.name}'s account?`)) return;

    await performAction(
      user._id,
      `/admin/users/${user._id}/suspend`,
      "PATCH",
      "User suspended successfully."
    );
  };

  // Activate user
  const handleActivate = async (user: AdminUser) => {
    if (!window.confirm(`Activate ${user.name}'s account?`)) return;

    await performAction(
      user._id,
      `/admin/users/${user._id}/activate`,
      "PATCH",
      "User activated successfully."
    );
  };

  // Delete user
  const handleDelete = async (user: AdminUser) => {
    if (
      !window.confirm(
        `Permanently delete ${user.name} (${user.email})? This action cannot be undone.`
      )
    ) {
      return;
    }

    await performAction(
      user._id,
      `/admin/users/${user._id}`,
      "DELETE",
      "User deleted successfully."
    );
  };

  // Change seller to buyer
  const handleMakeBuyer = async (user: AdminUser) => {
    if (
      !window.confirm(
        `Change ${user.name} from Seller to Buyer?`
      )
    ) {
      return;
    }

    try {
      setProcessingId(user._id);
      setError("");
      setMessage("");
      setActiveMenuId("");

      await apiFetch(`/admin/users/${user._id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: "buyer" }),
      });

      setMessage(`${user.name} is now a Buyer successfully.`);
      setSelectedUser(null);

      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to change user role."
      );
    } finally {
      setProcessingId("");
    }
  };

  // User status
  const getStatus = (user: AdminUser) => {
    if (user.accountStatus === "suspended") {
      return "Suspended";
    }

    if (user.role === "seller") {
      if (user.sellerStatus === "pending") return "Pending";
      if (user.sellerStatus === "rejected") return "Rejected";

      return user.isApproved ? "Approved" : "Pending";
    }

    return "Active";
  };

  // Status colors
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Approved":
      case "Active":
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

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              User Management
            </h1>

            <p className="mt-2 text-gray-500">
              View users and manage seller approvals and accounts.
            </p>
          </div>

          <button
            onClick={loadUsers}
            disabled={loading}
            className="rounded-lg bg-pink-600 px-5 py-2.5 font-medium text-white hover:bg-pink-700 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Users"}
          </button>
        </div>

        {/* Success Message */}
        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {/* User Table */}
        {loading ? (
          <p className="rounded-xl bg-white p-6 shadow-sm">
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <p className="rounded-xl bg-white p-6 shadow-sm">
            No users found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
                  const status = getStatus(user);
                  const isAdmin = user.role === "admin";
                  const isPendingSeller =
                    user.role === "seller" &&
                    user.sellerStatus === "pending";

                  return (
                    <tr
                      key={user._id}
                      className="border-t hover:bg-gray-50"
                    >
                      <td className="p-4 font-medium">
                        {user.name}
                      </td>

                      <td className="p-4">
                        {user.email}
                      </td>

                      <td className="p-4 capitalize">
                        {user.role}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(status)}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="p-4">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      {/* Action Menu */}
                      <td className="relative p-4">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(
                              activeMenuId === user._id
                                ? ""
                                : user._id
                            )
                          }
                          disabled={processingId === user._id}
                          aria-label={`Manage ${user.name}`}
                          className="rounded-lg px-3 py-1 text-xl font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-50"
                        >
                          ⋮
                        </button>

                        {activeMenuId === user._id && (
                          <div className="absolute right-8 top-10 z-20 w-48 rounded-xl border border-gray-200 bg-white py-2 shadow-xl">

                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setActiveMenuId("");
                              }}
                              className="block w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100"
                            >
                              View Details
                            </button>

                            {isPendingSeller && (
                              <>
                                <button
                                  onClick={() => handleApprove(user)}
                                  className="block w-full px-4 py-2 text-left text-green-700 hover:bg-green-50"
                                >
                                  Approve Seller
                                </button>

                                <button
                                  onClick={() => handleReject(user)}
                                  className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50"
                                >
                                  Reject Seller
                                </button>
                              </>
                            )}

                            {!isAdmin && (
                              <>
                                {/* Make Buyer */}
                                {user.role === "seller" && (
                                  <button
                                    onClick={() => handleMakeBuyer(user)}
                                    className="block w-full px-4 py-2 text-left text-blue-700 hover:bg-blue-50"
                                  >
                                    Make Buyer
                                  </button>
                                )}

                                {/* Suspend / Activate */}
                                {user.accountStatus === "suspended" ? (
                                  <button
                                    onClick={() => handleActivate(user)}
                                    className="block w-full px-4 py-2 text-left text-green-700 hover:bg-green-50"
                                  >
                                    Activate User
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleSuspend(user)}
                                    className="block w-full px-4 py-2 text-left text-orange-600 hover:bg-orange-50"
                                  >
                                    Suspend User
                                  </button>
                                )}

                                {/* Delete */}
                                <button
                                  onClick={() => handleDelete(user)}
                                  className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50"
                                >
                                  Delete User
                                </button>
                              </>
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

        {/* User Details Modal */}
        {selectedUser && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  User Details
                </h2>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100"
                >
                  ×
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <p>
                  <strong>Name:</strong> {selectedUser.name}
                </p>

                <p>
                  <strong>Email:</strong> {selectedUser.email}
                </p>

                <p>
                  <strong>Role:</strong> {selectedUser.role}
                </p>

                <p>
                  <strong>Status:</strong> {getStatus(selectedUser)}
                </p>

                <p>
                  <strong>Joined:</strong>{" "}
                  {new Date(selectedUser.createdAt).toLocaleString()}
                </p>

                {selectedUser.businessName && (
                  <p>
                    <strong>Business Name:</strong>{" "}
                    {selectedUser.businessName}
                  </p>
                )}

                {selectedUser.businessDescription && (
                  <p>
                    <strong>Business Description:</strong>{" "}
                    {selectedUser.businessDescription}
                  </p>
                )}

                {selectedUser.businessContact && (
                  <p>
                    <strong>Business Contact:</strong>{" "}
                    {selectedUser.businessContact}
                  </p>
                )}
              </div>

              <button
                onClick={() => setSelectedUser(null)}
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
