require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.20", // Ensure this matches your contract version
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL, // e.g., Alchemy or Infura link
      accounts: [process.env.PRIVATE_KEY]
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};