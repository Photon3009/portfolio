"use client";

/**
 * Metal coins in WebGL. Each coin is two discs and a reeded edge; the face is
 * a height map drawn on a 2D canvas (rim, beads, a legend on each arc, a
 * struck centre) and lit by a small painted studio. Loaded lazily, so three.js
 * only ships to readers of this article.
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const METAL = { gold: 0xf1c56b, silver: 0xdadbe2, copper: 0xdb9166 } as const;
export type Metal = keyof typeof METAL;
export type Strike = { centre: string; top: string; bottom: string };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TILT = -1.16; // stacks are seen from above and in front
const AXIS = [0, -Math.sin(TILT), Math.cos(TILT)]; // which way a tilted stack grows

/* -------------------------------------------------------------------------- */
/* textures                                                                    */
/* -------------------------------------------------------------------------- */

function canvas(w: number, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** Height map and patina for one coin face. */
function strike(S: number, s: Strike | null, aniso: number) {
  const [a, x] = canvas(S);
  const R = S / 2;
  x.fillStyle = "#585858";
  x.fillRect(0, 0, S, S);
  x.translate(R, R);
  x.strokeStyle = "#fff";
  x.lineWidth = S * 0.05;
  x.beginPath();
  x.arc(0, 0, R * 0.95, 0, 7);
  x.stroke();
  if (s) {
    x.strokeStyle = "#b9b9b9";
    x.lineWidth = S * 0.007;
    x.beginPath();
    x.arc(0, 0, R * 0.87, 0, 7);
    x.stroke();
    x.fillStyle = "#e8e8e8";
    for (let i = 0; i < 60; i++) {
      const an = (i / 60) * 6.2832;
      x.beginPath();
      x.arc(Math.cos(an) * R * 0.815, Math.sin(an) * R * 0.815, S * 0.008, 0, 7);
      x.fill();
    }
    const fs = S * 0.07;
    const rad = R * 0.665;
    const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
    x.font = `700 ${fs}px ${sans}`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = "#f4f4f4";
    const arc = (txt: string, up: boolean) => {
      const step = (fs * 0.82) / rad;
      const tot = step * (txt.length - 1);
      [...txt].forEach((ch, i) => {
        x.save();
        x.rotate(up ? i * step - tot / 2 : tot / 2 - i * step);
        x.translate(0, up ? -rad : rad);
        x.fillText(ch, 0, 0);
        x.restore();
      });
    };
    arc(s.top, true);
    arc(s.bottom, false);
    x.fillStyle = "#dcdcdc";
    for (const side of [-1, 1]) {
      x.save();
      x.translate(side * rad, 0);
      x.rotate(0.785);
      x.fillRect(-S * 0.012, -S * 0.012, S * 0.024, S * 0.024);
      x.restore();
    }
    const n = s.centre.length;
    const cs = S * (n <= 2 ? 0.4 : n === 3 ? 0.3 : n === 4 ? 0.24 : 0.19);
    x.font = `700 ${cs}px ${sans}`;
    x.fillStyle = "#fff";
    x.fillText(s.centre, 0, S * 0.022);
  }
  // soften the relief a little, then reuse it to darken the field
  const [b, y] = canvas(S);
  y.filter = `blur(${(S / 380).toFixed(2)}px)`;
  y.drawImage(a, 0, 0);
  const [m, z] = canvas(S);
  z.fillStyle = "#fff";
  z.fillRect(0, 0, S, S);
  z.globalCompositeOperation = "multiply";
  z.globalAlpha = 0.6;
  z.drawImage(b, 0, 0);
  const bump = new THREE.CanvasTexture(b);
  const map = new THREE.CanvasTexture(m);
  map.colorSpace = THREE.SRGBColorSpace;
  bump.anisotropy = map.anisotropy = aniso;
  return { bump, map };
}
type Face = ReturnType<typeof strike>;

/* -------------------------------------------------------------------------- */
/* stage: renderer, camera with 1 unit = 1 css pixel, studio reflections       */
/* -------------------------------------------------------------------------- */

type Coin = THREE.Group & { body: THREE.Group };

function makeStage(el: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const D = 1400;
  const cam = new THREE.PerspectiveCamera(30, 1, 50, 4000);
  cam.position.z = D;

  // a studio to reflect: soft white boxes, a dark flag and a warm card on a grey sweep
  const [ec, ex] = canvas(1024, 512);
  const g = ex.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.42, "#d6d3dc");
  g.addColorStop(0.56, "#8a8792");
  g.addColorStop(1, "#2f2d35");
  ex.fillStyle = g;
  ex.fillRect(0, 0, 1024, 512);
  ex.fillStyle = "#fff";
  ex.fillRect(90, 50, 240, 160);
  ex.fillRect(600, 20, 150, 120);
  ex.fillStyle = "#17161b";
  ex.fillRect(370, 140, 170, 220);
  ex.fillRect(850, 110, 100, 250);
  ex.fillStyle = "#ffe6bd";
  ex.fillRect(690, 250, 220, 90);
  const et = new THREE.CanvasTexture(ec);
  et.mapping = THREE.EquirectangularReflectionMapping;
  et.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(et).texture;
  et.dispose();
  pm.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-400, 600, 900);
  scene.add(key);

  // reeded edge and a soft contact shadow, shared by every coin
  const [rc, rx] = canvas(8);
  rx.fillStyle = "#333";
  rx.fillRect(0, 0, 8, 8);
  rx.fillStyle = "#fff";
  rx.fillRect(0, 0, 4, 8);
  const reed = new THREE.CanvasTexture(rc);
  reed.wrapS = THREE.RepeatWrapping;
  reed.repeat.set(110, 1);

  const [sc, sx] = canvas(128);
  const sg = sx.createRadialGradient(64, 64, 6, 64, 64, 64);
  sg.addColorStop(0, "rgba(28,22,48,.38)");
  sg.addColorStop(0.45, "rgba(28,22,48,.13)");
  sg.addColorStop(0.82, "rgba(28,22,48,0)");
  sg.addColorStop(1, "rgba(28,22,48,0)");
  sx.fillStyle = sg;
  sx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);

  const aniso = renderer.capabilities.getMaxAnisotropy();
  const size = { w: 1, h: 1 };
  const fit = () => {
    size.w = el.clientWidth || 1;
    size.h = el.clientHeight || 1;
    renderer.setSize(size.w, size.h, false);
    cam.aspect = size.w / size.h;
    cam.fov = (2 * Math.atan(size.h / 2 / D) * 180) / Math.PI;
    cam.updateProjectionMatrix();
  };
  fit();

  const discs = new Map<number, THREE.CircleGeometry>();
  const edges = new Map<string, THREE.CylinderGeometry>();

  function coin(r: number, t: number, metal: Metal, front: Face, back: Face = front): Coin {
    const color = METAL[metal];
    const bumpScale = clamp((3 * r) / 110, 0.9, 3.2);
    const mat = (f: Face) =>
      new THREE.MeshStandardMaterial({
        color,
        metalness: 1,
        roughness: 0.3,
        map: f.map,
        bumpMap: f.bump,
        bumpScale,
      });
    if (!discs.has(r)) discs.set(r, new THREE.CircleGeometry(r, 72));
    const k = `${r}:${t}`;
    if (!edges.has(k)) {
      const e = new THREE.CylinderGeometry(r, r, t, 72, 1, true);
      e.rotateX(Math.PI / 2);
      edges.set(k, e);
    }
    const A = new THREE.Mesh(discs.get(r), mat(front));
    A.position.z = t / 2;
    const B = new THREE.Mesh(discs.get(r), mat(back));
    B.rotation.y = Math.PI;
    B.position.z = -t / 2;
    const E = new THREE.Mesh(
      edges.get(k),
      new THREE.MeshStandardMaterial({
        color,
        metalness: 1,
        roughness: 0.4,
        bumpMap: reed,
        bumpScale: 1.6,
      })
    );
    const body = new THREE.Group();
    body.add(A, B, E);
    const group = new THREE.Group() as Coin;
    group.add(body);
    group.body = body;
    scene.add(group);
    return group;
  }

  function shadow(w: number, h: number) {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    s.scale.set(w, h, 1);
    s.renderOrder = -1;
    scene.add(s);
    return s;
  }

  return {
    size,
    fit,
    key,
    coin,
    shadow,
    face: (px: number, s: Strike | null) => strike(px, s, aniso),
    render: () => renderer.render(scene, cam),
    dispose: () => {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.map?.dispose();
        mat.bumpMap?.dispose();
        mat.dispose();
      });
      discs.forEach((d) => d.dispose());
      edges.forEach((e) => e.dispose());
      renderer.dispose();
    },
  };
}
type Stage = ReturnType<typeof makeStage>;

/**
 * Runs a scene on a canvas: builds it once, draws only while it is on screen,
 * and tracks the pointer relative to the canvas. `build` returns the per-frame
 * update. Reports failure (no WebGL) so the caller can show something else.
 */
function useScene(
  build: (stage: Stage, ptr: { x: number; y: number; over: boolean }) => (t: number) => void,
  onFail: () => void
) {
  const ref = useRef<HTMLCanvasElement>(null);
  const saved = useRef({ build, onFail });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stage: Stage;
    try {
      stage = makeStage(el);
    } catch {
      saved.current.onFail();
      return;
    }
    const ptr = { x: 0, y: 0, over: false };
    const update = saved.current.build(stage, ptr);

    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      ptr.x = e.clientX - b.left - b.width / 2;
      ptr.y = b.height / 2 - (e.clientY - b.top);
      ptr.over =
        e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
    };
    window.addEventListener("pointermove", move, { passive: true });

    let raf = 0;
    let visible = false;
    const frame = (ms: number) => {
      const t = ms / 1000;
      if (ptr.over) stage.key.position.set(ptr.x * 3, ptr.y * 3 + 300, 900);
      else stage.key.position.set(-400 + Math.sin(t * 0.5) * 260, 600, 900);
      update(t);
      stage.render();
      if (visible) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      (es) => {
        const now = es[0].isIntersecting;
        if (now && !visible) raf = requestAnimationFrame(frame);
        visible = now;
      },
      { rootMargin: "120px" }
    );
    io.observe(el);
    const ro = new ResizeObserver(() => stage.fit());
    ro.observe(el);

    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      stage.dispose();
    };
  }, []);
  return ref;
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* -------------------------------------------------------------------------- */
/* stacks of coins that drop into place                                        */
/* -------------------------------------------------------------------------- */

export type Stack = { n: number; metal: Metal; strike: Strike };

export function CoinStacks({
  stacks,
  r = 46,
  thickness = 9,
  height,
  play = true,
  label,
  fallback = null,
}: {
  stacks: Stack[];
  /** coin radius and thickness, in css pixels */
  r?: number;
  thickness?: number;
  height: number;
  /** coins start dropping once this turns true */
  play?: boolean;
  label: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const playRef = useRef(play);
  playRef.current = play;
  const replay = useRef(0);

  const ref = useScene(
    (stage, ptr) => {
      const still = reducedMotion();
      const built = stacks.map((s, i) => {
        const face = stage.face(256, s.strike);
        const coins = Array.from({ length: s.n }, (_, j) => {
          const c = stage.coin(r, thickness, s.metal, face);
          c.rotation.x = TILT;
          c.body.rotation.z = (((j * 5 + i * 3) % 7) - 3) * 0.1;
          c.visible = false;
          return c;
        });
        return { coins, shade: stage.shadow(r * 2.9, r * 1.05) };
      });
      const total = stacks.reduce((a, s) => a + s.n, 0);
      const gapT = Math.min(0.09, 2.4 / total); // the whole drop takes about 2.4s
      let t0 = -1;
      let seenReplay = 0;
      let lean = 0;

      return (t) => {
        if (replay.current !== seenReplay) {
          seenReplay = replay.current;
          t0 = t;
        }
        if (t0 < 0 && playRef.current) t0 = t;
        const { w, h } = stage.size;
        const gap = Math.min(w / stacks.length, r * 3.1);
        const base = -h / 2 + r * 0.42 + 12;
        lean = lerp(lean, ptr.over ? clamp(ptr.x / w, -0.5, 0.5) : 0, 0.06);
        let before = 0;
        built.forEach(({ coins, shade }, i) => {
          const x = (i - (stacks.length - 1) / 2) * gap;
          coins.forEach((c, j) => {
            const start = (before + j) * gapT;
            const u = still ? (t0 < 0 ? 0 : 1) : t0 < 0 ? 0 : clamp((t - t0 - start) / 0.55);
            const e = 1 - Math.pow(1 - u, 3);
            c.visible = u > 0;
            c.position.set(
              x + (j % 2 ? 1.5 : -1.5) + lean * j * 1.2,
              base + j * thickness * AXIS[1] + (1 - e) * h * 0.9,
              j * thickness * AXIS[2]
            );
            c.rotation.x = TILT + (1 - e) * 0.9;
            // the top coin turns slowly, so its face keeps catching the light
            if (j === coins.length - 1 && !still) c.body.rotation.z += 0.003;
          });
          shade.position.set(x + 6, base - r * 0.3, -80);
          shade.visible = coins[0].visible;
          before += coins.length;
        });
      };
    },
    () => setFailed(true)
  );

  if (failed) return <>{fallback}</>;
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      title="Click to drop them again"
      onClick={() => (replay.current += 1)}
      className="block w-full cursor-pointer"
      style={{ height }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* one large coin: drag to turn, tap to flip                                   */
/* -------------------------------------------------------------------------- */

export function SpinCoin({
  front,
  back,
  metal = "gold",
  r = 92,
  height = 280,
  label,
}: {
  front: Strike;
  back: Strike;
  metal?: Metal;
  r?: number;
  height?: number;
  label: string;
}) {
  const [failed, setFailed] = useState(false);
  const state = useRef({ spin: 0, vel: 0, flipTo: 0, drag: null as null | { x: number; moved: number } });

  const ref = useScene(
    (stage, ptr) => {
      const still = reducedMotion();
      const c = stage.coin(r, r * 0.13, metal, stage.face(1024, front), stage.face(1024, back));
      const shade = stage.shadow(r * 2.7, r * 2.7);
      shade.position.set(r * 0.1, -r * 0.22, -60);
      let flip = 0;
      return (t) => {
        const s = state.current;
        if (!s.drag) {
          s.spin += s.vel;
          s.vel *= 0.95;
        }
        flip = lerp(flip, s.flipTo, 0.09);
        const fl = still ? 0 : 1;
        const { w, h } = stage.size;
        const tx = ptr.over ? clamp(ptr.x / w, -0.5, 0.5) : 0;
        const ty = ptr.over ? clamp(-ptr.y / h, -0.5, 0.5) : 0;
        c.body.rotation.set(
          Math.sin(t * 0.7) * 0.12 * fl + ty * 0.5,
          s.spin + flip + Math.sin(t * 0.5) * 0.22 * fl + tx * 0.5,
          0
        );
      };
    },
    () => setFailed(true)
  );

  if (failed) return null;
  const s = state.current;
  return (
    <canvas
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={label}
      className="mx-auto block w-full cursor-grab outline-offset-4 focus-visible:outline-2 focus-visible:outline-neutral-900 active:cursor-grabbing"
      style={{ height, touchAction: "pan-y" }}
      onPointerDown={(e) => {
        s.drag = { x: e.clientX, moved: 0 };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!s.drag) return;
        const dx = e.clientX - s.drag.x;
        s.drag.x = e.clientX;
        s.drag.moved += Math.abs(dx);
        s.vel = dx * 0.012;
        s.spin += s.vel;
      }}
      onPointerUp={() => {
        if (s.drag && s.drag.moved < 6) s.flipTo += Math.PI;
        s.drag = null;
      }}
      onPointerCancel={() => (s.drag = null)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          s.flipTo += Math.PI;
        }
      }}
    />
  );
}
