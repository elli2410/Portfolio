"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Boot screen. It is server-rendered as an opaque cover so the page never
 * flashes an empty or half-styled world, but its terminal text only fades in
 * after a short grace period (CSS). If the site is ready before then, the
 * cover just fades away and the loader is never seen.
 *
 * Every module below flips to done only when the real thing has happened:
 * hydration, each font loaded, each critical image decoded, the scene painted.
 */
const MODULES = [
  { id: "sys", label: "CORE" },
  { id: "f1", label: "GLYPHS A" },
  { id: "f2", label: "GLYPHS B" },
  { id: "i1", label: "RUNNER" },
  { id: "i2", label: "PORTRAIT" },
  { id: "scene", label: "WORLD" },
] as const;
type Id = (typeof MODULES)[number]["id"];

const FADE_MS = 420;
const FAILSAFE_MS = 8000;

export default function BootScreen() {
  const [done, setDone] = useState<Partial<Record<Id, boolean>>>({});
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dead = false;
    const timers: number[] = [];
    const mark = (k: Id) => {
      if (!dead) setDone((d) => (d[k] ? d : { ...d, [k]: true }));
    };
    mark("sys");

    const font = (spec: string, k: Id) => {
      const f = document.fonts;
      (f ? f.load(spec) : Promise.resolve()).catch(() => {}).then(() => mark(k));
    };
    font('16px "Silkscreen"', "f1");
    font('16px "VT323"', "f2");

    const img = (src: string, k: Id) => {
      const i = new Image();
      i.onload = () => mark(k);
      i.onerror = () => mark(k); // never block the site on one missing image
      i.src = src;
    };
    img("/diorama/elli.png", "i1");
    img("/photo-pixel.png", "i2");

    // The scene mounts (and draws every canvas) before this effect runs;
    // two frames later it has actually been painted.
    requestAnimationFrame(() => requestAnimationFrame(() => mark("scene")));

    // Failsafe: a stalled request must not trap the visitor behind the loader.
    timers.push(
      window.setTimeout(() => {
        MODULES.forEach((m) => mark(m.id));
      }, FAILSAFE_MS),
    );
    return () => {
      dead = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  const count = MODULES.filter((m) => done[m.id]).length;
  const ready = count === MODULES.length;

  useEffect(() => {
    if (!ready) return;
    // Only hold on "WELCOME, RUNNER." if the visitor can actually see the
    // loader; otherwise leave right away.
    const seen = panelRef.current ? parseFloat(getComputedStyle(panelRef.current).opacity) > 0.05 : false;
    const slow = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = seen ? (slow ? 250 : 520) : 0;
    const a = window.setTimeout(() => setLeaving(true), hold);
    const b = window.setTimeout(() => setGone(true), hold + FADE_MS + 60);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [ready]);

  if (gone) return null;

  const sys = !!done.sys;
  const env = !!(done.f1 && done.f2 && done.i1 && done.i2);
  const scene = !!done.scene;
  const lines: { text: string; ok: boolean; show: boolean }[] = [
    { text: "INITIALIZING SYSTEM...", ok: sys, show: true },
    { text: "LOADING ENVIRONMENT...", ok: env, show: sys },
    { text: "ESTABLISHING CONNECTION...", ok: scene, show: env },
  ];
  const active = lines.filter((l) => l.show && !l.ok).length > 0;

  return (
    <div className={`boot${leaving ? " boot--leaving" : ""}`} role="status" aria-live="polite" aria-label="Loading portfolio" aria-hidden={leaving || undefined}>
      <div className="boot__panel" ref={panelRef}>
        <svg className="boot__logo" viewBox="0 0 13 11" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#2e4a66" d="M0 0h13v9H0z" />
          <path fill="#050b16" d="M1 1h11v7H1z" />
          <path fill="#5fe6d8" d="M3 3h2v2H3zM3 5h4v1H3z" />
          <path fill="#ffb347" d="M9 3h1v3H9z" />
          <path fill="#5d8099" d="M4 9h5v1H4zM3 10h7v1H3z" />
        </svg>
        <div className="boot__title">ELLI.SYS</div>
        <div className="boot__rule" aria-hidden="true" />
        <ul className="boot__lines">
          {lines.map(
            (l) =>
              l.show && (
                <li key={l.text} className={l.ok ? "is-ok" : "is-run"}>
                  <span className="boot__prompt">&gt;</span> {l.text}
                  {l.ok && <span className="boot__ok"> [ OK ]</span>}
                </li>
              ),
          )}
          {ready && (
            <li className="is-welcome">
              <span className="boot__prompt">&gt;</span> WELCOME, RUNNER.
              <span className="boot__cursor" aria-hidden="true" />
            </li>
          )}
          {!ready && active && (
            <li aria-hidden="true">
              <span className="boot__prompt">&gt;</span>
              <span className="boot__cursor" />
            </li>
          )}
        </ul>
        <div className="boot__bar" aria-hidden="true">
          {MODULES.map((m) => (
            <i key={m.id} className={done[m.id] ? "on" : undefined} />
          ))}
        </div>
        <div className="boot__meta">
          MODULES {count}/{MODULES.length}
        </div>
      </div>
      <noscript>
        <style>{`.boot{display:none}`}</style>
      </noscript>
    </div>
  );
}
