"use client";

import { useEffect, useState } from "react";
import { motion, cubicBezier } from "framer-motion";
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

export default function ManufacturerFinalizePage() {
  const router = useRouter();

  const [batches, setBatches] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [anchoring, setAnchoring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* auth + fetch */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");

    const load = async () => {
      try {
        const res = await fetch("/api/batches", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch batches");

        const data = await res.json();

        // ONLY packaged or IPFS uploaded (never anchored)
        setBatches(
          data.filter(
            (b: any) => b.status === "PACKAGED" || b.status === "IPFS_UPLOADED",
          ),
        );
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  /* STEP 1: IPFS */
  const uploadToIpfs = async () => {
    if (!selected) return;

    try {
      setUploading(true);
      const token = localStorage.getItem("token");

      const res = await fetch("/api/batches/ipfs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ batchId: selected.batchId }),
      });

      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "IPFS upload failed");
      }

      const { cid } = await res.json();

      setSelected((prev: any) => ({
        ...prev,
        ipfsCid: cid,
        status: "IPFS_UPLOADED",
      }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  /* STEP 2: Blockchain */
  const anchorToBlockchain = async () => {
    if (!selected?.ipfsCid) return;

    try {
      setAnchoring(true);
      const token = localStorage.getItem("token");

      const res = await fetch("/api/batches/anchor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ batchId: selected.batchId }),
      });

      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "Anchoring failed");
      }

      const { txHash } = await res.json();

      setSelected((prev: any) => ({
        ...prev,
        blockchain: { txHash },
        status: "BLOCKCHAIN_ANCHORED",
      }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setAnchoring(false);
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

      {/* Botanical accents */}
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
          Finalize{" "}
          <span className="font-serif italic text-[#1F7A63]">Provenance</span>
        </motion.h1>

        <motion.p
          variants={fadeUpSoft}
          initial="hidden"
          animate="visible"
          className="text-[#475569] mb-12 max-w-xl"
        >
          Upload immutable metadata to IPFS and anchor its reference on
          Ethereum. These actions cannot be undone.
        </motion.p>

        {loading && <p>Loading…</p>}
        {error && <p className="text-red-700 mb-6">{error}</p>}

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
                {b.metadataSnapshot?.packaging?.packageType || "Packaged Batch"}
              </p>
              <p className="text-xs mt-1 break-all text-[#475569]">
                {b.batchId}
              </p>

              <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs bg-[#A7D7C5]/40 text-[#1F7A63]">
                {b.status}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Finalization panel */}
        {selected && (
          <motion.div
            variants={fadeUpSoft}
            initial="hidden"
            animate="visible"
            className="mt-16 rounded-2xl bg-white/90 backdrop-blur-sm border border-[#A7D7C5]/60 p-8"
          >
            <h2 className="text-xl font-medium mb-6">Batch Finalization</h2>

            {/* IPFS */}
            <div className="mb-8">
              <p className="text-sm mb-2">Step 1 · IPFS Upload</p>

              {selected.ipfsCid ? (
                <code className="text-xs bg-[#F7F9F8] px-3 py-2 rounded-lg block break-all">
                  {selected.ipfsCid}
                </code>
              ) : (
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={uploading || selected.status !== "PACKAGED"}
                  onClick={uploadToIpfs}
                  className="px-6 py-2 rounded-full bg-[#1F7A63] text-white text-sm disabled:opacity-50"
                >
                  {uploading ? "Uploading…" : "Upload to IPFS"}
                </motion.button>
              )}
            </div>

            {/* Blockchain */}
            <div>
              <p className="text-sm mb-2">Step 2 · Blockchain Anchor</p>

              {selected.blockchain?.txHash ? (
                <code className="text-xs bg-[#F7F9F8] px-3 py-2 rounded-lg block break-all">
                  {selected.blockchain.txHash}
                </code>
              ) : (
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={!selected.ipfsCid || anchoring}
                  onClick={anchorToBlockchain}
                  className="px-6 py-2 rounded-full bg-[#0F172A] text-white text-sm disabled:opacity-50"
                >
                  {anchoring ? "Anchoring…" : "Anchor on Ethereum"}
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </section>
    </main>
  );
}
