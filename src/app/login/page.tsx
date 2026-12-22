
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const loginEmail = email.trim().toLowerCase();

      const result = await authClient.signIn.email({
        email: loginEmail,
        password,
      });

      if (result.error) {
        setError(result.error.message || "Login failed.");
        return;
      }

      // Admin email: go directly to Admin Dashboard
      if (loginEmail === "asuroviakter512@gmail.com") {
        window.location.replace("/admin");
        return;
      }

      // Get logged-in user's role
      const sessionResult = await authClient.getSession();

      const user = sessionResult.data?.user as
        | { role?: string }
        | undefined;

      if (sessionResult.error || !user) {
        setError("Unable to load your account session.");
        return;
      }

      const role = user.role?.toLowerCase();

      if (role === "admin") {
        window.location.replace("/admin");
      } else if (role === "seller") {
        window.location.replace("/seller");
      } else {
        window.location.replace("/buyer");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-xl bg-white p-8 shadow"
      >
        <h1 className="text-center text-3xl font-bold">Login</h1>

        {error && (
          <p className="rounded bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <div>
          <label className="mb-1 block">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border p-3"
            placeholder="Enter your email"
          />
        </div>

        <div>
          <label className="mb-1 block">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border p-3"
            placeholder="Enter your password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-pink-600 p-3 font-semibold text-white hover:bg-pink-700 disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-sm">
          Don&apos;t have an account?{" "}
          <a href="/signup" className="text-pink-600 underline">
            Sign up
          </a>
        </p>
      </form>
    </main>
  );
}
