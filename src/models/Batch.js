import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    type: String,
    timestamp: String,
    data: Object,
  },
  { _id: false },
);

const BatchSchema = new mongoose.Schema(
  {
    batchId: {
      type: String,
      unique: true,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "COLLECTED",
        "VERIFIED",
        "METADATA_PACKAGED",
        "IPFS_UPLOADED",
        "BLOCKCHAIN_ANCHORED",
      ],
      required: true,
    },

    collectorId: String,

    location: {
      lat: Number,
      lng: Number,
    },

    collectionData: {
      lat: Number,
      lng: Number,
      imageRef: String,
      batchDetails: Object,
    },

    verification: {
      species: String,
      confidence: Number,
      quality: String,
      verified: Boolean,
    },

    metadataSnapshot: Object,

    ipfsCid: String,

    blockchain: {
      txHash: String,
      blockNumber: Number,
      anchoredAt: String,
    },

    events: [EventSchema],
  },
  { timestamps: true },
);

export default mongoose.models.Batch || mongoose.model("Batch", BatchSchema);
