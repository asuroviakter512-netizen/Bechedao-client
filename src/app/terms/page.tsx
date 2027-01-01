export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f7f9fc] px-5 py-16">
      <div className="mx-auto max-w-4xl">
        <section className="rounded-3xl bg-[#102a43] px-8 py-14 text-center text-white">
          <p className="font-semibold tracking-widest text-emerald-400">
            BECHEDAW
          </p>
          <h1 className="mt-5 text-4xl font-black sm:text-5xl">
            Terms & Conditions
          </h1>
          <p className="mt-5 text-slate-300">
            Please read these terms before using our marketplace.
          </p>
        </section>

        <section className="mt-8 space-y-8 rounded-2xl bg-white p-8 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-[#102a43]">
              1. Acceptance of Terms
            </h2>
            <p className="mt-3 leading-8 text-slate-600">
              By accessing or using Bechedaw, you agree to follow these
              terms and conditions. If you do not agree, please do not
              use the platform.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#102a43]">
              2. User Accounts
            </h2>
            <p className="mt-3 leading-8 text-slate-600">
              Users must provide accurate information when creating an
              account and are responsible for keeping their login
              credentials secure.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#102a43]">
              3. Buying and Selling
            </h2>
            <p className="mt-3 leading-8 text-slate-600">
              Buyers should review product details before placing an
              order. Sellers must provide honest descriptions and
              accurate information about their listed products.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#102a43]">
              4. Prohibited Activities
            </h2>
            <p className="mt-3 leading-8 text-slate-600">
              Users must not post misleading, illegal, harmful or
              fraudulent content. Any misuse of the marketplace may
              result in account restrictions.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#102a43]">
              5. Payments and Orders
            </h2>
            <p className="mt-3 leading-8 text-slate-600">
              Payments and orders are subject to the available payment
              methods and the applicable order process on Bechedaw.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#102a43]">
              6. Changes to These Terms
            </h2>
            <p className="mt-3 leading-8 text-slate-600">
              Bechedaw may update these terms when necessary. Continued
              use of the platform after changes means you accept the
              updated terms.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}