
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

interface SellerApplication {
  sellerStatus: "not-applied" | "pending" | "approved" | "rejected";
  businessName: string;
  businessDescription: string;
  businessContact: string;
  sellerApplicationDate: string | null;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: SellerApplication;
}

export default function BecomeSellerPage() {
  const [application, setApplication] =
    useState<SellerApplication | null>(null);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessContact, setBusinessContact] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = (await apiFetch(
        "/buyer/seller-application"
      )) as ApiResponse;

      if (!result.success || !result.data) {
        throw new Error(
          result.message || "Failed to load application"
        );
      }

      setApplication(result.data);
      setBusinessName(result.data.businessName || "");
      setBusinessDescription(result.data.businessDescription || "");
      setBusinessContact(result.data.businessContact || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load seller application"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadApplication();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadApplication]);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (
      !businessName.trim() ||
      !businessDescription.trim() ||
      !businessContact.trim()
    ) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const result = (await apiFetch(
        "/buyer/seller-application",
        {
          method: "POST",
          body: JSON.stringify({
            businessName,
            businessDescription,
            businessContact,
          }),
        }
      )) as ApiResponse;

      if (!result.success || !result.data) {
        throw new Error(
          result.message || "Application submission failed"
        );
      }

      setApplication(result.data);
      setSuccess(
        "Your seller application was submitted successfully!"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to submit application"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-gray-600">Loading application...</p>
      </div>
    );
  }

  const status = application?.sellerStatus || "not-applied";

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <div className="mb-6">
        <Link
          href="/dashboard/user"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Buyer Dashboard
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
          Become a Seller
        </h1>

        <p className="mt-2 text-gray-600">
          Submit your business information to apply for a seller account.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Application Status
        </h2>

        <span
          className={`inline-block rounded-full px-4 py-2 text-sm font-semibold ${
            status === "approved"
              ? "bg-green-100 text-green-700"
              : status === "pending"
                ? "bg-yellow-100 text-yellow-700"
                : status === "rejected"
                  ? "bg-red-100 text-red-700"
                  : "bg-gray-100 text-gray-700"
          }`}
        >
          {status === "not-applied"
            ? "Not Applied"
            : status.charAt(0).toUpperCase() + status.slice(1)}
        </span>

        {application?.sellerApplicationDate && (
          <p className="mt-3 text-sm text-gray-500">
            Applied:{" "}
            {new Date(
              application.sellerApplicationDate
            ).toLocaleDateString()}
          </p>
        )}

        {status === "pending" && (
          <p className="mt-4 text-sm text-yellow-700">
            Your application is waiting for admin approval.
          </p>
        )}

        {status === "approved" && (
          <div className="mt-4">
            <p className="text-sm text-green-700">
              Congratulations! Your seller application has been approved.
            </p>
            <Link
              href="/dashboard/seller"
              className="mt-4 inline-block rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white hover:bg-green-700"
            >
              Go to Seller Dashboard
            </Link>
          </div>
        )}

        {status === "rejected" && (
          <p className="mt-4 text-sm text-red-700">
            Your previous application was rejected. You may submit a new application.
          </p>
        )}
      </div>

      {(status === "not-applied" || status === "rejected") && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-gray-900">
            Seller Application Form
          </h2>

          <div>
            <label
              htmlFor="businessName"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Business Name
            </label>
            <input
              id="businessName"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Enter your business name"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="businessDescription"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Business Description
            </label>
            <textarea
              id="businessDescription"
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              placeholder="Describe the products you want to sell"
              rows={4}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="businessContact"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Business Contact
            </label>
            <input
              id="businessContact"
              type="text"
              value={businessContact}
              onChange={(e) => setBusinessContact(e.target.value)}
              placeholder="Enter your business phone number"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? "Submitting..."
              : status === "rejected"
                ? "Submit New Application"
                : "Submit Application"}
          </button>
        </form>
      )}

      {status === "pending" && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 text-sm text-gray-600">
          You can access the seller dashboard after your application is approved by an admin.
        </div>
      )}
    </div>
  );
}
