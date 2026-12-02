"use client";

import { motion } from "framer-motion";
import { process } from "@/lib/content";
import Container from "./ui/Container";
import Eyebrow from "./ui/Eyebrow";
import Reveal from "./ui/Reveal";
import SmartImage from "./ui/SmartImage";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Process() {
  return (
    <section id="ablauf" className="bg-paper py-24 md:py-32">
      <Container>
        <Reveal className="max-w-2xl">
          <Eyebrow>{process.eyebrow}</Eyebrow>
          <h2 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            {process.title}
          </h2>
        </Reveal>

        {/* Progress rule */}
        <div className="relative mt-14 hidden h-px bg-black/10 lg:block">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.6, ease }}
            className="absolute inset-0 origin-left bg-accent"
          />
        </div>

        <ol className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {process.steps.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: i * 0.12, ease }}
              className="group flex flex-col"
            >
              <div className="overflow-hidden rounded-xl border border-black/10 bg-surface">
                <SmartImage
                  src={step.image}
                  alt={step.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-6 flex items-center gap-3">
                <span className="text-4xl font-extrabold tracking-tight text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="h-px flex-1 bg-black/10" />
              </div>
              <h3 className="mt-4 text-xl font-bold tracking-tight">{step.title}</h3>
              <p className="mt-2 text-pretty leading-relaxed text-slate">{step.text}</p>
              <div className="mt-6 h-px bg-black/10 transition-colors duration-300 group-hover:bg-accent" />
            </motion.li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
