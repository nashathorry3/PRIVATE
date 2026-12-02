"use client";

import { useCallback, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { beforeAfter } from "@/lib/content";
import Container from "./ui/Container";
import Eyebrow from "./ui/Eyebrow";
import Reveal from "./ui/Reveal";
import SmartImage from "./ui/SmartImage";

export default function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = useCallback((clientX: number) => {
    const el = frame.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const { labels } = beforeAfter;
  // When no dedicated "before" photo exists, the same image is aged with filters
  // so both sides always show the identical room.
  const beforeSrc = beforeAfter.before ?? beforeAfter.after;
  const beforeFilter = beforeAfter.before ? "" : "grayscale(0.85) sepia(0.35) contrast(0.8) brightness(0.72) blur(0.4px)";

  return (
    <section className="bg-paper py-24 md:py-32">
      <Container>
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <Eyebrow>{beforeAfter.eyebrow}</Eyebrow>
            <h2 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
              {beforeAfter.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
            <p className="text-pretty text-lg leading-relaxed text-slate">{beforeAfter.text}</p>
          </Reveal>
        </div>

        <Reveal delay={0.15} className="mt-12">
          <div
            ref={frame}
            className="relative aspect-[4/3] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-xl border border-black/10 bg-surface focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 sm:aspect-[16/9]"
            onPointerDown={(e) => {
              dragging.current = true;
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              update(e.clientX);
            }}
            onPointerMove={(e) => dragging.current && update(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {/* After (base layer) */}
            <SmartImage
              src={beforeAfter.after}
              alt={`${labels.after}: renovierter Wohnraum`}
              seed="before-after"
              loading="lazy"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Before (clipped layer) */}
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <SmartImage
                src={beforeSrc}
                alt={`${labels.before}: derselbe Raum vor der Renovierung`}
                seed="before-after"
                loading="lazy"
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ filter: beforeFilter }}
              />
              {!beforeAfter.before && (
                <div
                  aria-hidden
                  className="absolute inset-0 mix-blend-multiply"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(115deg, rgba(90,70,40,0.10) 0 2px, transparent 2px 9px), radial-gradient(80% 80% at 50% 50%, transparent 40%, rgba(40,30,20,0.45))",
                  }}
                />
              )}
            </div>

            {/* Labels */}
            <span className="pointer-events-none absolute left-4 top-4 rounded-md bg-ink/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
              {labels.before}
            </span>
            <span className="pointer-events-none absolute right-4 top-4 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white">
              {labels.after}
            </span>

            {/* Handle */}
            <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
              <div className="absolute inset-y-0 -translate-x-1/2 border-l-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" />
              <div className="absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-black/10 bg-white text-ink shadow-lg">
                <MoveHorizontal className="h-5 w-5" />
              </div>
            </div>

            {/* Accessible range control */}
            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label={`Vergleich ${labels.before} / ${labels.after}`}
              className="absolute inset-x-0 bottom-0 h-full w-full cursor-ew-resize opacity-0"
              onPointerDown={(e) => e.stopPropagation()}
              tabIndex={0}
              style={{ pointerEvents: "none" }}
            />
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-3 divide-x divide-black/10 rounded-xl border border-black/10 bg-white">
          {beforeAfter.facts.map((f) => (
            <div key={f.label} className="px-4 py-5 text-center sm:px-8">
              <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">{f.value}</p>
              <p className="mt-1 text-xs text-slate sm:text-sm">{f.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
