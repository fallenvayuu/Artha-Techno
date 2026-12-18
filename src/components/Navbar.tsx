"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMark, WhatsAppIcon } from "@/components/Icons";
import { NAV_LINKS, WHATSAPP_URL } from "@/data/site";

export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const topNavRef = useRef<HTMLElement>(null);
  const navGliderRef = useRef<HTMLSpanElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!menuOpen) return;
      const headerEl = headerRef.current;
      if (headerEl && !headerEl.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  const moveTopNavGlider = (el: HTMLAnchorElement) => {
    const glider = navGliderRef.current;
    if (!glider) return;
    glider.style.width = `${el.offsetWidth}px`;
    glider.style.height = `${el.offsetHeight}px`;
    glider.style.transform = `translate3d(${el.offsetLeft}px, ${el.offsetTop}px, 0)`;
    glider.style.opacity = "1";
  };

  const hideTopNavGlider = () => {
    const glider = navGliderRef.current;
    if (!glider) return;
    glider.style.opacity = "0";
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header ref={headerRef} className="top">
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

          <nav
            ref={topNavRef}
            className="top-nav"
            aria-label="Navigasi utama"
            onMouseLeave={hideTopNavGlider}
          >
            <span
              ref={navGliderRef}
              className="top-nav-glider"
              aria-hidden="true"
            />
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onMouseEnter={(e) => moveTopNavGlider(e.currentTarget)}
                onFocus={(e) => moveTopNavGlider(e.currentTarget)}
                onBlur={hideTopNavGlider}
              >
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
          aria-hidden={!menuOpen}
        >
          <div className="mobile-drawer-links">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                tabIndex={menuOpen ? 0 : -1}
                style={{ transitionDelay: menuOpen ? `${idx * 28}ms` : "0ms" }}
                onClick={closeMenu}
              >
                {link.label}
              </a>
            ))}
          </div>
          <a
            className="btn btn-wa mobile-drawer-cta"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={menuOpen ? 0 : -1}
            style={{
              transitionDelay: menuOpen ? `${NAV_LINKS.length * 28}ms` : "0ms",
            }}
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
