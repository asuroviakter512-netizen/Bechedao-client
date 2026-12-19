
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface UserProfile {
  name: string;
  email: string;
  role: string;
  isApproved: boolean;
}

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    apiFetch("/auth/me")
      .then((result) => setProfile(result.data as UserProfile))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      setError("Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };

  if (loading) return <p className="p-8">Loading profile...</p>;
  if (error) return <p className="p-8 text-red-600">Error: {error}</p>;

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-3xl font-bold">My Profile</h1>

      <div className="space-y-3 rounded-xl border p-6">
        <p>Name: {profile?.name}</p>
        <p>Email: {profile?.email}</p>
        <p>Role: {profile?.role}</p>
        <p>Approved: {profile?.isApproved ? "Yes" : "No"}</p>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-5 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </main>
  );
}
