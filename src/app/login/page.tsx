
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError(result.error.message || "Login failed.");
        return;
      }

      const sessionResult = await authClient.getSession();

      if (sessionResult.error || !sessionResult.data?.user) {
        setError("Unable to load your account session. Please try again.");
        return;
      }

      const user = sessionResult.data.user as {
        email: string;
        role?: string;
      };

      // Admin account redirect
      if (
        user.email.toLowerCase() === "asuroviakter512@gmail.com" ||
        user.role?.toLowerCase() === "admin"
      ) {
        router.replace("/admin");
      } else if (user.role?.toLowerCase() === "seller") {
        router.replace("/seller");
      } else {
        router.replace("/buyer");
      }

      router.refresh();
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
          <p className="rounded bg-red-100 p-3 text-red-700">{error}</p>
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
