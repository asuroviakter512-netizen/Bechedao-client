
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, publicApiFetch } from "@/lib/api";

type Product = {
  _id?: string;
  id?: string;
  title: string;
  category: string;
  price: number;
  location: string;
  condition: string;
  images: string[];
  description: string;
  status?: string;
  seller?: {
    name?: string;
    email?: string;
  };
};

type ProductApiData =
  | Product
  | {
      product?: Product;
      data?: Product;
    };

const PLACEHOLDER_IMAGE =
  "https://placehold.co/800x600?text=No+Product+Image";

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [shippingAddress, setShippingAddress] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);

        const result = await publicApiFetch(
          `/products/${params.id}`
        );

        const responseData = result.data as
          | ProductApiData
          | undefined;

        let data: Product | undefined;

        if (responseData && "product" in responseData) {
          data = responseData.product;
        } else if (responseData && "data" in responseData) {
          data = responseData.data;
        } else {
          data = responseData as Product | undefined;
        }

        if (!isMounted) return;

        if (!data) {
          setProduct(null);
          return;
        }

        setProduct({
          ...data,
          price: Number(data.price),
          images: Array.isArray(data.images) ? data.images : [],
        });
      } catch (err) {
        console.error("Product fetch error:", err);

        if (isMounted) {
          setProduct(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (params.id) {
      void fetchProduct();
    }

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  const handleOrder = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!product?._id) {
      setError("এই Product-এর জন্য Order করা যাবে না।");
      return;
    }

    if (quantity < 1 || quantity > 100) {
      setError("Quantity 1 থেকে 100-এর মধ্যে হতে হবে।");
      return;
    }

    if (!shippingAddress.trim() || !phone.trim()) {
      setError("Shipping Address এবং Phone Number দিতে হবে।");
      return;
    }

    try {
      setSubmitting(true);

      const result = await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify({
          productId: product._id,
          quantity,
          shippingAddress: shippingAddress.trim(),
          phone: phone.trim(),
        }),
      });

      if (result.success === false) {
        throw new Error(
          result.message || "Order তৈরি করা যায়নি।"
        );
      }

      setMessage("Order সফলভাবে তৈরি হয়েছে!");

      window.setTimeout(() => {
        router.push("/buyer");
      }, 1500);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "";

      if (
        errorMessage.toLowerCase().includes("authentication required") ||
        errorMessage.toLowerCase().includes("unauthorized") ||
        errorMessage.toLowerCase().includes("please login")
      ) {
        router.push("/login");
        return;
      }

      setError(
        errorMessage || "কিছু একটা সমস্যা হয়েছে।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-lg font-bold text-slate-600">
          Loading Product...
        </p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
        <h1 className="text-2xl font-black text-slate-800">
          Product Not Found
        </h1>

        <Link
          href="/product"
          className="mt-5 rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  const image = product.images[0] || PLACEHOLDER_IMAGE;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-3xl font-black text-[#102a43]">
            Bechedaw<span className="text-emerald-500">.</span>
          </Link>

          <Link
            href="/product"
            className="rounded-lg bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
          >
            ← Back to Products
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-sm font-semibold text-emerald-600">
          {product.category}
        </p>

        <h1 className="mb-8 mt-2 text-3xl font-black text-[#102a43] sm:text-4xl">
          {product.title}
        </h1>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <img
              src={image}
              alt={product.title}
              className="h-[350px] w-full object-cover sm:h-[500px]"
            />
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-10">
            <span className="inline-block rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-700">
              {product.condition}
            </span>

            <p className="mt-8 text-sm font-semibold text-slate-500">
              Selling Price
            </p>

            <h2 className="mt-2 text-4xl font-black text-emerald-600">
              ৳ {product.price.toLocaleString("en-BD")}
            </h2>

            <div className="my-8 border-t border-slate-100" />

            <h3 className="text-xl font-extrabold text-[#102a43]">
              Product Description
            </h3>

            <p className="mt-4 leading-8 text-slate-600">
              {product.description}
            </p>

            <div className="my-8 border-t border-slate-100" />

            <p className="text-sm font-semibold text-slate-500">
              Product Location
            </p>

            <p className="mt-2 font-bold text-slate-800">
              📍 {product.location}
            </p>

            {product.seller?.name && (
              <div className="mt-6">
                <p className="text-sm font-semibold text-slate-500">
                  Seller
                </p>

                <p className="mt-2 font-bold text-slate-800">
                  {product.seller.name}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setShowOrderForm(!showOrderForm);
                setError("");
                setMessage("");
              }}
              className="mt-10 w-full rounded-xl bg-emerald-600 px-6 py-4 font-bold text-white transition hover:bg-emerald-700"
            >
              {showOrderForm ? "Close Order Form" : "Buy Now →"}
            </button>

            {showOrderForm && (
              <form
                onSubmit={handleOrder}
                className="mt-6 space-y-4 rounded-xl border border-slate-200 p-5"
              >
                <h3 className="text-xl font-extrabold text-[#102a43]">
                  Place Your Order
                </h3>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Number(e.target.value))
                    }
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Shipping Address
                  </label>

                  <textarea
                    value={shippingAddress}
                    onChange={(e) =>
                      setShippingAddress(e.target.value)
                    }
                    required
                    maxLength={500}
                    rows={3}
                    placeholder="Enter your full delivery address"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    maxLength={20}
                    placeholder="Enter your phone number"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">
                    Total Amount
                  </p>

                  <p className="mt-1 text-2xl font-black text-emerald-600">
                    ৳ {(product.price * quantity).toLocaleString("en-BD")}
                  </p>
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-600">
                    {error}
                  </p>
                )}

                {message && (
                  <p className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#102a43] px-6 py-4 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Placing Order..." : "Confirm Order"}
                </button>
              </form>
            )}

            <Link
              href="/login"
              className="mt-4 block w-full rounded-xl border border-slate-200 px-6 py-4 text-center font-bold text-slate-700 hover:bg-slate-50"
            >
              Login to Contact Seller
            </Link>

            <Link
              href="/product"
              className="mt-4 block w-full rounded-xl border border-slate-200 px-6 py-4 text-center font-bold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-12 bg-[#102a43] px-5 py-8 text-center text-sm text-slate-400">
        © 2026 Bechedaw. All rights reserved.
      </footer>
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-lg font-bold text-slate-600">
            Loading Product...
          </p>
        </main>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
