import { network } from "hardhat";

const { ethers } = await network.connect();

const [vlasnik, admin] = await ethers.getSigners();

const token = await ethers.deployContract("GamingRewards");

await token.waitForDeployment();

const deployment = token.deploymentTransaction();
const receipt = await deployment.wait();

console.log("-------------------------------");
console.log("GamingRewards uspjesno objavljen");
console.log("-------------------------------");

console.log("Adresa ugovora:", await token.getAddress());
console.log("Hash transakcije:", deployment.hash);
console.log("Blok:", receipt.blockNumber);
console.log("Gas:", receipt.gasUsed.toString());
console.log("Vlasnik:", vlasnik.address);

const adminTx = await token.dodajAdministratora(admin.address);
const adminReceipt = await adminTx.wait();

console.log("Administrator:", admin.address);
console.log("Gas za dodavanje administratora:",
    adminReceipt.gasUsed.toString());

console.log("Naziv tokena:", await token.name());
console.log("Simbol:", await token.symbol());
console.log("Decimale:", (await token.decimals()).toString());
console.log("Total supply:", (await token.totalSupply()).toString());