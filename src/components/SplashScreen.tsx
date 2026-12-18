"use client";

import { useEffect, useState } from "react";
import { BrandMark } from "@/components/Icons";

export function SplashScreen() {
  const [phase, setPhase] = useState<"show" | "exit" | "done">("show");

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      setPhase("done");
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setPhase("exit");
    }, 1180);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 1680);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className={`splash-overlay ${phase === "exit" ? "is-exiting" : ""}`}
      aria-hidden="true"
      onClick={() => setPhase("exit")}
    >
      <div className="splash-ambient" />

      <div className="splash-core">
        <div className="splash-squircle">
          <div className="splash-sheen" />
          <div className="splash-logo-spin">
            <BrandMark />
          </div>
        </div>

        <div className="splash-wordmark">
          <span className="splash-title">ARTHA TECHNO</span>
          <span className="splash-subtitle">CV ARTHA TECHNO</span>
        </div>
      </div>
    </div>
  );
}
