"use client";

import { motion, useScroll, useTransform, cubicBezier } from "framer-motion";
import { useState, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function BatchTimelinePage() {
  const params = useParams();
  const batchId = params?.batchId || "BATCH-2026-001";
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Mock batch data
  const batchData = {
    batchId: batchId,
    herbName: "Ashwagandha",
    botanicalName: "Withania somnifera",
    status: "verified",
    location: "Madhya Pradesh, India",
    quantity: "500 kg",
    timeline: [
      {
        id: 1,
        stage: "Origin Collection",
        role: "Collector",
        actor: "Ramesh Kumar",
        timestamp: "Jan 15, 2026 10:30 AM",
        location: "Village Pipliya, Madhya Pradesh",
        status: "verified",
        description:
          "Organic Ashwagandha roots harvested from certified organic farm. Soil pH: 6.5-7.5, Elevation: 450m above sea level.",
        icon: "🌱",
      },
      {
        id: 2,
        stage: "Quality Testing",
        role: "Laboratory",
        actor: "AYUSH Testing Lab",
        timestamp: "Jan 18, 2026 2:20 PM",
        location: "Bhopal, Madhya Pradesh",
        status: "verified",
        description:
          "Laboratory analysis confirmed authenticity. Withanolide content: 5.2% (meets standards).",
        icon: "🔬",
      },
      {
        id: 3,
        stage: "Processing",
        role: "Manufacturer",
        actor: "Herbal Wellness Pvt. Ltd.",
        timestamp: "Jan 22, 2026 9:15 AM",
        location: "Indore, Madhya Pradesh",
        status: "verified",
        description:
          "Roots cleaned, dried at 40°C, and powdered using traditional methods. GMP certified facility.",
        icon: "⚙️",
      },
      {
        id: 4,
        stage: "Final Verification",
        role: "Certifier",
        actor: "National Medicinal Plants Board",
        timestamp: "Jan 25, 2026 4:45 PM",
        location: "New Delhi, India",
        status: "verified",
        description:
          "Complete supply chain verified. All documentation approved. Batch meets quality standards.",
        icon: "✓",
      },
    ],
  };

  const lineProgress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <main
      ref={containerRef}
      className="min-h-screen bg-[#F7F9F8] text-[#0F172A] relative"
    >
      {/* Subtle animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.03, 0.06, 0.03],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 rounded-full bg-[#A7D7C5] blur-[100px]"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.02, 0.05, 0.02],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-[#1F7A63] blur-[120px]"
        />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-[#A7D7C5]/20">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard"
              className="group flex items-center gap-2 text-[#475569] hover:text-[#1F7A63] transition-colors"
            >
              <motion.svg
                whileHover={{ x: -3 }}
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </motion.svg>
              <span className="text-sm font-medium">Back to Dashboard</span>
            </Link>

            <Link href="/" className="font-serif italic text-xl text-[#1F7A63]">
              ProofLeaf
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-16 relative">
        {/* Batch Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: cubicBezier(0.22, 1, 0.36, 1) }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-block mb-6"
          >
            <div
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1F7A63] to-[#175c4d] 
                          flex items-center justify-center shadow-2xl shadow-[#1F7A63]/30"
            >
              <span className="text-4xl">🌿</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-4xl md:text-5xl font-medium mb-3"
          >
            {batchData.herbName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-[#64748b] italic mb-6"
          >
            {batchData.botanicalName}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#1F7A63]/10 
                     border border-[#1F7A63]/20 text-[#1F7A63]"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm font-medium">Fully Verified</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-[#64748b]"
          >
            <span className="flex items-center gap-1.5">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                />
              </svg>
              <span className="font-mono text-[#1F7A63]">
                {batchData.batchId}
              </span>
            </span>
            <span className="text-[#A7D7C5]">•</span>
            <span className="flex items-center gap-1.5">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
              {batchData.quantity}
            </span>
          </motion.div>
        </motion.div>

        {/* Journey Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="text-center mb-16"
        >
          <div
            className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white 
                        border border-[#A7D7C5]/30 shadow-sm"
          >
            <div className="w-2 h-2 rounded-full bg-[#1F7A63] animate-pulse" />
            <span className="text-sm font-medium text-[#475569]">
              Journey Timeline
            </span>
          </div>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Animated progress line */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-[#A7D7C5]/30 -translate-x-1/2" />
          <motion.div
            style={{ height: lineProgress }}
            className="absolute left-8 md:left-1/2 top-0 w-0.5 bg-gradient-to-b from-[#1F7A63] to-[#A7D7C5] -translate-x-1/2"
          />

          <div className="space-y-16">
            {batchData.timeline.map((stage, idx) => {
              const isEven = idx % 2 === 0;

              return (
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{
                    delay: idx * 0.2,
                    duration: 0.8,
                    ease: cubicBezier(0.22, 1, 0.36, 1),
                  }}
                  className="relative"
                >
                  <div
                    className={`flex items-center ${isEven ? "md:flex-row" : "md:flex-row-reverse"} gap-8`}
                  >
                    {/* Content Card */}
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="flex-1 md:max-w-[calc(50%-2rem)]"
                    >
                      <div
                        className="p-8 rounded-2xl bg-white border border-[#A7D7C5]/40 
                                    shadow-lg hover:shadow-xl hover:border-[#1F7A63]/40 
                                    transition-all duration-300 group"
                      >
                        {/* Stage Icon & Title */}
                        <div className="flex items-start gap-4 mb-4">
                          <motion.div
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            className="w-14 h-14 rounded-xl bg-[#1F7A63]/10 
                                     flex items-center justify-center flex-shrink-0
                                     group-hover:bg-[#1F7A63]/20 transition-colors"
                          >
                            <span className="text-2xl">{stage.icon}</span>
                          </motion.div>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-xl font-medium mb-1 group-hover:text-[#1F7A63] transition-colors">
                              {stage.stage}
                            </h3>
                            <p className="text-sm text-[#64748b]">
                              {stage.role}
                            </p>
                          </div>

                          <motion.div
                            initial={{ scale: 0 }}
                            whileInView={{ scale: 1 }}
                            transition={{
                              delay: idx * 0.2 + 0.3,
                              type: "spring",
                            }}
                            className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium"
                          >
                            ✓ Verified
                          </motion.div>
                        </div>

                        {/* Details */}
                        <p className="text-[#475569] leading-relaxed mb-4">
                          {stage.description}
                        </p>

                        {/* Meta Info */}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-[#64748b]">
                            <svg
                              className="w-4 h-4 text-[#1F7A63]"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                            <span>{stage.actor}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[#64748b]">
                            <svg
                              className="w-4 h-4 text-[#1F7A63]"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                            </svg>
                            <span>{stage.location}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[#64748b]">
                            <svg
                              className="w-4 h-4 text-[#1F7A63]"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            <span>{stage.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Center Dot - Hidden on mobile */}
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        delay: idx * 0.2 + 0.2,
                        type: "spring",
                        stiffness: 200,
                      }}
                      className="hidden md:flex absolute left-1/2 -translate-x-1/2 
                               w-8 h-8 rounded-full bg-white border-4 border-[#1F7A63] 
                               shadow-lg z-10 items-center justify-center"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-2 h-2 rounded-full bg-[#1F7A63]"
                      />
                    </motion.div>

                    {/* Mobile timeline dot */}
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        delay: idx * 0.2 + 0.2,
                        type: "spring",
                        stiffness: 200,
                      }}
                      className="md:hidden absolute left-8 -translate-x-1/2 
                               w-6 h-6 rounded-full bg-white border-4 border-[#1F7A63] 
                               shadow-lg z-10"
                    />

                    {/* Empty space for alternating layout */}
                    <div className="hidden md:block flex-1" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Completion Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, type: "spring" }}
          className="mt-20 text-center"
        >
          <div
            className="inline-flex flex-col items-center gap-4 p-8 rounded-2xl 
                        bg-gradient-to-br from-[#1F7A63]/5 to-[#A7D7C5]/10 
                        border border-[#1F7A63]/20"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1F7A63] to-[#175c4d] 
                       flex items-center justify-center shadow-2xl shadow-[#1F7A63]/30"
            >
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </motion.div>

            <div>
              <h3 className="text-lg font-medium mb-1">Journey Complete</h3>
              <p className="text-sm text-[#64748b]">
                This batch has been fully verified and documented
              </p>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/50 border border-[#A7D7C5]/30">
              <code className="text-xs font-mono text-[#1F7A63]">
                0x7f9f...a91385
              </code>
              <button className="p-1 hover:bg-[#1F7A63]/10 rounded transition-colors">
                <svg
                  className="w-3 h-3 text-[#1F7A63]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
