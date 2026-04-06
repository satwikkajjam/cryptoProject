import { NextResponse } from "next/server";
import { authorize } from "@/lib/authorize";
import { getBatch, attachMetadata } from "@/lib/batches";
import { packageBatchMetadata } from "@/lib/metadata";

export async function POST(req) {
  try {
    // ONLY manufacturer should package
    authorize(req, ["MANUFACTURER"]);

    const body = await req.json();
    const {
      batchId,
      lat,
      lng,
      packageType,
      netWeightKg,
      units,
      notes,
      packagedAt,
    } = body;

    if (!batchId) {
      return NextResponse.json({ error: "Missing batchId" }, { status: 400 });
    }

    const batch = await getBatch(batchId);
    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    // 🔒 Enforce correct lifecycle
    if (batch.status !== "VERIFIED") {
      return NextResponse.json(
        { error: "Batch must be VERIFIED before packaging" },
        { status: 400 },
      );
    }

    if (batch.status === "BLOCKCHAIN_ANCHORED") {
      return NextResponse.json(
        { error: "Batch is immutable" },
        { status: 400 },
      );
    }

    // Base metadata snapshot
    const metadata = packageBatchMetadata(batch);

    // ✅ Attach manufacturer packaging data
    metadata.packaging = {
      packageType: packageType || null,
      netWeightKg: typeof netWeightKg === "number" ? netWeightKg : null,
      units: typeof units === "number" ? units : null,
      notes: notes || null,
      packagedAt: packagedAt || new Date().toISOString(),
    };

    // Optional geo (non-breaking)
    if (typeof lat === "number" && typeof lng === "number") {
      metadata._location = { lat, lng };
    }

    const updated = await attachMetadata(batchId, metadata);

    return NextResponse.json({
      message: "Batch packaged successfully",
      metadata: updated.metadataSnapshot,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Packaging failed" },
      { status: 400 },
    );
  }
}
