"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { gallery } from "@/lib/content";
import Container from "./ui/Container";
import Eyebrow from "./ui/Eyebrow";
import Reveal from "./ui/Reveal";
import SmartImage from "./ui/SmartImage";

export default function Gallery() {
  return (
    <section id="projekte" className="bg-surface-2 py-24 md:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <Eyebrow>{gallery.eyebrow}</Eyebrow>
            <h2 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
              {gallery.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-pretty leading-relaxed text-slate">{gallery.text}</p>
          </Reveal>
        </div>

        {/* Masonry via CSS columns */}
        <div className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
          {gallery.items.map((item, i) => (
            <motion.figure
              key={item.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group relative break-inside-avoid overflow-hidden rounded-xl border border-black/10 bg-surface"
            >
              <div className={`${item.ratio} overflow-hidden`}>
                <SmartImage
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-5 pt-16 text-white">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75">{item.tag}</span>
                  <p className="mt-1 text-base font-semibold">{item.title}</p>
                </div>
                <span className="grid h-9 w-9 shrink-0 translate-y-2 place-items-center rounded-full bg-white text-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
