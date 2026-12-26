"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import toast from "react-hot-toast";

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
      ? "/dashboard/seller"
      : "/dashboard/user";

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success("Logged out successfully.");
      router.push("/login");
    } catch {
      toast.error("Failed to log out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100/95 backdrop-blur">
      <div className="navbar mx-auto max-w-7xl px-4">
        <div className="navbar-start">
          <div className="dropdown">
            <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
              ☰
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content menu-sm z-50 mt-3 w-52 rounded-box bg-base-100 p-2 shadow"
            >
              <li><Link href="/">Home</Link></li>
              <li><Link href="/listings">Browse Listings</Link></li>
              <li><Link href="/categories">Categories</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <Link href="/" className="text-xl font-bold tracking-tight text-primary">
            Bechedaw.com
          </Link>
        </div>

        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal gap-1 px-1 font-medium">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/listings">Browse Listings</Link></li>
            <li><Link href="/categories">Categories</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>

        <div className="navbar-end gap-2">
          {isPending ? (
            <span className="loading loading-spinner loading-sm" />
          ) : user ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-circle avatar"
              >
                <div className="w-9 rounded-full bg-primary text-primary-content flex items-center justify-center font-semibold">
                  {user.image ? (
                    <img src={user.image} alt={user.name || "User"} />
                  ) : (
                    <span>{(user.name || "U").charAt(0).toUpperCase()}</span>
                  )}
                </div>
              </div>
              <ul
                tabIndex={0}
                className="menu dropdown-content menu-sm z-50 mt-3 w-52 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
              >
                <li className="menu-title truncate">{user.name}</li>
                <li><Link href={dashboardHref}>Dashboard</Link></li>
                {user.role === "seller" && (
                  <li><Link href="/dashboard/seller/listings">My Listings</Link></li>
                )}
                <li>
                  <Link href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"}>
                    My Orders
                  </Link>
                </li>
                <li><Link href={`${dashboardHref}/profile`}>Profile Settings</Link></li>
                <li>
                  <button onClick={handleLogout} className="text-error">
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
