"use client";

import { useEffect, useRef, useState } from "react";

interface AcInstallPhaseInfo {
  stepText: string;
  statusText: string;
}

const PHASES: AcInstallPhaseInfo[] = [
  {
    stepText: "1. Ukur & Tandai Posisi",
    statusText: "MCB OFF • Penandaan Dinding",
  },
  {
    stepText: "2. Pasang Bracket & Unit Indoor",
    statusText: "MCB OFF • Bracket & Indoor Terpasang",
  },
  {
    stepText: "3. Tarik Pipa, Kabel & Drain",
    statusText: "MCB OFF • Jalur Tembus Dinding",
  },
  {
    stepText: "4. Pasang Unit Outdoor",
    statusText: "MCB OFF • Pipa Tembaga Terhubung",
  },
  {
    stepText: "5. Vakum & Tes Kebocoran",
    statusText: "Vakum Selesai • Tidak Bocor",
  },
  {
    stepText: "6. Uji Coba Pendinginan",
    statusText: "MCB ON • Kompresor Jalan",
  },
];

function getPhaseIndex(sec: number): number {
  if (sec < 1.5) return 0;
  if (sec < 3.0) return 1;
  if (sec < 5.0) return 2;
  if (sec < 6.5) return 3;
  if (sec < 8.0) return 4;
  return 5;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function AcInstallWorkshopTab() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  // SVG animated refs (each sits on an inner <g> with zero SVG transform attribute)
  const guideOutlineRef = useRef<SVGRectElement>(null);
  const waterpassRef = useRef<SVGGElement>(null);
  const bracketRef = useRef<SVGGElement>(null);
  const drillRef = useRef<SVGGElement>(null);
  const indoorUnitRef = useRef<SVGGElement>(null);
  const clickBadgeRef = useRef<SVGGElement>(null);
  const indoorTempRef = useRef<SVGTextElement>(null);

  const copperPipeDrawRef = useRef<SVGPathElement>(null);
  const cableDrawRef = useRef<SVGPathElement>(null);
  const drainDrawRef = useRef<SVGPathElement>(null);

  const outdoorUnitRef = useRef<SVGGElement>(null);
  const wrenchRef = useRef<SVGGElement>(null);
  const vacuumPumpRef = useRef<SVGGElement>(null);
  const vacuumNeedleRef = useRef<SVGGElement>(null);
  const leakOkBadgeRef = useRef<SVGGElement>(null);

  const mcbSwitchRef = useRef<SVGRectElement>(null);
  const mcbTextRef = useRef<SVGTextElement>(null);
  const outdoorPowerDotRef = useRef<SVGCircleElement>(null);
  const outdoorPowerTextRef = useRef<SVGTextElement>(null);
  const outdoorFanRef = useRef<SVGGElement>(null);

  const airFlowRef = useRef<SVGGElement>(null);
  const installDoneBadgeRef = useRef<SVGGElement>(null);
  const techGroupRef = useRef<SVGGElement>(null);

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
    let elapsedMs = reducedMotion ? 9400 : 0;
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

      // Technician glides horizontally from indoor wall work (0-3.5s) to outdoor work (5-8s)
      if (techGroupRef.current) {
        const moveOut =
          sec < 4.5
            ? 0
            : sec < 5.35
              ? clamp01((sec - 4.5) / 0.85) * 268
              : sec < 7.8
                ? 268
                : sec < 8.6
                  ? (1 - clamp01((sec - 7.8) / 0.75)) * 268
                  : 0;
        const bob =
          (sec >= 4.5 && sec < 5.35) || (sec >= 7.8 && sec < 8.6)
            ? Math.sin(sec * 16) * 2.5
            : 0;
        techGroupRef.current.style.transform = `translate3d(${moveOut}px, ${bob}px, 0)`;
      }

      // 0 - 1.5s: Waterpass & dashed teal guide
      if (guideOutlineRef.current) {
        const glowOpacity = sec < 1.5 ? 0.95 : sec < 2.3 ? 0.4 : 0.14;
        guideOutlineRef.current.style.opacity = `${glowOpacity}`;
      }
      if (waterpassRef.current) {
        const active = sec < 1.5;
        waterpassRef.current.style.opacity = active ? "1" : "0";
        waterpassRef.current.style.transform = active
          ? "translateY(0px)"
          : "translateY(-8px)";
      }

      // 1.5 - 3s: Bracket + Drill + Indoor AC hang & "Klik!" lock
      if (bracketRef.current) {
        bracketRef.current.style.opacity = sec >= 1.55 ? "1" : "0";
      }
      if (drillRef.current) {
        const active = sec >= 1.55 && sec < 2.25;
        const buzz = active ? Math.sin(sec * 36) * 2 : 0;
        drillRef.current.style.opacity = active ? "1" : "0";
        drillRef.current.style.transform = `translateX(${buzz}px)`;
      }
      if (indoorUnitRef.current) {
        if (sec < 2.25) {
          indoorUnitRef.current.style.opacity = "0";
          indoorUnitRef.current.style.transform = "translateY(-30px)";
        } else {
          const dropP = clamp01((sec - 2.25) / 0.45);
          const eased = 1 - Math.pow(1 - dropP, 3);
          indoorUnitRef.current.style.opacity = "1";
          indoorUnitRef.current.style.transform = `translateY(${(1 - eased) * -30}px)`;
        }
      }
      if (clickBadgeRef.current) {
        const showClick = sec >= 2.7 && sec < 3.45;
        clickBadgeRef.current.style.opacity = showClick ? "1" : "0";
        clickBadgeRef.current.style.transform = showClick
          ? "scale(1)"
          : "scale(0.85)";
      }

      // 3 - 5s: Copper pipe, power cable, and drain hose draw through dividing wall
      const pipeDrawP = sec < 3.0 ? 0 : clamp01((sec - 3.0) / 1.75);
      if (copperPipeDrawRef.current) {
        copperPipeDrawRef.current.style.strokeDashoffset = `${420 * (1 - pipeDrawP)}`;
      }
      if (cableDrawRef.current) {
        const cableP = sec < 3.25 ? 0 : clamp01((sec - 3.25) / 1.55);
        cableDrawRef.current.style.strokeDashoffset = `${420 * (1 - cableP)}`;
      }
      if (drainDrawRef.current) {
        const drainP = sec < 3.4 ? 0 : clamp01((sec - 3.4) / 1.45);
        drainDrawRef.current.style.strokeDashoffset = `${320 * (1 - drainP)}`;
      }

      // 5 - 6.5s: Outdoor unit lands on stand + wrench tightens flare nut
      if (outdoorUnitRef.current) {
        if (sec < 5.0) {
          outdoorUnitRef.current.style.opacity = "0";
          outdoorUnitRef.current.style.transform = "translateY(-28px)";
        } else {
          const dropP = clamp01((sec - 5.0) / 0.55);
          const eased = 1 - Math.pow(1 - dropP, 3);
          outdoorUnitRef.current.style.opacity = "1";
          outdoorUnitRef.current.style.transform = `translateY(${(1 - eased) * -28}px)`;
        }
      }
      if (wrenchRef.current) {
        const active = sec >= 5.55 && sec < 6.45;
        const turn = active ? Math.sin(sec * 18) * 18 : 0;
        wrenchRef.current.style.opacity = active ? "1" : "0";
        wrenchRef.current.style.transform = `rotate(${turn}deg)`;
      }

      // 6.5 - 8s: Vacuum pump connected, needle drops to vacuum, "Tes Kebocoran OK"
      if (vacuumPumpRef.current) {
        const active = sec >= 6.5 && sec < 8.15;
        vacuumPumpRef.current.style.opacity = active ? "1" : "0";
      }
      if (vacuumNeedleRef.current) {
        const vacP = clamp01((sec - 6.65) / 0.95);
        const angle = 42 - vacP * 86;
        vacuumNeedleRef.current.style.transform = `rotate(${angle}deg)`;
      }
      if (leakOkBadgeRef.current) {
        const showOk = sec >= 7.35 && sec < 8.5;
        leakOkBadgeRef.current.style.opacity = showOk ? "1" : "0";
        leakOkBadgeRef.current.style.transform = showOk
          ? "scale(1)"
          : "scale(0.86)";
      }

      // 8 - 9s: MCB flips ON, outdoor POWER turns green, outdoor fan spins
      const powerOn = sec >= 8.0;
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
      if (outdoorFanRef.current) {
        if (powerOn && !reducedMotion) {
          fanAngle = (fanAngle + deltaSec * 440) % 360;
        } else if (!powerOn) {
          fanAngle = 0;
        }
        outdoorFanRef.current.style.transform = `rotate(${fanAngle}deg)`;
      }

      // 9 - 10s: Cool blue airflow, temp drops to 24°C, "Instalasi Selesai"
      if (indoorTempRef.current) {
        if (sec < 8.0) {
          indoorTempRef.current.textContent = "--°C";
          indoorTempRef.current.setAttribute("fill", "#94a3b8");
        } else if (sec < 9.0) {
          indoorTempRef.current.textContent = "30°C";
          indoorTempRef.current.setAttribute("fill", "#e8944a");
        } else {
          const coolP = clamp01((sec - 9.0) / 0.7);
          const temp = Math.round(30 - coolP * 6);
          indoorTempRef.current.textContent = `${temp}°C`;
          indoorTempRef.current.setAttribute("fill", "#2dd4bf");
        }
      }

      const coolingActive = sec >= 9.0;
      if (airFlowRef.current) {
        const streamY = coolingActive ? ((sec - 9.0) * 36) % 16 : 0;
        airFlowRef.current.style.opacity = coolingActive ? "1" : "0";
        airFlowRef.current.style.transform = `translateY(${streamY}px)`;
      }

      if (installDoneBadgeRef.current) {
        const showDone = sec >= 9.15;
        installDoneBadgeRef.current.style.opacity = showDone ? "1" : "0";
        installDoneBadgeRef.current.style.transform = showDone
          ? "scale(1)"
          : "scale(0.86)";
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
    <div ref={rootRef} className="aci-tab-shell">
      <style>{`
        .aci-tab-shell {
          font-family: "Poppins", "Inter", var(--font-body), sans-serif;
        }
        .aci-stage-frame {
          position: relative;
          aspect-ratio: 16 / 9;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: linear-gradient(145deg, #0b1a1a 0%, #0f2424 52%, #12302e 100%);
          contain: layout style paint;
        }
        .aci-stage-svg {
          display: block;
          width: 100%;
          height: auto;
        }
        .aci-ease {
          transition: opacity 0.22s ease, transform 0.26s ease;
        }
        .aci-progress-track {
          margin-top: 8px;
          width: 100%;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          overflow: hidden;
        }
        .aci-progress-fill {
          height: 100%;
          width: 100%;
          transform: scaleX(0);
          transform-origin: left center;
          border-radius: 999px;
          background: linear-gradient(90deg, #2dd4bf 0%, #22c55e 100%);
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .aci-ease {
            transition: none;
          }
        }
      `}</style>

      <div className="aci-stage-frame">
        <svg
          viewBox="0 0 960 540"
          role="img"
          aria-label="Simulasi animasi pemasangan unit AC baru 10 detik Artha Techno"
          className="aci-stage-svg"
        >
          <defs>
            <linearGradient id="aciBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0b1a1a" />
              <stop offset="55%" stopColor="#0e2524" />
              <stop offset="100%" stopColor="#12302e" />
            </linearGradient>
            <linearGradient id="aciOutdoorBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#091616" />
              <stop offset="100%" stopColor="#0f2827" />
            </linearGradient>
            <clipPath id="aciClip">
              <rect x="0" y="0" width="960" height="540" rx="20" />
            </clipPath>
          </defs>

          <g clipPath="url(#aciClip)">
            {/* Left Zone: Indoor Room */}
            <rect x="0" y="0" width="484" height="540" fill="url(#aciBg)" />
            {/* Right Zone: Outdoor Area */}
            <rect x="504" y="0" width="456" height="540" fill="url(#aciOutdoorBg)" />

            {/* Ceiling & Floor */}
            <rect x="0" y="0" width="960" height="32" fill="#081414" />
            <rect x="0" y="458" width="960" height="82" fill="#071212" />
            <line
              x1="0"
              y1="458"
              x2="960"
              y2="458"
              stroke="rgba(45,212,191,0.22)"
              strokeWidth="2"
            />

            {/* Dividing Wall Between Indoor Room & Outdoor Area */}
            <rect
              x="478"
              y="32"
              width="28"
              height="426"
              fill="#172c2b"
              stroke="rgba(45,212,191,0.28)"
              strokeWidth="1.5"
            />
            {/* Wall Pipe Penetration Sleeve */}
            <rect x="476" y="138" width="32" height="34" rx="4" fill="#0f172a" />

            {/* Zone Markers */}
            <text
              x="36"
              y="56"
              fill="rgba(45,212,191,0.55)"
              fontSize="11"
              fontWeight="700"
              letterSpacing="1.2"
            >
              RUANG INDOOR
            </text>
            <text
              x="530"
              y="56"
              fill="rgba(232,148,74,0.65)"
              fontSize="11"
              fontWeight="700"
              letterSpacing="1.2"
            >
              AREA OUTDOOR
            </text>

            {/* INDOOR MOUNTING ZONE (Left Wall) */}
            <g transform="translate(82, 74)">
              {/* Dashed Teal Position Guide (0 - 1.5s) */}
              <rect
                ref={guideOutlineRef}
                x="0"
                y="0"
                width="350"
                height="112"
                rx="14"
                fill="rgba(45,212,191,0.06)"
                stroke="#2dd4bf"
                strokeWidth="2.5"
                strokeDasharray="10 6"
              />

              {/* Wall Bracket with Bolts (1.5s+) */}
              <g ref={bracketRef} className="aci-ease" style={{ opacity: 0 }}>
                <rect
                  x="26"
                  y="24"
                  width="298"
                  height="64"
                  rx="6"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="4"
                />
                <line x1="60" y1="24" x2="60" y2="88" stroke="#94a3b8" strokeWidth="4" />
                <line x1="175" y1="24" x2="175" y2="88" stroke="#94a3b8" strokeWidth="4" />
                <line x1="290" y1="24" x2="290" y2="88" stroke="#94a3b8" strokeWidth="4" />
                {/* Bolts */}
                <circle cx="42" cy="36" r="4" fill="#2dd4bf" />
                <circle cx="308" cy="36" r="4" fill="#2dd4bf" />
                <circle cx="42" cy="76" r="4" fill="#2dd4bf" />
                <circle cx="308" cy="76" r="4" fill="#2dd4bf" />
              </g>

              {/* Waterpass Spirit Level (0 - 1.5s) */}
              <g transform="translate(100, 12)">
                <g ref={waterpassRef} className="aci-ease">
                  <rect
                    x="0"
                    y="0"
                    width="150"
                    height="22"
                    rx="6"
                    fill="#e8944a"
                    stroke="#0b1a1a"
                    strokeWidth="2"
                  />
                  <rect x="52" y="4" width="46" height="14" rx="4" fill="#0f172a" />
                  <rect x="68" y="6" width="14" height="10" rx="4" fill="#2dd4bf" />
                  <line x1="64" y1="4" x2="64" y2="18" stroke="#94a3b8" strokeWidth="1" />
                  <line x1="86" y1="4" x2="86" y2="18" stroke="#94a3b8" strokeWidth="1" />
                </g>
              </g>

              {/* Drill Securing Bracket (1.55 - 2.25s) */}
              <g transform="translate(274, 48)">
                <g ref={drillRef} className="aci-ease" style={{ opacity: 0 }}>
                  <rect x="14" y="0" width="54" height="22" rx="6" fill="#2dd4bf" />
                  <rect x="28" y="20" width="14" height="24" rx="4" fill="#1e293b" />
                  <line
                    x1="-12"
                    y1="11"
                    x2="14"
                    y2="11"
                    stroke="#cbd5e1"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </g>
              </g>

              {/* Split Indoor AC Unit (Mounted at 2.25s+) */}
              <g ref={indoorUnitRef} style={{ opacity: 0 }}>
                <rect
                  x="6"
                  y="6"
                  width="350"
                  height="112"
                  rx="14"
                  fill="rgba(0,0,0,0.36)"
                />
                <rect
                  x="0"
                  y="0"
                  width="350"
                  height="110"
                  rx="14"
                  fill="#f8fafc"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                />
                <line
                  x1="18"
                  y1="72"
                  x2="256"
                  y2="72"
                  stroke="#2dd4bf"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Bottom Louver */}
                <rect x="20" y="86" width="310" height="14" rx="5" fill="#0f172a" />
                <rect x="26" y="90" width="298" height="5" rx="2.5" fill="#64748b" />
                {/* Display */}
                <rect x="268" y="20" width="64" height="44" rx="8" fill="#0f172a" />
                <text
                  ref={indoorTempRef}
                  x="300"
                  y="47"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="14"
                  fontWeight="700"
                >
                  --°C
                </text>
              </g>

              {/* "Klik!" Lock Indicator (2.7 - 3.45s) */}
              <g transform="translate(274, -22)">
                <g
                  ref={clickBadgeRef}
                  className="aci-ease"
                  style={{ opacity: 0, transformOrigin: "32px 14px" }}
                >
                  <rect
                    x="0"
                    y="0"
                    width="64"
                    height="26"
                    rx="13"
                    fill="#2dd4bf"
                  />
                  <text
                    x="32"
                    y="17"
                    textAnchor="middle"
                    fill="#0b1a1a"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Klik!
                  </text>
                </g>
              </g>

              {/* Cool Blue Airflow Particles (9 - 10s) */}
              <g ref={airFlowRef} style={{ opacity: 0 }}>
                <path
                  d="M58 118 Q48 142 58 164 M120 118 Q110 144 120 168 M182 118 Q172 142 182 164 M244 118 Q234 144 244 168 M298 118 Q288 142 298 164"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="90" cy="144" r="3" fill="#2dd4bf" />
                <circle cx="152" cy="154" r="3.5" fill="#38bdf8" />
                <circle cx="214" cy="142" r="3" fill="#2dd4bf" />
              </g>

              {/* "Instalasi Selesai" Badge (9.15 - 10s) */}
              <g transform="translate(96, -24)">
                <g
                  ref={installDoneBadgeRef}
                  className="aci-ease"
                  style={{ opacity: 0, transformOrigin: "80px 16px" }}
                >
                  <rect
                    x="0"
                    y="0"
                    width="162"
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
                    Instalasi Selesai
                  </text>
                </g>
              </g>
            </g>

            {/* ANIMATED PIPES, CABLE & DRAIN THROUGH DIVIDING WALL (3 - 5s) */}
            {/* Insulated Copper Pipe (#e8944a) */}
            <path
              ref={copperPipeDrawRef}
              d="M432 146 H702 V210"
              fill="none"
              stroke="#e8944a"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="420"
              strokeDashoffset="420"
            />
            {/* Power Cable (#2dd4bf / orange-teal accent) */}
            <path
              ref={cableDrawRef}
              d="M432 159 H686 V210"
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="420"
              strokeDashoffset="420"
            />
            {/* Drain Hose */}
            <path
              ref={drainDrawRef}
              d="M432 170 H526 V422"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="320"
              strokeDashoffset="320"
            />

            {/* MCB BOX NEAR DIVIDING WALL */}
            <g transform="translate(524, 72)">
              <rect
                x="0"
                y="0"
                width="62"
                height="86"
                rx="10"
                fill="#1e293b"
                stroke="rgba(45,212,191,0.45)"
                strokeWidth="1.8"
              />
              <text
                x="31"
                y="18"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10.5"
                fontWeight="700"
              >
                MCB
              </text>
              <rect x="17" y="24" width="28" height="34" rx="5" fill="#0f172a" />
              <rect
                ref={mcbSwitchRef}
                x="21"
                y="44"
                width="20"
                height="12"
                rx="3"
                fill="#ef4444"
              />
              <text
                ref={mcbTextRef}
                x="31"
                y="75"
                textAnchor="middle"
                fill="#f87171"
                fontSize="11"
                fontWeight="700"
              >
                OFF
              </text>
            </g>

            {/* OUTDOOR MOUNTING STAND / DUDUKAN */}
            <g transform="translate(652, 368)">
              <path
                d="M12 0 H248 M28 0 V58 M232 0 V58 M28 32 H232"
                fill="none"
                stroke="#64748b"
                strokeWidth="8"
                strokeLinecap="round"
              />
            </g>

            {/* OUTDOOR AC UNIT (Lands on stand at 5.0s+) */}
            <g transform="translate(660, 192)">
              <g ref={outdoorUnitRef} style={{ opacity: 0 }}>
                <rect
                  x="0"
                  y="0"
                  width="246"
                  height="176"
                  rx="16"
                  fill="#cbd5e1"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                <circle
                  cx="94"
                  cy="88"
                  r="60"
                  fill="#0f172a"
                  stroke="#475569"
                  strokeWidth="4"
                />
                <g transform="translate(94, 88)">
                  <g ref={outdoorFanRef} style={{ transformOrigin: "0px 0px" }}>
                    <path
                      d="M0,-44 L12,-11 L44,0 L11,12 L0,44 L-12,11 L-44,0 L-11,-12 Z"
                      fill="#2dd4bf"
                      fillOpacity="0.88"
                    />
                    <circle cx="0" cy="0" r="10" fill="#1e293b" />
                  </g>
                </g>
                <rect x="174" y="26" width="52" height="124" rx="10" fill="#1e293b" />
                <circle ref={outdoorPowerDotRef} cx="200" cy="60" r="8" fill="#ef4444" />
                <text
                  x="200"
                  y="90"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontWeight="700"
                >
                  POWER
                </text>
                <text
                  ref={outdoorPowerTextRef}
                  x="200"
                  y="108"
                  textAnchor="middle"
                  fill="#f87171"
                  fontSize="12"
                  fontWeight="700"
                >
                  OFF
                </text>
              </g>

              {/* Wrench tightening flare nut (5.55 - 6.45s) */}
              <g transform="translate(26, 20)">
                <g
                  ref={wrenchRef}
                  className="aci-ease"
                  style={{ opacity: 0, transformOrigin: "0px 0px" }}
                >
                  <path
                    d="M-6 -6 L34 20"
                    stroke="#e2e8f0"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="-8"
                    cy="-8"
                    r="10"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="5"
                  />
                </g>
              </g>

              {/* Vacuum Pump + Gauge + "Tes Kebocoran OK" (6.5 - 8.15s) */}
              <g transform="translate(-88, 128)">
                <g ref={vacuumPumpRef} className="aci-ease" style={{ opacity: 0 }}>
                  {/* Hose to outdoor service valve */}
                  <path
                    d="M36 4 V-82 H96"
                    fill="none"
                    stroke="#2dd4bf"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Vacuum Pump Body */}
                  <rect
                    x="0"
                    y="4"
                    width="64"
                    height="44"
                    rx="8"
                    fill="#163d66"
                    stroke="#2dd4bf"
                    strokeWidth="1.8"
                  />
                  <rect x="8" y="-6" width="24" height="10" rx="3" fill="#e8944a" />
                  {/* Vacuum Gauge */}
                  <circle
                    cx="46"
                    cy="-24"
                    r="20"
                    fill="#0f172a"
                    stroke="#2dd4bf"
                    strokeWidth="2.5"
                  />
                  <g transform="translate(46, -24)">
                    <g ref={vacuumNeedleRef} style={{ transformOrigin: "0px 0px" }}>
                      <line
                        x1="0"
                        y1="2"
                        x2="0"
                        y2="-13"
                        stroke="#22c55e"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </g>
                    <circle cx="0" cy="0" r="3" fill="#f8fafc" />
                  </g>
                </g>
              </g>

              {/* "Tes Kebocoran OK" Badge */}
              <g transform="translate(18, -32)">
                <g
                  ref={leakOkBadgeRef}
                  className="aci-ease"
                  style={{ opacity: 0, transformOrigin: "82px 15px" }}
                >
                  <rect
                    x="0"
                    y="0"
                    width="166"
                    height="30"
                    rx="15"
                    fill="rgba(20, 83, 45, 0.94)"
                    stroke="#22c55e"
                    strokeWidth="1.8"
                  />
                  <circle cx="17" cy="15" r="8.5" fill="#22c55e" />
                  <path
                    d="M12.5 15.5 L15.8 18.5 L21 12"
                    fill="none"
                    stroke="#0b1a1a"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <text
                    x="33"
                    y="19.5"
                    fill="#ffffff"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Tes Kebocoran OK
                  </text>
                </g>
              </g>
            </g>

            {/* TECHNICIAN (Moves smoothly from Indoor Left to Outdoor Right) */}
            <g transform="translate(300, 224)">
              <g ref={techGroupRef}>
                <rect x="-40" y="190" width="30" height="102" rx="11" fill="#0f172a" />
                <rect x="10" y="190" width="30" height="102" rx="11" fill="#0f172a" />
                <rect x="-46" y="280" width="40" height="15" rx="7" fill="#1e293b" />
                <rect x="6" y="280" width="40" height="15" rx="7" fill="#1e293b" />

                <path
                  d="M-54 54 Q0 36 54 54 L64 198 L-64 198 Z"
                  fill="#163d66"
                  stroke="rgba(45,212,191,0.28)"
                  strokeWidth="1.5"
                />
                <rect x="16" y="84" width="22" height="13" rx="4" fill="#2dd4bf" opacity="0.85" />

                <path
                  d="M-46 66 Q-72 96 -46 122"
                  fill="none"
                  stroke="#123254"
                  strokeWidth="19"
                  strokeLinecap="round"
                />
                <circle cx="-44" cy="124" r="9" fill="#d8a986" />

                <path
                  d="M46 66 Q76 48 84 10"
                  fill="none"
                  stroke="#123254"
                  strokeWidth="19"
                  strokeLinecap="round"
                />
                <circle cx="84" cy="8" r="9" fill="#d8a986" />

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
          <span className="telemetry-label">Workshop Pemasangan AC</span>
          <strong className="telemetry-value">{currentPhase.stepText}</strong>
        </div>
        <div className="telemetry-card">
          <span className="telemetry-label">Unit Outdoor &amp; Pipa</span>
          <strong className="telemetry-value">{currentPhase.statusText}</strong>
        </div>
        <div className="telemetry-card">
          <span className="telemetry-label">Status Simulasi</span>
          <strong className="telemetry-value">Animasi Eksekusi • 10 Detik</strong>
          <div className="aci-progress-track" aria-hidden="true">
            <div ref={progressRef} className="aci-progress-fill" />
          </div>
        </div>
      </div>
    </div>
  );
}
