import { NextResponse } from "next/server";
import { authorize } from "@/lib/authorize";
import { getBatch, verifyBatch } from "@/lib/batches";

export async function POST(req) {
  try {
    // ONLY lab can verify
    authorize(req, ["LAB"]);

    const body = await req.json();
    const { batchId, lat, lng, verification } = body;

    if (!batchId || !verification) {
      return NextResponse.json(
        { error: "Missing batchId or verification data" },
        { status: 400 },
      );
    }

    const batch = await getBatch(batchId);
    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    // 🔒 Enforce custody order
    if (batch.status !== "COLLECTED") {
      return NextResponse.json(
        { error: "Batch is not in COLLECTED state" },
        { status: 400 },
      );
    }

    // 🔒 Finality check
    if (batch.status === "BLOCKCHAIN_ANCHORED") {
      return NextResponse.json(
        { error: "Batch is immutable" },
        { status: 400 },
      );
    }

    // 🧠 Normalize verification data
    const verificationResult = {
      species: verification.species || null,
      confidence:
        typeof verification.confidence === "number"
          ? verification.confidence
          : null,
      quality: verification.quality || null,
      notes: verification.notes || null,
      verified: true,
      method: verification.method || "MANUAL", // MANUAL | ML
    };

    // Optional geo for event
    if (typeof lat === "number" && typeof lng === "number") {
      verificationResult._location = { lat, lng };
    }

    const updatedBatch = await verifyBatch(batchId, verificationResult);

    return NextResponse.json(updatedBatch);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Verification failed" },
      { status: 400 },
    );
  }
}
