
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface UserInfo {
  name?: string;
  email?: string;
  role?: string;
  image?: string;
  imageUrl?: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      try {
        const result = await authClient.getSession();

        if (active && result.data?.user) {
          setUser(result.data.user as UserInfo);
        } else if (active) {
          setUser(null);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadUser();

    return () => {
      active = false;
    };
  }, [pathname]);

  const role = user?.role?.toLowerCase();

  const dashboard =
    role === "admin"
      ? "/admin"
      : role === "seller"
        ? "/seller"
        : "/dashboard/user";

  const ordersLink =
    role === "seller"
      ? "/seller/orders"
      : "/dashboard/user/orders";

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      setUser(null);
      setMenuOpen(false);
      setMobileOpen(false);
      router.push("/login");
      router.refresh();
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Browse Listings", href: "/product" },
    { label: "Categories", href: "/#categories" },
    { label: "About Us", href: "/#about" },
    { label: "Contact", href: "/contact" },
  ];

  const adminLinks = [
    { label: "Dashboard", href: "/admin" },
    { label: "User Management", href: "/admin/users" },
    { label: "Seller Management", href: "/admin/sellers" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <Link
          href="/"
          className="shrink-0 text-2xl font-black tracking-tight text-[#102a43] sm:text-3xl"
        >
          Bechedaw<span className="text-emerald-500">.</span>
        </Link>

        <div className="hidden items-center gap-6 text-sm font-semibold text-slate-600 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-emerald-600"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/ai-assistant"
            className="font-bold text-emerald-600 hover:text-emerald-700"
          >
            AI Assistant
          </Link>
        </div>

        <div className="hidden items-center gap-3 sm:flex">
          {loading ? (
            <span className="text-sm text-slate-400">Loading...</span>
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-full border border-slate-200 p-1.5 pr-3 hover:bg-slate-50"
              >
                {user.image || user.imageUrl ? (
                  <img
                    src={user.image || user.imageUrl}
                    alt="Profile"
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                    {(user.name || user.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                )}

                <span className="max-w-28 truncate text-sm font-semibold text-slate-700">
                  {user.name || "My Account"}
                </span>

                <span className="text-xs">▼</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-3 w-56 rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
                  {role === "admin" ? (
                    adminLinks.map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-lg px-4 py-2.5 text-sm hover:bg-emerald-50"
                      >
                        {link.label}
                      </Link>
                    ))
                  ) : (
                    <>
                      <Link
                        href={dashboard}
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-lg px-4 py-2.5 text-sm hover:bg-emerald-50"
                      >
                        Dashboard
                      </Link>

                      {role === "seller" && (
                        <Link
                          href="/seller/listings"
                          onClick={() => setMenuOpen(false)}
                          className="block rounded-lg px-4 py-2.5 text-sm hover:bg-emerald-50"
                        >
                          My Listings
                        </Link>
                      )}

                      <Link
                        href={ordersLink}
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-lg px-4 py-2.5 text-sm hover:bg-emerald-50"
                      >
                        My Orders
                      </Link>
                    </>
                  )}

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-lg px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xl text-slate-700 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-slate-700 hover:text-emerald-600"
              >
                {link.label}
              </Link>
            ))}

            <Link
              href="/ai-assistant"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-bold text-emerald-600"
            >
              AI Assistant
            </Link>

            {user ? (
              <>
                {role === "admin" ? (
                  adminLinks.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm font-semibold text-slate-700"
                    >
                      {link.label}
                    </Link>
                  ))
                ) : (
                  <>
                    <Link
                      href={dashboard}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm font-semibold text-slate-700"
                    >
                      Dashboard
                    </Link>

                    {role === "seller" && (
                      <Link
                        href="/seller/listings"
                        onClick={() => setMobileOpen(false)}
                        className="text-sm font-semibold text-slate-700"
                      >
                        My Listings
                      </Link>
                    )}

                    <Link
                      href={ordersLink}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm font-semibold text-slate-700"
                    >
                      My Orders
                    </Link>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-sm font-semibold text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>

                <Link href="/signup" onClick={() => setMobileOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
