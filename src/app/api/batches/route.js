import { NextResponse } from "next/server";
import { authorize } from "@/lib/authorize";
import { getAllBatches } from "@/lib/batches";

export async function GET(req) {
  try {
    authorize(req, ["ADMIN", "LAB", "COLLECTOR", "MANUFACTURER"]);

    const batches = await getAllBatches();
    return NextResponse.json(batches);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 403 });
  }
}
