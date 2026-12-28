
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#102a43] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="sm:col-span-2">
          <Link href="/" className="text-3xl font-black text-white">
            Bechedaw<span className="text-emerald-400">.</span>
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
            Bangladesh&apos;s online marketplace to buy, sell and discover
            great deals. Connecting people, one great deal at a time.
          </p>

          <div className="mt-6 flex gap-3">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 font-bold hover:border-emerald-400 hover:text-emerald-400"
            >
              f
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 font-bold hover:border-emerald-400 hover:text-emerald-400"
            >
              ◎
            </a>
            <a
              href="https://x.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 font-bold hover:border-emerald-400 hover:text-emerald-400"
            >
              𝕏
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-extrabold text-white">Quick Links</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
            <Link href="/" className="hover:text-emerald-400">Home</Link>
            <Link href="/product" className="hover:text-emerald-400">
              Browse Listings
            </Link>
            <Link href="/#categories" className="hover:text-emerald-400">
              Categories
            </Link>
            <Link href="/about" className="hover:text-emerald-400">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-emerald-400">
              Contact
            </Link>
          </div>
        </div>

        <div>
          <h3 className="font-extrabold text-white">Account & Support</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
            <Link href="/login" className="hover:text-emerald-400">Login</Link>
            <Link href="/signup" className="hover:text-emerald-400">
              Create Account
            </Link>
            <Link href="/post-ad" className="hover:text-emerald-400">
              Post an Ad
            </Link>
            <Link href="/terms" className="hover:text-emerald-400">
              Terms & Conditions
            </Link>
          </div>

          <div className="mt-7">
            <h3 className="font-extrabold text-white">Stay Updated</h3>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Subscribe to receive marketplace updates.
            </p>
            <form
              onSubmit={(event) => event.preventDefault()}
              className="mt-3 flex"
            >
              <input
                type="email"
                required
                placeholder="Your email address"
                aria-label="Email address"
                className="min-w-0 flex-1 rounded-l-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white outline-none placeholder:text-slate-400 focus:border-emerald-400"
              />
              <button
                type="submit"
                className="rounded-r-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Join
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 py-6 text-center text-xs text-slate-500">
        © 2026 Bechedaw. All rights reserved.
      </div>
    </footer>
  );
}
