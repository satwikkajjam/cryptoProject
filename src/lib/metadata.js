// lib/metadata.js

export function packageBatchMetadata(batch) {
  if (batch.status !== "VERIFIED") {
    throw new Error("Batch must be VERIFIED to package metadata");
  }

  return {
    schema: "PROOFLEAF_V1",
    batchId: batch.batchId,
    status: batch.status,
    origin: {
      lat: batch.location.lat,
      lng: batch.location.lng
    },
    verification: batch.verification,
    events: batch.events,
    packagedAt: new Date().toISOString()
  };
}
