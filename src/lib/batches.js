import { connectDB } from "@/lib/mongodb";
import Batch from "@/models/Batch";
import { v4 as uuid } from "uuid";

export async function createBatch({
  collectorId,
  lat,
  lng,
  imageRef,
  batchDetails,
}) {
  await connectDB();

  const batch = await Batch.create({
    batchId: uuid(),
    status: "COLLECTED",
    collectorId,
    location: { lat, lng },
    collectionData: {
      lat,
      lng,
      imageRef,
      batchDetails,
    },
    events: [
      {
        type: "COLLECTION",
        timestamp: new Date().toISOString(),
        data: {
          lat,
          lng,
          imageRef,
          batchDetails,
        },
        location: { lat, lng },
      },
    ],
  });

  return batch;
}

export async function getBatch(batchId) {
  await connectDB();
  return Batch.findOne({ batchId });
}

export async function getAllBatches() {
  await connectDB();
  return Batch.find({}).sort({ createdAt: -1 });
}

export async function updateBatch(batchId, updates) {
  await connectDB();
  return Batch.findOneAndUpdate({ batchId }, { $set: updates }, { new: true });
}

export async function addEvent(batchId, event) {
  await connectDB();
  return Batch.findOneAndUpdate(
    { batchId },
    {
      $push: {
        events: {
          ...event,
          timestamp: new Date().toISOString(),
        },
      },
    },
  );
}

export async function attachIpfsCid(batchId, cid) {
  await connectDB();

  return Batch.findOneAndUpdate(
    { batchId },
    {
      $set: {
        ipfsCid: cid,
        status: "IPFS_UPLOADED",
      },
      $push: {
        events: {
          type: "IPFS_UPLOAD",
          timestamp: new Date().toISOString(),
          data: { cid },
        },
      },
    },
    { new: true },
  );
}

export async function verifyBatch(batchId, verificationResult) {
  await connectDB();

  return Batch.findOneAndUpdate(
    { batchId },
    {
      $set: {
        verification: verificationResult,
        status: "VERIFIED",
      },
      $push: {
        // include optional location when provided in verificationResult._location
        events: {
          type: "VERIFICATION",
          timestamp: new Date().toISOString(),
          data: verificationResult,
          ...(verificationResult && verificationResult._location
            ? { location: verificationResult._location }
            : {}),
        },
      },
    },
    { new: true },
  );
}

export async function attachMetadata(batchId, metadata) {
  await connectDB();

  return Batch.findOneAndUpdate(
    { batchId },
    {
      $set: {
        metadataSnapshot: metadata,
        status: "PACKAGED",
      },
      $push: {
        events: {
          type: "PACKAGING",
          timestamp: new Date().toISOString(),
          data: metadata,
          ...(metadata && metadata._location
            ? { location: metadata._location }
            : {}),
        },
      },
    },
    { new: true },
  );
}
