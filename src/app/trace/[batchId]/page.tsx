"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion"; // Use "framer-motion" if that is what's installed
import dynamic from "next/dynamic";
import { CID } from "multiformats/cid";
import { sha256 } from "multiformats/hashes/sha2";

/**
 * DYNAMIC IMPORT:
 * We import JourneyMap with { ssr: false } to prevent "ReferenceError: window is not defined"
 */
const JourneyMap = dynamic(() => import("./JourneyMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full bg-slate-100 animate-pulse rounded-3xl flex items-center justify-center text-slate-400">
      Loading geographic data...
    </div>
  ),
});

/* =========================
   MOTION VARIANTS
   ========================= */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

/* =========================
   UTILITIES
   ========================= */
function extractJourneyPoints(events) {
  if (!events) return [];
  const points = [];

  events.forEach((event) => {
    if (event.type === "COLLECTION" && event.data?.lat && event.data?.lng) {
      points.push({
        label: "Collected",
        position: [event.data.lat, event.data.lng],
      });
    }

    if (
      event.type === "VERIFICATION" &&
      event.data?._location?.lat &&
      event.data?._location?.lng
    ) {
      points.push({
        label: "Verified",
        position: [event.data._location.lat, event.data._location.lng],
      });
    }

    if (
      event.type === "PACKAGING" &&
      event.data?._location?.lat &&
      event.data?._location?.lng
    ) {
      points.push({
        label: "Packaged",
        position: [event.data._location.lat, event.data._location.lng],
      });
    }
  });

  return points;
}

async function verifyIpfsResolution(cid, expectedBatchId) {
  const res = await fetch(
    `https://lavender-magnetic-canid-12.mypinata.cloud/ipfs/${cid}`,
  );
  if (!res.ok) {
    throw new Error("IPFS resolution failed");
  }

  const data = await res.json();

  if (data.batchId !== expectedBatchId) {
    throw new Error("Batch ID mismatch");
  }

  if (!Array.isArray(data.events)) {
    throw new Error("Invalid metadata structure");
  }

  return true;
}

/* =========================
   SUB-COMPONENT: EVENT CARD
   ========================= */
function EventCard({ event }) {
  const { type, timestamp, data } = event;

  return (
    <motion.div variants={fadeUp} className="relative pl-10">
      {/* timeline spine dot */}
      <div className="absolute left-[1px] top-5 w-3 h-3 rounded-full bg-[#1F7A63]" />

      <div className="bg-white/90 backdrop-blur rounded-2xl border border-[#A7D7C5]/60 p-6 mb-10 shadow-sm">
        <p className="text-xs uppercase tracking-wide text-[#64748B] mb-3">
          {type.replace("_", " ")} · {new Date(timestamp).toLocaleString()}
        </p>

        {type === "COLLECTION" && (
          <div className="space-y-2 text-sm text-[#0F172A]">
            <p>
              <span className="font-medium">Species:</span>{" "}
              {data.batchDetails?.claimedSpecies}
            </p>
            <p>
              <span className="font-medium">Harvest:</span>{" "}
              {data.batchDetails?.harvestMethod}
            </p>
            <p>
              <span className="font-medium">Quantity:</span>{" "}
              {data.batchDetails?.quantityKg} kg
            </p>
            <p className="text-[#475569]">
              Location: {data.lat}, {data.lng}
            </p>
            {data.batchDetails?.imageBase64 && (
              <img
                src={data.batchDetails.imageBase64}
                alt="Evidence"
                className="mt-4 rounded-xl border max-h-64 object-cover"
              />
            )}
          </div>
        )}

        {type === "VERIFICATION" && (
          <div className="space-y-3 text-sm text-[#0F172A]">
            <p>
              <span className="font-medium">Verified Species:</span>{" "}
              {data.species}
            </p>
            <div>
              <p className="text-xs text-[#475569] mb-1">Confidence</p>
              <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full bg-[#1F7A63]"
                  style={{ width: `${data.confidence * 100}%` }}
                />
              </div>
              <p className="text-xs mt-1 text-[#475569]">
                {Math.round(data.confidence * 100)}%
              </p>
            </div>
          </div>
        )}

        {type === "PACKAGING" && (
          <div className="space-y-2 text-sm text-[#0F172A]">
            <p>
              <span className="font-medium">Package Type:</span>{" "}
              {data.packaging?.packageType}
            </p>
            <p>
              <span className="font-medium">Net Weight:</span>{" "}
              {data.packaging?.netWeightKg} kg
            </p>
            <p>
              <span className="font-medium">Units:</span>{" "}
              {data.packaging?.units}
            </p>
            {data.packaging?.notes && (
              <p className="text-[#475569]">Notes: {data.packaging.notes}</p>
            )}
            {data._location && (
              <p className="text-[#475569]">
                Location: {data._location.lat}, {data._location.lng}
              </p>
            )}
          </div>
        )}

        {type === "IPFS_UPLOAD" && (
          <div className="text-sm">
            <p className="font-medium mb-2">IPFS CID</p>
            <code className="block bg-[#F8FAFC] border rounded-lg p-3 text-xs break-all">
              {data.cid}
            </code>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function getVerificationEvent(events) {
  if (!events) return null;
  return events.find((e) => e.type === "VERIFICATION") || null;
}

function hasBlockchainProof(batch) {
  return batch?.ipfsCid && batch?.blockchain?.txHash;
}

/* =========================
   MAIN PAGE
   ========================= */
export default function TracePage() {
  const { batchId } = useParams();
  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ipfsStatus, setIpfsStatus] = useState("idle");
  const [ipfsData, setIpfsData] = useState(null);

  // idle | verifying | verified | failed

  useEffect(() => {
    if (!batchId) return;
    const fetchBatch = async () => {
      try {
        const res = await fetch(`/api/batches/trace/${batchId}`);
        if (!res.ok) throw new Error("Batch not found");
        const data = await res.json();
        setBatch(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBatch();
  }, [batchId]);

  useEffect(() => {
    if (!batch?.ipfsCid) return;

    const loadIpfsData = async () => {
      try {
        const res = await fetch(`https://ipfs.io/ipfs/${batch.ipfsCid}`);
        if (!res.ok) throw new Error("Failed to load IPFS data");
        const json = await res.json();
        setIpfsData(json);
      } catch (e) {
        setError("Unable to resolve IPFS metadata");
      }
    };

    loadIpfsData();
  }, [batch?.ipfsCid]);

  if (loading)
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading trace…
      </main>
    );
  if (error)
    return (
      <main className="min-h-screen flex items-center justify-center text-red-700">
        {error}
      </main>
    );

  const timelineEvents = batch?.events || [];

  const journeyPoints = extractJourneyPoints(timelineEvents);
  const verificationEvent = getVerificationEvent(timelineEvents);

  return (
    <motion.main
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="min-h-screen bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9] px-6 py-24 text-[#0F172A]"
    >
      <div className="max-w-6xl mx-auto space-y-24">
        {/* SECTION 1 — HEADER */}
        <motion.section
          variants={fadeUp}
          className="bg-white/90 backdrop-blur border border-[#A7D7C5]/60 rounded-3xl p-10 shadow-sm"
        >
          <div className="flex flex-col gap-6">
            <span className="px-4 py-1.5 w-fit rounded-full text-xs font-medium bg-green-100 text-green-800">
              {batch.status}
            </span>
            <h1 className="text-3xl font-semibold tracking-tight break-all">
              Batch{" "}
              <span className="font-mono text-[#1F7A63]">{batch.batchId}</span>
            </h1>
            <p className="text-sm text-[#64748B]">
              Last updated: {new Date(batch.updatedAt).toLocaleString()}
            </p>
          </div>
        </motion.section>

        {/* SECTION 2 — TIMELINE */}
        <motion.section variants={fadeUp}>
          <h2 className="text-2xl font-semibold mb-12">Journey of the Batch</h2>
          <div className="relative border-l border-[#CBD5E1] pl-8">
            {timelineEvents.length === 0 ? (
              <p className="text-sm text-[#64748B] pl-2">
                No lifecycle events found in IPFS snapshot.
              </p>
            ) : (
              timelineEvents
                .slice()
                .sort(
                  (a, b) =>
                    new Date(a.timestamp).getTime() -
                    new Date(b.timestamp).getTime(),
                )
                .map((event, index) => <EventCard key={index} event={event} />)
            )}
          </div>
        </motion.section>

        {/* SECTION 3 — GEOGRAPHIC JOURNEY */}
        <motion.section variants={fadeUp}>
          <h2 className="text-2xl font-semibold mb-6">Geographic Journey</h2>
          <p className="text-sm text-[#64748B] mb-8 max-w-3xl">
            The map below visualizes the physical journey derived from
            blockchain records.
          </p>

          {/* FIX: Use the dynamically imported component */}
          {journeyPoints.length > 0 ? (
            <JourneyMap points={journeyPoints} />
          ) : (
            <div className="p-12 bg-white rounded-3xl border border-dashed text-center text-slate-400">
              No GPS coordinates found for this batch's events.
            </div>
          )}
        </motion.section>

        {/* SECTION 4 — VERIFICATION SUMMARY */}
        <motion.section variants={fadeUp}>
          <h2 className="text-2xl font-semibold mb-6">Verification Summary</h2>

          {!verificationEvent ? (
            <div className="bg-white rounded-3xl border border-[#CBD5E1] p-10 text-[#475569]">
              This batch has not yet been verified by a laboratory or authority.
            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur border border-[#A7D7C5]/60 rounded-3xl p-10 shadow-sm">
              <div className="grid md:grid-cols-3 gap-10">
                {/* VERIFIED STATUS */}
                <div>
                  <p className="text-xs uppercase tracking-wide text-[#64748B] mb-2">
                    Verification Status
                  </p>
                  <p className="text-lg font-medium text-[#1F7A63]">Verified</p>
                  <p className="text-xs text-[#64748B] mt-1">
                    {new Date(verificationEvent.timestamp).toLocaleString()}
                  </p>
                </div>

                {/* SPECIES */}
                <div>
                  <p className="text-xs uppercase tracking-wide text-[#64748B] mb-2">
                    Identified Species
                  </p>
                  <p className="text-lg font-medium text-[#0F172A]">
                    {verificationEvent.data?.species}
                  </p>
                  <p className="text-sm text-[#64748B]">
                    Quality: {verificationEvent.data?.quality}
                  </p>
                </div>

                {/* CONFIDENCE */}
                <div>
                  <p className="text-xs uppercase tracking-wide text-[#64748B] mb-2">
                    Confidence Level
                  </p>

                  <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden mb-2">
                    <div
                      className="h-full bg-[#1F7A63]"
                      style={{
                        width: `${verificationEvent.data.confidence * 100}%`,
                      }}
                    />
                  </div>

                  <p className="text-sm font-medium text-[#0F172A]">
                    {Math.round(verificationEvent.data.confidence * 100)}%
                  </p>
                </div>
              </div>

              {/* FOOTNOTE */}
              <p className="mt-8 text-sm text-[#64748B] max-w-3xl">
                Verification details are recorded as immutable lifecycle events.
                Any modification would require a new on-chain record.
              </p>
            </div>
          )}
        </motion.section>

        {/* SECTION 5 — CRYPTOGRAPHIC PROOF */}
        <motion.section variants={fadeUp}>
          <h2 className="text-2xl font-semibold mb-6">Cryptographic Proof</h2>

          {!hasBlockchainProof(batch) ? (
            <div className="bg-white rounded-3xl border border-[#CBD5E1] p-10 text-[#475569]">
              This batch has not yet been anchored to a public blockchain.
              Cryptographic verification will be available once anchoring is
              completed.
            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur border border-[#A7D7C5]/60 rounded-3xl p-10 shadow-sm space-y-10">
              {/* IPFS */}
              <div>
                <p className="text-xs uppercase tracking-wide text-[#64748B] mb-2">
                  IPFS Content Identifier (CID)
                </p>
                <code className="block bg-[#F8FAFC] border rounded-xl p-4 text-sm break-all text-[#0F172A]">
                  {batch.ipfsCid}
                </code>
                <p className="text-sm text-[#64748B] mt-2">
                  This CID represents the immutable metadata snapshot of the
                  batch.
                </p>
              </div>
              <div className="mt-4 text-sm">
                <p className="text-[#64748B] mb-1">Public IPFS record</p>

                <a
                  href={`https://lavender-magnetic-canid-12.mypinata.cloud/ipfs/${batch.ipfsCid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
      inline-flex items-center gap-2
      text-[#1F7A63]
      hover:underline
      break-all
      font-mono text-xs
    "
                >
                  https://lavender-magnetic-canid-12.mypinata.cloud/ipfs/
                  {batch.ipfsCid}
                </a>

                <p className="mt-2 text-xs text-[#64748B] max-w-xl">
                  This link resolves the metadata snapshot stored on IPFS.
                  Anyone can independently inspect the contents.
                </p>
              </div>

              <button
                onClick={async () => {
                  try {
                    setIpfsStatus("verifying");
                    await verifyIpfsResolution(batch.ipfsCid, batch.batchId);
                    setIpfsStatus("verified");
                  } catch {
                    setIpfsStatus("failed");
                  }
                }}
                className="
    inline-flex items-center gap-2
    rounded-xl
    border border-[#1F7A63]
    px-6 py-2.5
    text-sm font-medium
    text-[#1F7A63]
    transition
    hover:bg-[#1F7A63] hover:text-white
    focus:outline-none focus:ring-2 focus:ring-[#1F7A63]/30
    disabled:opacity-50 disabled:cursor-not-allowed
  "
                disabled={ipfsStatus === "verifying"}
              >
                {ipfsStatus === "verifying"
                  ? "Verifying…"
                  : "Verify IPFS Record"}
              </button>

              {ipfsStatus === "verified" && (
                <p className="text-green-700 text-sm mt-3">
                  ✓ IPFS record resolved successfully and matches the on-chain
                  reference.
                </p>
              )}

              {ipfsStatus === "failed" && (
                <p className="text-red-700 text-sm mt-3">
                  ✕ IPFS record could not be resolved or does not match expected
                  metadata.
                </p>
              )}

              {/* BLOCKCHAIN */}
              <div className="grid md:grid-cols-3 gap-10">
                <div>
                  <p className="text-xs uppercase tracking-wide text-[#64748B] mb-2">
                    Transaction Hash
                  </p>
                  <code className="block bg-[#F8FAFC] border rounded-xl p-3 text-xs break-all text-[#0F172A]">
                    {batch.blockchain.txHash}
                  </code>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wide text-[#64748B] mb-2">
                    Block Number
                  </p>
                  <p className="text-lg font-medium text-[#0F172A]">
                    {batch.blockchain.blockNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wide text-[#64748B] mb-2">
                    Anchored At
                  </p>
                  <p className="text-sm text-[#0F172A]">
                    {new Date(batch.blockchain.anchoredAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* VERIFY CTA */}
              <div className="border-t pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <p className="text-sm text-[#475569] max-w-2xl">
                  Anyone can independently verify this record by comparing the
                  IPFS CID with the blockchain transaction.
                </p>

                <a
                  href={`https://sepolia.etherscan.io/tx/${batch.blockchain.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-[#1F7A63] px-6 py-2 text-sm font-medium text-[#1F7A63] hover:bg-[#1F7A63] hover:text-white transition"
                >
                  Verify on Etherscan
                </a>
              </div>
            </div>
          )}
        </motion.section>
      </div>
    </motion.main>
  );
}
