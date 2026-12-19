
"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { publicApiFetch } from "@/lib/api";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: "new" | "used";
  images: string[];
  location: string;
  status: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

function ProductContent() {
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get("category") || ""
  );
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const loadProducts = async () => {
        try {
          setLoading(true);
          setError("");

          const params = new URLSearchParams();

          params.set("page", String(page));
          params.set("limit", "12");
          params.set("sort", sort);

          if (search.trim()) {
            params.set("search", search.trim());
          }

          if (selectedCategory) {
            params.set("category", selectedCategory);
          }

          if (condition) {
            params.set("condition", condition);
          }

          if (location.trim()) {
            params.set("location", location.trim());
          }

          if (minPrice !== "") {
            params.set("minPrice", minPrice);
          }

          if (maxPrice !== "") {
            params.set("maxPrice", maxPrice);
          }

          const result = await publicApiFetch(
            `/products?${params.toString()}`
          );

          setProducts(
            Array.isArray(result.data) ? result.data : []
          );

          if (result.pagination) {
            setPagination(result.pagination);
          } else {
            setPagination({
              total: 0,
              page: 1,
              limit: 12,
              totalPages: 0,
              hasNextPage: false,
              hasPrevPage: false,
            });
          }
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load products."
          );
          setProducts([]);
        } finally {
          setLoading(false);
        }
      };

      void loadProducts();
    }, 400);

    return () => clearTimeout(timer);
  }, [
    search,
    selectedCategory,
    condition,
    location,
    minPrice,
    maxPrice,
    sort,
    page,
  ]);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setCondition("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-3xl font-black text-[#102a43]">
            Bechedaw<span className="text-emerald-500">.</span>
          </Link>

          <Link
            href="/"
            className="rounded-lg bg-slate-100 px-5 py-3 font-bold text-slate-700 transition hover:bg-emerald-50"
          >
            Back to Home
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <p className="font-bold text-emerald-600">
          EXPLORE MARKETPLACE
        </p>

        <h1 className="mt-3 text-4xl font-black text-[#102a43]">
          {selectedCategory || "All Products"}
        </h1>

        <p className="mt-3 text-slate-500">
          Discover quality products from verified sellers.
        </p>

        <div className="mt-10 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 text-xl font-extrabold text-[#102a43]">
            Find Your Products
          </h2>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <div className="lg:col-span-3">
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Search Products
              </label>
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by product name or description..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Category
              </label>
              <input
                type="text"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setPage(1);
                }}
                placeholder="Enter category"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Product Condition
              </label>
              <select
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              >
                <option value="">All Conditions</option>
                <option value="new">New</option>
                <option value="used">Used</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="Enter location"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Minimum Price (৳)
              </label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Minimum price"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Maximum Price (৳)
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Maximum price"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Sort Products
              </label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              Find products using multiple filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-emerald-600 px-6 py-3 font-bold text-emerald-700 transition hover:bg-emerald-50"
            >
              Clear All Filters
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold text-[#102a43]">
            Available Products
          </h2>
          <p className="text-sm font-semibold text-slate-500">
            {pagination.total} products found
          </p>
        </div>

        {loading && (
          <div className="py-20 text-center">
            <p className="text-lg font-semibold text-slate-600">
              Loading products...
            </p>
          </div>
        )}

        {error && (
          <div className="mt-10 rounded-xl bg-red-50 p-6 text-center text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="mt-10 rounded-2xl bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-slate-800">
              No Products Found
            </h2>
            <p className="mt-3 text-slate-500">
              Try changing your search or filter options.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white transition hover:bg-emerald-700"
            >
              Clear Filters
            </button>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <article
                  key={product._id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="h-56 overflow-hidden bg-slate-100">
                    <img
                      src={
                        product.images?.[0] ||
                        "https://placehold.co/800x600?text=No+Image"
                      }
                      alt={product.title}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">
                      {product.category}
                    </p>
                    <h2 className="mt-2 text-lg font-extrabold text-[#102a43]">
                      {product.title}
                    </h2>
                    <p className="mt-3 text-2xl font-black text-emerald-600">
                      ৳ {product.price.toLocaleString("en-BD")}
                    </p>
                    <p className="mt-3 text-sm text-slate-500">
                      📍 {product.location}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Condition: {product.condition}
                    </p>
                    <Link
                      href={`/product/${product._id}`}
                      className="mt-5 block rounded-xl bg-[#102a43] px-4 py-3 text-center font-bold text-white transition hover:bg-emerald-600"
                    >
                      View Details →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={!pagination.hasPrevPage || loading}
                  onClick={() => {
                    setPage((current) => Math.max(1, current - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ← Previous
                </button>

                <span className="rounded-xl bg-[#102a43] px-5 py-3 font-bold text-white">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage || loading}
                  onClick={() => {
                    setPage((current) => current + 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <footer className="bg-[#102a43] px-5 py-8 text-center text-sm text-slate-400">
        © 2026 Bechedaw. All rights reserved.
      </footer>
    </main>
  );
}

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 py-20 text-center">
          <p className="text-lg font-semibold text-slate-600">
            Loading marketplace...
          </p>
        </main>
      }
    >
      <ProductContent />
    </Suspense>
  );
}
