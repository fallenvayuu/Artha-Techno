"use client";

import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type StationMode = "laptop-pc" | "cctv" | "printer" | "ac";

const MODE_LABELS: { id: StationMode; label: string }[] = [
  { id: "laptop-pc", label: "Laptop & PC" },
  { id: "cctv", label: "Pemasangan CCTV" },
  { id: "printer", label: "Perbaikan Printer" },
  { id: "ac", label: "Pemasangan AC" },
];

export function LiveTechnicianScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<StationMode>("laptop-pc");
  const [acScene, setAcScene] = useState(0);
  const [lpScene, setLpScene] = useState(0);
  const [cctvScene, setCctvScene] = useState(0);
  const [prScene, setPrScene] = useState(0);

  // Run section entrance only once on initial mount, never on tab click
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const isLowPower =
      window.innerWidth <= 900 ||
      window.matchMedia("(pointer: coarse)").matches;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        root,
        isLowPower ? { y: 24, opacity: 0 } : { y: 40, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: isLowPower ? 0.55 : 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: root,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let observer: IntersectionObserver | null = null;
    const activeAnims: gsap.core.Animation[] = [];

    const ctx = gsap.context(() => {
      // Shared rotating fans (Laptop, PC, AC outdoor condenser)
      if (root.querySelector("[data-fan-spin]")) {
        activeAnims.push(
          gsap.to("[data-fan-spin]", {
            rotation: 360,
            duration: 1.4,
            repeat: -1,
            ease: "none",
            transformOrigin: "50% 50%",
          })
        );
      }

      if (root.querySelector("[data-fan-spin-slow]")) {
        activeAnims.push(
          gsap.to("[data-fan-spin-slow]", {
            rotation: 360,
            duration: 2.2,
            repeat: -1,
            ease: "none",
            transformOrigin: "50% 50%",
          })
        );
      }

      // Technician subtle breathing & focused head movement
      if (root.querySelector("[data-tech-torso]")) {
        activeAnims.push(
          gsap.to("[data-tech-torso]", {
            y: -2.5,
            duration: 2.1,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        );
      }

      if (root.querySelector("[data-tech-head]")) {
        activeAnims.push(
          gsap.to("[data-tech-head]", {
            rotation: -3,
            y: 1.5,
            duration: 2.6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            transformOrigin: "50% 80%",
          })
        );
      }

      // Laptop & PC 10-second 3-scene repair workshop storyboard
      const lpCamera = root.querySelector<HTMLElement>("[data-lp-camera]");
      if (lpCamera) {
        const lpTl = gsap.timeline({ repeat: -1 });
        activeAnims.push(lpTl);

        // Initial states at t=0
        lpTl
          .call(() => setLpScene(0), [], 0)
          .set("[data-lp-camera]", { x: 0, y: 0, scale: 1, transformOrigin: "50% 45%" }, 0)
          .set("[data-lp-power-glow]", { opacity: 0.2 }, 0)
          .set("[data-lp-battery]", { opacity: 1, x: 0, y: 0, scale: 1 }, 0)
          .set("[data-lp-kb-old]", { opacity: 1, x: 0, y: 0, scale: 1 }, 0)
          .set("[data-lp-kb-new]", { opacity: 0, x: 0, y: -56, scale: 0.96 }, 0)
          .set("[data-lp-ram-new]", { opacity: 1, x: 0, y: -38 }, 0)
          .set("[data-lp-fan-dust]", { opacity: 0.9, x: 0, y: 0, scale: 1 }, 0)
          .set("[data-lp-pc-brush]", { opacity: 0, x: 0, rotation: 0 }, 0)
          .set("[data-lp-pc-fan-blades]", { rotation: 0, transformOrigin: "50% 50%" }, 0)
          .set("[data-lp-thumbsup]", { opacity: 0, scale: 0.6 }, 0)

          // Slow camera zoom-in across Scenes 1-2 (0 - 6.8s)
          .to(
            "[data-lp-camera]",
            {
              scale: 1.06,
              duration: 6.8,
              ease: "none",
              transformOrigin: "45% 45%",
            },
            0
          )

          // SCENE 1 (0 - 3s): Show power cable unplugged & battery removed while explaining
          .to(
            "[data-lp-power-glow]",
            { opacity: 0.95, duration: 0.45, repeat: 3, yoyo: true },
            0.25
          )
          .to(
            "[data-lp-battery]",
            { y: -16, duration: 0.55, repeat: 1, yoyo: true, ease: "power2.out" },
            0.5
          )
          .to(
            "[data-lp-explain-arm]",
            {
              rotation: -14,
              duration: 0.5,
              repeat: 3,
              yoyo: true,
              ease: "sine.inOut",
              transformOrigin: "15% 80%",
            },
            0.35
          )

          // SCENE 2 (3 - 7s): Remove faulty laptop keyboard & install new keyboard
          .call(() => setLpScene(1), [], 3.0)
          .to(
            "[data-lp-kb-old]",
            { y: -42, duration: 0.7, ease: "power2.out" },
            3.1
          )
          .to(
            "[data-lp-kb-old]",
            { x: -165, y: -20, scale: 0.68, opacity: 0.78, duration: 0.85, ease: "power2.inOut" },
            3.85
          )
          .set("[data-lp-kb-new]", { opacity: 1 }, 4.9)
          .to(
            "[data-lp-kb-new]",
            { x: 0, y: 0, scale: 1, duration: 1.15, ease: "power3.out" },
            4.95
          )

          // SCENE 3 (7 - 10s): Camera moves to open PC -> install RAM stick -> clean fan -> thumbs up
          .call(() => setLpScene(2), [], 7.0)
          .to(
            "[data-lp-camera]",
            {
              x: -96,
              y: 10,
              scale: 1.24,
              duration: 0.9,
              ease: "power2.inOut",
              transformOrigin: "55% 45%",
            },
            7.0
          )
          // Install RAM stick
          .to(
            "[data-lp-ram-new]",
            { y: 0, duration: 0.65, ease: "power3.out" },
            7.45
          )
          // Clean cooling fan with brush
          .to("[data-lp-pc-brush]", { opacity: 1, duration: 0.2 }, 7.95)
          .to(
            "[data-lp-pc-brush]",
            {
              x: 24,
              rotation: 16,
              duration: 0.24,
              repeat: 3,
              yoyo: true,
              ease: "sine.inOut",
              transformOrigin: "50% 50%",
            },
            8.1
          )
          .to(
            "[data-lp-fan-dust]",
            { opacity: 0, y: 18, scale: 0.3, duration: 0.7, stagger: 0.1 },
            8.2
          )
          .to("[data-lp-pc-brush]", { opacity: 0, duration: 0.2 }, 8.95)
          // Fan spins cleanly + thumbs up to camera
          .to(
            "[data-lp-pc-fan-blades]",
            { rotation: 720, duration: 1.1, ease: "power1.in" },
            8.9
          )
          .to(
            "[data-lp-thumbsup]",
            { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.8)" },
            9.05
          );
      }

      // CCTV 10-second 3-scene installation storyboard
      const cctvCamera = root.querySelector<HTMLElement>("[data-cctv-camera]");
      if (cctvCamera) {
        activeAnims.push(
          gsap.to("[data-cctv-rec]", {
            opacity: 0.2,
            duration: 0.7,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut",
          }),
          gsap.to("[data-cctv-detect]", {
            scale: 1.06,
            opacity: 0.95,
            duration: 1.1,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            transformOrigin: "50% 50%",
          })
        );

        const cctvTl = gsap.timeline({ repeat: -1 });
        activeAnims.push(cctvTl);

        // Initial states at t=0
        cctvTl
          .call(() => setCctvScene(0), [], 0)
          .set("[data-cctv-camera]", { x: 0, y: 0, scale: 1, transformOrigin: "50% 45%" }, 0)
          .set("[data-cctv-arm]", { rotation: 0, x: 0, y: 0, transformOrigin: "80% 80%" }, 0)
          .set("[data-cctv-screwdriver]", { rotation: 0, transformOrigin: "90% 90%" }, 0)
          .set("[data-cctv-cable-plug]", { x: -12, opacity: 0.45 }, 0)
          .set("[data-cctv-signal]", { opacity: 0, strokeDashoffset: 48 }, 0)
          .set("[data-cctv-head]", { rotation: -10, transformOrigin: "12px 16px" }, 0)
          .set("[data-cctv-cone]", { opacity: 0, scaleX: 0.3, transformOrigin: "0% 35%" }, 0)
          .set("[data-cctv-monitor-glow]", { opacity: 0.2 }, 0)
          .set("[data-cctv-phone-glow]", { opacity: 0.15 }, 0)

          // Slow camera zoom-in across Scenes 1-2 (0 - 6.0s)
          .to(
            "[data-cctv-camera]",
            { scale: 1.05, duration: 6.0, ease: "none", transformOrigin: "32% 38%" },
            0
          )

          // SCENE 1 (0 - 3s): Tighten bullet camera mount near ceiling with screwdriver
          .to(
            "[data-cctv-arm]",
            { rotation: -5, y: -3, duration: 0.45, ease: "power2.out" },
            0.2
          )
          .to(
            "[data-cctv-screwdriver]",
            {
              rotation: 18,
              duration: 0.18,
              repeat: 10,
              yoyo: true,
              ease: "sine.inOut",
            },
            0.5
          )

          // SCENE 2 (3 - 6s): Connect cable, adjust camera angle, show turquoise light cone
          .call(() => setCctvScene(1), [], 3.0)
          .to(
            "[data-cctv-cable-plug]",
            { x: 0, opacity: 1, duration: 0.5, ease: "power2.out" },
            3.1
          )
          .to(
            "[data-cctv-signal]",
            { opacity: 0.9, strokeDashoffset: 0, duration: 0.9, ease: "power1.inOut" },
            3.5
          )
          .to(
            "[data-cctv-head]",
            { rotation: 8, duration: 0.75, ease: "power2.inOut" },
            3.8
          )
          .to(
            "[data-cctv-cone]",
            { opacity: 1, scaleX: 1, duration: 0.9, ease: "power2.out" },
            4.55
          )

          // SCENE 3 (6 - 10s): Pan to 4-channel monitor, then to smartphone live feed
          .call(() => setCctvScene(2), [], 6.0)
          .to(
            "[data-cctv-camera]",
            {
              x: -64,
              y: 4,
              scale: 1.22,
              duration: 1.0,
              ease: "power2.inOut",
              transformOrigin: "64% 48%",
            },
            6.0
          )
          .to("[data-cctv-monitor-glow]", { opacity: 0.9, duration: 0.4 }, 6.7)
          .to(
            "[data-cctv-camera]",
            {
              x: -116,
              y: 4,
              scale: 1.28,
              duration: 1.0,
              ease: "power2.inOut",
              transformOrigin: "82% 48%",
            },
            7.95
          )
          .to("[data-cctv-phone-glow]", { opacity: 0.95, duration: 0.4 }, 8.7);
      }

      // Printer 10-second 3-scene inkjet repair storyboard
      const prCamera = root.querySelector<HTMLElement>("[data-pr-camera]");
      if (prCamera) {
        const prTl = gsap.timeline({ repeat: -1 });
        activeAnims.push(prTl);

        // Initial states at t=0
        prTl
          .call(() => setPrScene(0), [], 0)
          .set("[data-pr-camera]", { x: 0, y: 0, scale: 1, transformOrigin: "50% 48%" }, 0)
          .set("[data-pr-power-plug]", { x: -24 }, 0)
          .set("[data-pr-power-led]", { fill: "#475569" }, 0)
          .set("[data-pr-lid-closed]", { opacity: 1, y: 0 }, 0)
          .set("[data-pr-lid-open]", { opacity: 0, y: 10 }, 0)
          .set("[data-pr-point-arm]", { rotation: 0, opacity: 1, transformOrigin: "10% 80%" }, 0)
          .set("[data-pr-clog]", { opacity: 0.9, scale: 1, transformOrigin: "50% 50%" }, 0)
          .set("[data-pr-ink-flow]", { opacity: 0, strokeDashoffset: 36 }, 0)
          .set("[data-pr-clean-hand]", { opacity: 0, x: 0, y: 0 }, 0)
          .set("[data-pr-cloth-desk]", { opacity: 1 }, 0)
          .set("[data-pr-head]", { x: 0 }, 0)
          .set("[data-pr-paper]", { y: -88, opacity: 0 }, 0)
          .set("[data-pr-thumbsup]", { opacity: 0, scale: 0.6 }, 0)

          // Slow camera zoom-in across Scene 1 (0 - 3.0s)
          .to(
            "[data-pr-camera]",
            { scale: 1.05, duration: 3.0, ease: "none", transformOrigin: "48% 48%" },
            0
          )

          // ADEGAN 1 (0 - 3s): Open printer lid (power unplugged) & point to clogged ink tube
          .to("[data-pr-lid-closed]", { opacity: 0, y: -12, duration: 0.5 }, 0.35)
          .to("[data-pr-lid-open]", { opacity: 1, y: 0, duration: 0.55 }, 0.4)
          .to(
            "[data-pr-point-arm]",
            { rotation: -10, duration: 0.6, ease: "power2.out" },
            0.95
          )
          .to(
            "[data-pr-clog]",
            { scale: 1.35, opacity: 1, duration: 0.4, repeat: 3, yoyo: true },
            1.2
          )

          // ADEGAN 2 (3 - 7s): Close-up clean printhead with cloth, clear clog, CMYK ink flows smoothly
          .call(() => setPrScene(1), [], 3.0)
          .to(
            "[data-pr-point-arm]",
            { rotation: 0, duration: 0.35 },
            3.0
          )
          .to(
            "[data-pr-camera]",
            {
              x: -36,
              y: 12,
              scale: 1.28,
              duration: 0.9,
              ease: "power2.inOut",
              transformOrigin: "54% 48%",
            },
            3.0
          )
          .set("[data-pr-cloth-desk]", { opacity: 0.2 }, 3.5)
          .to("[data-pr-clean-hand]", { opacity: 1, duration: 0.35 }, 3.55)
          .to(
            "[data-pr-clean-hand]",
            {
              x: 44,
              y: 4,
              duration: 0.4,
              repeat: 4,
              yoyo: true,
              ease: "sine.inOut",
            },
            3.85
          )
          .to("[data-pr-clog]", { opacity: 0, scale: 0.3, duration: 0.6 }, 4.9)
          .to("[data-pr-ink-flow]", { opacity: 1, duration: 0.35 }, 5.1)
          .to(
            "[data-pr-ink-flow]",
            { strokeDashoffset: -72, duration: 1.8, ease: "none" },
            5.15
          )
          .to("[data-pr-clean-hand]", { opacity: 0, duration: 0.3 }, 6.65)
          .set("[data-pr-cloth-desk]", { opacity: 1 }, 6.85)

          // ADEGAN 3 (7 - 10s): Close lid, plug power on, print sharp CMYK test page, thumbs up
          .call(() => setPrScene(2), [], 7.0)
          .to(
            "[data-pr-camera]",
            {
              x: 0,
              y: 0,
              scale: 1.06,
              duration: 0.8,
              ease: "power2.inOut",
              transformOrigin: "50% 48%",
            },
            7.0
          )
          .to("[data-pr-lid-open]", { opacity: 0, y: 10, duration: 0.4 }, 7.2)
          .to("[data-pr-lid-closed]", { opacity: 1, y: 0, duration: 0.45 }, 7.25)
          .to("[data-pr-power-plug]", { x: 0, duration: 0.4, ease: "power2.out" }, 7.35)
          .set("[data-pr-power-led]", { fill: "#22C55E" }, 7.75)
          .to(
            "[data-pr-head]",
            { x: 104, duration: 0.5, repeat: 1, yoyo: true, ease: "power1.inOut" },
            7.85
          )
          .set("[data-pr-paper]", { opacity: 1 }, 8.0)
          .to(
            "[data-pr-paper]",
            { y: 0, duration: 0.9, ease: "power2.out" },
            8.05
          )
          .to(
            "[data-pr-thumbsup]",
            { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.8)" },
            8.85
          );
      }

      // AC 10-second 3-scene workshop storyboard
      const acCamera = root.querySelector<HTMLElement>("[data-ac-camera]");
      if (acCamera) {
        const acTl = gsap.timeline({ repeat: -1 });
        activeAnims.push(acTl);

        // Continuous slow camera zoom-in across 0-10s
        acTl.fromTo(
          "[data-ac-camera]",
          { scale: 1 },
          {
            scale: 1.06,
            duration: 10,
            ease: "none",
            transformOrigin: "50% 42%",
          },
          0
        );

        // Initial states at t=0
        acTl
          .call(() => setAcScene(0), [], 0)
          .set("[data-ac-inst-back]", { opacity: 1 }, 0)
          .set("[data-ac-inst-front]", { opacity: 0 }, 0)
          .set("[data-ac-point-arm]", { rotation: 0, transformOrigin: "10% 80%" }, 0)
          .set("[data-ac-breaker-glow]", { opacity: 0.25 }, 0)
          .set("[data-ac-panel-closed]", { opacity: 0, y: -22 }, 0)
          .set("[data-ac-panel-open]", { opacity: 1, y: 0 }, 0)
          .set("[data-ac-filter-held]", { opacity: 0, x: 0, y: 0, scale: 1 }, 0)
          .set("[data-ac-filter-slot]", { opacity: 1 }, 0)
          .set("[data-ac-dust]", { opacity: 0.9, x: 0, y: 0, scale: 1 }, 0)
          .set("[data-ac-brush]", { opacity: 0, x: 0, y: 0, rotation: 0 }, 0)
          .set("[data-ac-thumbsup]", { opacity: 0, scale: 0.6 }, 0)

          // SCENE 1 (0 - 3s): Point to switched-off circuit breaker, then turn forward to explain
          .to(
            "[data-ac-point-arm]",
            { rotation: -12, duration: 0.6, ease: "power2.out" },
            0.2
          )
          .to(
            "[data-ac-breaker-glow]",
            { opacity: 0.95, duration: 0.4, repeat: 2, yoyo: true },
            0.4
          )
          // Instructor turns to face camera (1.5s)
          .to("[data-ac-inst-back]", { opacity: 0, duration: 0.35 }, 1.5)
          .to("[data-ac-inst-front]", { opacity: 1, duration: 0.35 }, 1.55)
          .to(
            "[data-ac-explain-hand]",
            {
              rotation: -14,
              duration: 0.45,
              repeat: 2,
              yoyo: true,
              ease: "sine.inOut",
              transformOrigin: "20% 80%",
            },
            1.7
          )

          // SCENE 2 (3 - 7s): Remove blue air filter, show it to participants, gently brush off dust
          .call(() => setAcScene(1), [], 3.0)
          .set("[data-ac-filter-slot]", { opacity: 0.15 }, 3.0)
          .set("[data-ac-filter-held]", { opacity: 1, x: -120, y: -160, scale: 0.92 }, 3.0)
          .to(
            "[data-ac-filter-held]",
            {
              x: 0,
              y: 0,
              scale: 1.08,
              duration: 0.85,
              ease: "power2.out",
            },
            3.05
          )
          // Brush appears & gently sweeps off dust (4.1 - 6.8s)
          .to("[data-ac-brush]", { opacity: 1, duration: 0.3 }, 4.0)
          .to(
            "[data-ac-brush]",
            {
              x: 56,
              rotation: 12,
              duration: 0.45,
              repeat: 4,
              yoyo: true,
              ease: "sine.inOut",
              transformOrigin: "50% 50%",
            },
            4.25
          )
          .to(
            "[data-ac-dust]",
            {
              opacity: 0,
              y: 26,
              x: 18,
              scale: 0.4,
              duration: 1.5,
              stagger: 0.18,
              ease: "power1.out",
            },
            4.5
          )
          .to("[data-ac-brush]", { opacity: 0, duration: 0.3 }, 6.5)

          // SCENE 3 (7 - 10s): Reinstall clean filter, close panel, thumbs up, participants applaud
          .call(() => setAcScene(2), [], 7.0)
          .to(
            "[data-ac-filter-held]",
            {
              x: -120,
              y: -160,
              scale: 0.92,
              duration: 0.75,
              ease: "power2.inOut",
            },
            7.0
          )
          .set("[data-ac-filter-held]", { opacity: 0 }, 7.75)
          .set("[data-ac-filter-slot]", { opacity: 1 }, 7.75)
          // Close front AC panel smoothly
          .to("[data-ac-panel-open]", { opacity: 0, y: 12, duration: 0.45 }, 7.85)
          .to("[data-ac-panel-closed]", { opacity: 1, y: 0, duration: 0.45 }, 7.9)
          // Thumbs up
          .to(
            "[data-ac-thumbsup]",
            { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.8)" },
            8.35
          );
      }
    }, containerRef);

    if ("IntersectionObserver" in window && activeAnims.length) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          activeAnims.forEach((anim) => {
            if (entry.isIntersecting) {
              anim.resume();
            } else {
              anim.pause();
            }
          });
        },
        { rootMargin: "120px 0px" }
      );
      observer.observe(root);
    }

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, [mode]);

  const telemetryByMode: Record<
    StationMode,
    [
      { label: string; value: string },
      { label: string; value: string },
      { label: string; value: string }
    ]
  > = {
    "laptop-pc": [
      {
        label: "Workshop Laptop & PC",
        value: [
          "1. Lepas Kabel Daya & Baterai Laptop",
          "2. Ganti Keyboard Rusak dengan Unit Baru",
          "3. Pasang RAM & Bersihkan Kipas PC",
        ][lpScene],
      },
      {
        label: "Peralatan Meja Kerja",
        value: "Mat Biru, Obeng, Pinset, Solder & Mikroskop",
      },
      { label: "Status Simulasi", value: "Live Workshop • 10 Detik" },
    ],
    cctv: [
      {
        label: "Instalasi Kamera CCTV",
        value: [
          "1. Pasang & Kencangkan Kamera di Dinding",
          "2. Sambung Kabel & Atur Sudut Pantau",
          "3. Tampil Live 4-Channel di Monitor & HP",
        ][cctvScene],
      },
      {
        label: "Perekam DVR & Kamera",
        value: "Bullet & Dome • 4 Channel Aktif",
      },
      { label: "Status Simulasi", value: "Live Workshop • 10 Detik" },
    ],
    printer: [
      {
        label: "Servis Printer Inkjet",
        value: [
          "1. Buka Penutup & Cek Selang Tersumbat",
          "2. Bersihkan Head & Alirkan Tinta CMYK",
          "3. Tutup Panel, Nyalakan & Uji Test Page",
        ][prScene],
      },
      {
        label: "Botol & Alat Meja Servis",
        value: "Tinta CMYK, Pinset, Obeng & Kain Bersih",
      },
      { label: "Status Simulasi", value: "Live Workshop • 10 Detik" },
    ],
    ac: [
      {
        label: "Workshop Pembersihan AC",
        value: [
          "1. Matikan MCB & Cek Keamanan Listrik",
          "2. Lepas & Bersihkan Filter Udara Biru",
          "3. Pasang Kembali & Tutup Panel Rapi",
        ][acScene],
      },
      {
        label: "Unit Outdoor & Pipa",
        value: "MCB OFF • Pipa Tembaga Terhubung",
      },
      { label: "Status Simulasi", value: "Live Workshop • 10 Detik" },
    ],
  };

  const cards = telemetryByMode[mode];

  return (
    <div ref={containerRef} className="workshop-glass">
      <div className="workshop-topbar">
        <div className="live-pill">
          <span className="live-dot" aria-hidden="true" />
          <span>LIVE WORKSHOP</span>
        </div>

        <div
          className="workshop-tabs"
          role="tablist"
          aria-label="Pilih animasi layanan Artha Techno"
        >
          {MODE_LABELS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              className={`glass-tab ${mode === item.id ? "is-active" : ""}`}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="workshop-stage">
        {mode === "laptop-pc" && <LaptopPcStage />}
        {mode === "cctv" && <CctvStage />}
        {mode === "printer" && <PrinterStage />}
        {mode === "ac" && <AcStage />}
      </div>

      <div className="workshop-telemetry">
        {cards.map((card) => (
          <div key={card.label} className="telemetry-card">
            <span className="telemetry-label">{card.label}</span>
            <strong className="telemetry-value">{card.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

const LaptopPcStage = memo(function LaptopPcStage() {
  return (
          <svg
            viewBox="0 0 960 540"
            role="img"
            aria-label="Animasi 2D flat vector live workshop perbaikan laptop dan komputer PC"
            className="workshop-svg"
          >
            <defs>
              <linearGradient id="lpWallBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0D2226" />
                <stop offset="55%" stopColor="#0A1B1E" />
                <stop offset="100%" stopColor="#071316" />
              </linearGradient>
              <radialGradient id="lpSoftLight" cx="0.48" cy="0.16" r="0.65">
                <stop offset="0%" stopColor="#5EE0CF" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#0D2226" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="lpDeskTop" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1A2C31" />
                <stop offset="100%" stopColor="#0F1C20" />
              </linearGradient>
              <clipPath id="lpFrameClip">
                <rect x="0" y="0" width="960" height="540" rx="20" />
              </clipPath>
            </defs>

            <g clipPath="url(#lpFrameClip)">
              <g data-lp-camera>
                {/* Dark Teal Background & Soft Turquoise Lighting (matching AC workshop) */}
                <rect x="0" y="0" width="960" height="540" fill="url(#lpWallBg)" />
                <rect x="0" y="0" width="960" height="540" fill="url(#lpSoftLight)" />
                <rect x="0" y="0" width="960" height="36" fill="#0A181B" />
                <line
                  x1="0"
                  y1="36"
                  x2="960"
                  y2="36"
                  stroke="rgba(94,224,207,0.16)"
                  strokeWidth="2"
                />
                <rect x="0" y="458" width="960" height="82" fill="#071316" />
                <line
                  x1="0"
                  y1="458"
                  x2="960"
                  y2="458"
                  stroke="rgba(94,224,207,0.18)"
                  strokeWidth="2"
                />

                {/* Overhead Soft Lamp */}
                <rect x="410" y="14" width="140" height="10" rx="5" fill="#1E293B" />
                <rect x="424" y="24" width="112" height="5" rx="2.5" fill="#5EE0CF" />

                {/* TECHNICIAN INSTRUCTOR (Seated Behind Desk, Glasses & Navy Blue Shirt, No Logos) */}
                <g transform="translate(390, 128)">
                  <g data-tech-torso>
                    <path
                      d="M-64 68 Q0 46 64 68 L74 176 L-74 176 Z"
                      fill="#1E3A5F"
                    />
                    <path d="M-20 56 Q0 72 20 56 L14 42 L-14 42 Z" fill="#162C49" />
                  </g>

                  {/* Left Arm resting/stabilizing on desk */}
                  <path
                    d="M-54 78 Q-84 114 -68 158"
                    fill="none"
                    stroke="#193252"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <circle cx="-68" cy="162" r="9" fill="#D8A986" />

                  {/* Right Explain Arm */}
                  <g data-lp-explain-arm>
                    <path
                      d="M54 78 Q88 104 92 146"
                      fill="none"
                      stroke="#193252"
                      strokeWidth="22"
                      strokeLinecap="round"
                    />
                    <circle cx="92" cy="150" r="9" fill="#D8A986" />
                  </g>

                  {/* Head + Glasses */}
                  <g data-tech-head>
                    <rect x="-10" y="30" width="20" height="22" rx="6" fill="#C99672" />
                    <circle cx="0" cy="16" r="24" fill="#D8A986" />
                    <path
                      d="M-24 12 Q-18 -14 6 -12 Q24 -8 24 12 Q10 0 -10 2 Z"
                      fill="#1E293B"
                    />
                    {/* Glasses */}
                    <rect
                      x="-19"
                      y="10"
                      width="16"
                      height="10"
                      rx="3"
                      fill="rgba(255,255,255,0.28)"
                      stroke="#0F172A"
                      strokeWidth="2"
                    />
                    <rect
                      x="3"
                      y="10"
                      width="16"
                      height="10"
                      rx="3"
                      fill="rgba(255,255,255,0.28)"
                      stroke="#0F172A"
                      strokeWidth="2"
                    />
                    <line x1="-3" y1="15" x2="3" y2="15" stroke="#0F172A" strokeWidth="2" />
                    <path
                      d="M-6 26 Q0 31 6 26"
                      fill="none"
                      stroke="#7C4D30"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Thumbs Up Gesture to Camera (Scene 3) */}
                  <g data-lp-thumbsup transform="translate(104, 96)">
                    <circle cx="0" cy="0" r="20" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                    <path
                      d="M-5 7 V-2 C-5 -7 -1 -10 1 -10 C4 -10 3 -6 3 -3 H8 C10 -3 11 -1 11 1 L9 8 C8 9 7 10 4 10 H-5 Z"
                      fill="#FFFFFF"
                    />
                  </g>
                </g>

                {/* REPAIR DESK */}
                <rect x="52" y="422" width="18" height="72" rx="4" fill="#0F172A" />
                <rect x="890" y="422" width="18" height="72" rx="4" fill="#0F172A" />
                <path
                  d="M44 278 L916 278 L948 408 L12 408 Z"
                  fill="url(#lpDeskTop)"
                  stroke="rgba(94,224,207,0.26)"
                  strokeWidth="2"
                />
                <rect x="12" y="408" width="936" height="14" rx="4" fill="#13252A" />

                {/* MICROSCOPE (Back-Left on Desk) */}
                <g transform="translate(82, 168)">
                  <rect x="0" y="102" width="70" height="14" rx="5" fill="#475569" />
                  <rect x="12" y="34" width="12" height="70" rx="4" fill="#64748B" />
                  <rect x="18" y="32" width="38" height="12" rx="4" fill="#334155" />
                  <rect
                    x="42"
                    y="16"
                    width="14"
                    height="46"
                    rx="4"
                    fill="#1E293B"
                    transform="rotate(-14 49 39)"
                  />
                  <rect x="26" y="86" width="34" height="6" rx="2" fill="#94A3B8" />
                </g>

                {/* SOLDERING IRON & STAND (Left) */}
                <g transform="translate(174, 248)">
                  <rect x="0" y="38" width="48" height="12" rx="4" fill="#334155" />
                  <path
                    d="M12 38 L24 14 L38 38"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="3"
                  />
                  <line
                    x1="14"
                    y1="26"
                    x2="44"
                    y2="8"
                    stroke="#1D4ED8"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <line
                    x1="44"
                    y1="8"
                    x2="58"
                    y2="0"
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* BLUE SILICONE REPAIR MAT (Center) */}
                <g transform="translate(244, 286)">
                  <rect
                    x="0"
                    y="0"
                    width="340"
                    height="108"
                    rx="12"
                    fill="#2563EB"
                    stroke="#1D4ED8"
                    strokeWidth="2"
                  />
                  {/* Organizer Grid Pockets on Top of Blue Mat */}
                  <rect x="12" y="8" width="32" height="16" rx="3" fill="#1E40AF" />
                  <rect x="50" y="8" width="32" height="16" rx="3" fill="#1E40AF" />
                  <rect x="88" y="8" width="32" height="16" rx="3" fill="#1E40AF" />
                  <rect x="126" y="8" width="32" height="16" rx="3" fill="#1E40AF" />
                  {/* Neatly Arranged Components & Screws */}
                  <circle cx="22" cy="16" r="2.2" fill="#E2E8F0" />
                  <circle cx="32" cy="16" r="2.2" fill="#E2E8F0" />
                  <rect x="58" y="12" width="14" height="8" rx="1.5" fill="#0F172A" />
                  <rect x="96" y="12" width="14" height="8" rx="1.5" fill="#0F172A" />
                  <rect x="134" y="12" width="14" height="8" rx="1.5" fill="#38BDF8" />

                  {/* Screwdrivers & Tweezers (Right side of Blue Mat) */}
                  <g transform="translate(262, 16)">
                    {/* Screwdriver 1 */}
                    <rect x="0" y="0" width="9" height="26" rx="3" fill="#DC2626" />
                    <line x1="4.5" y1="26" x2="4.5" y2="54" stroke="#E2E8F0" strokeWidth="2.5" />
                    {/* Screwdriver 2 */}
                    <rect x="18" y="0" width="9" height="26" rx="3" fill="#FACC15" />
                    <line x1="22.5" y1="26" x2="22.5" y2="54" stroke="#E2E8F0" strokeWidth="2.5" />
                    {/* Tweezers */}
                    <path
                      d="M42 4 L47 54 L52 4"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>

                  {/* Neatly Arranged Extra Components (Bottom Left of Mat) */}
                  <rect x="14" y="72" width="22" height="14" rx="3" fill="#0F172A" />
                  <rect x="42" y="72" width="22" height="14" rx="3" fill="#0F172A" />
                  <rect x="70" y="72" width="18" height="14" rx="3" fill="#38BDF8" />
                </g>

                {/* UNPLUGGED POWER CABLE & REMOVED BATTERY (Scene 1) */}
                <g transform="translate(226, 326)">
                  {/* Power Cable Unplugged */}
                  <rect
                    x="-6"
                    y="-6"
                    width="58"
                    height="24"
                    rx="8"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2"
                    data-lp-power-glow
                  />
                  <path
                    d="M-36 10 Q-16 14 14 6"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <rect x="14" y="2" width="18" height="8" rx="2" fill="#334155" />
                  <rect x="32" y="4" width="10" height="4" rx="1" fill="#94A3B8" />
                </g>

                {/* Removed Laptop Battery */}
                <g transform="translate(258, 350)">
                  <g data-lp-battery>
                    <rect
                      x="0"
                      y="0"
                      width="64"
                      height="20"
                      rx="4"
                      fill="#1E293B"
                      stroke="#38BDF8"
                      strokeWidth="1.5"
                    />
                    <rect x="6" y="5" width="16" height="10" rx="2" fill="#0F172A" />
                    <rect x="26" y="6" width="30" height="8" rx="2" fill="#334155" />
                  </g>
                </g>

                {/* LAPTOP ON BLUE MAT (No Brand Logos) */}
                <g transform="translate(332, 224)">
                  {/* Laptop Lid (Turned off since battery & power are disconnected) */}
                  <rect
                    x="14"
                    y="0"
                    width="136"
                    height="82"
                    rx="7"
                    fill="#334155"
                    stroke="#475569"
                    strokeWidth="2"
                  />
                  <rect x="22" y="8" width="120" height="66" rx="3" fill="#0F172A" />

                  {/* Laptop Base */}
                  <path
                    d="M12 82 L152 82 L168 142 L-4 142 Z"
                    fill="#475569"
                    stroke="#64748B"
                    strokeWidth="1.5"
                  />
                  {/* Keyboard Recess */}
                  <path d="M18 88 L146 88 L156 120 L8 120 Z" fill="#0F172A" />

                  {/* Faulty Keyboard (Removed in Scene 2) */}
                  <g data-lp-kb-old>
                    <path
                      d="M20 90 L144 90 L152 118 L12 118 Z"
                      fill="#1E293B"
                      stroke="#EF4444"
                      strokeWidth="1.5"
                    />
                    <rect x="26" y="95" width="16" height="6" rx="1" fill="#EF4444" />
                    <rect x="46" y="95" width="16" height="6" rx="1" fill="#475569" />
                    <rect x="66" y="95" width="16" height="6" rx="1" fill="#EF4444" />
                    <rect x="86" y="95" width="16" height="6" rx="1" fill="#475569" />
                    <rect x="106" y="95" width="32" height="6" rx="1" fill="#475569" />
                    <rect x="24" y="106" width="116" height="6" rx="1" fill="#334155" />
                  </g>

                  {/* New Replacement Keyboard (Installed in Scene 2) */}
                  <g data-lp-kb-new>
                    <path
                      d="M20 90 L144 90 L152 118 L12 118 Z"
                      fill="#1E293B"
                      stroke="#38BDF8"
                      strokeWidth="1.5"
                    />
                    <rect x="26" y="95" width="112" height="6" rx="1.5" fill="#94A3B8" />
                    <rect x="24" y="106" width="116" height="6" rx="1.5" fill="#CBD5E1" />
                  </g>

                  {/* Trackpad */}
                  <rect x="60" y="124" width="44" height="12" rx="3" fill="#334155" />
                </g>

                {/* OPEN DESKTOP PC ON RIGHT OF DESK (No Brand Names/Logos) */}
                <g transform="translate(630, 146)">
                  {/* PC Tower Chassis */}
                  <rect
                    x="0"
                    y="0"
                    width="216"
                    height="244"
                    rx="14"
                    fill="#334155"
                    stroke="#475569"
                    strokeWidth="2"
                  />
                  {/* Open Interior */}
                  <rect x="14" y="14" width="164" height="216" rx="8" fill="#0F172A" />
                  {/* Motherboard */}
                  <rect x="24" y="24" width="136" height="148" rx="6" fill="#1E293B" />

                  {/* Cooling Fan (Top-Left of Motherboard) */}
                  <g transform="translate(64, 70)">
                    <rect
                      x="-26"
                      y="-26"
                      width="52"
                      height="52"
                      rx="10"
                      fill="#0F172A"
                      stroke="#38BDF8"
                      strokeOpacity="0.45"
                    />
                    <g data-lp-pc-fan-blades>
                      <path
                        d="M0,-18 L5,-4 L18,0 L4,5 L0,18 L-5,4 L-18,0 L-4,-5 Z"
                        fill="#38BDF8"
                      />
                    </g>
                    {/* Dust Specks on Fan (Cleaned in Scene 3) */}
                    <circle cx="-10" cy="-8" r="3" fill="#CBD5E1" data-lp-fan-dust />
                    <circle cx="10" cy="-6" r="3.2" fill="#94A3B8" data-lp-fan-dust />
                    <circle cx="-4" cy="10" r="2.8" fill="#CBD5E1" data-lp-fan-dust />

                    {/* Soft Brush Cleaning Fan */}
                    <g transform="translate(-26, -34)">
                      <g data-lp-pc-brush>
                        <rect x="0" y="0" width="32" height="8" rx="3" fill="#FACC15" />
                        <rect x="4" y="8" width="24" height="10" rx="2" fill="#E2E8F0" />
                      </g>
                    </g>
                  </g>

                  {/* RAM Slots + Installable RAM Stick (Scene 3) */}
                  <g transform="translate(114, 38)">
                    <rect x="0" y="0" width="8" height="46" rx="2" fill="#38BDF8" />
                    <rect x="14" y="0" width="8" height="46" rx="2" fill="#0F172A" stroke="#475569" />
                    {/* New RAM Stick sliding into slot */}
                    <g data-lp-ram-new>
                      <rect
                        x="14"
                        y="0"
                        width="8"
                        height="46"
                        rx="2"
                        fill="#22C55E"
                        stroke="#86EFAC"
                        strokeWidth="1"
                      />
                    </g>
                  </g>

                  {/* GPU Card */}
                  <rect
                    x="32"
                    y="124"
                    width="118"
                    height="32"
                    rx="5"
                    fill="#334155"
                    stroke="#64748B"
                  />
                  <circle cx="62" cy="140" r="10" fill="#0F172A" />
                  <circle cx="108" cy="140" r="10" fill="#0F172A" />

                  {/* PSU Compartment (Bottom, Plain No Text) */}
                  <rect x="22" y="182" width="148" height="38" rx="5" fill="#1E293B" />
                  {/* Front Airflow Mesh */}
                  <rect x="188" y="22" width="16" height="200" rx="5" fill="#1E293B" />
                </g>
              </g>
            </g>
          </svg>
  );
});

const CctvStage = memo(function CctvStage() {
  return (
          <svg
            viewBox="0 0 960 540"
            role="img"
            aria-label="Animasi 2D flat vector pemasangan CCTV"
            className="workshop-svg"
          >
            <defs>
              <linearGradient id="cctvBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#091D1A" />
                <stop offset="55%" stopColor="#061512" />
                <stop offset="100%" stopColor="#040E0C" />
              </linearGradient>
              <radialGradient id="cctvSoftLight" cx="0.34" cy="0.22" r="0.65">
                <stop offset="0%" stopColor="#5EE0CF" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#061512" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cctvCone" x1="0" y1="0" x2="1" y2="0.6">
                <stop offset="0%" stopColor="#5EE0CF" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#5EE0CF" stopOpacity="0" />
              </linearGradient>
              <clipPath id="cctvFrameClip">
                <rect x="0" y="0" width="960" height="540" rx="20" />
              </clipPath>
            </defs>

            <g clipPath="url(#cctvFrameClip)">
              <g data-cctv-camera>
                {/* Dark Green Background & Soft Lighting (oversized so pan never clips) */}
                <rect x="-240" y="-120" width="1440" height="780" fill="url(#cctvBg)" />
                <rect x="-240" y="-120" width="1440" height="780" fill="url(#cctvSoftLight)" />

                {/* Ceiling & Wall Architectural Trim */}
                <rect x="-240" y="-120" width="1440" height="156" fill="#05110F" />
                <line
                  x1="-240"
                  y1="36"
                  x2="1200"
                  y2="36"
                  stroke="rgba(94,224,207,0.18)"
                  strokeWidth="2"
                />

                {/* Workshop Floor */}
                <rect x="-240" y="458" width="1440" height="200" fill="#040D0B" />
                <line
                  x1="-240"
                  y1="458"
                  x2="1200"
                  y2="458"
                  stroke="rgba(94,224,207,0.2)"
                  strokeWidth="2"
                />

                {/* Desk for Monitor, DVR & Smartphone (Right) */}
                <rect x="444" y="372" width="472" height="14" rx="5" fill="#132B27" />
                <rect x="466" y="386" width="14" height="72" rx="4" fill="#0B1B18" />
                <rect x="880" y="386" width="14" height="72" rx="4" fill="#0B1B18" />

                {/* NEATLY ARRANGED CABLES TO DVR */}
                <path
                  d="M72 114 H48 V344 H478"
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M340 48 V328 H478"
                  fill="none"
                  stroke="#14B8A6"
                  strokeOpacity="0.65"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Cable Connection Plug & Animated Signal Pulse (Scene 2) */}
                <g data-cctv-cable-plug>
                  <rect x="74" y="108" width="16" height="10" rx="3" fill="#5EE0CF" />
                </g>
                <path
                  d="M72 114 H48 V344 H478"
                  fill="none"
                  stroke="#5EE0CF"
                  strokeWidth="2.5"
                  strokeDasharray="16 32"
                  data-cctv-signal
                />

                {/* DOME CCTV CAMERA ON CEILING */}
                <g transform="translate(340, 36)">
                  <rect x="-38" y="0" width="76" height="12" rx="4" fill="#E2E8F0" />
                  <path
                    d="M-32 12 A32 28 0 0 0 32 12 Z"
                    fill="#0F172A"
                    stroke="#5EE0CF"
                    strokeOpacity="0.5"
                  />
                  <circle cx="0" cy="20" r="8" fill="#1E293B" />
                  <circle cx="0" cy="20" r="3.5" fill="#5EE0CF" />
                </g>

                {/* BULLET CCTV CAMERA ON WALL NEAR CEILING */}
                <g transform="translate(76, 86)">
                  {/* Wall Bracket */}
                  <rect x="-10" y="-12" width="14" height="42" rx="4" fill="#334155" />
                  <rect x="4" y="4" width="28" height="10" rx="3" fill="#475569" />
                  <g data-cctv-head>
                    {/* Turquoise Coverage Light Cone (Scene 2) */}
                    <polygon
                      points="74,14 290,-40 290,145"
                      fill="url(#cctvCone)"
                      data-cctv-cone
                    />
                    {/* Bullet Camera Body */}
                    <rect
                      x="22"
                      y="-2"
                      width="62"
                      height="30"
                      rx="7"
                      fill="#E2E8F0"
                      stroke="#94A3B8"
                      strokeWidth="1.5"
                    />
                    <rect x="76" y="2" width="12" height="22" rx="3" fill="#0F172A" />
                    <circle cx="82" cy="13" r="5.5" fill="#5EE0CF" />
                    <circle cx="36" cy="7" r="3.5" fill="#EF4444" data-cctv-rec />
                  </g>
                </g>

                {/* STURDY STEP LADDER */}
                <g transform="translate(136, 178)">
                  <line x1="22" y1="0" x2="0" y2="280" stroke="#94A3B8" strokeWidth="8" strokeLinecap="round" />
                  <line x1="74" y1="0" x2="96" y2="280" stroke="#64748B" strokeWidth="8" strokeLinecap="round" />
                  <line x1="18" y1="42" x2="78" y2="42" stroke="#CBD5E1" strokeWidth="5" />
                  <line x1="14" y1="96" x2="82" y2="96" stroke="#CBD5E1" strokeWidth="5" />
                  <line x1="10" y1="150" x2="86" y2="150" stroke="#CBD5E1" strokeWidth="5" />
                  <line x1="6" y1="204" x2="90" y2="204" stroke="#CBD5E1" strokeWidth="5" />
                  <line x1="2" y1="252" x2="94" y2="252" stroke="#94A3B8" strokeWidth="4" />
                </g>

                {/* BLACK-HAIRED TECHNICIAN IN DARK TEAL UNIFORM ON STEP LADDER */}
                <g transform="translate(184, 128)">
                  {/* Legs standing on ladder rungs */}
                  <rect x="-18" y="138" width="16" height="58" rx="6" fill="#0F172A" />
                  <rect x="4" y="138" width="16" height="58" rx="6" fill="#0F172A" />
                  <rect x="-22" y="190" width="22" height="10" rx="4" fill="#1E293B" />
                  <rect x="2" y="190" width="22" height="10" rx="4" fill="#1E293B" />

                  {/* Dark Teal Work Uniform Torso */}
                  <path
                    d="M-28 48 Q0 34 28 48 L32 142 L-32 142 Z"
                    fill="#0B4F55"
                    stroke="rgba(94,224,207,0.22)"
                    strokeWidth="1.2"
                  />
                  {/* Supporting Left Hand */}
                  <path
                    d="M-24 62 Q-46 84 -32 114"
                    fill="none"
                    stroke="#094247"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <circle cx="-30" cy="116" r="6.5" fill="#D8A986" />

                  {/* Right Arm with Screwdriver tightening Bullet Camera Mount */}
                  <g data-cctv-arm>
                    <path
                      d="M-16 54 Q-48 26 -78 -14"
                      fill="none"
                      stroke="#0D5C63"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <circle cx="-80" cy="-16" r="6.5" fill="#D8A986" />
                    <g transform="translate(-84, -22)">
                      <g data-cctv-screwdriver>
                        <rect
                          x="-12"
                          y="-6"
                          width="16"
                          height="7"
                          rx="3"
                          fill="#14B8A6"
                          transform="rotate(28)"
                        />
                        <line
                          x1="-12"
                          y1="-8"
                          x2="-26"
                          y2="-18"
                          stroke="#E2E8F0"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </g>
                    </g>
                  </g>

                  {/* Black-Haired Head */}
                  <circle cx="0" cy="18" r="20" fill="#D8A986" />
                  <path
                    d="M-20 16 Q-16 -8 6 -6 Q22 -2 20 18 Q8 6 -10 8 Z"
                    fill="#0F172A"
                  />
                </g>

                {/* ASSISTANT STANDING STILL ON FLOOR HOLDING LADDER & LOOKING UP AT TECHNICIAN */}
                <g transform="translate(274, 278)">
                  <rect x="-18" y="114" width="15" height="62" rx="6" fill="#0F172A" />
                  <rect x="4" y="114" width="15" height="62" rx="6" fill="#0F172A" />
                  <rect x="-22" y="170" width="20" height="10" rx="4" fill="#1E293B" />
                  <rect x="2" y="170" width="20" height="10" rx="4" fill="#1E293B" />
                  <path
                    d="M-26 42 Q0 30 26 42 L30 118 L-30 118 Z"
                    fill="#0F5C58"
                    stroke="rgba(94,224,207,0.18)"
                  />
                  {/* Arm reaching out to steady ladder */}
                  <path
                    d="M-20 56 Q-42 62 -56 54"
                    fill="none"
                    stroke="#0D4F4B"
                    strokeWidth="13"
                    strokeLinecap="round"
                  />
                  <circle cx="-58" cy="54" r="6.5" fill="#C99672" />
                  {/* Head tilted slightly up observing technician on ladder */}
                  <g transform="rotate(14, 0, 26)">
                    <circle cx="0" cy="14" r="18" fill="#C99672" />
                    <path
                      d="M-16 20 Q-6 2 14 -2 Q22 2 18 16 Q6 6 -8 12 Z"
                      fill="#1E293B"
                    />
                  </g>
                </g>

                {/* MONITOR (4-Channel CCTV Grid, No Brand Names) & DVR RECORDER */}
                <g transform="translate(466, 108)">
                  <rect
                    x="-6"
                    y="-6"
                    width="270"
                    height="202"
                    rx="18"
                    fill="none"
                    stroke="#5EE0CF"
                    strokeWidth="2"
                    data-cctv-monitor-glow
                  />
                  <rect
                    x="0"
                    y="0"
                    width="258"
                    height="190"
                    rx="14"
                    fill="#132220"
                    stroke="rgba(94,224,207,0.35)"
                    strokeWidth="2"
                  />
                  <rect x="12" y="12" width="234" height="156" rx="8" fill="#061210" />

                  {/* 4-Channel Grid */}
                  {/* Channel 1: Bullet Cam View */}
                  <rect x="20" y="20" width="104" height="66" rx="5" fill="#0B221E" stroke="rgba(94,224,207,0.35)" />
                  <path d="M28 74 L48 56 L72 64 L116 44" fill="none" stroke="#14B8A6" strokeWidth="2" />
                  <rect
                    x="56"
                    y="38"
                    width="34"
                    height="26"
                    rx="3"
                    fill="rgba(94,224,207,0.12)"
                    stroke="#5EE0CF"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    data-cctv-detect
                  />
                  <circle cx="30" cy="30" r="3" fill="#EF4444" data-cctv-rec />

                  {/* Channel 2: Dome Cam View */}
                  <rect x="134" y="20" width="104" height="66" rx="5" fill="#0B221E" stroke="rgba(94,224,207,0.35)" />
                  <circle cx="186" cy="52" r="14" fill="none" stroke="#14B8A6" strokeWidth="1.8" />
                  <circle cx="186" cy="52" r="4" fill="#5EE0CF" />

                  {/* Channel 3: Corridor View */}
                  <rect x="20" y="94" width="104" height="66" rx="5" fill="#0B221E" stroke="rgba(94,224,207,0.35)" />
                  <rect x="44" y="110" width="56" height="36" rx="3" fill="none" stroke="#14B8A6" strokeWidth="1.6" />

                  {/* Channel 4: Entry View */}
                  <rect x="134" y="94" width="104" height="66" rx="5" fill="#0B221E" stroke="rgba(94,224,207,0.35)" />
                  <path d="M148 144 H224 M170 112 V144 M202 112 V144" stroke="#14B8A6" strokeWidth="1.6" />

                  {/* Monitor Stand */}
                  <rect x="114" y="190" width="30" height="22" fill="#1E293B" />

                  {/* DVR Recorder Box on Desk */}
                  <rect
                    x="12"
                    y="212"
                    width="234"
                    height="52"
                    rx="10"
                    fill="#0D1F1C"
                    stroke="rgba(94,224,207,0.4)"
                    strokeWidth="1.5"
                  />
                  <circle cx="36" cy="238" r="5" fill="#22C55E" />
                  <circle cx="54" cy="238" r="4" fill="#5EE0CF" />
                  <rect x="148" y="232" width="76" height="12" rx="4" fill="#061210" />
                </g>

                {/* SMARTPHONE SHOWING THE SAME 4-CHANNEL LIVE FEED (No Brand Names) */}
                <g transform="translate(766, 152)">
                  <rect
                    x="-6"
                    y="-6"
                    width="136"
                    height="232"
                    rx="24"
                    fill="none"
                    stroke="#5EE0CF"
                    strokeWidth="2.2"
                    data-cctv-phone-glow
                  />
                  {/* Phone Body */}
                  <rect
                    x="0"
                    y="0"
                    width="124"
                    height="220"
                    rx="20"
                    fill="#0F172A"
                    stroke="#475569"
                    strokeWidth="2"
                  />
                  {/* Phone Screen */}
                  <rect x="8" y="14" width="108" height="192" rx="14" fill="#061210" />
                  <rect x="44" y="20" width="36" height="5" rx="2.5" fill="#1E293B" />

                  {/* Same 4-Channel Live Grid on Smartphone */}
                  <rect x="16" y="36" width="43" height="66" rx="4" fill="#0B221E" stroke="rgba(94,224,207,0.4)" />
                  <rect
                    x="24"
                    y="52"
                    width="24"
                    height="20"
                    rx="2"
                    fill="rgba(94,224,207,0.14)"
                    stroke="#5EE0CF"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                    data-cctv-detect
                  />
                  <circle cx="23" cy="43" r="2.5" fill="#EF4444" data-cctv-rec />

                  <rect x="65" y="36" width="43" height="66" rx="4" fill="#0B221E" stroke="rgba(94,224,207,0.4)" />
                  <circle cx="86.5" cy="68" r="10" fill="none" stroke="#14B8A6" strokeWidth="1.5" />
                  <circle cx="86.5" cy="68" r="3" fill="#5EE0CF" />

                  <rect x="16" y="110" width="43" height="66" rx="4" fill="#0B221E" stroke="rgba(94,224,207,0.4)" />
                  <rect x="24" y="128" width="26" height="26" rx="2" fill="none" stroke="#14B8A6" strokeWidth="1.4" />

                  <rect x="65" y="110" width="43" height="66" rx="4" fill="#0B221E" stroke="rgba(94,224,207,0.4)" />
                  <path d="M72 154 H100 M80 130 V154 M94 130 V154" stroke="#14B8A6" strokeWidth="1.4" />

                  {/* Live Status Bar at Bottom of Phone */}
                  <rect x="28" y="186" width="68" height="10" rx="5" fill="#132B27" />
                  <circle cx="40" cy="191" r="3" fill="#22C55E" />
                </g>
              </g>
            </g>
          </svg>
  );
});

const PrinterStage = memo(function PrinterStage() {
  return (
          <svg
            viewBox="0 0 960 540"
            role="img"
            aria-label="Animasi 2D flat vector servis printer inkjet"
            className="workshop-svg"
          >
            <defs>
              <linearGradient id="prBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#091D1A" />
                <stop offset="55%" stopColor="#061512" />
                <stop offset="100%" stopColor="#040E0C" />
              </linearGradient>
              <radialGradient id="prSoftLight" cx="0.5" cy="0.2" r="0.65">
                <stop offset="0%" stopColor="#5EE0CF" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#061512" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="prDeskTop" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#142926" />
                <stop offset="100%" stopColor="#0B1917" />
              </linearGradient>
              <clipPath id="prFrameClip">
                <rect x="0" y="0" width="960" height="540" rx="20" />
              </clipPath>
              <clipPath id="prPaperClip">
                <rect x="406" y="318" width="188" height="106" rx="4" />
              </clipPath>
            </defs>

            <g clipPath="url(#prFrameClip)">
              <g data-pr-camera>
                {/* Dark Greenish Background & Soft Lighting (oversized so zoom/close-up never clips) */}
                <rect x="-240" y="-120" width="1440" height="780" fill="url(#prBg)" />
                <rect x="-240" y="-120" width="1440" height="780" fill="url(#prSoftLight)" />

                {/* Ceiling & Floor */}
                <rect x="-240" y="-120" width="1440" height="156" fill="#05110F" />
                <line
                  x1="-240"
                  y1="36"
                  x2="1200"
                  y2="36"
                  stroke="rgba(94,224,207,0.18)"
                  strokeWidth="2"
                />
                <rect x="-240" y="458" width="1440" height="200" fill="#040D0B" />
                <line
                  x1="-240"
                  y1="458"
                  x2="1200"
                  y2="458"
                  stroke="rgba(94,224,207,0.2)"
                  strokeWidth="2"
                />

                {/* Overhead Soft Lamp */}
                <rect x="410" y="14" width="140" height="10" rx="5" fill="#1E293B" />
                <rect x="424" y="24" width="112" height="5" rx="2.5" fill="#5EE0CF" />

                {/* BLACK-HAIRED TECHNICIAN IN DARK TEAL UNIFORM (Seated Behind Desk, No Logos) */}
                <g transform="translate(184, 146)">
                  <g data-tech-torso>
                    <path
                      d="M-56 64 Q0 42 56 64 L66 190 L-66 190 Z"
                      fill="#0B4F55"
                      stroke="rgba(94,224,207,0.2)"
                      strokeWidth="1.2"
                    />
                    <path d="M-18 52 Q0 68 18 52 L12 40 L-12 40 Z" fill="#083B40" />
                  </g>

                  {/* Left Arm resting on desk */}
                  <path
                    d="M-46 76 Q-70 112 -52 152"
                    fill="none"
                    stroke="#094247"
                    strokeWidth="20"
                    strokeLinecap="round"
                  />
                  <circle cx="-50" cy="156" r="8.5" fill="#D8A986" />

                  {/* Pointing Arm (Adegan 1) */}
                  <g data-pr-point-arm>
                    <path
                      d="M46 76 Q106 86 172 68"
                      fill="none"
                      stroke="#0D5C63"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <circle cx="176" cy="68" r="8.5" fill="#D8A986" />
                  </g>

                  {/* Head */}
                  <g data-tech-head>
                    <rect x="-10" y="28" width="20" height="20" rx="6" fill="#C99672" />
                    <circle cx="0" cy="16" r="24" fill="#D8A986" />
                    <path
                      d="M-24 14 Q-18 -14 6 -12 Q24 -8 24 14 Q10 2 -10 4 Z"
                      fill="#0F172A"
                    />
                    <path
                      d="M-7 25 Q0 30 7 25"
                      fill="none"
                      stroke="#7C4D30"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Thumbs Up Gesture (Adegan 3) */}
                  <g data-pr-thumbsup transform="translate(88, 38)">
                    <circle cx="0" cy="0" r="19" fill="#16A34A" stroke="#5EE0CF" strokeWidth="2" />
                    <path
                      d="M-4 6 V-2 C-4 -6 -1 -9 1 -9 C3 -9 3 -6 3 -3 H7 C9 -3 10 -1 10 1 L8 7 C8 8 6 9 4 9 H-4 Z"
                      fill="#FFFFFF"
                    />
                  </g>
                </g>

                {/* SERVICE DESK */}
                <rect x="64" y="424" width="18" height="66" rx="4" fill="#071311" />
                <rect x="878" y="424" width="18" height="66" rx="4" fill="#071311" />
                <path
                  d="M46 286 L914 286 L944 410 L16 410 Z"
                  fill="url(#prDeskTop)"
                  stroke="rgba(94,224,207,0.28)"
                  strokeWidth="2"
                />
                <rect x="16" y="410" width="928" height="14" rx="4" fill="#112824" />

                {/* POWER CABLE & UNPLUGGED PLUG (Left of Printer) */}
                <g transform="translate(274, 304)">
                  <path
                    d="M-46 18 Q-20 26 26 12"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Power Jack on Printer Left */}
                  <rect x="52" y="4" width="14" height="16" rx="3" fill="#0F172A" stroke="#64748B" />
                  {/* Animated Plug */}
                  <g data-pr-power-plug>
                    <rect x="26" y="5" width="18" height="14" rx="3" fill="#1E293B" stroke="#94A3B8" />
                    <line x1="44" y1="9" x2="52" y2="9" stroke="#CBD5E1" strokeWidth="2.5" />
                    <line x1="44" y1="15" x2="52" y2="15" stroke="#CBD5E1" strokeWidth="2.5" />
                  </g>
                </g>

                {/* TOOLS ON SERVICE DESK (Tweezers, Screwdriver, Cleaning Cloth) */}
                <g transform="translate(86, 332)">
                  {/* Cleaning Cloth */}
                  <g data-pr-cloth-desk>
                    <rect
                      x="0"
                      y="22"
                      width="68"
                      height="36"
                      rx="7"
                      fill="#5EE0CF"
                      stroke="#14B8A6"
                      strokeWidth="1.5"
                    />
                    <path d="M8 32 H60 M10 44 H56" stroke="#0F766E" strokeOpacity="0.4" strokeWidth="2" />
                  </g>

                  {/* Screwdriver */}
                  <g transform="translate(88, 12)">
                    <rect x="0" y="0" width="11" height="28" rx="4" fill="#14B8A6" />
                    <line x1="5.5" y1="28" x2="5.5" y2="62" stroke="#E2E8F0" strokeWidth="3" />
                  </g>

                  {/* Tweezers */}
                  <path
                    d="M122 14 L128 72 L134 14"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* INKJET PRINTER (No Brand Names/Logos) */}
                <g transform="translate(340, 174)">
                  {/* Paper Input Tray (Back Top) */}
                  <path
                    d="M72 -32 L248 -32 L260 22 L60 22 Z"
                    fill="#E2E8F0"
                    stroke="#94A3B8"
                    strokeWidth="1.5"
                  />
                  <line x1="88" y1="-14" x2="232" y2="-14" stroke="#CBD5E1" strokeWidth="2" />

                  {/* Main Printer Chassis */}
                  <rect
                    x="0"
                    y="16"
                    width="320"
                    height="156"
                    rx="18"
                    fill="#1E293B"
                    stroke="rgba(94,224,207,0.35)"
                    strokeWidth="2"
                  />

                  {/* Power Button / LED Area */}

                  {/* Internal Printhead Bay */}
                  <rect x="26" y="42" width="252" height="62" rx="8" fill="#091513" />
                  <line x1="36" y1="70" x2="268" y2="70" stroke="#475569" strokeWidth="4" />

                  {/* 4 Ink Tubes inside Printer leading to Printhead */}
                  <g>
                    <path d="M276 52 H122" fill="none" stroke="#06B6D4" strokeWidth="3.5" />
                    <path d="M276 62 H122" fill="none" stroke="#EC4899" strokeWidth="3.5" />
                    <path d="M276 72 H122" fill="none" stroke="#FACC15" strokeWidth="3.5" />
                    <path d="M276 82 H122" fill="none" stroke="#64748B" strokeWidth="3.5" />

                    {/* Animated CMYK Flowing Ink (Adegan 2) */}
                    <path
                      d="M276 52 H122"
                      fill="none"
                      stroke="#67E8F9"
                      strokeWidth="3.5"
                      strokeDasharray="10 8"
                      data-pr-ink-flow
                    />
                    <path
                      d="M276 62 H122"
                      fill="none"
                      stroke="#F472B6"
                      strokeWidth="3.5"
                      strokeDasharray="10 8"
                      data-pr-ink-flow
                    />
                    <path
                      d="M276 72 H122"
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth="3.5"
                      strokeDasharray="10 8"
                      data-pr-ink-flow
                    />
                    <path
                      d="M276 82 H122"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="3.5"
                      strokeDasharray="10 8"
                      data-pr-ink-flow
                    />

                    {/* Ink Tube Clog Marker (Adegan 1) */}
                    <g transform="translate(216, 67)">
                      <circle r="11" fill="rgba(239, 68, 68, 0.25)" stroke="#EF4444" strokeWidth="2" data-pr-clog />
                      <circle r="4" fill="#EF4444" data-pr-clog />
                    </g>
                  </g>

                  {/* Printhead Carriage */}
                  <g data-pr-head>
                    <g transform="translate(68, 48)">
                      <rect
                        x="0"
                        y="0"
                        width="58"
                        height="44"
                        rx="7"
                        fill="#0B4F55"
                        stroke="#5EE0CF"
                        strokeWidth="1.8"
                      />
                      <rect x="8" y="10" width="9" height="24" rx="2" fill="#06B6D4" />
                      <rect x="19" y="10" width="9" height="24" rx="2" fill="#EC4899" />
                      <rect x="30" y="10" width="9" height="24" rx="2" fill="#FACC15" />
                      <rect x="41" y="10" width="9" height="24" rx="2" fill="#0F172A" />
                    </g>
                  </g>

                  {/* Hand with Cleaning Cloth wiping Printhead (Adegan 2 Close-up) */}
                  <g transform="translate(76, 86)">
                    <g data-pr-clean-hand>
                      <rect
                        x="-10"
                        y="-8"
                        width="42"
                        height="24"
                        rx="6"
                        fill="#5EE0CF"
                        stroke="#14B8A6"
                        strokeWidth="1.5"
                      />
                      <circle cx="10" cy="14" r="10" fill="#D8A986" />
                    </g>
                  </g>

                  {/* Open Top Lid (Adegan 1-2) */}
                  <g data-pr-lid-open>
                    <path
                      d="M14 22 L306 22 L292 -14 L28 -14 Z"
                      fill="#334155"
                      stroke="rgba(94,224,207,0.45)"
                      strokeWidth="1.5"
                    />
                  </g>

                  {/* Closed Top Lid (Start & Adegan 3) */}
                  <g data-pr-lid-closed>
                    <rect
                      x="12"
                      y="22"
                      width="296"
                      height="88"
                      rx="10"
                      fill="#334155"
                      stroke="rgba(94,224,207,0.35)"
                      strokeWidth="1.5"
                    />
                    <line x1="28" y1="92" x2="292" y2="92" stroke="#14B8A6" strokeWidth="3" />
                  </g>

                  {/* Power LED (positioned on front panel below closed lid) */}
                  <circle cx="292" cy="118" r="5" fill="#475569" data-pr-power-led />

                  {/* Output Paper Slot */}
                  <rect x="52" y="130" width="216" height="14" rx="4" fill="#061210" />
                </g>

                {/* Printed Sharp CMYK Test Page (Adegan 3, clipped neatly below output slot) */}
                <g clipPath="url(#prPaperClip)">
                  <g transform="translate(414, 318)">
                    <g data-pr-paper>
                      <rect
                        x="0"
                        y="0"
                        width="172"
                        height="96"
                        rx="4"
                        fill="#F8FAFC"
                        stroke="#CBD5E1"
                        strokeWidth="1.5"
                      />
                      {/* Sharp CMYK Test Lines */}
                      <line x1="18" y1="22" x2="154" y2="22" stroke="#06B6D4" strokeWidth="5" strokeLinecap="round" />
                      <line x1="18" y1="38" x2="154" y2="38" stroke="#EC4899" strokeWidth="5" strokeLinecap="round" />
                      <line x1="18" y1="54" x2="154" y2="54" stroke="#FACC15" strokeWidth="5" strokeLinecap="round" />
                      <line x1="18" y1="70" x2="154" y2="70" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
                    </g>
                  </g>
                </g>

                {/* 4 CMYK INK BOTTLES & EXTERNAL TUBES (Right of Printer, No Brand Names) */}
                <g transform="translate(686, 224)">
                  {/* Tubes running from CMYK bottles into Printer */}
                  <path d="M22 44 V14 H-70" fill="none" stroke="#06B6D4" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M58 44 V22 H-70" fill="none" stroke="#EC4899" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M94 44 V30 H-70" fill="none" stroke="#FACC15" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M130 44 V38 H-70" fill="none" stroke="#64748B" strokeWidth="3.5" strokeLinejoin="round" />

                  {/* Bottle 1: Cyan */}
                  <g transform="translate(8, 44)">
                    <rect x="6" y="0" width="16" height="10" rx="2" fill="#0891B2" />
                    <rect x="0" y="10" width="28" height="70" rx="6" fill="#0F172A" stroke="#06B6D4" strokeWidth="1.8" />
                    <rect x="4" y="24" width="20" height="48" rx="3" fill="#06B6D4" />
                  </g>

                  {/* Bottle 2: Magenta */}
                  <g transform="translate(44, 44)">
                    <rect x="6" y="0" width="16" height="10" rx="2" fill="#BE185D" />
                    <rect x="0" y="10" width="28" height="70" rx="6" fill="#0F172A" stroke="#EC4899" strokeWidth="1.8" />
                    <rect x="4" y="28" width="20" height="44" rx="3" fill="#EC4899" />
                  </g>

                  {/* Bottle 3: Yellow */}
                  <g transform="translate(80, 44)">
                    <rect x="6" y="0" width="16" height="10" rx="2" fill="#CA8A04" />
                    <rect x="0" y="10" width="28" height="70" rx="6" fill="#0F172A" stroke="#FACC15" strokeWidth="1.8" />
                    <rect x="4" y="26" width="20" height="46" rx="3" fill="#FACC15" />
                  </g>

                  {/* Bottle 4: Black */}
                  <g transform="translate(116, 44)">
                    <rect x="6" y="0" width="16" height="10" rx="2" fill="#334155" />
                    <rect x="0" y="10" width="28" height="70" rx="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.8" />
                    <rect x="4" y="22" width="20" height="50" rx="3" fill="#334155" />
                  </g>
                </g>
              </g>
            </g>
          </svg>
  );
});

const AcStage = memo(function AcStage() {
  return (
          <svg
            viewBox="0 0 960 540"
            role="img"
            aria-label="Animasi 2D flat vector live workshop pembersihan dan pemasangan AC Artha Techno"
            className="workshop-svg"
          >
            <defs>
              <linearGradient id="acRoomBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0D2226" />
                <stop offset="55%" stopColor="#0A1B1E" />
                <stop offset="100%" stopColor="#071316" />
              </linearGradient>
              <radialGradient id="acSoftLight" cx="0.38" cy="0.22" r="0.65">
                <stop offset="0%" stopColor="#5EE0CF" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#0D2226" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="headlampCone" x1="0" y1="0.5" x2="1" y2="0.5">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#5EE0CF" stopOpacity="0" />
              </linearGradient>
              <clipPath id="acFrameClip">
                <rect x="0" y="0" width="960" height="540" rx="20" />
              </clipPath>
            </defs>

            <g clipPath="url(#acFrameClip)">
              {/* Camera Zoom Group (0-10s slow zoom-in) */}
              <g data-ac-camera>
                {/* Dark Teal Wall + Soft Lighting */}
                <rect x="0" y="0" width="960" height="540" fill="url(#acRoomBg)" />
                <rect x="0" y="0" width="960" height="540" fill="url(#acSoftLight)" />
                <rect x="0" y="0" width="960" height="36" fill="#0A181B" />
                <line
                  x1="0"
                  y1="36"
                  x2="960"
                  y2="36"
                  stroke="rgba(94,224,207,0.16)"
                  strokeWidth="2"
                />

                {/* Wall-Mounted Split AC Unit (Left-Center) */}
                <g transform="translate(96, 64)">
                  <rect
                    x="6"
                    y="12"
                    width="394"
                    height="134"
                    rx="14"
                    fill="rgba(0,0,0,0.38)"
                  />
                  {/* Main Chassis */}
                  <rect
                    x="0"
                    y="12"
                    width="388"
                    height="128"
                    rx="12"
                    fill="#E2E8F0"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />
                  {/* Inner Evaporator & Filter Bay */}
                  <rect x="18" y="24" width="302" height="68" rx="6" fill="#0F172A" />

                  {/* Removable Blue Air Filter inside AC Slot */}
                  <g data-ac-filter-slot>
                    <rect
                      x="24"
                      y="30"
                      width="142"
                      height="56"
                      rx="4"
                      fill="#145374"
                      stroke="#5EE0CF"
                      strokeOpacity="0.6"
                    />
                    <path
                      d="M24 44 H166 M24 58 H166 M24 72 H166 M52 30 V86 M80 30 V86 M108 30 V86 M136 30 V86"
                      stroke="#5EE0CF"
                      strokeOpacity="0.35"
                      strokeWidth="1.2"
                    />
                  </g>
                  {/* Second Filter (stays in bay) */}
                  <rect
                    x="176"
                    y="30"
                    width="138"
                    height="56"
                    rx="4"
                    fill="#145374"
                    stroke="#5EE0CF"
                    strokeOpacity="0.55"
                  />
                  <path
                    d="M176 44 H314 M176 58 H314 M176 72 H314 M204 30 V86 M232 30 V86 M260 30 V86 M288 30 V86"
                    stroke="#5EE0CF"
                    strokeOpacity="0.3"
                    strokeWidth="1.2"
                  />

                  {/* Right Indicator Panel (Switched Off) */}
                  <rect x="332" y="26" width="42" height="64" rx="6" fill="#1E293B" />
                  <circle cx="353" cy="48" r="4" fill="#475569" />
                  <rect x="342" y="64" width="22" height="10" rx="2" fill="#334155" />

                  {/* Turquoise Accent Trim & Bottom Vent */}
                  <rect x="14" y="98" width="360" height="6" rx="3" fill="#14B8A6" />
                  <rect x="22" y="112" width="344" height="16" rx="4" fill="#1E293B" />
                  <rect x="28" y="117" width="332" height="6" rx="3" fill="#94A3B8" />

                  {/* Open Front Panel (Scenes 1-2) */}
                  <g data-ac-panel-open>
                    <path
                      d="M-4 20 L392 20 L382 -6 L6 -6 Z"
                      fill="#F8FAFC"
                      stroke="#CBD5E1"
                      strokeWidth="1.8"
                    />
                  </g>

                  {/* Closed Front Panel (Scene 3) */}
                  <g data-ac-panel-closed>
                    <rect
                      x="0"
                      y="12"
                      width="388"
                      height="92"
                      rx="12"
                      fill="#F8FAFC"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                    />
                    <line
                      x1="18"
                      y1="82"
                      x2="370"
                      y2="82"
                      stroke="#14B8A6"
                      strokeWidth="4"
                    />
                  </g>
                </g>

                {/* Copper Pipes Connecting Indoor AC to Switched-Off Outdoor Unit */}
                <path
                  d="M484 144 H676 V202"
                  fill="none"
                  stroke="#D98A4E"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M484 158 H660 V202"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Switched-Off Circuit Breaker (MCB Box) */}
                <g transform="translate(536, 86)">
                  <rect
                    x="-4"
                    y="-4"
                    width="68"
                    height="94"
                    rx="10"
                    fill="none"
                    stroke="#5EE0CF"
                    strokeWidth="2.5"
                    data-ac-breaker-glow
                  />
                  <rect
                    x="0"
                    y="0"
                    width="60"
                    height="86"
                    rx="8"
                    fill="#1E293B"
                    stroke="rgba(94,224,207,0.4)"
                    strokeWidth="1.5"
                  />
                  <text
                    x="30"
                    y="19"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="var(--font-body)"
                    fontWeight="700"
                  >
                    MCB
                  </text>
                  <rect x="16" y="26" width="28" height="32" rx="4" fill="#0F172A" />
                  {/* Breaker Switch in OFF (Down) Position */}
                  <rect x="20" y="42" width="20" height="12" rx="3" fill="#EF4444" />
                  <text
                    x="30"
                    y="75"
                    textAnchor="middle"
                    fill="#F87171"
                    fontSize="11"
                    fontFamily="var(--font-body)"
                    fontWeight="700"
                  >
                    OFF
                  </text>
                </g>

                {/* Switched-Off Outdoor Unit (Right) */}
                <g transform="translate(646, 174)">
                  <rect
                    x="0"
                    y="0"
                    width="250"
                    height="182"
                    rx="16"
                    fill="#CBD5E1"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  />
                  <circle
                    cx="96"
                    cy="91"
                    r="62"
                    fill="#0F172A"
                    stroke="#475569"
                    strokeWidth="4"
                  />
                  {/* Stationary Fan (Switched Off) */}
                  <g transform="translate(96, 91)">
                    <path
                      d="M0,-46 L12,-11 L46,0 L11,12 L0,46 L-12,11 L-46,0 L-11,-12 Z"
                      fill="#475569"
                    />
                  </g>
                  <rect x="176" y="28" width="54" height="126" rx="10" fill="#1E293B" />
                  <circle cx="203" cy="64" r="7" fill="#EF4444" />
                  <text
                    x="203"
                    y="94"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="var(--font-body)"
                    fontWeight="700"
                  >
                    POWER
                  </text>
                  <text
                    x="203"
                    y="112"
                    textAnchor="middle"
                    fill="#F87171"
                    fontSize="12"
                    fontFamily="var(--font-body)"
                    fontWeight="700"
                  >
                    OFF
                  </text>
                </g>

                {/* Workshop Floor */}
                <rect x="0" y="458" width="960" height="82" fill="#071316" />
                <line
                  x1="0"
                  y1="458"
                  x2="960"
                  y2="458"
                  stroke="rgba(94,224,207,0.18)"
                  strokeWidth="2"
                />

                {/* TECHNICIAN INSTRUCTOR */}
                <g transform="translate(410, 210)">
                  {/* Grounded Legs */}
                  <rect x="-46" y="202" width="34" height="106" rx="12" fill="#0F172A" />
                  <rect x="12" y="202" width="34" height="106" rx="12" fill="#0F172A" />
                  <rect x="-52" y="296" width="44" height="16" rx="7" fill="#1E293B" />
                  <rect x="8" y="296" width="44" height="16" rx="7" fill="#1E293B" />

                  {/* Variant A: Back to Camera (Scene 1a: pointing to circuit breaker) */}
                  <g data-ac-inst-back>
                    <g data-ac-point-arm>
                      <path
                        d="M52 58 Q98 18 134 -62"
                        fill="none"
                        stroke="#0E5E8A"
                        strokeWidth="22"
                        strokeLinecap="round"
                      />
                      <circle cx="136" cy="-66" r="9" fill="#D8A986" />
                    </g>
                    <path
                      d="M-58 54 Q0 36 58 54 L68 210 L-68 210 Z"
                      fill="#0E5E8A"
                      stroke="rgba(94,224,207,0.2)"
                    />
                    <path d="M-22 44 Q0 60 22 44 L14 32 L-14 32 Z" fill="#094263" />
                    <circle cx="0" cy="10" r="24" fill="#D8A986" />
                    <path d="M-22 14 Q0 28 22 14 L22 24 Q0 34 -22 24 Z" fill="#1E293B" />
                    {/* Yellow Helmet + Rear Headlamp Strap */}
                    <path d="M-30 8 Q-30 -28 0 -28 Q30 -28 30 8 Z" fill="#FACC15" />
                    <rect x="-34" y="4" width="68" height="8" rx="4" fill="#EAB308" />
                    <path
                      d="M-28 -4 Q0 4 28 -4"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="5"
                    />
                  </g>

                  {/* Variant B: Turned Toward Participants (Scenes 1b, 2, 3) */}
                  <g data-ac-inst-front>
                    <path
                      d="M-58 54 Q0 36 58 54 L68 210 L-68 210 Z"
                      fill="#0E5E8A"
                      stroke="rgba(94,224,207,0.2)"
                    />
                    {/* Turquoise Pocket Badge */}
                    <rect x="18" y="84" width="22" height="14" rx="4" fill="#5EE0CF" opacity="0.85" />

                    {/* Explain Arm (Scene 1b) */}
                    <g data-ac-explain-hand>
                      <path
                        d="M52 64 Q86 90 96 112"
                        fill="none"
                        stroke="#0C5278"
                        strokeWidth="20"
                        strokeLinecap="round"
                      />
                      <circle cx="98" cy="115" r="9" fill="#D8A986" />
                    </g>

                    {/* Left Supporting Arm */}
                    <path
                      d="M-52 64 Q-78 96 -52 120"
                      fill="none"
                      stroke="#0C5278"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <circle cx="-48" cy="122" r="9" fill="#D8A986" />

                    {/* Head + Safety Goggles + Yellow Helmet with Headlamp */}
                    <rect x="-10" y="24" width="20" height="20" rx="6" fill="#C99672" />
                    <circle cx="0" cy="10" r="24" fill="#D8A986" />
                    {/* Safety Goggles */}
                    <rect
                      x="-20"
                      y="2"
                      width="18"
                      height="11"
                      rx="4"
                      fill="rgba(94,224,207,0.38)"
                      stroke="#0F172A"
                      strokeWidth="2"
                    />
                    <rect
                      x="2"
                      y="2"
                      width="18"
                      height="11"
                      rx="4"
                      fill="rgba(94,224,207,0.38)"
                      stroke="#0F172A"
                      strokeWidth="2"
                    />
                    <line x1="-2" y1="7" x2="2" y2="7" stroke="#0F172A" strokeWidth="2" />
                    {/* Smile */}
                    <path
                      d="M-7 21 Q0 27 7 21"
                      fill="none"
                      stroke="#7C4D30"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    {/* Yellow Helmet + Glowing Headlamp */}
                    <path d="M-29 2 Q-28 -30 0 -30 Q28 -30 29 2 Z" fill="#FACC15" />
                    <rect x="-33" y="-2" width="66" height="8" rx="4" fill="#EAB308" />
                    <rect x="-11" y="-22" width="22" height="12" rx="4" fill="#1E293B" />
                    <circle cx="0" cy="-16" r="4" fill="#FEF08A" />
                    <polygon points="-8,-16 8,-16 32,-56 -32,-56" fill="url(#headlampCone)" opacity="0.55" />

                    {/* Thumbs Up Gesture (Scene 3) */}
                    <g transform="translate(86, 62)">
                      <g data-ac-thumbsup>
                        <circle cx="0" cy="0" r="18" fill="rgba(15, 122, 65, 0.9)" stroke="#5EE0CF" strokeWidth="2" />
                        <path
                          d="M-4 6 V-2 C-4 -6 -1 -9 1 -9 C3 -9 3 -6 3 -3 H7 C9 -3 10 -1 10 1 L8 7 C8 8 6 9 4 9 H-4 Z"
                          fill="#FFFFFF"
                        />
                      </g>
                    </g>
                  </g>

                  {/* Held Blue Air Filter + Dust Particles + Brush (Scene 2, chest height below goggles) */}
                  <g transform="translate(-71, 96)">
                    <g data-ac-filter-held>
                      <rect
                        x="0"
                        y="0"
                        width="142"
                        height="56"
                        rx="6"
                        fill="#145374"
                        stroke="#5EE0CF"
                        strokeWidth="2"
                      />
                      <path
                        d="M0 14 H142 M0 28 H142 M0 42 H142 M28 0 V56 M56 0 V56 M84 0 V56 M112 0 V56"
                        stroke="#5EE0CF"
                        strokeOpacity="0.45"
                        strokeWidth="1.4"
                      />
                      {/* Dust Specks */}
                      <circle cx="34" cy="18" r="3.5" fill="#CBD5E1" data-ac-dust />
                      <circle cx="62" cy="34" r="4" fill="#94A3B8" data-ac-dust />
                      <circle cx="88" cy="20" r="3" fill="#CBD5E1" data-ac-dust />
                      <circle cx="106" cy="38" r="3.5" fill="#94A3B8" data-ac-dust />

                      {/* Cleaning Brush */}
                      <g transform="translate(22, -14)">
                        <g data-ac-brush>
                          <rect x="0" y="0" width="44" height="10" rx="4" fill="#FACC15" />
                          <rect x="6" y="10" width="32" height="12" rx="2" fill="#E2E8F0" />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </svg>
  );
});
