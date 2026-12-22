"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { locationLabel, site } from "@/config/site";
import { Icon } from "@/components/ui/Icon";
import { Brand } from "./Brand";

export function Navbar() {
  const path = usePathname().replace(/\/$/, "");
  const [open, setOpen] = useState(false);
  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          document.getElementById("menu-toggle")?.focus();
        }
      }}
    >
      <div className="wrap nav-row">
        <div onClick={() => setOpen(false)}>
          <Brand />
        </div>
        <nav
          id="site-nav"
          aria-label="Main navigation"
          className={open ? "main-nav is-open" : "main-nav"}
        >
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={path === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          className="nav-location"
          href="/#visit"
          onClick={() => setOpen(false)}
        >
          <Icon name="pin" size={17} />
          {locationLabel}
        </Link>
        <button
          id="menu-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="menu-toggle"
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
    </header>
  );
}
