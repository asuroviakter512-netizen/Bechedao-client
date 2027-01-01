import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f7f9fc] px-5 py-16">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-3xl bg-[#102a43] px-8 py-16 text-center text-white sm:px-14">
          <p className="font-semibold tracking-widest text-emerald-400">
            ABOUT BECHEDAW
          </p>

          <h1 className="mt-5 text-4xl font-black sm:text-5xl">
            Buy Better. Sell Smarter.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300">
            Bechedaw is an online marketplace in Bangladesh where people
            can discover products, connect with sellers and find great deals.
          </p>
        </section>

        <section className="mt-12 grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-[#102a43]">
              Our Mission
            </h2>
            <p className="mt-4 leading-8 text-slate-600">
              Our mission is to make buying and selling easier by providing
              a convenient marketplace where buyers and sellers can connect.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-[#102a43]">
              Our Vision
            </h2>
            <p className="mt-4 leading-8 text-slate-600">
              We aim to build a user-friendly online marketplace that helps
              people discover products and explore opportunities to sell.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-2xl font-bold text-[#102a43]">
            Explore Bechedaw
          </h2>

          <p className="mt-3 text-slate-600">
            Discover listings or start selling through our marketplace.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/product"
              className="rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Browse Listings
            </Link>

            <Link
              href="/post-ad"
              className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Start Selling
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}