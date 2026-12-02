"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { story } from "@/lib/content";
import Eyebrow from "./ui/Eyebrow";
import SmartImage from "./ui/SmartImage";

const ease = [0.22, 1, 0.36, 1] as const;

function BeatIndicator({
  index,
  total,
  progress,
  active,
  title,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  active: boolean;
  title: string;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const scaleX = useTransform(progress, [start, end], [0, 1], { clamp: true });

  return (
    <li className="flex-1">
      <div className="relative h-0.5 overflow-hidden rounded-full bg-black/10">
        <motion.div style={{ scaleX }} className="absolute inset-0 origin-left bg-accent" />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className={`font-mono text-xs transition-colors ${active ? "text-accent" : "text-slate/70"}`}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <span
          className={`hidden text-xs font-medium leading-snug transition-colors md:line-clamp-2 ${
            active ? "text-ink" : "text-slate/60"
          }`}
        >
          {title.split(/[.–]/)[0]}
        </span>
      </div>
    </li>
  );
}

export default function StoryScroll() {
  // Scroll target is the tall, non-sticky outer wrapper.
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  const total = story.beats.length;

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(total - 1, Math.max(0, Math.floor(v * total)));
    setActive((prev) => (prev === i ? prev : i));
  });

  const imgScale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["4%", "-4%"]);
  const glowX = useTransform(scrollYProgress, [0, 1], ["30%", "70%"]);
  const glow = useTransform(glowX, (x) => `radial-gradient(60% 70% at ${x} 35%, rgba(255,255,255,0.85), rgba(255,255,255,0) 70%)`);

  const beat = story.beats[active];

  return (
    <section id="ueber-uns" aria-label={story.eyebrow} className="relative bg-surface">
      <div ref={ref} className="relative min-h-[260vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          {/* Studio wall backdrop */}
          <motion.div aria-hidden style={{ backgroundImage: glow }} className="absolute inset-0" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-b from-[#e2dfd7] to-[#d8d4ca]" />
          <div aria-hidden className="absolute inset-x-0 bottom-[22%] h-px bg-black/10" />

          <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-center gap-8 px-6 pb-8 pt-20 lg:grid lg:grid-cols-12 lg:items-center lg:gap-16 lg:py-0">
            {/* Left: statements */}
            <div className="order-2 flex flex-col lg:order-1 lg:col-span-6">
              <div className="flex items-center justify-between">
                <Eyebrow>{story.eyebrow}</Eyebrow>
                <span className="font-mono text-sm text-slate">
                  <span className="text-ink">{String(active + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
                </span>
              </div>

              <div className="relative mt-6 min-h-[11rem] sm:min-h-[13rem] lg:mt-8 lg:min-h-[19rem]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
                    transition={{ duration: 0.5, ease }}
                  >
                    <h2 className="text-balance text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl lg:text-[3.4rem]">
                      {beat.title}
                    </h2>
                    <p className="mt-5 max-w-lg text-pretty text-base leading-relaxed text-slate sm:text-lg">{beat.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <ol className="mt-8 flex gap-4 lg:mt-12" aria-label="Fortschritt">
                {story.beats.map((b, i) => (
                  <BeatIndicator
                    key={b.title}
                    index={i}
                    total={total}
                    progress={scrollYProgress}
                    active={i === active}
                    title={b.title}
                  />
                ))}
              </ol>
            </div>

            {/* Right: subject */}
            <div className="relative order-1 h-[32vh] shrink-0 sm:h-[40vh] lg:order-2 lg:col-span-5 lg:col-start-8 lg:h-[78vh]">
              <div className="relative h-full overflow-hidden rounded-xl border border-black/10 bg-[#dcd8ce]">
                <motion.div style={{ scale: imgScale, y: imgY }} className="h-full w-full will-change-transform">
                  <SmartImage
                    src={story.image}
                    alt={`${story.caption.name}, ${story.caption.role}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </motion.div>
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-lg border border-black/10 bg-white/85 px-4 py-3 backdrop-blur">
                  <div>
                    <p className="text-sm font-bold">{story.caption.name}</p>
                    <p className="text-xs text-slate">{story.caption.role}</p>
                  </div>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white">
                    {String(active + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
