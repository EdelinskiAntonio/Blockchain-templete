
import { network } from "hardhat";

const { ethers } = await network.connect();

const token = await ethers.deployContract("GamingRewards");

await token.waitForDeployment();

const adresa = await token.getAddress();

console.log("-------------------------------");
console.log("Citavanje memorije GamingRewards");
console.log("-------------------------------");

console.log("Adresa ugovora:", adresa);
console.log("");

for (let slot = 0; slot < 10; slot++) {

    const vrijednost =
        await ethers.provider.getStorage(adresa, slot);

    console.log(`slot ${slot}: ${vrijednost}`);
}

console.log("");
console.log("-------------------------------");
console.log("Provjera vrijednosti");
console.log("-------------------------------");

console.log("Naziv:", await token.name());
console.log("Simbol:", await token.symbol());
console.log("Vlasnik:", await token.owner());
console.log("Ukupna kolicina:",
    (await token.totalSupply()).toString());
