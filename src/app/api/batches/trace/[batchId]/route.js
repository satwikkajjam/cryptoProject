import { NextResponse } from "next/server";
import { getBatch } from "@/lib/batches";

export async function GET(req, context) {
  const { batchId } = await context.params;

  const batch = await getBatch(batchId);

  if (!batch) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  return NextResponse.json(batch);
}
