"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import { brand, hero } from "@/lib/content";
import Container from "./ui/Container";
import Button from "./ui/Button";
import SmartImage from "./ui/SmartImage";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  // useScroll targets the (non-sticky) section itself.
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, reduce ? 1.08 : 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink">
      <motion.div style={{ y, scale }} className="absolute inset-0 -z-10 will-change-transform">
        <SmartImage
          src={hero.image}
          alt="Hell renoviertes Wohnzimmer mit natürlichem Licht"
          className="h-full w-full object-cover"
          fetchPriority="high"
        />
      </motion.div>
      {/* Left-weighted scrim for contrast */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/45 to-black/5" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

      <Container className="relative pb-16 pt-36 md:pb-24">
        <motion.div style={{ y: contentY, opacity: contentOpacity }} className="grid items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {hero.eyebrow}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1, ease }}
              className="text-balance text-4xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl"
            >
              {hero.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease }}
              className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-white/80 sm:text-lg"
            >
              {hero.text}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Button href={hero.primaryCta.href} className="px-6 py-3.5">
                {hero.primaryCta.label}
              </Button>
              <Button href={hero.secondaryCta.href} variant="ghost-light" className="px-6 py-3.5">
                {hero.secondaryCta.label}
              </Button>
            </motion.div>
          </div>

          {/* Brand badge */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.55, ease }}
            className="lg:col-span-4 lg:col-start-9 lg:justify-self-end"
          >
            <div className="w-full max-w-sm rounded-xl border border-white/15 bg-white/10 p-6 text-white backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {brand.name} {brand.suffix}
                </span>
                <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
                  Meisterbetrieb
                </span>
              </div>
              <div className="mt-5 flex items-end gap-3">
                <span className="text-5xl font-extrabold tracking-tight">{hero.badge.value}</span>
                <div className="pb-1.5">
                  <div className="flex gap-0.5 text-amber-300" aria-label="5 von 5 Sternen">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-white/70">{hero.badge.label}</p>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
                {hero.stats.map((s) => (
                  <div key={s.label}>
                    <p className="text-lg font-bold tracking-tight">{s.value}</p>
                    <p className="text-[11px] leading-tight text-white/65">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
