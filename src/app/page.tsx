
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

const API_URL = "https://bechedao-server-2.onrender.com/api";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  images: string[];
  location: string;
  status?: string;
  isAvailable?: boolean;
  seller?: {
    _id: string;
    name: string;
  };
}

interface ProductsResponse {
  success: boolean;
  data: Product[];
}

const categories = [
  {
    name: "Cars & Vehicles",
    value: "Cars & Vehicles",
    count: "Explore Vehicles",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700",
  },
  {
    name: "Fashion & Dress",
    value: "Fashion & Dress",
    count: "Explore Fashion",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
  },
  {
    name: "Home & Living",
    value: "Home & Living",
    count: "Explore Home",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700",
  },
  {
    name: "Electronics",
    value: "Electronics",
    count: "Explore Electronics",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700",
  },
  {
    name: "Mobile Phones",
    value: "Electronics",
    count: "Explore Mobiles",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",
  },
  {
    name: "Furniture",
    value: "Home & Living",
    count: "Explore Furniture",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=700",
  },
  {
    name: "Sports",
    value: "Sports",
    count: "Explore Sports",
    image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=700",
  },
  {
    name: "Books",
    value: "Books",
    count: "Explore Books",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700",
  },
];

function formatPrice(price: number) {
  return `৳ ${Number(price).toLocaleString("en-BD")}`;
}

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${API_URL}/products`, {
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Products API error:", response.status);
      return [];
    }

    const result: ProductsResponse = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      console.error("Invalid products API response:", result);
      return [];
    }

    const availableProducts = result.data.filter(
      (product) =>
        product._id &&
        product.title &&
        product.status === "approved" &&
        product.isAvailable === true
    );

    return availableProducts.slice(0, 4);
  } catch (error) {
    console.error("Failed to load featured products:", error);
    return [];
  }
}

function FeaturedProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product._id}`}
      aria-label={`View details for ${product.title}`}
      className="group block overflow-hidden rounded-2xl border border-slate-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative h-56 overflow-hidden bg-slate-100">
        <div
          role="img"
          aria-label={product.title}
          className="h-full w-full bg-cover bg-center transition duration-500 group-hover:scale-110"
          style={{
            backgroundImage: `url("${product.images?.[0] || "https://placehold.co/800x600?text=Bechedaw"}")`,
          }}
        />

        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700 shadow">
          {product.condition}
        </span>
      </div>

      <div className="p-5">
        <p className="text-xs font-bold text-emerald-600">
          {product.category}
        </p>

        <h3 className="mt-2 text-lg font-extrabold text-[#102a43]">
          {product.title}
        </h3>

        <p className="mt-3 text-xl font-black text-emerald-600">
          {formatPrice(product.price)}
        </p>

        <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
          📍 {product.location}
        </p>

        <span className="mt-4 block w-full rounded-xl border border-emerald-600 py-3 text-center text-sm font-bold text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
          View Details →
        </span>
      </div>
    </Link>
  );
}

function FeaturedFallback() {
  return (
    <div className="flex min-h-72 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
      Loading Bechedaw products...
    </div>
  );
}

async function HomeContent() {
  await connection();

  const products = await getFeaturedProducts();
  const featuredProduct = products[0];

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#172033]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link
            href="/"
            className="text-3xl font-black tracking-tight text-[#102a43]"
          >
            Bechedaw<span className="text-emerald-500">.</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <Link href="/" className="text-emerald-600">
              Home
            </Link>
            <Link href="#categories" className="hover:text-emerald-600">
              Categories
            </Link>
            <Link href="/product" className="hover:text-emerald-600">
              Explore Ads
            </Link>
            <Link
              href="/ai-assistant"
              className="font-bold text-emerald-600 hover:text-emerald-700"
            >
              ✨ AI Assistant
            </Link>
            <Link href="#about" className="hover:text-emerald-600">
              About Us
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden rounded-lg px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:block"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="hidden rounded-lg border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 sm:block"
            >
              Sign Up
            </Link>
            <Link
              href="/post-ad"
              className="rounded-lg bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-700"
            >
              + Post Ad
            </Link>
          </div>
        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden bg-[#102a43]">
        <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 -z-10 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24 lg:px-8">
          <div>
            <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-bold tracking-widest text-emerald-300">
              BANGLADESH ONLINE MARKETPLACE
            </span>

            <h1 className="mt-7 text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
              Discover Deals.
              <br />
              <span className="text-emerald-400">Sell Anything.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
              Buy and sell products easily. Discover amazing deals and connect
              with buyers and sellers across Bangladesh.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/product"
                className="rounded-xl bg-emerald-500 px-7 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-400"
              >
                Explore Products →
              </Link>

              <Link
                href="/ai-assistant"
                className="rounded-xl border border-emerald-400 px-7 py-4 font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-white"
              >
                ✨ Ask Bechedaw AI
              </Link>

              <Link
                href="/post-ad"
                className="rounded-xl border border-white/30 px-7 py-4 font-bold text-white transition hover:bg-white/10"
              >
                + Start Selling
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-white/10 pt-7">
              <div>
                <h3 className="text-2xl font-extrabold text-white">Easy</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Buying Experience
                </p>
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-white">Simple</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Selling Process
                </p>
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-white">Local</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Marketplace
                </p>
              </div>
            </div>
          </div>

          {/* LIVE FEATURED DEAL */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="rounded-3xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur">
              <div className="rounded-2xl bg-white p-5 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-500">
                    FEATURED DEAL
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    Great Deal
                  </span>
                </div>

                {featuredProduct ? (
                  <>
                    <div
                      role="img"
                      aria-label={featuredProduct.title}
                      className="my-7 h-56 w-full rounded-2xl bg-cover bg-center"
                      style={{
                        backgroundImage: `url("${featuredProduct.images?.[0] || "https://placehold.co/800x600?text=Bechedaw"}")`,
                      }}
                    />

                    <h3 className="text-xl font-extrabold text-slate-900">
                      {featuredProduct.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {featuredProduct.condition} · {featuredProduct.location}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <span className="text-2xl font-black text-emerald-600">
                        {formatPrice(featuredProduct.price)}
                      </span>

                      <Link
                        href={`/product/${featuredProduct._id}`}
                        className="rounded-lg bg-[#102a43] px-4 py-3 text-sm font-bold text-white"
                      >
                        View Deal →
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="my-7 flex h-56 items-center justify-center rounded-2xl bg-slate-100 text-center text-slate-500">
                    No featured product available.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="mx-auto max-w-5xl px-5 pt-10">
        <form
          action="/product"
          method="GET"
          className="rounded-2xl border border-slate-100 bg-white p-3 shadow-xl sm:flex sm:items-center"
        >
          <div className="flex flex-1 items-center gap-3 px-3">
            <span aria-hidden="true" className="text-2xl">
              🔍
            </span>
            <input
              type="search"
              name="search"
              aria-label="Search products"
              placeholder="What are you looking for?"
              className="w-full py-4 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="border-t border-slate-100 px-3 sm:border-l sm:border-t-0">
            <select
              name="category"
              aria-label="Select product category"
              className="w-full bg-white py-4 text-sm text-slate-600 outline-none sm:w-40"
              defaultValue=""
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.name} value={category.value}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="block w-full rounded-xl bg-emerald-600 px-8 py-4 text-center font-bold text-white hover:bg-emerald-700 sm:w-auto"
          >
            Search Ads
          </button>
        </form>
      </section>

      {/* CATEGORIES */}
      <section
        id="categories"
        className="mx-auto max-w-7xl px-6 py-20 lg:px-8"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-[0.2em] text-emerald-600">
              BROWSE & DISCOVER
            </p>
            <h2 className="mt-3 text-3xl font-black text-[#102a43] sm:text-4xl">
              Explore Categories
            </h2>
            <p className="mt-3 text-slate-500">
              Find exactly what you need from our popular collections.
            </p>
          </div>

          <Link
            href="/product"
            className="font-bold text-emerald-600 hover:underline"
          >
            Explore all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/product?category=${encodeURIComponent(category.value)}`}
              aria-label={`Explore ${category.name} products`}
              className="group relative h-56 overflow-hidden rounded-2xl bg-slate-200 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                role="img"
                aria-label={category.name}
                className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-110"
                style={{
                  backgroundImage: `url("${category.image}")`,
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

              <div className="absolute bottom-0 left-0 p-5">
                <h3 className="text-lg font-extrabold text-white">
                  {category.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-emerald-300">
                  {category.count} →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED LISTINGS */}
      <section id="products" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-extrabold tracking-[0.2em] text-emerald-600">
              HANDPICKED FOR YOU
            </p>
            <h2 className="mt-3 text-3xl font-black text-[#102a43] sm:text-4xl">
              Featured Listings
            </h2>
            <p className="mt-3 text-slate-500">
              Explore popular products and amazing deals.
            </p>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <FeaturedProductCard
                  key={product._id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-50 px-6 py-12 text-center">
              <p className="text-slate-600">
                Featured products are currently unavailable.
              </p>
              <Link
                href="/product"
                className="mt-4 inline-block font-bold text-emerald-600 hover:underline"
              >
                Explore All Products →
              </Link>
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              href="/product"
              className="inline-block rounded-xl bg-[#102a43] px-8 py-4 font-bold text-white hover:bg-emerald-600"
            >
              View All Products →
            </Link>
          </div>
        </div>
      </section>

      {/* SELLER CTA */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-emerald-600 px-8 py-14 text-center sm:px-14">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-white/10" />

          <div className="relative">
            <p className="text-xs font-extrabold tracking-[0.2em] text-emerald-100">
              HAVE SOMETHING TO SELL?
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black text-white sm:text-4xl">
              Turn Your Unused Items Into Cash.
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-emerald-50">
              Post your ad in a few simple steps and connect with buyers across
              Bangladesh.
            </p>
            <Link
              href="/post-ad"
              className="mt-8 inline-block rounded-xl bg-white px-8 py-4 font-extrabold text-emerald-700 shadow-lg hover:bg-emerald-50"
            >
              + Post Your First Ad
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="about" className="bg-[#102a43] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="sm:col-span-2">
            <h2 className="text-3xl font-black text-white">
              Bechedaw<span className="text-emerald-400">.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              Bangladesh&apos;s online marketplace to buy, sell and discover
              great deals. Connecting people, one great deal at a time.
            </p>
          </div>

          <div>
            <h3 className="font-extrabold text-white">Quick Links</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <Link href="/" className="hover:text-emerald-400">
                Home
              </Link>
              <Link href="#categories" className="hover:text-emerald-400">
                Categories
              </Link>
              <Link href="/product" className="hover:text-emerald-400">
                Explore Ads
              </Link>
              <Link
                href="/ai-assistant"
                className="font-bold text-emerald-400 hover:text-emerald-300"
              >
                ✨ AI Shopping Assistant
              </Link>
              <Link href="/post-ad" className="hover:text-emerald-400">
                Post an Ad
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-extrabold text-white">Account</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <Link href="/login" className="hover:text-emerald-400">
                Login
              </Link>
              <Link href="/signup" className="hover:text-emerald-400">
                Create Account
              </Link>
              <Link href="#about" className="hover:text-emerald-400">
                About Us
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 px-6 py-6 text-center text-xs text-slate-500">
          © 2026 Bechedaw. All rights reserved.
        </div>
      </footer>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<FeaturedFallback />}>
      <HomeContent />
    </Suspense>
  );
}
