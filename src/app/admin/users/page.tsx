
"use client";

import { useCallback, useState } from "react";
import { apiFetch } from "@/lib/api";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "buyer" | "seller" | "admin";
  isApproved: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [approvingId, setApprovingId] = useState("");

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

  const [initialLoad] = useState(() => {
    void loadUsers();
    return true;
  });

  const handleApproveSeller = async (userId: string) => {
    if (!window.confirm("Are you sure you want to approve this seller?")) {
      return;
    }

    try {
      setApprovingId(userId);
      setError("");
      setMessage("");

      await apiFetch(`/admin/sellers/${userId}/approve`, {
        method: "PATCH",
      });

      setMessage("Seller approved successfully.");
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Seller approval failed."
      );
    } finally {
      setApprovingId("");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              User Management
            </h1>
            <p className="mt-2 text-gray-500">
              View users and manage seller approvals.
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
                {users.map((user) => (
                  <tr key={user._id} className="border-t">
                    <td className="p-4 font-medium">{user.name}</td>
                    <td className="p-4">{user.email}</td>
                    <td className="p-4 capitalize">{user.role}</td>
                    <td className="p-4">
                      {user.role === "seller"
                        ? user.isApproved
                          ? "Approved"
                          : "Pending"
                        : "Active"}
                    </td>
                    <td className="p-4">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {user.role === "seller" && !user.isApproved ? (
                        <button
                          onClick={() => handleApproveSeller(user._id)}
                          disabled={approvingId === user._id}
                          className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          {approvingId === user._id
                            ? "Approving..."
                            : "Approve"}
                        </button>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
