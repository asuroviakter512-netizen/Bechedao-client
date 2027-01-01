import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#f7f9fc] px-5 py-16">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-3xl bg-[#102a43] px-8 py-14 text-center text-white sm:px-14">
          <p className="font-semibold tracking-widest text-emerald-400">
            CONTACT BECHEDAW
          </p>
          <h1 className="mt-5 text-4xl font-black sm:text-5xl">
            We Are Here to Help
          </h1>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-300">
            Have a question about buying or selling? Get in touch with our team.
            We would be happy to hear from you.
          </p>
        </section>

        <section className="mt-10 grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-[#102a43]">
              Contact Information
            </h2>
            <div className="mt-6 space-y-5 text-slate-600">
              <div>
                <h3 className="font-semibold text-[#102a43]">Email</h3>
                <p>Contact us through our marketplace support team.</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#102a43]">Location</h3>
                <p>Bangladesh</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#102a43]">Website</h3>
                <p>Bechedaw Online Marketplace</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-[#102a43]">
              How Can We Help?
            </h2>
            <p className="mt-4 leading-8 text-slate-600">
              For account, product listing, order or seller-related questions,
              please contact our support team.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                href="/login"
                className="rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                Login
              </Link>
              <Link
                href="/product"
                className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Browse Listings
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}