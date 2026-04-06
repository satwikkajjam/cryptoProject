"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, cubicBezier } from "framer-motion";
import BackToDashboard from "@/components/BackToDashboard";

export default function CollectorPage() {
  const router = useRouter();

  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const [claimedSpecies, setClaimedSpecies] = useState("");
  const [harvestMethod, setHarvestMethod] = useState("");
  const [quantityKg, setQuantityKg] = useState("");
  const [notes, setNotes] = useState("");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported on this device.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
      },
      () => {
        setError("Location access denied. Cannot record batch.");
      },
      { enableHighAccuracy: true },
    );
  }, [router]);

  const handleImageChange = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setError(null);
    setSuccess(false);

    if (
      lat === null ||
      lng === null ||
      !claimedSpecies ||
      !harvestMethod ||
      !quantityKg
    ) {
      setError("All required fields must be completed.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await fetch("/api/batches/collect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lat,
          lng,
          batchDetails: {
            claimedSpecies,
            harvestMethod,
            quantityKg: Number(quantityKg),
            notes,
            imageBase64: imagePreview,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Submission failed");
      }

      setSuccess(true);
      setClaimedSpecies("");
      setHarvestMethod("");
      setQuantityKg("");
      setNotes("");
      setImageFile(null);
      setImagePreview(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F9F8] px-6 py-24 text-[#0F172A]">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: cubicBezier(0.22, 1, 0.36, 1) }}
        className="max-w-xl mx-auto"
      >
        <div className="mb-8">
          <BackToDashboard />
        </div>

        <h1 className="text-3xl font-medium">
          Collector{" "}
          <span className="font-serif italic text-[#1F7A63]">Dashboard</span>
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Location-secured batch registration
        </p>

        <div className="mt-10 bg-white rounded-2xl border border-[#A7D7C5]/70 p-8 shadow-sm space-y-8">
          <div>
            <p className="text-sm font-medium mb-3">Detected Location</p>
            <div className="flex gap-4">
              <input
                value={lat ?? ""}
                disabled
                placeholder="Latitude"
                className="w-1/2 px-5 py-2.5 rounded-full text-sm 
                           bg-[#F7F9F8] text-[#475569]
                           border border-[#A7D7C5]/60 cursor-not-allowed"
              />
              <input
                value={lng ?? ""}
                disabled
                placeholder="Longitude"
                className="w-1/2 px-5 py-2.5 rounded-full text-sm 
                           bg-[#F7F9F8] text-[#475569]
                           border border-[#A7D7C5]/60 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm font-medium">Batch Details</p>

            <input
              type="text"
              placeholder="Claimed species (e.g. Ashwagandha)"
              value={claimedSpecies}
              onChange={(e) => setClaimedSpecies(e.target.value)}
              className="w-full px-5 py-2.5 rounded-full text-sm 
                         bg-[#F7F9F8] text-[#0F172A]
                         placeholder-[#64748B]
                         border border-[#A7D7C5]/70
                         focus:outline-none focus:border-[#1F7A63]"
            />

            <input
              type="text"
              placeholder="Harvest method"
              value={harvestMethod}
              onChange={(e) => setHarvestMethod(e.target.value)}
              className="w-full px-5 py-2.5 rounded-full text-sm 
                         bg-[#F7F9F8] text-[#0F172A]
                         placeholder-[#64748B]
                         border border-[#A7D7C5]/70
                         focus:outline-none focus:border-[#1F7A63]"
            />

            <input
              type="number"
              placeholder="Quantity (kg)"
              value={quantityKg}
              onChange={(e) => setQuantityKg(e.target.value)}
              className="w-full px-5 py-2.5 rounded-full text-sm 
                         bg-[#F7F9F8] text-[#0F172A]
                         placeholder-[#64748B]
                         border border-[#A7D7C5]/70
                         focus:outline-none focus:border-[#1F7A63]"
            />

            <textarea
              placeholder="Optional field notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-5 py-3 rounded-2xl text-sm 
                         bg-[#F7F9F8] text-[#0F172A]
                         placeholder-[#64748B]
                         border border-[#A7D7C5]/70
                         focus:outline-none focus:border-[#1F7A63]"
            />
          </div>

          <div>
            <p className="text-sm font-medium mb-3">Batch Image</p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                e.target.files && handleImageChange(e.target.files[0])
              }
              className="text-sm"
            />

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="mt-4 rounded-xl border border-[#A7D7C5]/60"
              />
            )}
          </div>

          {error && <p className="text-sm text-red-700 font-medium">{error}</p>}

          {success && (
            <p className="text-sm text-[#1F7A63] font-medium">
              Batch recorded successfully
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || lat === null || lng === null}
            className="w-full py-3 rounded-full 
                       bg-[#1F7A63] text-white text-sm font-medium
                       hover:shadow-lg hover:-translate-y-[1px]
                       transition-all disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Batch"}
          </button>
        </div>
      </motion.div>
    </main>
  );
}
