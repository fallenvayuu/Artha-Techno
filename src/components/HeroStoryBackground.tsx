"use client";

import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface StoryCue {
  speaker: string;
  line: string;
  tone: "customer" | "teknisi" | "kasir" | "neutral";
}

const CUES: Record<string, StoryCue> = {
  enter: {
    speaker: "CUSTOMER",
    line: "Masuk ke toko Artha Techno menuju meja kasir...",
    tone: "neutral",
  },
  ask: {
    speaker: "CUSTOMER → KASIR",
    line: "“Mas, laptop saya kenapa ya, kok tiba-tiba mati?”",
    tone: "customer",
  },
  toTech: {
    speaker: "KASIR → TEKNISI",
    line: "Kasir menuju ke meja teknisi untuk membongkar laptop...",
    tone: "neutral",
  },
  confirm: {
    speaker: "TEKNISI → KASIR",
    line: "“Ini harus ganti kipasnya karena macet.”",
    tone: "teknisi",
  },
  reply: {
    speaker: "KASIR → CUSTOMER",
    line: "Kasir kembali ke meja kasir & mengonfirmasi ke customer.",
    tone: "kasir",
  },
  leave: {
    speaker: "CUSTOMER",
    line: "Customer pergi meninggalkan toko.",
    tone: "neutral",
  },
};

export function HeroStoryBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [cue, setCue] = useState<StoryCue>(CUES.enter);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let observer: IntersectionObserver | null = null;
    let timelineRef: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.8,
        defaults: { ease: "power2.inOut" },
      });
      timelineRef = tl;

      tl.call(() => setCue(CUES.enter))
        .set("[data-story-customer]", { x: -110, opacity: 0 })
        .set("[data-customer-laptop]", { opacity: 1 })
        .set("[data-story-kasir]", { x: 0 })
        .set("[data-kasir-laptop]", { opacity: 0 })
        .set("[data-bench-laptop]", { opacity: 0 })
        .set("[data-bench-lid]", { rotation: 0, transformOrigin: "0% 100%" })
        .set("[data-jammed-fan]", { opacity: 0, scale: 0.7 })
        .set("[data-fan-badge-ok]", { opacity: 0 })
        .set("[data-fan-badge-err]", { opacity: 1 })
        .set("[data-bubble-customer]", { opacity: 0, y: 12, scale: 0.92 })
        .set("[data-bubble-teknisi]", { opacity: 0, y: 12, scale: 0.92 })
        .set("[data-bubble-kasir]", { opacity: 0, y: 12, scale: 0.92 })
        .set("[data-tech-screwdriver]", { rotation: 0, y: 0 })

        // 1. Customer walks from shop entrance (x=132-110=22) toward front of Kasir desk (x=132+158=290)
        .to("[data-story-customer]", {
          opacity: 1,
          duration: 0.4,
        })
        .to(
          "[data-story-customer]",
          {
            x: 158,
            duration: 2.0,
            ease: "power1.inOut",
          },
          "<"
        )
        .to(
          "[data-customer-body]",
          {
            y: -5,
            duration: 0.22,
            repeat: 7,
            yoyo: true,
            ease: "sine.inOut",
          },
          "<"
        )

        // 2. Customer asks Kasir (who stays behind Kasir desk at x=412)
        .call(() => setCue(CUES.ask))
        .to("[data-bubble-customer]", {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "back.out(1.6)",
        })
        .to({}, { duration: 2.3 })
        .to("[data-bubble-customer]", {
          opacity: 0,
          y: -8,
          duration: 0.3,
        })

        // 3. Kasir takes laptop and walks inside service area from Kasir desk (x=412) to Meja Teknisi (x=412+210=622)
        .call(() => setCue(CUES.toTech))
        .set("[data-customer-laptop]", { opacity: 0 })
        .set("[data-kasir-laptop]", { opacity: 1 })
        .to("[data-story-kasir]", {
          x: 210,
          duration: 1.9,
          ease: "power1.inOut",
        })
        .to(
          "[data-kasir-body]",
          {
            y: -5,
            duration: 0.22,
            repeat: 7,
            yoyo: true,
            ease: "sine.inOut",
          },
          "<"
        )

        // Teknisi disassembles laptop on Meja Teknisi
        .set("[data-kasir-laptop]", { opacity: 0 })
        .set("[data-bench-laptop]", { opacity: 1 })
        .to("[data-bench-lid]", {
          rotation: -34,
          duration: 0.5,
          ease: "power2.out",
        })
        .to("[data-jammed-fan]", {
          opacity: 1,
          scale: 1,
          duration: 0.35,
        })
        .to("[data-tech-screwdriver]", {
          y: 12,
          rotation: -18,
          duration: 0.24,
          repeat: 5,
          yoyo: true,
          ease: "sine.inOut",
          transformOrigin: "20% 20%",
        })

        // 4. Teknisi confirms to Kasir
        .call(() => setCue(CUES.confirm))
        .to("[data-bubble-teknisi]", {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "back.out(1.6)",
        })
        .to({}, { duration: 2.2 })
        .set("[data-fan-badge-err]", { opacity: 0 })
        .to("[data-fan-badge-ok]", { opacity: 1, duration: 0.3 })
        .to("[data-fan-blades]", {
          rotation: 360,
          duration: 0.65,
          repeat: 2,
          ease: "none",
          transformOrigin: "50% 50%",
        })
        .to("[data-bubble-teknisi]", {
          opacity: 0,
          y: -8,
          duration: 0.3,
        })

        // 5. Laptop stays at Meja Teknisi for fan replacement; Kasir returns empty-handed to Kasir desk
        .set("[data-bench-lid]", { rotation: 0 })
        .set("[data-jammed-fan]", { opacity: 0 })
        .to("[data-story-kasir]", {
          x: 0,
          duration: 1.85,
          ease: "power1.inOut",
        })
        .to(
          "[data-kasir-body]",
          {
            y: -5,
            duration: 0.22,
            repeat: 7,
            yoyo: true,
            ease: "sine.inOut",
          },
          "<"
        )
        .call(() => setCue(CUES.reply))
        .to("[data-bubble-kasir]", {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "back.out(1.6)",
        })
        .to({}, { duration: 1.7 })
        .to("[data-bubble-kasir]", {
          opacity: 0,
          y: -8,
          duration: 0.3,
        })

        // 6. Customer leaves shop empty-handed while laptop remains at Meja Teknisi
        .call(() => setCue(CUES.leave))
        .to("[data-story-customer]", {
          x: -115,
          duration: 1.9,
          ease: "power1.inOut",
        })
        .to(
          "[data-customer-body]",
          {
            y: -5,
            duration: 0.22,
            repeat: 7,
            yoyo: true,
            ease: "sine.inOut",
          },
          "<"
        )
        .to("[data-story-customer]", {
          opacity: 0,
          duration: 0.4,
        });
    }, rootRef);

    if ("IntersectionObserver" in window && timelineRef) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry || !timelineRef) return;
          if (entry.isIntersecting) {
            timelineRef.play();
          } else {
            timelineRef.pause();
          }
        },
        { rootMargin: "80px 0px" }
      );
      observer.observe(root);
    }

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="hero-story-bg" aria-hidden="true">
      <HeroStorySvg />

      {/* Mobile Live Story Caption Pill (shown only on mobile viewport) */}
      <div className={`hero-story-caption tone-${cue.tone}`}>
        <span className="hero-story-speaker">{cue.speaker}</span>
        <p className="hero-story-line">{cue.line}</p>
      </div>
    </div>
  );
}

const HeroStorySvg = memo(function HeroStorySvg() {
  return (
      <svg
        viewBox="0 0 960 480"
        preserveAspectRatio="xMidYMid slice"
        className="hero-story-svg"
      >
        <defs>
          <linearGradient id="shopWall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14181A" />
            <stop offset="55%" stopColor="#1A2225" />
            <stop offset="100%" stopColor="#101517" />
          </linearGradient>
          <linearGradient id="shopFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E2427" stopOpacity="0.88" />
            <stop offset="65%" stopColor="#12181A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#101516" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="aquaBeam" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#5EE0CF" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0B6B73" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Shop Interior */}
        <rect x="0" y="0" width="960" height="480" fill="url(#shopWall)" />
        <path
          d="M192 0 V370 M384 0 V370 M576 0 V370 M768 0 V370"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="2"
        />

        {/* Interior Staff Area Backdrop (Kasir + Teknisi zone inside shop) */}
        <rect
          x="336"
          y="96"
          width="584"
          height="274"
          rx="16"
          fill="rgba(11, 107, 115, 0.08)"
          stroke="rgba(94, 224, 207, 0.14)"
          strokeWidth="1.5"
        />

        {/* Floor */}
        <rect x="0" y="370" width="960" height="110" fill="url(#shopFloor)" />
        <line
          x1="0"
          y1="370"
          x2="960"
          y2="370"
          stroke="rgba(94,224,207,0.2)"
          strokeWidth="2"
        />

        {/* Overhead Light Beams */}
        <polygon points="340,0 470,0 520,370 290,370" fill="url(#aquaBeam)" />
        <polygon points="650,0 800,0 880,370 580,370" fill="url(#aquaBeam)" />

        {/* Entrance Glass Door (Left, without OPEN sign) */}
        <g>
          <rect
            x="24"
            y="148"
            width="92"
            height="222"
            rx="10"
            fill="rgba(94,224,207,0.05)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="2"
          />
          <line
            x1="70"
            y1="148"
            x2="70"
            y2="370"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.5"
          />
          <rect x="78" y="250" width="4" height="24" rx="2" fill="rgba(255,255,255,0.35)" />
        </g>

        {/* Wall Sign */}
        <rect
          x="335"
          y="38"
          width="290"
          height="38"
          rx="12"
          fill="rgba(255,255,255,0.05)"
          stroke="rgba(94,224,207,0.24)"
        />
        <text
          x="480"
          y="62"
          textAnchor="middle"
          fill="rgba(244,242,238,0.6)"
          fontSize="13"
          fontFamily="var(--font-body)"
          fontWeight="700"
          letterSpacing="3"
        >
          ARTHA TECHNO SERVICE
        </text>

        {/* CHARACTERS LAYER (behind counters) */}
        {/* TEKNISI (Inside shop behind Meja Teknisi) */}
        <g transform="translate(838, 198)">
          <line
            x1="-8"
            y1="112"
            x2="-10"
            y2="170"
            stroke="#1E293B"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <line
            x1="8"
            y1="112"
            x2="11"
            y2="170"
            stroke="#1E293B"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx="0" cy="20" r="19" fill="#D8A986" />
          <path
            d="M-19 18 Q-15 -4 4 -2 Q19 0 19 18 Q10 6 -6 8 Z"
            fill="#1F2937"
          />
          <path d="M-24 44 Q0 35 24 44 L28 114 L-28 114 Z" fill="#0B6B73" />
          <g data-tech-screwdriver>
            <path
              d="M-20 54 Q-44 62 -64 74"
              fill="none"
              stroke="#334155"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <circle cx="-66" cy="75" r="6" fill="#D8A986" />
            <line
              x1="-66"
              y1="75"
              x2="-88"
              y2="82"
              stroke="#5EE0CF"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* KASIR (Starts behind Meja Kasir at x=412, walks to Teknisi at +210, then returns to 0) */}
        <g transform="translate(412, 198)">
          <g data-story-kasir>
            <g data-kasir-body>
              <line
                x1="-8"
                y1="112"
                x2="-10"
                y2="170"
                stroke="#1E293B"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <line
                x1="8"
                y1="112"
                x2="11"
                y2="170"
                stroke="#1E293B"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <circle cx="0" cy="20" r="19" fill="#E2B593" />
              <path
                d="M-19 18 Q-14 -4 5 -2 Q21 2 19 18 Q9 8 -8 10 Z"
                fill="#111827"
              />
              <path d="M-22 44 Q0 35 22 44 L26 114 L-26 114 Z" fill="#0F7A41" />
              <g transform="translate(18, 58)">
                <g data-kasir-laptop>
                  <rect
                    x="0"
                    y="0"
                    width="36"
                    height="22"
                    rx="4"
                    fill="#334155"
                    stroke="#5EE0CF"
                    strokeWidth="1.5"
                  />
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* CUSTOMER (Enters from door at x=132-110, stops in front of Kasir at x=132+158=290, then exits) */}
        <g transform="translate(132, 204)">
          <g data-story-customer>
            <g data-customer-body>
              <line
                x1="-8"
                y1="112"
                x2="-10"
                y2="164"
                stroke="#1E293B"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <line
                x1="8"
                y1="112"
                x2="11"
                y2="164"
                stroke="#1E293B"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path d="M-22 44 Q0 34 22 44 L26 116 L-26 116 Z" fill="#CBD5E1" />
              <circle cx="0" cy="20" r="19" fill="#D8A986" />
              <path
                d="M-19 18 Q-15 -4 4 -2 Q19 2 19 18 Q9 8 -7 10 Z"
                fill="#27272A"
              />
              <g transform="translate(18, 66)">
                <g data-customer-laptop>
                  <rect
                    x="0"
                    y="0"
                    width="38"
                    height="24"
                    rx="4"
                    fill="#1E293B"
                    stroke="#5EE0CF"
                    strokeWidth="1.5"
                  />
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* COUNTERS LAYER (in front of staff legs) */}
        {/* Kasir Desk */}
        <g>
          <rect
            x="342"
            y="286"
            width="138"
            height="84"
            rx="10"
            fill="#1D2427"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.8"
          />
          <rect x="334" y="278" width="154" height="11" rx="5.5" fill="#2B3438" />
          <rect
            x="365"
            y="308"
            width="92"
            height="24"
            rx="6"
            fill="rgba(94,224,207,0.14)"
            stroke="rgba(94,224,207,0.34)"
          />
          <text
            x="411"
            y="324"
            textAnchor="middle"
            fill="#5EE0CF"
            fontSize="11"
            fontFamily="var(--font-body)"
            fontWeight="700"
            letterSpacing="2"
          >
            KASIR
          </text>
          <rect
            x="432"
            y="248"
            width="36"
            height="24"
            rx="4"
            fill="#101618"
            stroke="rgba(94,224,207,0.45)"
          />
          <rect x="447" y="272" width="6" height="6" fill="#2B3438" />
        </g>

        {/* Meja Teknisi */}
        <g>
          <rect
            x="656"
            y="282"
            width="238"
            height="88"
            rx="12"
            fill="#1B2125"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.8"
          />
          <rect x="646" y="274" width="258" height="11" rx="5.5" fill="#2E363B" />
          <text
            x="775"
            y="320"
            textAnchor="middle"
            fill="rgba(94,224,207,0.8)"
            fontSize="12"
            fontFamily="var(--font-body)"
            fontWeight="700"
            letterSpacing="2"
          >
            MEJA TEKNISI
          </text>

          {/* Laptop on Workbench */}
          <g transform="translate(708, 248)">
            <g data-bench-laptop>
              <rect x="0" y="18" width="66" height="7" rx="3" fill="#475569" />
              <g data-bench-lid>
                <rect
                  x="4"
                  y="0"
                  width="58"
                  height="20"
                  rx="3"
                  fill="#1E293B"
                  stroke="#5EE0CF"
                  strokeWidth="1.5"
                />
              </g>
              {/* Jammed Cooling Fan */}
              <g transform="translate(33, -18)">
                <g data-jammed-fan>
                  <circle r="17" fill="#0D1619" stroke="#5EE0CF" strokeWidth="1.5" />
                  <g data-fan-blades>
                    <path
                      d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z"
                      fill="#94A3B8"
                    />
                  </g>
                  <g data-fan-badge-err>
                    <circle cx="13" cy="-13" r="8" fill="#EF4444" />
                    <text
                      x="13"
                      y="-9.5"
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="10"
                      fontWeight="700"
                    >
                      !
                    </text>
                  </g>
                  <g data-fan-badge-ok>
                    <circle cx="13" cy="-13" r="8" fill="#0F7A41" />
                    <text
                      x="13"
                      y="-9.5"
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      ✓
                    </text>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* DIALOGUE SPEECH BUBBLES (wrapped in outer <g translate> so GSAP y/scale keeps position) */}
        <g transform="translate(215, 96)">
          <g data-bubble-customer>
            <rect
              x="0"
              y="0"
              width="370"
              height="76"
              rx="20"
              fill="rgba(18, 24, 27, 0.9)"
              stroke="rgba(94, 224, 207, 0.6)"
              strokeWidth="1.5"
            />
            <text
              x="20"
              y="29"
              fill="#5EE0CF"
              fontSize="12"
              fontFamily="var(--font-body)"
              fontWeight="700"
            >
              CUSTOMER → KASIR
            </text>
            <text
              x="20"
              y="54"
              fill="#F4F2EE"
              fontSize="15"
              fontFamily="var(--font-body)"
              fontWeight="600"
            >
              &ldquo;Mas, laptop saya kenapa ya, kok tiba-tiba mati?&rdquo;
            </text>
          </g>
        </g>

        <g transform="translate(525, 96)">
          <g data-bubble-teknisi>
            <rect
              x="0"
              y="0"
              width="382"
              height="76"
              rx="20"
              fill="rgba(18, 24, 27, 0.9)"
              stroke="rgba(94, 224, 207, 0.6)"
              strokeWidth="1.5"
            />
            <text
              x="20"
              y="29"
              fill="#5EE0CF"
              fontSize="12"
              fontFamily="var(--font-body)"
              fontWeight="700"
            >
              TEKNISI → KASIR
            </text>
            <text
              x="20"
              y="54"
              fill="#F4F2EE"
              fontSize="15"
              fontFamily="var(--font-body)"
              fontWeight="600"
            >
              &ldquo;Ini harus ganti kipasnya karena macet.&rdquo;
            </text>
          </g>
        </g>

        <g transform="translate(285, 96)">
          <g data-bubble-kasir>
            <rect
              x="0"
              y="0"
              width="350"
              height="76"
              rx="20"
              fill="rgba(15, 122, 65, 0.9)"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.5"
            />
            <text
              x="20"
              y="29"
              fill="#DCFCE7"
              fontSize="12"
              fontFamily="var(--font-body)"
              fontWeight="700"
            >
              KASIR → CUSTOMER
            </text>
            <text
              x="20"
              y="54"
              fill="#FFFFFF"
              fontSize="15"
              fontFamily="var(--font-body)"
              fontWeight="600"
            >
              &ldquo;Kipasnya macet, siap diganti &amp; diproses ya.&rdquo;
            </text>
          </g>
        </g>
      </svg>
  );
});
