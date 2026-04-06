"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import BackToDashboard from "@/components/BackToDashboard";

/* ---------------- EVENT CARD ---------------- */

function EventCard({ event }) {
  const { type, timestamp, data } = event;

  return (
    <div className="relative pl-8">
      {/* timeline dot */}
      <div className="absolute left-[-6px] top-3 w-3 h-3 rounded-full bg-[#1F7A63]" />

      <div className="mb-8 bg-white border border-[#A7D7C5]/60 rounded-2xl p-6">
        <p className="text-xs uppercase tracking-wide text-[#475569] mb-3">
          {type.replace("_", " ")} · {new Date(timestamp).toLocaleString()}
        </p>

        {type === "COLLECTION" && (
          <div className="space-y-2 text-sm text-[#0F172A]">
            <p>
              <b>Location:</b> {data.lat}, {data.lng}
            </p>
            <p>
              <b>Species:</b> {data.batchDetails?.claimedSpecies}
            </p>
            <p>
              <b>Harvest:</b> {data.batchDetails?.harvestMethod}
            </p>
            <p>
              <b>Quantity:</b> {data.batchDetails?.quantityKg} kg
            </p>
            {data.batchDetails?.notes && (
              <p>
                <b>Notes:</b> {data.batchDetails.notes}
              </p>
            )}

            {data.batchDetails?.imageBase64 && (
              <img
                src={data.batchDetails.imageBase64}
                alt="Collected batch"
                className="mt-4 rounded-xl border max-h-64 object-cover"
              />
            )}
          </div>
        )}

        {type === "VERIFICATION" && (
          <div className="space-y-2 text-sm text-[#0F172A]">
            <p>
              <b>Species:</b> {data.species}
            </p>
            <p>
              <b>Confidence:</b>{" "}
              <span className="text-[#1F7A63] font-medium">
                {Math.round(data.confidence * 100)}%
              </span>
            </p>
            <p>
              <b>Quality:</b> {data.quality}
            </p>
            <p>
              <b>Verified:</b> {data.verified ? "Yes" : "No"}
            </p>
            <p>
              <b>Location:</b> {data._location?.lat}, {data._location?.lng}
            </p>
          </div>
        )}

        {type === "PACKAGING" && (
          <div className="space-y-2 text-sm text-[#0F172A]">
            <p>
              <b>Schema:</b> {data.schema}
            </p>
            <p>
              <b>Status:</b> {data.status}
            </p>
            <p>
              <b>Packaged At:</b> {new Date(data.packagedAt).toLocaleString()}
            </p>
          </div>
        )}

        {type === "IPFS_UPLOAD" && (
          <div className="text-sm text-[#0F172A] break-all">
            <p className="font-medium mb-1">IPFS CID</p>
            <code className="text-xs bg-[#F7F9F8] px-3 py-2 rounded-lg block">
              {data.cid}
            </code>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- PAGE ---------------- */

export default function VerifyPage() {
  const router = useRouter();

  const [batches, setBatches] = useState([]);
  const [activeTab, setActiveTab] = useState("UNVERIFIED");
  const [selectedBatch, setSelectedBatch] = useState(null);

  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState(null);

  const [method, setMethod] = useState("MANUAL"); // MANUAL | ML
  const [species, setSpecies] = useState("");
  const [confidence, setConfidence] = useState("");
  const [quality, setQuality] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (selectedBatch) {
      setMethod("MANUAL");
      setSpecies("");
      setConfidence("");
      setQuality("");
      setNotes("");
    }
  }, [selectedBatch]);

  /* auth + geo */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");

    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
      },
      () => setError("Location access required"),
      { enableHighAccuracy: true },
    );

    const onEsc = (e) => {
      if (e.key === "Escape") setSelectedBatch(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [router]);

  /* fetch batches */
  useEffect(() => {
    const fetchBatches = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        const res = await fetch("/api/batches", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch batches");
        setBatches(await res.json());
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBatches();
  }, []);

  const unverified = batches.filter((b) => b.status === "COLLECTED");
  const verified = batches.filter((b) => b.status === "VERIFIED");

  const visible = activeTab === "UNVERIFIED" ? unverified : verified;

  const verifyBatch = async () => {
    if (!selectedBatch) return;

    try {
      setVerifying(true);
      const token = localStorage.getItem("token");

      const payload = {
        batchId: selectedBatch.batchId,
        lat,
        lng,
        verification: {
          method, // MANUAL | ML
          species,
          confidence: confidence ? Number(confidence) : null,
          quality,
          notes,
        },
      };

      const res = await fetch("/api/batches/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Verification failed");

      const refreshRes = await fetch("/api/batches", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setBatches(await refreshRes.json());
      setSelectedBatch(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F9F8] px-6 py-24 text-[#0F172A]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <BackToDashboard />
        </div>

        <h1 className="text-3xl font-medium">
          Batch
          <span className="font-serif italic text-[#1F7A63]">
            {" "}
            Verification
          </span>
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Review and verify collected batches
        </p>

        {/* tabs */}
        <div className="mt-10 flex gap-4">
          {["UNVERIFIED", "VERIFIED"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-full text-sm border transition ${
                activeTab === tab
                  ? "bg-[#1F7A63] text-white border-[#1F7A63]"
                  : "bg-white border-[#A7D7C5]/60 text-[#0F172A]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading && <p className="mt-10 text-sm">Loading…</p>}
        {error && <p className="mt-10 text-sm text-red-700">{error}</p>}

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((b) => (
            <div
              key={b.batchId}
              onClick={() => setSelectedBatch(b)}
              className="cursor-pointer bg-white rounded-2xl p-6 border border-[#A7D7C5]/70 hover:shadow-md transition"
            >
              <p className="font-medium text-lg">
                {b.collectionData?.batchDetails?.claimedSpecies || "—"}
              </p>
              <p className="text-xs text-[#475569] mt-1 break-all">
                {b.batchId}
              </p>

              <span
                className={`inline-block mt-3 px-3 py-1 rounded-full text-xs ${
                  b.status === "COLLECTED"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-green-100 text-green-800"
                }`}
              >
                {b.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* modal */}
      <AnimatePresence>
        {selectedBatch && (
          <motion.div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setSelectedBatch(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-medium">Batch Timeline</h2>
                <button
                  onClick={() => setSelectedBatch(null)}
                  className="text-sm text-[#475569] hover:text-black"
                >
                  ✕
                </button>
              </div>

              <div className="relative border-l border-[#A7D7C5]/60 pl-6">
                {selectedBatch.events.map((e, i) => (
                  <EventCard key={i} event={e} />
                ))}
              </div>

              {selectedBatch.status === "COLLECTED" && (
                <div className="mt-10 border-t pt-6">
                  <h3 className="text-lg font-medium mb-4">Lab Verification</h3>

                  {/* Method */}
                  <div className="mb-4">
                    <label className="text-sm block mb-1">
                      Verification Method
                    </label>
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                    >
                      <option value="MANUAL">Manual (Lab Observation)</option>
                      <option value="ML">ML-assisted (Image Analysis)</option>
                    </select>
                  </div>

                  {/* Species */}
                  <div className="mb-4">
                    <label className="text-sm block mb-1">
                      Identified Species
                    </label>
                    <input
                      value={species}
                      onChange={(e) => setSpecies(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                      placeholder="e.g. Ashwagandha"
                    />
                  </div>

                  {/* Confidence */}
                  <div className="mb-4">
                    <label className="text-sm block mb-1">
                      Confidence {method === "ML" && "(required for ML)"}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={confidence}
                      onChange={(e) => setConfidence(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                      placeholder="0.0 – 1.0"
                    />
                  </div>

                  {/* Quality */}
                  <div className="mb-4">
                    <label className="text-sm block mb-1">
                      Quality Assessment
                    </label>
                    <input
                      value={quality}
                      onChange={(e) => setQuality(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                      placeholder="Healthy / Average / Poor"
                    />
                  </div>

                  {/* Notes */}
                  <div className="mb-6">
                    <label className="text-sm block mb-1">Lab Notes</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                      rows={3}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={verifyBatch}
                      disabled={verifying}
                      className="px-6 py-2 rounded-full bg-[#1F7A63] text-white"
                    >
                      {verifying ? "Submitting…" : "Submit Verification"}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
