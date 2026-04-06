const { ethers } = require("ethers");
const abiFile = require("./oushadhichain.abi.json");
const abi = abiFile.abi;

const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);

const wallet = new ethers.Wallet(process.env.ANCHOR_PRIVATE_KEY, provider);

const proofLeafContract = new ethers.Contract(
  process.env.OUSHDHICHAIN_CONTRACT,
  abi,
  wallet,
);

module.exports = {
  proofLeafContract,
  getContract: () => proofLeafContract,
};
