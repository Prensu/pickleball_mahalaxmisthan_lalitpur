"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";
import { Brand } from "@/components/site/Brand";

const links = [
  { label: "Bookings", href: "/admin" },
  { label: "Messages", href: "/admin/messages" },
  { label: "Courts", href: "/admin/courts" },
  { label: "Settings", href: "/admin/settings" },
];

export function AdminNav() {
  const path = usePathname();
  async function signOut() {
    await api("/auth/logout", "POST").catch(() => null);
    window.location.assign("/admin/login");
  }
  return (
    <header className="admin-header">
      <Brand />
      <nav aria-label="Admin">
        {links.map(({ label, href }) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <button className="text-link" onClick={signOut}>
        Sign out
      </button>
    </header>
  );
}
