import { NextResponse } from "next/server";
import { authorize } from "@/lib/authorize";
import { getBatch, updateBatch } from "@/lib/batches";
import { getContract } from "@/lib/blockchain";

export async function POST(req) {
  try {
    authorize(req, ["MANUFACTURER", "LAB"]);

    const { batchId } = await req.json();

    if (!batchId) {
      return NextResponse.json({ error: "Missing batchId" }, { status: 400 });
    }

    const batch = await getBatch(batchId);

    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    if (!batch.ipfsCid) {
      return NextResponse.json({ error: "IPFS CID missing" }, { status: 400 });
    }

    if (batch.blockchain?.txHash) {
      return NextResponse.json(
        { error: "Batch already anchored" },
        { status: 400 },
      );
    }

    const contract = getContract();
    const tx = await contract.anchorBatch(batch.batchId, batch.ipfsCid);

    const receipt = await tx.wait();

    await updateBatch(batchId, {
      status: "BLOCKCHAIN_ANCHORED",
      blockchain: {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        anchoredAt: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      message: "Batch anchored on blockchain",
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    });
  } catch (error) {
    console.error("Anchor error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to anchor batch" },
      { status: 500 },
    );
  }
}
