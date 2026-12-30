"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import LogoutButton from "../auth/logout";

const navLinks : any = {
  HR: [
    { name: "Home", href: "/" },
    { name: "Profile", href: "/moredetails" },
    { name: "Employee", href: "/emp" },
    { name: "HR", href: "/hr" },
  ],

  Manager: [
    { name: "Home", href: "/" },
    { name: "Profile", href: "/moredetails" },
    { name: "Employee", href: "/emp" },
    { name: "Manager", href: "/manager" },
  ],

  NormalEmp: [
    { name: "Home", href: "/" },
    { name: "Profile", href: "/moredetails" },
    { name: "Employee", href: "/emp" },
  ],
};

const guestLinks = [
  { name: "Home", href: "/" },
  { name: "Login", href: "/login" },
  { name: "Register", href: "/register" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const role = session?.user?.role;

  const links = status === "authenticated" && role ? navLinks[role] : guestLinks;

  return (
    <nav className="sticky top-0 z-50 border-b bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        <Link href="/" className="text-xl font-bold">
          App<span className="text-blue-600">Portal.</span>
        </Link>

        <div className="flex items-center gap-2 overflow-x-auto">

          {links.map((link : any) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                pathname === link.href
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {link.name}
            </Link>
          ))}

          {status === "authenticated" && <LogoutButton />}

        </div>
      </div>
    </nav>
  );
}