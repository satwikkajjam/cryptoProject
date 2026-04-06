async function main() {
  const ProofLeaf = await ethers.getContractFactory("ProofLeaf");
  const contract = await ProofLeaf.deploy();

  await contract.waitForDeployment();

  console.log("ProofLeaf deployed to:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
