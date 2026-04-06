// lib/ipfs.js
// Pinata IPFS pinning service integration
// https://docs.pinata.cloud/

export async function uploadJSON(jsonData) {
  const apiKey = process.env.PINATA_API_KEY;
  const apiSecret = process.env.PINATA_API_SECRET;

  if (!apiKey || !apiSecret) {
    throw new Error(
      "Missing PINATA_API_KEY or PINATA_API_SECRET in environment",
    );
  }

  try {
    const response = await fetch(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          pinata_api_key: apiKey,
          pinata_secret_api_key: apiSecret,
        },
        body: JSON.stringify({
          pinataContent: jsonData,
          pinataMetadata: {
            name: `proofleaf-batch-${Date.now()}`,
            keyvalues: {
              application: "proofleaf",
            },
          },
        }),
      },
    );

    console.log("Pinata response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Pinata error:", errorData);
      throw new Error(
        `Pinata API error: ${response.status} ${response.statusText} - ${errorData.error || ""}`,
      );
    }

    const result = await response.json();
    console.log("IPFS upload successful, CID:", result.IpfsHash);
    return result.IpfsHash; // Return CID from Pinata
  } catch (error) {
    console.error("IPFS upload failed:", error);
    throw new Error(`Failed to upload to IPFS: ${error.message}`);
  }
}
