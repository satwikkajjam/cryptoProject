import { NextResponse } from "next/server";
import { authorize } from "@/lib/authorize";
import { createBatch } from "@/lib/batches";

export async function POST(req) {
  try {
    const user = authorize(req, ["COLLECTOR"]);
    const { lat, lng, batchDetails } = await req.json();

    // TEMP: mock image reference
    const imageRef = "uploaded-image-placeholder.jpg";

    const batch = await createBatch({
      collectorId: user.id,
      lat,
      lng,
      imageRef,
      batchDetails,
    });

    return NextResponse.json(batch);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 403 });
  }
}
