"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function MotionOrchestrator() {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const isLowPower =
      window.innerWidth <= 900 ||
      window.matchMedia("(pointer: coarse)").matches;

    const ctx = gsap.context(() => {
      // Hero lead, CTA, and glass badge entrance
      gsap.fromTo(
        "[data-hero-reveal]",
        isLowPower
          ? { y: 18, opacity: 0 }
          : { y: 26, opacity: 0, filter: "blur(8px)" },
        {
          y: 0,
          opacity: 1,
          ...(isLowPower ? {} : { filter: "blur(0px)" }),
          duration: isLowPower ? 0.55 : 0.85,
          stagger: isLowPower ? 0.08 : 0.12,
          delay: isLowPower ? 0.12 : 0.35,
          ease: "power3.out",
          clearProps: "filter,transform",
        }
      );

      gsap.fromTo(
        "[data-hero-badge]",
        isLowPower ? { opacity: 0, y: 14 } : { scale: 0.9, opacity: 0, y: 24 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: isLowPower ? 0.6 : 1.05,
          delay: isLowPower ? 0.08 : 0.22,
          ease: "expo.out",
          clearProps: "transform",
        }
      );

      if (!isLowPower) {
        // Gentle continuous float on the Liquid Glass hero badge (desktop)
        gsap.to("[data-hero-badge]", {
          y: -10,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 1.3,
        });

        // Subtle parallax on ambient liquid orbs during scroll (desktop)
        gsap.to("[data-orb-1]", {
          y: -90,
          x: 40,
          ease: "none",
          scrollTrigger: {
            trigger: "main",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.4,
          },
        });

        gsap.to("[data-orb-2]", {
          y: 110,
          x: -50,
          ease: "none",
          scrollTrigger: {
            trigger: "main",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.8,
          },
        });
      }

      // Scroll-triggered kinetic reveal for eyebrows, paragraphs, cards, steps, and contact panels
      gsap.utils.toArray<HTMLElement>("[data-scroll-fade]").forEach((el) => {
        gsap.fromTo(
          el,
          isLowPower
            ? { y: 18, opacity: 0 }
            : { y: 28, opacity: 0, filter: "blur(6px)" },
          {
            y: 0,
            opacity: 1,
            ...(isLowPower ? {} : { filter: "blur(0px)" }),
            duration: isLowPower ? 0.5 : 0.78,
            ease: "power3.out",
            clearProps: "filter,transform",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );
      });

      // Staggered glass cards in Services grid
      const serviceCards = gsap.utils.toArray<HTMLElement>("[data-service-card]");
      if (serviceCards.length) {
        gsap.fromTo(
          serviceCards,
          isLowPower ? { y: 20, opacity: 0 } : { y: 36, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: isLowPower ? 0.5 : 0.72,
            stagger: isLowPower ? 0.05 : 0.08,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: "[data-services-grid]",
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // Staggered steps in Cara Order
      const stepCards = gsap.utils.toArray<HTMLElement>("[data-step-card]");
      if (stepCards.length) {
        gsap.fromTo(
          stepCards,
          isLowPower ? { y: 20, opacity: 0 } : { y: 32, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: isLowPower ? 0.5 : 0.72,
            stagger: isLowPower ? 0.07 : 0.12,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: "[data-steps-grid]",
              start: "top 88%",
              once: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return null;
}
