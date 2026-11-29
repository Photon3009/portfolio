"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef } from "react";
import { colonyPath, makeShape, seedOf } from "./colony";
import styles from "./lab.module.css";

// Growth levels (see colony.ts): where the culture settles on its own, and how far it blooms on hover.
const REST = 0.44;
const CREEP = 0.07; // extra growth the longer you stay
const BLOOM = 0.7;

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

interface Props {
  name: string;
  src: string;
  sizes: string;
  /** Seconds before this dish is inoculated (staggers the page). */
  delay?: number;
  priority?: boolean;
}

/**
 * A petri dish whose culture is the project's image. It grows on its own, and on hover it blooms
 * into colour and reaches toward the cursor. Hover is read from the nearest [data-plate-host].
 */
export default function Plate({ name, src, sizes, delay = 0, priority }: Props) {
  const seed = seedOf(name);
  const id = `colony-${seed.toString(36)}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);

  useIso(() => {
    const root = rootRef.current;
    const clip = clipRef.current;
    const edge = edgeRef.current;
    if (!root || !clip || !edge) return;
    const host = (root.closest("[data-plate-host]") as HTMLElement | null) ?? root;
    const shape = makeShape(seed);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const born = performance.now() + delay * 1000;
    let g = reduce ? REST : 0.015;
    let pull = 0;
    let theta = -Math.PI / 2;
    let t = shape.t0;
    let hovered = false;
    let visible = true;
    let last = performance.now();
    let raf = 0;
    let timer = 0;

    const draw = () => {
      const d = colonyPath(shape, g, t, pull, theta);
      clip.setAttribute("d", d);
      edge.setAttribute("d", d);
    };

    const idleTarget = (now: number) => {
      const e = (now - born) / 1000;
      if (e <= 0) return 0.015;
      return 0.06 + (REST - 0.06) * (1 - Math.exp(-e / 3.2)) + CREEP * (1 - Math.exp(-e / 90));
    };

    const step = (now: number) => {
      raf = 0;
      timer = 0;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const target = hovered ? BLOOM : idleTarget(now);
      if (reduce) {
        g = target;
      } else {
        g += (target - g) * (1 - Math.exp(-(hovered ? 2.6 : 1.3) * dt));
        pull += ((hovered ? 1 : 0) - pull) * (1 - Math.exp(-5 * dt));
      }
      const moving = !reduce && (hovered || Math.abs(target - g) > 0.003 || pull > 0.004);
      if (moving) t += dt * (hovered ? 2.2 : 1);
      if (visible) draw();
      if (moving) raf = requestAnimationFrame(step);
      else if ((now - born) / 1000 < 360) timer = window.setTimeout(() => step(performance.now()), 500); // slow creep
    };

    const wake = () => {
      if (raf) return;
      if (timer) clearTimeout(timer);
      timer = 0;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hovered = true;
      wake();
    };
    const onLeave = () => {
      hovered = false;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      theta = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    };
    const onFocus = () => {
      hovered = true;
      wake();
    };
    host.addEventListener("focusin", onFocus);
    host.addEventListener("focusout", onLeave);
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointermove", onMove);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) draw();
    });
    io.observe(root);

    draw();
    wake();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      io.disconnect();
      host.removeEventListener("focusin", onFocus);
      host.removeEventListener("focusout", onLeave);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointermove", onMove);
    };
  }, [seed, delay]);

  return (
    <div ref={rootRef} className={styles.plate}>
      <svg width="0" height="0" aria-hidden="true" className={styles.defs}>
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path ref={clipRef} d="" />
          </clipPath>
        </defs>
      </svg>
      <div className={styles.agar}>
        <div className={styles.culture} style={{ clipPath: `url(#${id})` }}>
          <Image src={src} alt={name} fill sizes={sizes} priority={priority} className={styles.img} />
        </div>
        <svg className={styles.edge} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
          <path ref={edgeRef} d="" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className={styles.glass} aria-hidden="true" />
    </div>
  );
}
