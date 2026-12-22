"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Kalam } from "next/font/google";
import type { Stack } from "./coins3d";

/* The 3D coins pull in three.js, so they load only in the browser, on demand. */
const CoinStacks = dynamic(() => import("./coins3d").then((m) => m.CoinStacks), { ssr: false });
const SpinCoin = dynamic(() => import("./coins3d").then((m) => m.SpinCoin), { ssr: false });

/* Handwriting, used only for lettering inside the drawings. Kalam carries the rupee sign. */
const kalam = Kalam({ weight: ["300", "400", "700"], subsets: ["latin"], display: "swap" });
const HAND = kalam.className;

/* The handbook's own small palette: ink, greys and one marker yellow. */
const INK = "#171717";
const MARK = "hsl(48 90% 80%)";
const GOLD = "hsl(42 85% 55%)";
const GREY = "#a3a3a3";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/* The hand-drawn look: shapes (never text) run through one wobble filter, and
   grey fills become pencil hatching. */
const SK: React.CSSProperties = { filter: "url(#mh-wobble)" };
const HATCH = "#ececea";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* -------------------------------------------------------------------------- */
/* primitives                                                                  */
/* -------------------------------------------------------------------------- */

function useSeen<T extends Element>(rootMargin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return { ref, seen };
}

/** Eases a displayed number towards its target, so values roll, not jump. */
function useTween(target: number, ms = 500) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      cur.current = target;
      setV(target);
      return;
    }
    const from = cur.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      cur.current = from + (target - from) * e;
      setV(cur.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export function inr(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} lakh`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

/** A rupee amount that rolls to its new value. */
function Rupees({ value, ms }: { value: number; ms?: number }) {
  return <>{inr(useTween(value, ms))}</>;
}

const riseStyle = (seen: boolean): React.CSSProperties => ({
  opacity: seen ? 1 : 0,
  filter: seen ? "none" : "blur(4px)",
  transform: seen ? "none" : "translateY(6px)",
  transition: "opacity 600ms ease, filter 600ms ease, transform 600ms ease",
});

/** Marker-pen highlight that draws itself in when it scrolls into view. */
export function Mark({ children }: { children: React.ReactNode }) {
  const { ref, seen } = useSeen<HTMLSpanElement>();
  return (
    <span
      ref={ref}
      style={{
        backgroundImage: `linear-gradient(${MARK}, ${MARK})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: seen ? "100% 100%" : "0% 100%",
        transition: `background-size 900ms ${EASE} 150ms`,
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        padding: "0.05em 0.2em",
        borderRadius: "0.25em",
      }}
    >
      {children}
    </span>
  );
}

/** Soft blur-and-rise entrance, once. */
export function Rise({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, seen } = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className={className} style={riseStyle(seen)}>
      {children}
    </div>
  );
}

/** Whether the enclosing figure has scrolled into view; drives its animations. */
const SeenCtx = createContext(true);
const useFigSeen = () => useContext(SeenCtx);

export function Fig({
  children,
  caption,
}: {
  children: React.ReactNode;
  caption?: React.ReactNode;
}) {
  const { ref, seen } = useSeen<HTMLDivElement>("0px 0px -18% 0px");
  return (
    <div ref={ref} className="my-12" style={riseStyle(seen)}>
      <figure>
        <SeenCtx.Provider value={seen}>{children}</SeenCtx.Provider>
        {caption && (
          <figcaption className="mt-4 text-[12.5px] leading-[1.6] text-neutral-400">
            {caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}

/** Table that scrolls sideways on a phone instead of squeezing. */
export function T({
  head,
  rows,
}: {
  head: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <Rise className="my-7 -mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[30rem] border-collapse text-left text-[13px] leading-[1.55]">
        <thead>
          <tr>
            {head.map((h) => (
              <th
                key={h}
                className="border-b border-neutral-300 py-2 pr-4 text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-400"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="align-top">
              {r.map((c, j) => (
                <td
                  key={j}
                  className={`border-b border-neutral-200 py-2.5 pr-4 ${
                    j === 0 ? "font-medium text-neutral-900" : "text-neutral-600"
                  }`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Rise>
  );
}

function Seg<V extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: V;
  onChange: (v: V) => void;
  options: [V, string][];
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5"
    >
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          onClick={() => onChange(v)}
          className={`rounded-md px-3 py-1 text-[12px] transition-colors ${
            v === value
              ? "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-500 hover:text-neutral-800"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** Labelled range input: the label and live value sit above the track. */
function Slide({
  label,
  shown,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  shown: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between text-[12.5px] text-neutral-500">
        <span>{label}</span>
        <span className="text-[15px] font-medium tabular-nums text-neutral-900">{shown}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block w-full"
        aria-label={label}
      />
    </label>
  );
}

function Stats({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl
      className="mt-5 grid gap-3 border-t border-neutral-200 pt-4"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="text-[10.5px] uppercase leading-tight tracking-[0.06em] text-neutral-400">
            {k}
          </dt>
          <dd className="mt-1 text-[14px] font-medium tabular-nums leading-tight text-neutral-900 sm:text-[16px]">
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The wobble filter every sketched shape points at. Render once per page. */
export function SketchDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <filter id="mh-wobble">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/** A ruled line drawn by hand. Has height so the filter has room to move it. */
function Rule({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-3 ${className}`}
      style={{ background: `linear-gradient(${INK}, ${INK}) center / 100% 1.5px no-repeat`, ...SK }}
    />
  );
}

/** Smooth curve through points, the way a hand would join them. */
function smooth(p: [number, number][], k = 0.2) {
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i];
    const b = p[i];
    const c = p[i + 1];
    const e = p[i + 2] ?? c;
    d += ` C${(b[0] + (c[0] - a[0]) * k).toFixed(1)},${(b[1] + (c[1] - a[1]) * k).toFixed(1)} ${(
      c[0] - (e[0] - b[0]) * k
    ).toFixed(1)},${(c[1] - (e[1] - b[1]) * k).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  return d;
}

/** Two pen strokes: a y axis with an arrowhead and an x axis, with their names. */
function Axes({
  x0,
  y0,
  x1,
  top,
  xLabel,
  yLabel,
}: {
  x0: number;
  y0: number;
  x1: number;
  top: number;
  xLabel?: string;
  yLabel?: string;
}) {
  return (
    <>
      <g
        filter="url(#mh-wobble)"
        fill="none"
        stroke={INK}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={`M${x0},${top} L${x0},${y0} L${x1},${y0}`} />
        <path d={`M${x0 - 3.5},${top + 7} L${x0},${top} L${x0 + 3.5},${top + 7}`} />
      </g>
      {xLabel && (
        <text x={(x0 + x1) / 2} y={y0 + 17} textAnchor="middle" fontSize="12" fill={INK}>
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text
          transform={`translate(${x0 - 9},${(top + y0) / 2}) rotate(-90)`}
          textAnchor="middle"
          fontSize="12"
          fill={INK}
        >
          {yLabel}
        </text>
      )}
    </>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <span
      className="inline-block size-2.5 shrink-0 rounded-full"
      style={{ background: color }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* contents rail                                                               */
/* -------------------------------------------------------------------------- */

export function Toc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((e): e is HTMLElement => !!e);
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-15% 0px -75% 0px" }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav
      aria-label="Chapters"
      className="fixed left-[calc(50%-35rem)] top-[8.5rem] hidden w-[12rem] xl:block"
    >
      <ol className="space-y-1.5 text-[12.5px] leading-snug">
        {items.map((i, n) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={`flex gap-2 transition-colors ${
                active === i.id
                  ? "text-neutral-900"
                  : "text-neutral-400 hover:text-neutral-600"
              }`}
            >
              <span className="w-4 shrink-0 tabular-nums">
                {String(n + 1).padStart(2, "0")}
              </span>
              <span>{i.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* hero drawing: coins drop onto three stacks, then a sprout grows             */
/* -------------------------------------------------------------------------- */

function CoinStack({
  x,
  n,
  base,
  delay,
}: {
  x: number;
  n: number;
  base: number;
  delay: number;
}) {
  const coins = [];
  for (let k = 0; k < n; k++) {
    const y = base - k * 11;
    coins.push(
      <g
        key={k}
        style={{ animation: `mhDrop 420ms ${EASE} both`, animationDelay: `${delay + k * 90}ms` }}
      >
        <path
          d={`M${x - 30},${y - 9} v9 a30,9 0 0 0 60,0 v-9`}
          fill="#fff"
          stroke={INK}
          strokeWidth="1.4"
        />
        <ellipse
          cx={x}
          cy={y - 9}
          rx="30"
          ry="9"
          fill={k === n - 1 ? MARK : "#fff"}
          stroke={INK}
          strokeWidth="1.4"
        />
      </g>
    );
  }
  return <g>{coins}</g>;
}

const HERO_STRIKE = { centre: "₹", top: "THE MONEY HANDBOOK", bottom: "INDIA · 2026" };
const HERO_STACKS: Stack[] = [
  { n: 3, metal: "copper", strike: HERO_STRIKE },
  { n: 6, metal: "silver", strike: HERO_STRIKE },
  { n: 10, metal: "gold", strike: HERO_STRIKE },
];

export function HeroCoins() {
  return (
    <div className="h-[220px]">
      <CoinStacks
        stacks={HERO_STACKS}
        r={58}
        thickness={11}
        height={220}
        label="Three stacks of metal coins, copper, silver and gold, each taller than the last"
        fallback={<HeroDrawing />}
      />
    </div>
  );
}

function HeroDrawing() {
  const base = 178;
  const top = base - 8 * 11 - 9; // top face of the tallest stack
  return (
    <svg
      viewBox="0 0 360 200"
      className="mx-auto block h-auto w-full max-w-[22rem]"
      role="img"
      aria-label="Three stacks of coins, each taller than the last, with a small plant growing from the tallest"
    >
      <g filter="url(#mh-wobble)" strokeLinecap="round" strokeLinejoin="round">
        <line x1="24" y1={base + 9} x2="336" y2={base + 9} stroke={INK} strokeOpacity="0.25" strokeWidth="1.2" />
        <CoinStack x={90} n={2} base={base} delay={150} />
        <CoinStack x={180} n={5} base={base} delay={350} />
        <CoinStack x={270} n={8} base={base} delay={700} />
        <g
          style={{
            animation: `mhGrow 700ms ${EASE} both`,
            animationDelay: "1500ms",
            transformBox: "fill-box",
            transformOrigin: "50% 100%",
          }}
        >
          <path d={`M270,${top} C270,${top - 18} 268,${top - 30} 272,${top - 46}`} fill="none" stroke={INK} strokeWidth="1.5" />
          <path d={`M271,${top - 24} C256,${top - 26} 248,${top - 38} 250,${top - 48} C262,${top - 46} 270,${top - 38} 271,${top - 24} Z`} fill={MARK} stroke={INK} strokeWidth="1.4" />
          <path d={`M272,${top - 44} C284,${top - 44} 294,${top - 54} 294,${top - 66} C282,${top - 66} 272,${top - 58} 272,${top - 44} Z`} fill={MARK} stroke={INK} strokeWidth="1.4" />
        </g>
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* the order: steps that build themselves                                      */
/* -------------------------------------------------------------------------- */

function StairsBody() {
  const seen = useFigSeen();
  const [hover, setHover] = useState<number | null>(null);
  const steps = [
    ["Two accounts", "ch. 1"],
    ["Emergency fund", "ch. 2"],
    ["Insurance", "ch. 4–5"],
    ["Invest", "ch. 6–10"],
    ["Goals & review", "ch. 11–13"],
  ];
  const lit = hover ?? steps.length - 1;
  return (
    <>
      <div
        className="grid h-[168px] grid-cols-5 items-end gap-1.5"
        onMouseLeave={() => setHover(null)}
      >
        {steps.map(([name, ch], i) => (
          <div
            key={name}
            onMouseEnter={() => setHover(i)}
            className="relative"
            style={{
              height: seen ? 64 + i * 26 : 0,
              opacity: seen ? 1 : 0,
              transition: `height 800ms ${EASE} ${i * 130}ms, opacity 300ms ease ${i * 130}ms`,
            }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-t-md border-[1.5px] border-b-0 border-neutral-900"
              style={{
                background: (hover === null ? i === lit : i <= lit) ? MARK : "#fff",
                transition: "background 250ms ease",
                ...SK,
              }}
            />
            <div
              className={`${HAND} relative flex h-full flex-col justify-between overflow-hidden px-1.5 pt-2 pb-1.5 sm:px-2.5`}
            >
              <span className="text-[12px] font-medium leading-tight text-neutral-900 sm:text-[13.5px]">
                {name}
              </span>
              <span className="text-[11px] text-neutral-500">{ch}</span>
            </div>
          </div>
        ))}
      </div>
      <Rule className="-my-1.5" />
    </>
  );
}

export function OrderStairs() {
  return (
    <Fig caption="Build from the left. Each step protects the ones after it: without the first three, one bad month forces you to sell investments at the worst time.">
      <StairsBody />
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* the split, on your own salary                                               */
/* -------------------------------------------------------------------------- */

export function SplitBar() {
  const [pay, setPay] = useState(80000);
  const parts: [string, number, string, string][] = [
    ["Needs", 40, HATCH, "rent, food, bills, EMIs"],
    ["Wants", 20, "#fff", "eating out, travel, gadgets"],
    ["Investments", 40, MARK, "moved on salary day"],
  ];
  return (
    <Fig caption="A starting split of take-home pay. If needs take more than 40% today, hold wants at 20% and raise the investing share with every pay rise.">
      <Slide
        label="Monthly take-home pay"
        shown={inr(pay)}
        value={pay}
        min={20000}
        max={300000}
        step={5000}
        onChange={setPay}
      />
      <div className="relative mt-5 h-14">
        <div
          aria-hidden="true"
          className="absolute inset-0 flex overflow-hidden rounded-md border-[1.5px] border-neutral-900"
          style={SK}
        >
          {parts.map(([name, pct, bg]) => (
            <div
              key={name}
              className="border-r-[1.5px] border-neutral-900 last:border-r-0"
              style={{ width: `${pct}%`, background: bg }}
            />
          ))}
        </div>
        <div className="relative flex h-full">
          {parts.map(([name, pct]) => (
            <div
              key={name}
              className="flex flex-col items-center justify-center leading-tight"
              style={{ width: `${pct}%` }}
            >
              <span className="text-[15px] font-medium tabular-nums text-neutral-900">
                <Rupees value={(pay * pct) / 100} ms={300} />
              </span>
              <span className="text-[11.5px] text-neutral-600">{pct}%</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex text-[12.5px] leading-snug">
        {parts.map(([name, pct, , eg]) => (
          <div key={name} style={{ width: `${pct}%` }} className="pr-2">
            <div className="font-medium text-neutral-900">{name}</div>
            <div className="text-neutral-500">{eg}</div>
          </div>
        ))}
      </div>
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* card utilisation                                                            */
/* -------------------------------------------------------------------------- */

export function UtilisationBar() {
  const [spent, setSpent] = useState(22000);
  const limit = 100000;
  const pct = Math.round((spent / limit) * 100);
  const ok = pct <= 30;
  return (
    <Fig caption="Utilisation is the share of your total card limit that you have used, shown here on a ₹1 lakh limit.">
      <Slide
        label="Spent on the card this month"
        shown={inr(spent)}
        value={spent}
        min={0}
        max={limit}
        step={1000}
        onChange={setSpent}
      />
      <div className="relative mt-8">
        <div
          className="h-7 overflow-hidden rounded-md border-[1.5px] border-neutral-900 bg-white"
          style={SK}
        >
          <div
            className="h-full"
            style={{
              width: `${pct}%`,
              background: ok ? MARK : INK,
              transition: `width 300ms ${EASE}, background 300ms ease`,
            }}
          />
        </div>
        <div
          className="absolute -top-1.5 h-10 border-l border-dashed border-neutral-900"
          style={{ left: "30%" }}
        />
        <span
          className="absolute -top-6 -translate-x-1/2 text-[10.5px] text-neutral-500"
          style={{ left: "30%" }}
        >
          30%
        </span>
      </div>
      <p className="mt-3 text-[13px] text-neutral-700">
        <span className="font-medium tabular-nums text-neutral-900">{pct}% used.</span>{" "}
        {ok
          ? "Comfortable. Stay under the line."
          : "Too high. Above 30% the score starts to suffer, even if you pay in full."}
      </p>
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* health cover: slide the bill up the tower                                   */
/* -------------------------------------------------------------------------- */

export function HealthStack() {
  const [bill, setBill] = useState(18);
  const base = Math.min(bill, 10);
  const topup = clamp(bill - 10, 0, 40);
  const self = Math.max(0, bill - 50);
  const PX = 4; // the tower is 60 lakh tall, 4px per lakh
  // name, range, starts at, size (lakh), empty colour, filled colour
  const blocks: [string, string, number, number, string, string][] = [
    ["Base policy", "₹0 to 10 lakh", 0, 10, "#fff", HATCH],
    ["Super top-up", "₹10 to 50 lakh", 10, 40, "hsl(48 90% 93%)", MARK],
    ["Not covered", "above ₹50 lakh", 50, 10, "#fff", INK],
  ];
  const paid: [string, number, string][] = [
    ["Base pays", base, "#d4d4d4"],
    ["Top-up pays", topup, MARK],
    ["You pay", self, INK],
  ];
  return (
    <Fig caption="Slide the bill. The base policy pays the first ₹10 lakh and the super top-up starts where its deductible ends, so a deductible equal to the base cover leaves no gap.">
      <Slide
        label="Hospital bill"
        shown={`₹${bill} lakh`}
        value={bill}
        min={1}
        max={60}
        onChange={setBill}
      />
      <div className="mt-6 flex items-end gap-12 sm:gap-16">
        <div className="relative w-28 shrink-0 sm:w-40">
          <div className="flex flex-col-reverse overflow-hidden rounded-md">
            {blocks.map(([name, range, from, size, pale, full], i) => {
              const fill = clamp((bill - from) / size, 0, 1);
              const dark = i === 2 && fill > 0.45;
              return (
                <div
                  key={name}
                  className={`relative border-neutral-900 ${i < 2 ? "border-t-[1.5px]" : ""} ${
                    i === 1 ? "border-dashed" : ""
                  }`}
                  style={{ height: size * PX, background: pale }}
                >
                  <div
                    className="absolute inset-x-0 bottom-0"
                    style={{
                      height: `${fill * 100}%`,
                      background: full,
                      transition: `height 350ms ${EASE}`,
                    }}
                  />
                  <div
                    className={`${HAND} relative flex h-full flex-col items-center justify-center text-center text-[12px] leading-tight transition-colors`}
                    style={{ color: dark ? "#fff" : INK }}
                  >
                    <span className="font-medium">{name}</span>
                    <span style={{ opacity: 0.6 }}>{range}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-md border-[1.5px] border-neutral-900"
            style={SK}
          />
          {/* the bill's level */}
          <div
            className="pointer-events-none absolute -right-2 left-0 border-t-[1.5px] border-neutral-900"
            style={{ bottom: bill * PX, transition: `bottom 350ms ${EASE}` }}
          >
            <span
              className={`${HAND} absolute -top-2.5 left-full ml-1 whitespace-nowrap text-[13px] text-neutral-900`}
            >
              bill
            </span>
          </div>
        </div>
        <dl className="flex-1 space-y-3 pb-1 text-[12.5px]">
          {paid.map(([k, v, color]) => (
            <div
              key={k}
              className="flex items-baseline justify-between gap-3 border-b border-neutral-100 pb-2"
            >
              <dt className="flex items-center gap-2 text-neutral-500">
                <Dot color={color} />
                {k}
              </dt>
              <dd
                className={`text-[15px] font-medium tabular-nums ${
                  v === 0 ? "text-neutral-300" : "text-neutral-900"
                }`}
              >
                <Rupees value={v * 1e5} ms={350} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* the three assets: a chart you can scrub                                     */
/* -------------------------------------------------------------------------- */

/* Invented yearly returns, shaped like the real thing: equity is jagged with
   one crash, gold jumps in that crash, debt plods. Schematic, not history. */
const EQ = [14, 22, -6, 28, 9, 31, -38, 12, 35, 18, -4, 24, 16, 8, 27, -12, 21, 15, 19, 11];
const GD = [3, 2, 6, 1, 4, 2, 26, 9, -4, 5, 8, 2, 6, 7, 3, 14, 4, 6, 5, 7];
const DB = EQ.map(() => 7);
const MIX = EQ.map((e, i) => 0.6 * e + 0.3 * DB[i] + 0.1 * GD[i]);
const CRASH = 7; // the year that ends in the crash

function compound(returns: number[]) {
  const out = [100];
  for (const r of returns) out.push(out[out.length - 1] * (1 + r / 100));
  return out;
}
const YEARS = EQ.length;

type Line = {
  key: string;
  name: string;
  color: string;
  returns: number[];
  values: number[];
  dashed?: boolean;
};
const LINES: Line[] = [
  { key: "debt", name: "Debt", color: GREY, returns: DB, values: compound(DB) },
  { key: "gold", name: "Gold", color: GOLD, returns: GD, values: compound(GD) },
  { key: "equity", name: "Equity", color: INK, returns: EQ, values: compound(EQ) },
  { key: "mix", name: "All three, 60/30/10", color: INK, returns: MIX, values: compound(MIX), dashed: true },
];
const TOP = LINES[2].values[YEARS];

const GOLD_INK = "hsl(40 80% 36%)"; // gold dark enough to read as lettering
const ROLE_LABEL: Record<string, [string, string]> = {
  equity: ["Equity", INK],
  mix: ["All three", INK],
  debt: ["Debt", "#737373"],
  gold: ["Gold", GOLD_INK],
};

function RolesBody() {
  const seen = useFigSeen();
  const [at, setAt] = useState(YEARS);

  const W = 400;
  const X0 = 30;
  const X1 = 292;
  const x = (i: number) => X0 + (i * (X1 - X0)) / YEARS;
  // log scale, so a fall looks as deep early on as it would later
  const y = (v: number) => 158 - (Math.log(v / 100) / Math.log(TOP / 100)) * 138;
  const pts = (s: number[]) => s.map((v, i) => [x(i), y(v)] as [number, number]);

  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setAt(clamp(Math.round(((px - X0) / (X1 - X0)) * YEARS), 0, YEARS));
  };

  return (
    <>
      <svg
        viewBox={`0 0 ${W} 182`}
        className={`${HAND} block h-auto w-full cursor-ew-resize select-none`}
        style={{ touchAction: "pan-y" }}
        onPointerMove={move}
        onPointerDown={move}
        role="img"
        aria-label="Schematic growth of equity, debt, gold and a mix of all three over 20 years, with one crash"
      >
        <rect
          x={x(CRASH - 1)}
          y="16"
          width={x(CRASH) - x(CRASH - 1)}
          height="146"
          fill={INK}
          fillOpacity={seen ? 0.06 : 0}
          style={{ transition: "fill-opacity 600ms ease 900ms" }}
        />
        <text x={x(CRASH - 0.5)} y="11" textAnchor="middle" fontSize="11" fill="#737373">
          crash
        </text>
        <Axes x0={22} y0={162} x1={300} top={6} yLabel="Value" />
        <g filter="url(#mh-wobble)">
          {LINES.map((l, n) =>
            l.dashed ? (
              // a dashed line can't use the draw-in trick, so it fades in last
              <path
                key={l.key}
                d={smooth(pts(l.values))}
                fill="none"
                stroke={l.color}
                strokeWidth="1.6"
                strokeDasharray="1 5"
                strokeLinecap="round"
                style={{ opacity: seen ? 1 : 0, transition: "opacity 700ms ease 1900ms" }}
              />
            ) : (
              <path
                key={l.key}
                d={smooth(pts(l.values))}
                pathLength={1}
                fill="none"
                stroke={l.color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: 1,
                  strokeDashoffset: seen ? 0 : 1,
                  transition: `stroke-dashoffset 1800ms ${EASE} ${n * 220}ms`,
                }}
              />
            )
          )}
        </g>
        {/* names sit at the end of each line, so no legend is needed */}
        <g style={{ opacity: seen ? 1 : 0, transition: "opacity 500ms ease 1800ms" }}>
          {LINES.map((l) => (
            <text
              key={l.key}
              x={X1 + 8}
              y={y(l.values[YEARS]) + 4}
              fontSize="12.5"
              fill={ROLE_LABEL[l.key][1]}
            >
              {ROLE_LABEL[l.key][0]} ₹{Math.round(l.values[at]).toLocaleString("en-IN")}
            </text>
          ))}
          <text x={x(at)} y="177" textAnchor="middle" fontSize="12" fill={INK}>
            {at === 0 ? "start" : `year ${at}`}
          </text>
          {/* scrubber */}
          <line
            x1={x(at)}
            y1="16"
            x2={x(at)}
            y2="162"
            stroke={INK}
            strokeOpacity="0.4"
            strokeDasharray="2 3"
          />
          {LINES.map((l) => (
            <circle
              key={l.key}
              cx={x(at)}
              cy={y(l.values[at])}
              r={l.dashed ? 3 : 3.5}
              fill={l.dashed ? "#fff" : l.color}
              stroke={l.dashed ? INK : "#fafafa"}
              strokeWidth="1.5"
            />
          ))}
        </g>
      </svg>
    </>
  );
}

export function AssetRoles() {
  return (
    <Fig caption="Invented returns, not history: ₹100 in each over 20 years. Move across the chart to year 7. Equity falls 38%, gold jumps, and a 60/30/10 mix of all three falls about half as far.">
      <RolesBody />
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* your mix: donut + the path it follows as you age                            */
/* -------------------------------------------------------------------------- */

type Risk = "low" | "medium" | "high";
const equityAt = (age: number, risk: Risk) =>
  clamp(100 - age + (risk === "low" ? -15 : risk === "high" ? 10 : 0), 30, 85);

export function AllocationCalc() {
  const [age, setAge] = useState(28);
  const [risk, setRisk] = useState<Risk>("medium");
  const equity = equityAt(age, risk);
  const gold = 10;
  const debt = 100 - equity - gold;

  const X0 = 36;
  const X1 = 318;
  const gx = (a: number) => X0 + ((a - 18) / 52) * (X1 - X0);
  const gy = (e: number) => 98 - ((e - 30) / 55) * 64;
  const glide = Array.from({ length: 53 }, (_, i) => {
    const a = 18 + i;
    return `${i ? "L" : "M"}${gx(a).toFixed(1)},${gy(equityAt(a, risk)).toFixed(1)}`;
  }).join(" ");
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 400;
    setAge(clamp(Math.round(18 + ((px - X0) / (X1 - X0)) * 52), 18, 70));
  };
  const parts: [number, string][] = [
    [equity, "equity"],
    [debt, "debt"],
    [gold, "gold"],
  ];

  return (
    <Fig caption="Equity is 100 minus your age, 15 lower for low risk tolerance and 10 higher for high, kept between 30% and 85%. Gold is 10% and debt is the rest.">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="flex items-baseline gap-x-5 text-[13px] text-neutral-500">
          {parts.map(([pct, name]) => (
            <span key={name}>
              <span className="mr-1 text-[22px] font-medium tabular-nums tracking-tight text-neutral-900">
                {pct}%
              </span>
              {name}
            </span>
          ))}
        </p>
        <Seg<Risk>
          label="Risk tolerance"
          value={risk}
          onChange={setRisk}
          options={[
            ["low", "Low risk"],
            ["medium", "Medium"],
            ["high", "High"],
          ]}
        />
      </div>
      <svg
        viewBox="0 0 400 124"
        className={`${HAND} mt-4 block h-auto w-full cursor-ew-resize select-none`}
        style={{ touchAction: "pan-y" }}
        onPointerMove={move}
        onPointerDown={move}
        role="img"
        aria-label={`Equity share falling with age; at ${age} it is ${equity} percent`}
      >
        <Axes x0={24} y0={104} x1={330} top={6} xLabel="Age" yLabel="Equity" />
        <path
          d={glide}
          fill="none"
          stroke={GREY}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#mh-wobble)"
        />
        <line
          x1={gx(age)}
          y1={gy(equity)}
          x2={gx(age)}
          y2="104"
          stroke={INK}
          strokeOpacity="0.45"
          strokeDasharray="2 3"
        />
        <circle cx={gx(age)} cy={gy(equity)} r="4.5" fill={INK} />
        <text x={gx(age)} y={gy(equity) - 10} textAnchor="middle" fontSize="13" fill={INK}>
          you, {age}
        </text>
      </svg>
      <input
        type="range"
        className="sr-only"
        min={18}
        max={70}
        value={age}
        onChange={(e) => setAge(Number(e.target.value))}
        aria-label="Your age"
      />
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* fees: two curves and the widening gap between them                          */
/* -------------------------------------------------------------------------- */

function FeeBody() {
  const seen = useFigSeen();
  const [years, setYears] = useState(30);
  const MAXY = 40;
  const direct = (t: number) => Math.pow(1.12, t) * 1e5;
  const regular = (t: number) => Math.pow(1.11, t) * 1e5;
  const top = direct(MAXY);

  const x = (t: number) => 30 + (t / MAXY) * 280;
  const y = (v: number) => 150 - (v / top) * 132;
  const pts = (f: (t: number) => number, to: number) =>
    Array.from({ length: to + 1 }, (_, t) => `${x(t).toFixed(1)},${y(f(t)).toFixed(1)}`);
  const line = (f: (t: number) => number, to: number) => `M${pts(f, to).join(" L")}`;
  const gap = `M${pts(direct, years).join(" L")} L${pts(regular, years).reverse().join(" L")} Z`;

  const d = direct(years);
  const r = regular(years);
  const less = Math.round((1 - r / d) * 100);
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * 400;
    setYears(clamp(Math.round(((px - 30) / 280) * MAXY), 5, MAXY));
  };

  return (
    <>
      <svg
        viewBox="0 0 400 176"
        className={`${HAND} block h-auto w-full cursor-ew-resize select-none`}
        onPointerMove={move}
        onPointerDown={move}
        role="img"
        aria-label="Growth of a direct plan and a regular plan, with the gap between them widening every year"
        style={{ opacity: seen ? 1 : 0, transition: "opacity 700ms ease 200ms", touchAction: "pan-y" }}
      >
        <Axes x0={22} y0={154} x1={330} top={6} yLabel="Value" />
        <g filter="url(#mh-wobble)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={line(direct, MAXY)} stroke={INK} strokeOpacity="0.16" strokeWidth="1.5" />
          <path d={line(regular, MAXY)} stroke={GREY} strokeOpacity="0.3" strokeWidth="1.5" />
          <path d={gap} fill={MARK} fillOpacity="0.75" />
          <path d={line(direct, years)} stroke={INK} strokeWidth="2" />
          <path d={line(regular, years)} stroke={GREY} strokeWidth="2" />
        </g>
        <text x={x(MAXY) + 8} y={y(direct(MAXY)) + 8} fontSize="12.5" fill={INK}>
          Direct
        </text>
        <text x={x(MAXY) + 8} y={y(regular(MAXY)) + 6} fontSize="12.5" fill="#737373">
          Regular
        </text>
        <line
          x1={x(years)}
          y1={y(d)}
          x2={x(years)}
          y2="154"
          stroke={INK}
          strokeOpacity="0.45"
          strokeDasharray="2 3"
        />
        <circle cx={x(years)} cy={y(d)} r="4" fill={INK} />
        <circle cx={x(years)} cy={y(r)} r="4" fill={GREY} />
        <text x={x(years)} y="170" textAnchor="middle" fontSize="12" fill={INK}>
          {years} years
        </text>
      </svg>
      <input
        type="range"
        className="sr-only"
        min={5}
        max={MAXY}
        value={years}
        onChange={(e) => setYears(Number(e.target.value))}
        aria-label="Years held"
      />
      <p className="mt-2 text-[14px] leading-[1.6] text-neutral-600">
        <span className="font-medium tabular-nums text-neutral-900">
          <Rupees value={d} ms={300} />
        </span>{" "}
        in the direct plan,{" "}
        <span className="font-medium tabular-nums text-neutral-900">
          <Rupees value={r} ms={300} />
        </span>{" "}
        in the regular one. The 1% fee took{" "}
        <span className="font-medium tabular-nums text-neutral-900">
          <Rupees value={d - r} ms={300} />
        </span>
        , {less}% of your money.
      </p>
    </>
  );
}

export function FeeDrag() {
  return (
    <Fig caption="₹1 lakh invested once, at an illustrative 12% a year before the extra 1% a regular plan pays the distributor. Move across the chart to change the years.">
      <FeeBody />
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* gold: a coin with two true sides                                            */
/* -------------------------------------------------------------------------- */

export function GoldCoin() {
  return (
    <Fig caption="Both sides are true. Gold earns nothing on its own, and a small share of it still steadies everything else you hold.">
      <div className="h-[240px]">
        <SpinCoin
          front={{ centre: "10%", top: "OF YOUR PORTFOLIO", bottom: "A SHOCK ABSORBER" }}
          back={{ centre: "0%", top: "INTEREST IT PAYS", bottom: "EARNS NOTHING ITSELF" }}
          label="A gold coin. One side reads 10% of your portfolio, the other 0% interest. Drag to turn it, press Enter to flip it."
        />
      </div>
      <p className="text-center text-[13px] text-neutral-500">drag to turn · tap to flip</p>
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* futures and options: 100 traders                                            */
/* -------------------------------------------------------------------------- */

function DotsBody() {
  const seen = useFigSeen();
  const lost = useTween(seen ? 88 : 0, 1700);
  return (
    <>
      <div className="mb-4 flex items-baseline gap-2">
        <span className="text-[34px] font-medium leading-none tabular-nums tracking-tight text-neutral-900">
          {Math.round(lost)}
        </span>
        <span className="text-[13px] text-neutral-500">of every 100 traders lost money</span>
      </div>
      <div
        className="grid max-w-[25rem] gap-[5px]"
        style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))", ...SK }}
        role="img"
        aria-label="100 dots, 88 dark for traders who lost money and 12 yellow for those who did not"
      >
        {Array.from({ length: 100 }, (_, i) => (
          <span
            key={i}
            className="aspect-square rounded-full"
            style={{
              background: !seen ? "#e5e5e5" : i < 88 ? INK : GOLD,
              transform: seen ? "none" : "scale(0.6)",
              transition: `background 300ms ease ${i * 17}ms, transform 400ms ${EASE} ${i * 17}ms`,
            }}
          />
        ))}
      </div>
    </>
  );
}

export function LossDots() {
  return (
    <Fig caption="Individual futures and options traders in 2025-26 (SEBI).">
      <DotsBody />
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* the behaviour gap                                                           */
/* -------------------------------------------------------------------------- */

const GAP_STACKS: Stack[] = [
  { n: 33, metal: "gold", strike: { centre: "19%", top: "WHAT THE FUNDS", bottom: "RETURNED A YEAR" } },
  { n: 13, metal: "silver", strike: { centre: "14%", top: "WHAT INVESTORS", bottom: "EARNED A YEAR" } },
];

function GapBody() {
  const seen = useFigSeen();
  const years = 20;
  const fund = Math.pow(1.191, years) * 1e5;
  const investor = Math.pow(1.138, years) * 1e5;
  const rows: [string, string, number][] = [
    ["The funds", "19.1% a year", fund],
    ["The average investor", "13.8% a year", investor],
  ];
  return (
    <>
      <div className="h-[300px]">
        <CoinStacks
          stacks={GAP_STACKS}
          r={40}
          thickness={7}
          height={300}
          play={seen}
          label="Two stacks of coins: 33 gold coins for what the funds returned, 13 silver coins for what the average investor earned"
        />
      </div>
      <div className="mt-2 flex justify-center">
        {rows.map(([who, rate, v]) => (
          <div key={who} className="w-[124px] text-center leading-tight">
            <div className="text-[20px] font-medium tabular-nums text-neutral-900">
              <Rupees value={seen ? v : 1e5} ms={2400} />
            </div>
            <div className="mt-1 text-[13px] text-neutral-700">{who}</div>
            <div className="text-[12px] text-neutral-500">{rate}</div>
          </div>
        ))}
      </div>
      <p className="mt-5 text-[14px] text-neutral-700">
        Buying after rises and selling after falls cost the average investor{" "}
        <span className="font-medium text-neutral-900">{inr(fund - investor)}</span> on every ₹1
        lakh.
      </p>
    </>
  );
}

export function BehaviourGap() {
  return (
    <Fig caption="What ₹1 lakh became over the 20 years from 2003 to 2022 at each rate; one coin is ₹1 lakh. Same funds; the only difference is when people bought and sold. Click the coins to drop them again.">
      <GapBody />
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* goals                                                                       */
/* -------------------------------------------------------------------------- */

export function HorizonBar() {
  const parts: [string, string, string, string][] = [
    ["Under 3 years", "Deposits, debt funds", "plan at 7%", "#fff"],
    ["3 to 7 years", "Half equity, half debt", "plan at 9%", HATCH],
    ["Over 7 years", "Mostly equity", "plan at 10%", MARK],
  ];
  return (
    <Fig caption="The date picks the asset. The return is a deliberately cautious planning figure, not a forecast.">
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute inset-0 grid grid-cols-3 overflow-hidden rounded-md border-[1.5px] border-neutral-900"
          style={SK}
        >
          {parts.map(([when, , , bg]) => (
            <div
              key={when}
              className="border-r-[1.5px] border-neutral-900 last:border-r-0"
              style={{ background: bg }}
            />
          ))}
        </div>
        <div className={`${HAND} relative grid grid-cols-3`}>
          {parts.map(([when, what, r]) => (
            <div key={when} className="p-2.5 text-[12.5px] leading-snug sm:p-3 sm:text-[13.5px]">
              <div className="font-medium text-neutral-900">{when}</div>
              <div className="mt-1 text-neutral-700">{what}</div>
              <div className="mt-1 text-neutral-500">{r}</div>
            </div>
          ))}
        </div>
      </div>
    </Fig>
  );
}

type Kind = "general" | "education" | "medical";
const INFLATION: Record<Kind, number> = { general: 6, education: 8, medical: 12 };

export function GoalCalc() {
  const [lakh, setLakh] = useState(20);
  const [years, setYears] = useState(10);
  const [kind, setKind] = useState<Kind>("general");

  const today = lakh * 1e5;
  const infl = INFLATION[kind];
  const target = today * Math.pow(1 + infl / 100, years);
  const ret = years < 3 ? 7 : years <= 7 ? 9 : 10;
  const where =
    years < 3 ? "Deposits and debt funds" : years <= 7 ? "Half equity, half debt" : "Mostly equity";
  const m = ret / 100 / 12;
  const n = years * 12;
  const monthly = (target * m) / (Math.pow(1 + m, n) - 1);
  const paid = monthly * n;

  return (
    <Fig caption={`Inflated at ${infl}% a year, invested monthly at a cautious ${ret}% a year. Starting from zero; anything already saved lowers the monthly figure.`}>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <Slide
          label="Cost in today’s rupees"
          shown={inr(today)}
          value={lakh}
          min={1}
          max={200}
          onChange={setLakh}
        />
        <Slide
          label="Needed in"
          shown={`${years} ${years === 1 ? "year" : "years"}`}
          value={years}
          min={1}
          max={30}
          onChange={setYears}
        />
      </div>
      <div className="mt-4">
        <Seg<Kind>
          label="Type of cost"
          value={kind}
          onChange={setKind}
          options={[
            ["general", "General"],
            ["education", "Education"],
            ["medical", "Medical"],
          ]}
        />
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.06em] text-neutral-400">
            Save every month
          </div>
          <div className="mt-1 text-[30px] font-medium leading-none tabular-nums tracking-tight text-neutral-900">
            <Rupees value={monthly} ms={350} />
          </div>
        </div>
        <div className="text-right text-[12.5px] leading-snug text-neutral-500">
          to reach{" "}
          <span className="font-medium tabular-nums text-neutral-900">
            <Rupees value={target} ms={350} />
          </span>
          <br />
          {where}
        </div>
      </div>

      <div
        className="mt-5 flex h-2 overflow-hidden rounded-full"
      >
        <div
          style={{
            width: `${(paid / target) * 100}%`,
            background: INK,
            transition: `width 450ms ${EASE}`,
          }}
        />
        <div className="flex-1" style={{ background: MARK }} />
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 text-[12px] text-neutral-500">
        <span className="flex items-center gap-1.5">
          <Dot color={INK} />
          You put in
          <span className="font-medium tabular-nums text-neutral-900">
            <Rupees value={paid} ms={350} />
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <Dot color={MARK} />
          Growth adds
          <span className="font-medium tabular-nums text-neutral-900">
            <Rupees value={target - paid} ms={350} />
          </span>
        </span>
      </div>
    </Fig>
  );
}

/* -------------------------------------------------------------------------- */
/* tax: fill the slabs with your salary                                        */
/* -------------------------------------------------------------------------- */

const SLABS: [string, number][] = [
  ["0–4", 0],
  ["4–8", 5],
  ["8–12", 10],
  ["12–16", 15],
  ["16–20", 20],
  ["20–24", 25],
  ["24+", 30],
];
const TAX_MAX = 50e5; // surcharge starts above ₹50 lakh; the slider stops there
const SLAB_COLS = "repeat(6, minmax(0, 1fr)) minmax(0, 2.2fr)";

function newRegime(salary: number) {
  const taxable = Math.max(0, salary - 75000);
  let slab = 0;
  SLABS.forEach(([, rate], j) => {
    const lo = j * 4e5;
    const hi = j < 6 ? lo + 4e5 : Infinity;
    if (taxable > lo) slab += (Math.min(taxable, hi) - lo) * (rate / 100);
  });
  const rebate = taxable <= 12e5;
  // just above ₹12 lakh, tax is capped at the income over ₹12 lakh (marginal relief)
  const tax = rebate ? 0 : Math.min(slab, taxable - 12e5) * 1.04;
  return { taxable, tax, rebate };
}

export function TaxStairs() {
  const [salary, setSalary] = useState(18e5);
  const { taxable, tax, rebate } = newRegime(salary);
  const rate = (tax / salary) * 100;
  const shownRate = useTween(rate, 300);

  return (
    <Fig caption="New regime, 2026-27. Bands are ₹ lakh of taxable income, and each rate applies only inside its band. Includes the standard deduction, rebate, marginal relief and 4% cess; the surcharge above ₹50 lakh is left out.">
      <Slide
        label="Yearly salary"
        shown={inr(salary)}
        value={salary}
        min={3e5}
        max={TAX_MAX}
        step={25000}
        onChange={setSalary}
      />
      <div className="mt-6 grid items-end gap-1" style={{ gridTemplateColumns: SLAB_COLS }}>
        {SLABS.map(([band, r], j) => {
          const lo = j * 4e5;
          const hi = j < 6 ? lo + 4e5 : TAX_MAX;
          const fill = clamp((taxable - lo) / (hi - lo), 0, 1);
          return (
            <div key={band} className="text-center">
              <div
                className={`${HAND} mb-0.5 text-[13px] tabular-nums transition-colors`}
                style={{ color: fill > 0 ? INK : GREY }}
              >
                {r === 0 ? "Nil" : `${r}%`}
              </div>
              <div
                className="relative overflow-hidden rounded-t-sm border-[1.5px] border-b-0 border-neutral-900 bg-white"
                style={{ height: 8 + r * 3.6, ...SK }}
              >
                <div
                  className="absolute inset-y-0 left-0"
                  style={{
                    width: `${fill * 100}%`,
                    background: rebate ? HATCH : MARK,
                    transition: `width 250ms ${EASE}, background 300ms ease`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <Rule className="-my-1.5" />
      <div
        className={`${HAND} mt-1.5 grid gap-1 text-center text-[11.5px] tabular-nums text-neutral-500 sm:text-[12.5px]`}
        style={{ gridTemplateColumns: SLAB_COLS }}
      >
        {SLABS.map(([band]) => (
          <span key={band}>{band}</span>
        ))}
      </div>
      <Stats
        items={[
          ["Taxable income", <Rupees key="t" value={taxable} ms={300} />],
          ["Tax for the year", <Rupees key="x" value={tax} ms={300} />],
          ["Share of salary", `${shownRate.toFixed(1)}%`],
        ]}
      />
    </Fig>
  );
}
