"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
// ✅ Changed: Using named export QRCodeSVG instead of default QRCode
import { QRCodeSVG } from "qrcode.react";
import { motion } from "framer-motion";

export default function QRPage() {
  const params = useParams();
  const batchId = params?.batchId as string; // Safer access for Next.js 15+

  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const traceUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/trace/${batchId}`
      : "";

  useEffect(() => {
    if (!batchId) return;

    const fetchStatus = async () => {
      try {
        const res = await fetch(`/api/batches/trace/${batchId}`);
        if (!res.ok) throw new Error("Batch not found");
        const data = await res.json();
        setStatus(data.status);
      } catch {
        setStatus("UNKNOWN");
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [batchId]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-slate-500 font-medium">
        Loading QR…
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9] flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-lg border border-[#E2E8F0] p-10 max-w-md w-full text-center"
      >
        {/* Status */}
        <div className="mb-6">
          <span className="inline-block px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-full bg-green-100 text-green-800">
            {status}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-xl font-semibold text-[#0F172A] mb-2">
          Ayurvedic Herb Traceability
        </h1>

        <p className="text-sm text-[#64748B] mb-6 break-all">
          Batch ID:{" "}
          <span className="font-mono text-[#1F7A63] font-bold">{batchId}</span>
        </p>

        {/* QR Code Container */}
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
            {/* ✅ Changed: Using QRCodeSVG with appropriate props */}
            <QRCodeSVG
              value={traceUrl}
              size={220}
              level="H"
              includeMargin={true}
            />
          </div>
        </div>

        {/* Instruction */}
        <p className="text-sm text-[#475569] leading-relaxed">
          Scan this QR code to view the full provenance, geographic journey, and
          verification records for this batch.
        </p>

        {/* Link fallback */}
        <div className="mt-6 pt-4 border-t border-slate-50 text-xs text-[#64748B] break-all">
          <a
            href={traceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1F7A63] hover:underline font-medium"
          >
            {traceUrl}
          </a>
        </div>
      </motion.div>
    </main>
  );
}
