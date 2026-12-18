"use client";

import { useEffect, useRef, useState } from "react";

interface AcRepairPhaseInfo {
  stepText: string;
  statusText: string;
}

const PHASES: AcRepairPhaseInfo[] = [
  {
    stepText: "1. Diagnosa Keluhan",
    statusText: "MCB OFF • AC Tidak Dingin",
  },
  {
    stepText: "2. Buka Cover & Cek Kelistrikan",
    statusText: "MCB OFF • Terminal Longgar",
  },
  {
    stepText: "3. Kencangkan Terminal",
    statusText: "MCB OFF • Terminal Longgar",
  },
  {
    stepText: "3. Kencangkan Terminal",
    statusText: "MCB OFF • Terminal Diperbaiki",
  },
  {
    stepText: "4. Cek Tekanan Freon",
    statusText: "Tekanan Freon Normal",
  },
  {
    stepText: "5. Uji Coba Pendinginan",
    statusText: "MCB ON • Kompresor Jalan",
  },
];

function getPhaseIndex(sec: number): number {
  if (sec < 1.5) return 0;
  if (sec < 3.0) return 1;
  if (sec < 4.2) return 2;
  if (sec < 5.0) return 3;
  if (sec < 7.0) return 4;
  return 5;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function AcRepairWorkshopTab() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  // SVG animated element refs (inner groups with no SVG transform attribute)
  const techGroupRef = useRef<SVGGElement>(null);
  const warnRef = useRef<SVGGElement>(null);
  const coverRef = useRef<SVGGElement>(null);
  const displayBgRef = useRef<SVGRectElement>(null);
  const displayTextRef = useRef<SVGTextElement>(null);
  const terminalLooseRef = useRef<SVGCircleElement>(null);
  const faultDotRef = useRef<SVGCircleElement>(null);
  const screwdriverRef = useRef<SVGGElement>(null);
  const multimeterRef = useRef<SVGGElement>(null);
  const manifoldRef = useRef<SVGGElement>(null);
  const gaugeNeedleRef = useRef<SVGGElement>(null);
  const freonPipeRef = useRef<SVGPathElement>(null);
  const mcbSwitchRef = useRef<SVGRectElement>(null);
  const mcbTextRef = useRef<SVGTextElement>(null);
  const outdoorPowerDotRef = useRef<SVGCircleElement>(null);
  const outdoorPowerTextRef = useRef<SVGTextElement>(null);
  const outdoorFanRef = useRef<SVGGElement>(null);
  const airFlowRef = useRef<SVGGElement>(null);
  const acNormalBadgeRef = useRef<SVGGElement>(null);

  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const DURATION_MS = 10000;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lastPhase = -1;
    let fanAngle = 0;
    let lastTimestamp = performance.now();
    let elapsedMs = reducedMotion ? 9200 : 0;
    let isVisible = true;
    let rafId = 0;

    const applyTimelineAt = (sec: number, deltaSec: number) => {
      const idx = getPhaseIndex(sec);
      if (idx !== lastPhase) {
        lastPhase = idx;
        setPhaseIdx(idx);
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${sec / 10})`;
      }

      // 0 - 1.5s: Technician walks in
      const walkProgress = clamp01(sec / 1.15);
      const techX = -150 * (1 - walkProgress);
      if (techGroupRef.current) {
        const moveToOutdoor =
          sec >= 5.0 && sec < 7.0
            ? clamp01((sec - 5.0) / 0.55) * 115
            : sec >= 7.0 && sec < 7.6
              ? (1 - clamp01((sec - 7.0) / 0.5)) * 115
              : 0;
        const bob =
          sec < 1.15 || (sec >= 5.0 && sec < 5.55) || (sec >= 7.0 && sec < 7.5)
            ? Math.sin(sec * 16) * 2.5
            : 0;
        techGroupRef.current.style.transform = `translate3d(${techX + moveToOutdoor}px, ${bob}px, 0)`;
      }

      // Warning exclamation mark above indoor AC (0 - 1.5s)
      if (warnRef.current) {
        const showWarn = sec < 1.6;
        const pulse = 1 + Math.sin(sec * 10) * 0.08;
        warnRef.current.style.opacity = showWarn ? "1" : "0";
        warnRef.current.style.transform = `scale(${pulse})`;
      }

      // Front cover open during 1.5 - 7.0s
      const coverOpen = sec >= 1.5 && sec < 7.0;
      if (coverRef.current) {
        coverRef.current.style.opacity = coverOpen ? "0.14" : "1";
        coverRef.current.style.transform = coverOpen
          ? "translateY(-22px) scaleY(0.32)"
          : "translateY(0px) scaleY(1)";
      }

      // Display panel wording & cooling countdown (32°C -> 24°C during 8.5 - 10s)
      if (displayTextRef.current && displayBgRef.current) {
        if (sec < 3.0) {
          displayTextRef.current.textContent = "TIDAK DINGIN";
          displayTextRef.current.setAttribute("fill", "#f87171");
          displayBgRef.current.setAttribute("stroke", "rgba(239,68,68,0.45)");
        } else if (sec < 7.0) {
          displayTextRef.current.textContent = "SERVIS";
          displayTextRef.current.setAttribute("fill", "#fbbf24");
          displayBgRef.current.setAttribute("stroke", "rgba(232,148,74,0.45)");
        } else if (sec < 8.5) {
          displayTextRef.current.textContent = "32°C";
          displayTextRef.current.setAttribute("fill", "#e8944a");
          displayBgRef.current.setAttribute("stroke", "rgba(45,212,191,0.45)");
        } else {
          const coolP = clamp01((sec - 8.5) / 1.15);
          const temp = Math.round(32 - coolP * 8);
          displayTextRef.current.textContent = `${temp}°C`;
          displayTextRef.current.setAttribute("fill", "#2dd4bf");
          displayBgRef.current.setAttribute("stroke", "rgba(45,212,191,0.75)");
        }
      }

      // Loose terminal vibration & tightening (3 - 5s)
      if (terminalLooseRef.current) {
        const jiggle = sec >= 1.5 && sec < 3.8 ? Math.sin(sec * 24) * 2.2 : 0;
        terminalLooseRef.current.setAttribute("cx", `${36 + jiggle}`);
      }

      // Fault indicator dot: orange -> green once fixed at 4.2s
      if (faultDotRef.current) {
        if (sec < 1.5 || sec >= 7.0) {
          faultDotRef.current.style.opacity = "0";
        } else if (sec < 4.2) {
          faultDotRef.current.style.opacity = "1";
          faultDotRef.current.setAttribute("fill", "#e8944a");
        } else {
          faultDotRef.current.style.opacity = "1";
          faultDotRef.current.setAttribute("fill", "#22c55e");
        }
      }

      // Screwdriver tightening terminal (3.0 - 4.1s)
      if (screwdriverRef.current) {
        const active = sec >= 3.0 && sec < 4.1;
        const twist = active ? Math.sin(sec * 22) * 14 : 0;
        screwdriverRef.current.style.opacity = active ? "1" : "0";
        screwdriverRef.current.style.transform = `rotate(${twist}deg)`;
      }

      // Multimeter measuring terminal (4.05 - 5.05s)
      if (multimeterRef.current) {
        const active = sec >= 4.05 && sec < 5.05;
        multimeterRef.current.style.opacity = active ? "1" : "0";
        multimeterRef.current.style.transform = active
          ? "translateY(0px)"
          : "translateY(10px)";
      }

      // Manifold gauge attached (5.0 - 7.0s) & needle rising from red (-48deg) to green (+34deg)
      if (manifoldRef.current) {
        const active = sec >= 5.0 && sec < 7.0;
        manifoldRef.current.style.opacity = active ? "1" : "0";
        manifoldRef.current.style.transform = active
          ? "translateY(0px)"
          : "translateY(10px)";
      }
      if (gaugeNeedleRef.current) {
        const p = clamp01((sec - 5.25) / 1.45);
        const angle = -48 + p * 82;
        gaugeNeedleRef.current.style.transform = `rotate(${angle}deg)`;
      }

      // Copper pipe blinks teal while freon fills (5.0 - 7.0s)
      if (freonPipeRef.current) {
        if (sec >= 5.0 && sec < 7.0) {
          const blink = Math.sin(sec * 16) > 0;
          freonPipeRef.current.setAttribute(
            "stroke",
            blink ? "#2dd4bf" : "#e8944a"
          );
          freonPipeRef.current.setAttribute("stroke-width", blink ? "9" : "7");
        } else {
          freonPipeRef.current.setAttribute("stroke", "#e8944a");
          freonPipeRef.current.setAttribute("stroke-width", "7");
        }
      }

      // MCB & Outdoor POWER ON at 7.0s
      const powerOn = sec >= 7.0;
      if (mcbSwitchRef.current && mcbTextRef.current) {
        mcbSwitchRef.current.setAttribute("y", powerOn ? "28" : "44");
        mcbSwitchRef.current.setAttribute(
          "fill",
          powerOn ? "#22c55e" : "#ef4444"
        );
        mcbTextRef.current.textContent = powerOn ? "ON" : "OFF";
        mcbTextRef.current.setAttribute(
          "fill",
          powerOn ? "#4ade80" : "#f87171"
        );
      }

      if (outdoorPowerDotRef.current && outdoorPowerTextRef.current) {
        outdoorPowerDotRef.current.setAttribute(
          "fill",
          powerOn ? "#22c55e" : "#ef4444"
        );
        outdoorPowerTextRef.current.textContent = powerOn ? "ON" : "OFF";
        outdoorPowerTextRef.current.setAttribute(
          "fill",
          powerOn ? "#4ade80" : "#f87171"
        );
      }

      // Outdoor fan rotates when power is ON (7.0 - 10s)
      if (outdoorFanRef.current) {
        if (powerOn && !reducedMotion) {
          fanAngle = (fanAngle + deltaSec * 420) % 360;
        } else if (!powerOn) {
          fanAngle = 0;
        }
        outdoorFanRef.current.style.transform = `rotate(${fanAngle}deg)`;
      }

      // Cold air flow & "AC Normal" checkmark badge (8.5 - 10s)
      const coolingActive = sec >= 8.5;
      if (airFlowRef.current) {
        const streamY = coolingActive ? ((sec - 8.5) * 34) % 18 : 0;
        airFlowRef.current.style.opacity = coolingActive ? "1" : "0";
        airFlowRef.current.style.transform = `translateY(${streamY}px)`;
      }

      if (acNormalBadgeRef.current) {
        acNormalBadgeRef.current.style.opacity = sec >= 8.75 ? "1" : "0";
        acNormalBadgeRef.current.style.transform =
          sec >= 8.75 ? "scale(1)" : "scale(0.86)";
      }
    };

    applyTimelineAt(elapsedMs / 1000, 0);

    if (reducedMotion) {
      return;
    }

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isVisible = entry.isIntersecting;
              lastTimestamp = performance.now();
            },
            { rootMargin: "120px 0px" }
          )
        : null;

    observer?.observe(root);

    const frame = (now: number) => {
      const rawDelta = now - lastTimestamp;
      lastTimestamp = now;
      const clampedDelta = Math.min(rawDelta, 60);

      if (isVisible) {
        elapsedMs = (elapsedMs + clampedDelta) % DURATION_MS;
        applyTimelineAt(elapsedMs / 1000, clampedDelta / 1000);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  const currentPhase = PHASES[phaseIdx] ?? PHASES[0];

  return (
    <div ref={rootRef} className="ac-tab-shell">
      <style>{`
        .ac-tab-shell {
          font-family: "Poppins", "Inter", var(--font-body), sans-serif;
        }
        .ac-stage-frame {
          position: relative;
          aspect-ratio: 16 / 9;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: linear-gradient(145deg, #0b1a1a 0%, #0f2424 52%, #12302e 100%);
          contain: layout style paint;
        }
        .ac-stage-svg {
          display: block;
          width: 100%;
          height: auto;
        }
        .ac-anim-ease {
          transition: opacity 0.22s ease, transform 0.28s ease;
        }
        .ac-progress-track {
          margin-top: 8px;
          width: 100%;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          overflow: hidden;
        }
        .ac-progress-fill {
          height: 100%;
          width: 100%;
          transform: scaleX(0);
          transform-origin: left center;
          border-radius: 999px;
          background: linear-gradient(90deg, #2dd4bf 0%, #22c55e 100%);
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .ac-anim-ease {
            transition: none;
          }
        }
      `}</style>

      <div className="ac-stage-frame">
        <svg
          viewBox="0 0 960 540"
          role="img"
          aria-label="Simulasi animasi perbaikan AC 10 detik Artha Techno"
          className="ac-stage-svg"
        >
          <defs>
            <linearGradient id="acrBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0b1a1a" />
              <stop offset="55%" stopColor="#0e2524" />
              <stop offset="100%" stopColor="#12302e" />
            </linearGradient>
            <radialGradient id="acrGlow" cx="0.34" cy="0.24" r="0.65">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0b1a1a" stopOpacity="0" />
            </radialGradient>
            <clipPath id="acrClip">
              <rect x="0" y="0" width="960" height="540" rx="20" />
            </clipPath>
          </defs>

          <g clipPath="url(#acrClip)">
            <rect x="0" y="0" width="960" height="540" fill="url(#acrBg)" />
            <rect x="0" y="0" width="960" height="540" fill="url(#acrGlow)" />

            {/* Subtle ceiling & floor trim */}
            <rect x="0" y="0" width="960" height="34" fill="#081414" />
            <line
              x1="0"
              y1="34"
              x2="960"
              y2="34"
              stroke="rgba(45,212,191,0.18)"
              strokeWidth="1.5"
            />
            <rect x="0" y="458" width="960" height="82" fill="#081414" />
            <line
              x1="0"
              y1="458"
              x2="960"
              y2="458"
              stroke="rgba(45,212,191,0.2)"
              strokeWidth="2"
            />

            {/* Copper Pipe & Power Cable connecting Indoor -> MCB -> Outdoor */}
            <path
              ref={freonPipeRef}
              d="M468 142 H676 V196"
              fill="none"
              stroke="#e8944a"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M468 158 H654 V196"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* INDOOR SPLIT AC UNIT (Top Left) */}
            <g transform="translate(80, 66)">
              {/* Yellow Exclamation Alert (0 - 1.5s) */}
              <g transform="translate(184, -22)">
                <g
                  ref={warnRef}
                  className="ac-anim-ease"
                  style={{ transformOrigin: "0px 0px" }}
                >
                  <polygon
                    points="0,-16 15,12 -15,12"
                    fill="#facc15"
                    stroke="#0b1a1a"
                    strokeWidth="2"
                  />
                  <rect x="-2" y="-7" width="4" height="10" rx="2" fill="#0b1a1a" />
                  <circle cx="0" cy="7" r="2.2" fill="#0b1a1a" />
                </g>
              </g>

              {/* Drop Shadow */}
              <rect
                x="6"
                y="10"
                width="392"
                height="132"
                rx="14"
                fill="rgba(0,0,0,0.36)"
              />
              {/* Main White Body */}
              <rect
                x="0"
                y="6"
                width="388"
                height="130"
                rx="14"
                fill="#f1f5f9"
                stroke="#cbd5e1"
                strokeWidth="2"
              />

              {/* Internal Control Board & Green/Yellow/Red Terminals (Visible when cover opens) */}
              <rect x="20" y="20" width="232" height="70" rx="8" fill="#0f172a" />
              {/* Evaporator Fins Left */}
              <g stroke="#2dd4bf" strokeOpacity="0.45" strokeWidth="1.5">
                <line x1="32" y1="30" x2="178" y2="30" />
                <line x1="32" y1="42" x2="178" y2="42" />
                <line x1="32" y1="54" x2="178" y2="54" />
                <line x1="32" y1="66" x2="178" y2="66" />
                <line x1="32" y1="78" x2="178" y2="78" />
              </g>
              {/* Control PCB + Green, Yellow, Red Terminal Block */}
              <g transform="translate(188, 24)">
                <rect x="0" y="0" width="56" height="62" rx="6" fill="#1e293b" stroke="#475569" />
                <line x1="12" y1="14" x2="12" y2="54" stroke="#22c55e" strokeWidth="3.5" />
                <line x1="26" y1="14" x2="26" y2="54" stroke="#facc15" strokeWidth="3.5" />
                <line x1="40" y1="14" x2="40" y2="54" stroke="#ef4444" strokeWidth="3.5" />
                {/* Screw Terminals */}
                <circle cx="12" cy="24" r="5" fill="#22c55e" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="26" cy="24" r="5" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
                <circle
                  ref={terminalLooseRef}
                  cx="36"
                  cy="24"
                  r="5.5"
                  fill="#ef4444"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                {/* Fault / Fixed Status Indicator */}
                <circle
                  ref={faultDotRef}
                  cx="26"
                  cy="44"
                  r="6"
                  fill="#e8944a"
                  style={{ opacity: 0 }}
                />
              </g>

              {/* Right Display Panel */}
              <rect
                ref={displayBgRef}
                x="264"
                y="22"
                width="108"
                height="66"
                rx="10"
                fill="#0f172a"
                stroke="rgba(45,212,191,0.45)"
                strokeWidth="1.8"
              />
              <text
                ref={displayTextRef}
                x="318"
                y="60"
                textAnchor="middle"
                fill="#f87171"
                fontSize="12.5"
                fontWeight="700"
              >
                TIDAK DINGIN
              </text>

              {/* Removable Front Cover */}
              <g
                ref={coverRef}
                className="ac-anim-ease"
                style={{ transformOrigin: "50% 0%" }}
              >
                <rect
                  x="0"
                  y="6"
                  width="258"
                  height="92"
                  rx="14"
                  fill="#f8fafc"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                />
                <line
                  x1="18"
                  y1="80"
                  x2="244"
                  y2="80"
                  stroke="#2dd4bf"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>

              {/* Bottom Louver / Sirip Vent */}
              <rect x="20" y="106" width="348" height="20" rx="6" fill="#0f172a" />
              <rect x="28" y="113" width="332" height="6" rx="3" fill="#64748b" />

              {/* Blue Cold Air Particles (8.5 - 10s) */}
              <g ref={airFlowRef} style={{ opacity: 0 }}>
                <path
                  d="M66 138 Q56 164 66 188 M132 138 Q122 168 132 194 M198 138 Q188 164 198 188 M264 138 Q254 168 264 194 M324 138 Q314 164 324 188"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="96" cy="166" r="3" fill="#2dd4bf" />
                <circle cx="164" cy="182" r="3.5" fill="#38bdf8" />
                <circle cx="232" cy="164" r="3" fill="#2dd4bf" />
                <circle cx="298" cy="180" r="3.5" fill="#38bdf8" />
              </g>

              {/* Screwdriver tightening loose terminal (3 - 4.1s) */}
              <g transform="translate(230, 62)">
                <g
                  ref={screwdriverRef}
                  className="ac-anim-ease"
                  style={{ opacity: 0, transformOrigin: "0px 0px" }}
                >
                  <line
                    x1="0"
                    y1="-14"
                    x2="42"
                    y2="24"
                    stroke="#cbd5e1"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <rect
                    x="36"
                    y="16"
                    width="34"
                    height="14"
                    rx="5"
                    transform="rotate(42 36 16)"
                    fill="#e8944a"
                  />
                </g>
              </g>

              {/* Multimeter measuring terminal (4.05 - 5.05s) */}
              <g transform="translate(206, 94)">
                <g ref={multimeterRef} className="ac-anim-ease" style={{ opacity: 0 }}>
                  <rect
                    x="0"
                    y="0"
                    width="48"
                    height="64"
                    rx="8"
                    fill="#e8944a"
                    stroke="#0b1a1a"
                    strokeWidth="2"
                  />
                  <rect x="7" y="8" width="34" height="20" rx="4" fill="#0f172a" />
                  <circle cx="24" cy="44" r="9" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
                  <path
                    d="M14 0 L14 -38 M34 0 L22 -42"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
              </g>

              {/* "AC Normal" Checkmark Badge (8.75 - 10s) */}
              <g transform="translate(248, -24)">
                <g
                  ref={acNormalBadgeRef}
                  className="ac-anim-ease"
                  style={{ opacity: 0, transformOrigin: "64px 16px" }}
                >
                  <rect
                    x="0"
                    y="0"
                    width="134"
                    height="32"
                    rx="16"
                    fill="rgba(20, 83, 45, 0.94)"
                    stroke="#22c55e"
                    strokeWidth="1.8"
                  />
                  <circle cx="18" cy="16" r="9" fill="#22c55e" />
                  <path
                    d="M13.5 16.5 L16.8 19.5 L22.5 13"
                    fill="none"
                    stroke="#0b1a1a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <text
                    x="35"
                    y="20.5"
                    fill="#ffffff"
                    fontSize="12.5"
                    fontWeight="700"
                  >
                    AC Normal
                  </text>
                </g>
              </g>
            </g>

            {/* MCB BOX IN CENTER */}
            <g transform="translate(534, 92)">
              <rect
                x="0"
                y="0"
                width="64"
                height="90"
                rx="10"
                fill="#1e293b"
                stroke="rgba(45,212,191,0.45)"
                strokeWidth="1.8"
              />
              <text
                x="32"
                y="19"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="11"
                fontWeight="700"
              >
                MCB
              </text>
              <rect x="18" y="25" width="28" height="36" rx="5" fill="#0f172a" />
              <rect
                ref={mcbSwitchRef}
                x="22"
                y="44"
                width="20"
                height="13"
                rx="3"
                fill="#ef4444"
              />
              <text
                ref={mcbTextRef}
                x="32"
                y="78"
                textAnchor="middle"
                fill="#f87171"
                fontSize="11.5"
                fontWeight="700"
              >
                OFF
              </text>
            </g>

            {/* OUTDOOR UNIT (Right) */}
            <g transform="translate(646, 178)">
              <rect
                x="0"
                y="0"
                width="254"
                height="186"
                rx="16"
                fill="#cbd5e1"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <circle
                cx="98"
                cy="93"
                r="62"
                fill="#0f172a"
                stroke="#475569"
                strokeWidth="4"
              />
              {/* Spinning Fan Group (outer translate, inner rotation) */}
              <g transform="translate(98, 93)">
                <g ref={outdoorFanRef} style={{ transformOrigin: "0px 0px" }}>
                  <path
                    d="M0,-46 L12,-11 L46,0 L11,12 L0,46 L-12,11 L-46,0 L-11,-12 Z"
                    fill="#2dd4bf"
                    fillOpacity="0.88"
                  />
                  <circle cx="0" cy="0" r="10" fill="#1e293b" />
                </g>
              </g>
              {/* Outdoor POWER Panel */}
              <rect x="180" y="28" width="54" height="130" rx="10" fill="#1e293b" />
              <circle ref={outdoorPowerDotRef} cx="207" cy="64" r="8" fill="#ef4444" />
              <text
                x="207"
                y="96"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontWeight="700"
              >
                POWER
              </text>
              <text
                ref={outdoorPowerTextRef}
                x="207"
                y="114"
                textAnchor="middle"
                fill="#f87171"
                fontSize="12"
                fontWeight="700"
              >
                OFF
              </text>

              {/* Manifold Gauge Connected to Outdoor Pipe (5 - 7s) */}
              <g transform="translate(-44, 52)">
                <g ref={manifoldRef} className="ac-anim-ease" style={{ opacity: 0 }}>
                  <path
                    d="M36 0 H64 V-32"
                    fill="none"
                    stroke="#2dd4bf"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="18"
                    cy="0"
                    r="26"
                    fill="#0f172a"
                    stroke="#2dd4bf"
                    strokeWidth="3"
                  />
                  {/* Red & Green Gauge Arcs */}
                  <path
                    d="M4 10 A 18 18 0 0 1 16 -16"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M18 -16 A 18 18 0 0 1 34 6"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Animated Gauge Needle */}
                  <g transform="translate(18, 0)">
                    <g ref={gaugeNeedleRef} style={{ transformOrigin: "0px 0px" }}>
                      <line
                        x1="0"
                        y1="3"
                        x2="0"
                        y2="-15"
                        stroke="#e8944a"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    </g>
                    <circle cx="0" cy="0" r="4" fill="#f8fafc" />
                  </g>
                </g>
              </g>
            </g>

            {/* TECHNICIAN (Yellow Helmet, Safety Goggles, Dark Blue Uniform) */}
            <g transform="translate(364, 214)">
              <g ref={techGroupRef}>
                {/* Legs */}
                <rect x="-42" y="198" width="32" height="104" rx="11" fill="#0f172a" />
                <rect x="10" y="198" width="32" height="104" rx="11" fill="#0f172a" />
                <rect x="-48" y="290" width="42" height="16" rx="7" fill="#1e293b" />
                <rect x="6" y="290" width="42" height="16" rx="7" fill="#1e293b" />

                {/* Dark Blue Uniform Torso */}
                <path
                  d="M-56 54 Q0 36 56 54 L66 206 L-66 206 Z"
                  fill="#163d66"
                  stroke="rgba(45,212,191,0.28)"
                  strokeWidth="1.5"
                />
                <rect x="18" y="84" width="22" height="13" rx="4" fill="#2dd4bf" opacity="0.85" />

                {/* Arms */}
                <path
                  d="M-48 66 Q-74 96 -46 122"
                  fill="none"
                  stroke="#123254"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <circle cx="-44" cy="124" r="9" fill="#d8a986" />

                <path
                  d="M48 66 Q80 54 90 12"
                  fill="none"
                  stroke="#123254"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <circle cx="90" cy="10" r="9" fill="#d8a986" />

                {/* Head + Safety Goggles + Yellow Helmet */}
                <rect x="-10" y="24" width="20" height="20" rx="6" fill="#c99672" />
                <circle cx="0" cy="10" r="24" fill="#d8a986" />
                <rect
                  x="-20"
                  y="2"
                  width="18"
                  height="11"
                  rx="4"
                  fill="rgba(45,212,191,0.38)"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <rect
                  x="2"
                  y="2"
                  width="18"
                  height="11"
                  rx="4"
                  fill="rgba(45,212,191,0.38)"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <line x1="-2" y1="7" x2="2" y2="7" stroke="#0f172a" strokeWidth="2" />
                <path
                  d="M-7 21 Q0 27 7 21"
                  fill="none"
                  stroke="#7c4d30"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* Yellow Helmet */}
                <path d="M-29 2 Q-28 -30 0 -30 Q28 -30 29 2 Z" fill="#facc15" />
                <rect x="-33" y="-2" width="66" height="8" rx="4" fill="#eab308" />
                <rect x="-11" y="-22" width="22" height="12" rx="4" fill="#1e293b" />
                <circle cx="0" cy="-16" r="4" fill="#fef08a" />
              </g>
            </g>
          </g>
        </svg>
      </div>

      {/* Synced 3 Info Cards */}
      <div className="workshop-telemetry">
        <div className="telemetry-card">
          <span className="telemetry-label">Workshop Perbaikan AC</span>
          <strong className="telemetry-value">{currentPhase.stepText}</strong>
        </div>
        <div className="telemetry-card">
          <span className="telemetry-label">Unit Outdoor &amp; Kelistrikan</span>
          <strong className="telemetry-value">{currentPhase.statusText}</strong>
        </div>
        <div className="telemetry-card">
          <span className="telemetry-label">Status Simulasi</span>
          <strong className="telemetry-value">Animasi Eksekusi • 10 Detik</strong>
          <div className="ac-progress-track" aria-hidden="true">
            <div ref={progressRef} className="ac-progress-fill" />
          </div>
        </div>
      </div>
    </div>
  );
}
