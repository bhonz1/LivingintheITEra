"use client";

import { ArrowUpRight, Cpu, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation, portalName, portalTagline } from "@/lib/constants";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`portal-header ${scrolled ? "scrolled" : ""}`}>
      <div className="portal-header-inner container d-flex align-items-center justify-content-between px-3 px-lg-4">
        <Link href="/" className="portal-brand d-flex align-items-center gap-3" aria-label={`${portalName} home`}>
          <span className="portal-brand-mark">
            <Cpu size={20} />
          </span>
          <span className="d-none d-sm-block">
            <span className="portal-brand-name d-block">{portalName}</span>
            <span className="portal-brand-sub d-block mt-1">{portalTagline}</span>
          </span>
        </Link>

        <nav className="portal-nav-pill d-none d-lg-flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`portal-nav-link ${pathname === item.href ? "active" : ""}`}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="d-none d-lg-flex align-items-center gap-2">
          <ThemeToggle />
          <Link href="/login/student" className="btn btn-ghost-portal btn-sm px-3 py-2">
            Student Login
          </Link>
          <Link href="/login/admin" className="btn btn-portal btn-sm px-3 py-2">
            Admin Login <ArrowUpRight size={14} />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="theme-toggle portal-focus d-lg-none"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
        >
          {open ? <X size={18} style={{ position: "static" }} /> : <Menu size={18} style={{ position: "static" }} />}
        </button>
      </div>

      {open && (
        <div className="mobile-menu-panel d-lg-none px-3 py-4">
          <nav className="d-grid gap-1" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`mobile-nav-link ${pathname === item.href ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
            <div className="row g-2 mt-2">
              <div className="col-6">
                <Link href="/login/student" className="btn btn-outline-portal w-100">
                  Student Login
                </Link>
              </div>
              <div className="col-6">
                <Link href="/login/admin" className="btn btn-portal w-100">
                  Admin Login
                </Link>
              </div>
            </div>
            <div className="portal-card d-flex align-items-center justify-content-between px-3 py-2 mt-3">
              <span className="small fw-semibold text-portal-soft">Appearance</span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}

      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />
    </header>
  );
}
