"use client";

import { motion, cubicBezier } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

const textContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const textChar = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const container = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
    },
  },
};

const fadeUpSoft = {
  hidden: {
    opacity: 0,
    y: 28,
    filter: "blur(6px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: cubicBezier(0.22, 1, 0.36, 1),
    },
  },
};

export default function HomePage() {
  const [batchId, setBatchId] = useState("");

  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#0F172A] overflow-hidden">
      {/* Top-center brand */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 flex items-baseline">
        <Link href="/">
          <span className="font-serif italic text-2xl text-[#1F7A63]">
            ProofLeaf
          </span>
        </Link>

        {/* Subtle Dot - Optional, remove if you want purely text */}
        <span className="ml-1 h-1 w-1 rounded-full bg-[#A7D7C5]" />
      </div>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center justify-center px-6">
        {/* Floating botanical accents */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 0.25, y: 0 }}
          transition={{ duration: 2.2, ease: "easeOut" }}
          className="absolute -top-20 left-10 w-72 h-72 rounded-full bg-[#A7D7C5] blur-3xl"
        />

        <motion.div
          aria-hidden
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 0.2, y: 0 }}
          transition={{ duration: 2.5, ease: "easeOut", delay: 0.3 }}
          className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-[#1F7A63] blur-[120px]"
        />

        {/* Botanical breeze layer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              aria-hidden
              initial={false}
              animate={{
                opacity: 0.22,
                x: ["-120vw", "120vw"],
                y: [0, i % 2 === 0 ? 14 : -14, 0],
              }}
              transition={{
                duration: 30 + i * 6,
                ease: "linear",
                repeat: Infinity,
                repeatType: "loop",
                delay: i * 4,
              }}
              className="absolute h-28 w-72 rounded-full blur-[60px]"
              style={{
                backgroundColor: "#A7D7C5",
                top: `${24 + i * 14}%`,
                willChange: "transform",
              }}
            />
          ))}
        </div>

        {/* Content */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="relative z-10 max-w-4xl text-center"
        >
          <motion.h1
            variants={textContainer}
            initial="hidden"
            animate="visible"
            className="text-4xl md:text-6xl font-medium leading-tight"
          >
            {"Trace the truth behind".split("").map((char, i) => (
              <motion.span key={i} variants={textChar} className="inline-block">
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}
          </motion.h1>

          <motion.h1
            variants={textContainer}
            initial="hidden"
            animate="visible"
            className="text-4xl md:text-6xl font-medium leading-tight mt-2"
          >
            {"every".split("").map((char, i) => (
              <motion.span key={i} variants={textChar} className="inline-block">
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}

            <motion.span
              variants={textContainer}
              className="inline-block ml-3 font-serif italic text-[#1F7A63]"
            >
              {"Ayurvedic herb".split("").map((char, i) => (
                <motion.span
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: 0.7,
                        delay: 0.04 * i,
                        ease: "easeOut",
                      },
                    },
                  }}
                  className="inline-block"
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </motion.span>
          </motion.h1>

          <motion.p
            variants={fadeUpSoft}
            className="mt-8 text-lg text-[#475569] max-w-2xl mx-auto leading-relaxed"
          >
            ProofLeaf is a blockchain-based traceability system designed to
            verify sourcing, handling, and authenticity of Ayurvedic herbs —
            transparently and responsibly.
          </motion.p>

          <motion.div
            variants={fadeUpSoft}
            className="mt-12 flex justify-center"
          >
            <Link href="/login">
              <motion.button
                whileHover={{
                  y: -2,
                  boxShadow: "0px 8px 30px rgba(31, 122, 99, 0.25)",
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="px-10 py-3 rounded-full bg-[#1F7A63] text-white text-sm tracking-wide"
              >
                Verify a Batch
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* PROBLEM → SOLUTION */}
      <section className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-20 items-start">
            {/* Problem */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.16 },
                },
              }}
            >
              <motion.h2
                variants={fadeUpSoft}
                className="text-sm uppercase tracking-wider text-[#475569] mb-4"
              >
                The Problem
              </motion.h2>

              <motion.p
                variants={fadeUpSoft}
                className="text-2xl font-medium leading-snug mb-6"
              >
                The trust gap in
                <span className="font-serif italic ml-2 text-[#1F7A63]">
                  herbal medicine
                </span>
              </motion.p>

              <motion.p
                variants={fadeUpSoft}
                className="text-[#475569] leading-relaxed"
              >
                Ayurvedic herbs pass through complex supply chains — collectors,
                traders, processors, and certifiers — yet most records remain
                fragmented, opaque, or unverifiable.
              </motion.p>

              <motion.p
                variants={fadeUpSoft}
                className="mt-4 text-[#475569] leading-relaxed"
              >
                This lack of traceability affects consumer confidence,
                regulatory oversight, and long-term sustainability.
              </motion.p>
            </motion.div>

            {/* Divider (desktop only) */}
            <div className="hidden md:block absolute left-1/2 top-40 bottom-40 w-px bg-[#A7D7C5]/60" />

            {/* Solution */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.16 },
                },
              }}
            >
              <motion.h2
                variants={fadeUpSoft}
                className="text-sm uppercase tracking-wider text-[#1F7A63] mb-4"
              >
                The Approach
              </motion.h2>

              <motion.p
                variants={fadeUpSoft}
                className="text-2xl font-medium leading-snug mb-6"
              >
                A verifiable chain of
                <span className="font-serif italic text-[#1F7A63] ml-2">
                  custody
                </span>
              </motion.p>

              <motion.p
                variants={fadeUpSoft}
                className="text-[#475569] leading-relaxed"
              >
                ProofLeaf creates a unified, tamper-resistant record for
                each herbal batch — documenting origin, verification, and
                handling across its lifecycle.
              </motion.p>

              <motion.p
                variants={fadeUpSoft}
                className="mt-4 text-[#475569] leading-relaxed"
              >
                By combining structured data, document integrity, and immutable
                records, the system supports transparency without compromising
                usability.
              </motion.p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-40 px-6 border-y border-[#A7D7C5]/30 bg-white/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-24 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}
          >
            <motion.span
              variants={fadeUpSoft}
              className="text-[10px] uppercase tracking-[0.3em] text-[#1F7A63] font-bold"
            >
              Real-world Impact
            </motion.span>

            <motion.h2
              variants={fadeUpSoft}
              className="text-3xl md:text-4xl font-medium mt-4 mb-6 leading-tight"
            >
              Trust breaks down between{" "}
              <span className="font-serif italic">field</span> and{" "}
              <span className="font-serif italic">final product</span>.
            </motion.h2>

            <motion.p
              variants={fadeUpSoft}
              className="text-[#475569] leading-relaxed"
            >
              Even when herbs are ethically sourced and properly handled, that
              information is often lost as materials move across regions,
              organizations, and formats.
            </motion.p>

            <motion.p
              variants={fadeUpSoft}
              className="mt-4 text-[#475569] leading-relaxed"
            >
              ProofLeaf preserves this context by maintaining continuity
              between physical batches and their digital records — ensuring that
              provenance, verification, and intent remain intact throughout the
              journey.
            </motion.p>
          </motion.div>

          <div className="relative aspect-square flex items-center justify-center">
            <div className="absolute inset-0 border border-dashed border-[#A7D7C5] rounded-full animate-[spin_200s_linear_infinite]" />
            <div className="w-3/4 h-3/4 rounded-full bg-[#F7F9F8] border border-[#A7D7C5]/50 flex items-center justify-center p-12 text-center">
              <p className="font-serif italic text-[#1F7A63] text-xl">
                "Ensuring the sanctity of ancient wisdom through modern
                transparency."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-120px" }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.2 },
              },
            }}
            className="text-center mb-20"
          >
            <motion.h2
              variants={fadeUpSoft}
              className="text-3xl md:text-4xl font-medium"
            >
              How the system works
            </motion.h2>

            <motion.p
              variants={fadeUpSoft}
              className="mt-4 text-[#475569] max-w-2xl mx-auto"
            >
              A structured, verifiable flow — designed for clarity,
              auditability, and long-term trust.
            </motion.p>
          </motion.div>

          {/* Flow */}
          <div className="relative grid md:grid-cols-4 gap-12">
            {[
              {
                step: "Collect",
                desc: "Herbs are sourced and documented at origin with standardized metadata.",
              },
              {
                step: "Verify",
                desc: "Quality checks and certifications are reviewed and approved.",
              },
              {
                step: "Preserve",
                desc: "Documents are securely stored to ensure integrity and permanence.",
              },
              {
                step: "Record",
                desc: "A tamper-resistant reference is anchored for public verification.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.7,
                  ease: cubicBezier(0.22, 1, 0.36, 1),
                  delay: i * 0.15,
                }}
                whileHover={{
                  y: -4,
                }}
                className="relative bg-[#F7F9F8] rounded-2xl p-8 text-left"
              >
                <div className="w-10 h-10 rounded-full bg-[#A7D7C5] flex items-center justify-center text-[#1F7A63] font-medium mb-6">
                  {i + 1}
                </div>

                <h3 className="text-lg font-medium mb-3">{item.step}</h3>

                <p className="text-sm text-[#475569] leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}

            {/* Flow lines (desktop only) */}
            {/* <div className="hidden md:block absolute inset-x-12 top-1/2 h-px bg-[#A7D7C5]/50" /> */}
          </div>
        </div>
      </section>

      {/* TRUST & VERIFICATION */}
      <section className="relative py-36 px-6 bg-[#F7F9F8] overflow-hidden">
        {/* Soft authority backdrop */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.18 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="w-[520px] h-[520px] rounded-full border border-[#A7D7C5]/60" />
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-120px" }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.2 },
            },
          }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <motion.h2
            variants={fadeUpSoft}
            className="text-3xl md:text-4xl font-medium"
          >
            Built for
            <span className="font-serif italic text-[#1F7A63] ml-3">
              verification
            </span>
          </motion.h2>

          <motion.p
            variants={fadeUpSoft}
            className="mt-8 text-[#475569] leading-relaxed"
          >
            Every recorded step is designed to be independently reviewed,
            validated, and traced back to its source — without relying on opaque
            intermediaries.
          </motion.p>

          <motion.p
            variants={fadeUpSoft}
            className="mt-4 text-[#475569] leading-relaxed"
          >
            This approach supports regulatory oversight, academic research, and
            consumer confidence through consistent, tamper-resistant records.
          </motion.p>

          {/* Verification traits */}
          <motion.div
            variants={fadeUpSoft}
            className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm"
          >
            {[
              "Source-linked records",
              "Document integrity",
              "Publicly verifiable references",
            ].map((item) => (
              <div
                key={item}
                className="rounded-full px-5 py-2 bg-white border border-[#A7D7C5]/60 text-[#0F172A]"
              >
                {item}
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* CTA – VERIFY */}
      <section className="py-32 px-6 bg-[#1F7A63]">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.18 },
            },
          }}
          className="max-w-2xl mx-auto text-center text-white"
        >
          <motion.h2
            variants={fadeUpSoft}
            className="text-3xl md:text-4xl font-medium"
          >
            Verify a herbal batch
          </motion.h2>

          <motion.p
            variants={fadeUpSoft}
            className="mt-6 text-white/80 leading-relaxed"
          >
            Enter a batch identifier to view its sourcing, verification, and
            recorded history.
          </motion.p>

          <motion.div
            variants={fadeUpSoft}
            className="mt-12 flex flex-col sm:flex-row items-center gap-4 justify-center"
          >
            {/* IMPROVED INPUT STYLE */}
            <input
              type="text"
              placeholder="Batch ID"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full sm:w-64 px-6 py-3 rounded-full text-sm 
       bg-white text-[#0F172A] 
       placeholder-[#64748b]
       border-2 border-transparent
       focus:outline-none focus:border-[#A7D7C5]
       transition-all duration-200"
            />

            <Link href={batchId ? `/trace/${batchId}` : "#"}>
              <motion.button
                disabled={!batchId}
                whileHover={
                  batchId
                    ? { y: -2, boxShadow: "0px 10px 30px rgba(0,0,0,0.2)" }
                    : {}
                }
                whileTap={batchId ? { scale: 0.96 } : {}}
                transition={{ type: "spring", stiffness: 240, damping: 18 }}
                className={`px-8 py-3 rounded-full text-sm font-medium transition-colors
    ${
      batchId
        ? "bg-[#0F172A] text-white hover:bg-black"
        : "bg-gray-400 text-gray-700 cursor-not-allowed"
    }
  `}
              >
                View Record
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </main>
  );
}
