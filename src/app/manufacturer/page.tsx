"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, cubicBezier } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BackToDashboard from "@/components/BackToDashboard";

const fadeUpSoft = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: cubicBezier(0.22, 1, 0.36, 1) },
  },
};

export default function ManufacturerPage() {
  const router = useRouter();

  const [batches, setBatches] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  // packaging form
  const [packageType, setPackageType] = useState("");
  const [netWeight, setNetWeight] = useState("");
  const [units, setUnits] = useState("");
  const [notes, setNotes] = useState("");

  /* auth + geo */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");

    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
      },
      () => setError("Location permission required"),
    );
  }, [router]);

  /* fetch verified batches */
  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/batches", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch batches");
        const data = await res.json();
        setBatches(data.filter((b: any) => b.status === "VERIFIED"));
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBatches();
  }, []);

  const submitPackaging = async () => {
    if (!selected) return;

    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");

      const payload = {
        batchId: selected.batchId,
        lat,
        lng,
        schema: "PACKAGING_V1",
        packagedAt: new Date().toISOString(),
        packageType,
        netWeightKg: Number(netWeight),
        units: Number(units),
        notes,
      };

      const res = await fetch("/api/batches/package", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Packaging failed");

      setSelected(null);
      setPackageType("");
      setNetWeight("");
      setUnits("");
      setNotes("");

      const refresh = await fetch("/api/batches", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updated = await refresh.json();
      setBatches(updated.filter((b: any) => b.status === "VERIFIED"));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#0F172A] overflow-hidden">
      {/* Brand */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 flex items-baseline">
        <Link href="/">
          <span className="font-serif italic text-2xl text-[#1F7A63]">
            ProofLeaf
          </span>
        </Link>
        <span className="ml-1 h-1 w-1 rounded-full bg-[#A7D7C5]" />
      </div>

      {/* Soft background accents */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.25 }}
        transition={{ duration: 2 }}
        className="absolute -top-24 left-10 w-72 h-72 rounded-full bg-[#A7D7C5] blur-3xl"
      />
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.2 }}
        transition={{ duration: 2.5 }}
        className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-[#1F7A63] blur-[120px]"
      />

      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-40 pb-32">
        <div className="mb-8">
          <BackToDashboard />
        </div>

        <motion.h1
          variants={fadeUpSoft}
          initial="hidden"
          animate="visible"
          className="text-3xl md:text-4xl font-medium mb-6"
        >
          Manufacturer{" "}
          <span className="font-serif italic text-[#1F7A63]">Packaging</span>
        </motion.h1>

        <motion.p
          variants={fadeUpSoft}
          initial="hidden"
          animate="visible"
          className="text-[#475569] mb-12 max-w-xl"
        >
          Bind verified herbal batches to their final packaged form before
          immutable recording.
        </motion.p>

        <div className="mb-6">
          <Link
            href="/manufacturer/finalize"
            className="px-6 py-3 rounded-xl bg-[#1F7A63] text-white text-sm hover:bg-[#175c4d] transition"
          >
            Finalize Provenance
          </Link>
        </div>

        {loading && <p>Loading…</p>}
        {error && <p className="text-red-700">{error}</p>}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((b) => (
            <motion.div
              key={b.batchId}
              variants={fadeUpSoft}
              initial="hidden"
              animate="visible"
              onClick={() => setSelected(b)}
              className="cursor-pointer rounded-2xl bg-white/80 backdrop-blur-sm border border-[#A7D7C5]/50 p-6 hover:shadow-md transition"
            >
              <p className="font-medium">
                {b.verification?.species || "Verified Batch"}
              </p>
              <p className="text-xs mt-1 break-all text-[#475569]">
                {b.batchId}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setSelected(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="bg-white rounded-2xl max-w-xl w-full p-8"
            >
              <h2 className="text-xl font-medium mb-6">Packaging Details</h2>

              <input
                className="w-full mb-3 rounded-full border px-4 py-2 text-sm"
                placeholder="Package type (powder / extract)"
                value={packageType}
                onChange={(e) => setPackageType(e.target.value)}
              />

              <input
                className="w-full mb-3 rounded-full border px-4 py-2 text-sm"
                placeholder="Net weight (kg)"
                type="number"
                value={netWeight}
                onChange={(e) => setNetWeight(e.target.value)}
              />

              <input
                className="w-full mb-3 rounded-full border px-4 py-2 text-sm"
                placeholder="Number of units"
                type="number"
                value={units}
                onChange={(e) => setUnits(e.target.value)}
              />

              <textarea
                className="w-full mb-6 rounded-2xl border px-4 py-3 text-sm"
                placeholder="Packaging notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <div className="flex justify-end">
                <motion.button
                  whileHover={{
                    y: -2,
                    boxShadow: "0px 8px 30px rgba(31, 122, 99, 0.25)",
                  }}
                  whileTap={{ scale: 0.97 }}
                  disabled={submitting}
                  onClick={submitPackaging}
                  className="px-8 py-2.5 rounded-full bg-[#1F7A63] text-white text-sm"
                >
                  {submitting ? "Packaging…" : "Confirm Packaging"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
