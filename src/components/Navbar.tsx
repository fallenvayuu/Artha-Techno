"use client";

import { useEffect, useState } from "react";
import { BrandMark, WhatsAppIcon } from "@/components/Icons";
import { NAV_LINKS, WHATSAPP_URL } from "@/data/site";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="top">
      <div className="wrap">
        <div className="top-glass-bar">
          <a
            className="brand"
            href="#"
            aria-label="Artha Techno, ke atas"
            onClick={closeMenu}
          >
            <BrandMark />
            <span>
              <b>ARTHA</b>
              <small>TECHNO</small>
            </span>
          </a>

          <nav className="top-nav" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <a
            className="btn btn-wa top-desktop-cta"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            Chat WhatsApp
          </a>

          <button
            type="button"
            className={`hamburger-btn ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </div>

        <nav
          id="mobile-nav-drawer"
          className={`mobile-drawer ${menuOpen ? "is-open" : ""}`}
          aria-label="Menu navigasi seluler"
          hidden={!menuOpen}
        >
          <div className="mobile-drawer-links">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={closeMenu}>
                {link.label}
              </a>
            ))}
          </div>
          <a
            className="btn btn-wa mobile-drawer-cta"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
          >
            <WhatsAppIcon />
            Chat WhatsApp
          </a>
        </nav>
      </div>
    </header>
  );
}
