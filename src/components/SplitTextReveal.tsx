"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SplitTextRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  immediate?: boolean;
  delay?: number;
  stagger?: number;
}

export function SplitTextReveal({
  text,
  as: Tag = "h2",
  className,
  immediate = false,
  delay = 0,
  stagger = 0.055,
}: SplitTextRevealProps) {
  const rootRef = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const words = el.querySelectorAll<HTMLElement>("[data-word-inner]");
    if (!words.length) return;

    if (prefersReduced) {
      gsap.set(words, {
        yPercent: 0,
        opacity: 1,
        rotateX: 0,
        filter: "blur(0px)",
      });
      return;
    }

    const isLowPower =
      window.innerWidth <= 900 ||
      window.matchMedia("(pointer: coarse)").matches;

    const ctx = gsap.context(() => {
      const fromVars: gsap.TweenVars = isLowPower
        ? {
            yPercent: 100,
            opacity: 0,
          }
        : {
            yPercent: 115,
            opacity: 0,
            rotateX: -24,
            filter: "blur(6px)",
          };

      const toVars: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        ...(isLowPower ? {} : { rotateX: 0, filter: "blur(0px)" }),
        duration: isLowPower ? 0.55 : 0.8,
        stagger: isLowPower ? Math.min(stagger, 0.035) : stagger,
        delay: isLowPower ? Math.min(delay, 0.04) : delay,
        ease: isLowPower ? "power3.out" : "power4.out",
        clearProps: "filter,transform",
      };

      if (immediate) {
        gsap.fromTo(words, fromVars, toVars);
      } else {
        gsap.fromTo(words, fromVars, {
          ...toVars,
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [delay, immediate, stagger, text]);

  const tokens = text.trim().split(/\s+/);

  return (
    <Tag ref={rootRef} className={className} aria-label={text}>
      {tokens.map((word, idx) => (
        <span key={`${word}-${idx}`} className="word-wrap" aria-hidden="true">
          <span className="word-mask">
            <span className="word-inner" data-word-inner>
              {word}
            </span>
          </span>
          {idx < tokens.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
