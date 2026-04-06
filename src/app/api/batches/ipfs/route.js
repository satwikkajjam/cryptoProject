import { NextResponse } from "next/server";
import { authorize } from "@/lib/authorize";
import { getBatch, attachIpfsCid } from "@/lib/batches";
import { uploadJSON } from "@/lib/ipfs";

export async function POST(req) {
  try {
    authorize(req, ["MANUFACTURER"]);

    const { batchId } = await req.json();
    if (!batchId) {
      return NextResponse.json({ error: "Missing batchId" }, { status: 400 });
    }

    const batch = await getBatch(batchId);
    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    if (batch.status !== "PACKAGED") {
      return NextResponse.json(
        { error: "Batch must be PACKAGED before IPFS upload" },
        { status: 400 },
      );
    }

    if (!batch.metadataSnapshot) {
      return NextResponse.json(
        { error: "Metadata not packaged" },
        { status: 400 },
      );
    }

    const cid = await uploadJSON(batch.metadataSnapshot);

    const updated = await attachIpfsCid(batchId, cid);

    return NextResponse.json({
      message: "Metadata uploaded to IPFS",
      cid: updated.ipfsCid,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "IPFS upload failed" },
      { status: 400 },
    );
  }
}
