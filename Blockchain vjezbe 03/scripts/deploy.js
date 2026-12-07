import { network } from "hardhat";

const { ethers } = await network.connect();

const [vlasnik, admin] = await ethers.getSigners();

const token = await ethers.deployContract("GamingRewards");

await token.waitForDeployment();

const deployment = token.deploymentTransaction();
const receipt = await deployment.wait();

await (await token.dodajAdministratora(admin.address)).wait();

console.log("Adresa ugovora:", await token.getAddress());
console.log("Vlasnik:", vlasnik.address);
console.log("Administrator:", admin.address);
console.log("Hash transakcije:", deployment.hash);
console.log("Blok:", receipt.blockNumber);
console.log("Gas:", receipt.gasUsed.toString());