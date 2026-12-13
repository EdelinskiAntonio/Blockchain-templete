import { network } from "hardhat";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Javni podaci iz Vjezbe 6, ne privatni kljucevi.
const NAZIV_UGOVORA = "GamingRewards";
const ADRESA_TOKENA = "0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab";
const HASH_OBJAVE = "0x632103fe0eeb4201014abe136f43ac8dfb06285a7b083038233c8f72d237613d";

const { ethers, networkName } = await network.connect();
const mreza = await ethers.provider.getNetwork();
const chainId = Number(mreza.chainId);
console.log(`Mreza: ${networkName}, chainId: ${chainId}`);

// Normalizacija omogucuje i test s jednom promijenjenom znamenkom.
const adresa = ethers.getAddress(ADRESA_TOKENA.toLowerCase());
const kod = await ethers.provider.getCode(adresa);
if (kod === "0x") {
    throw new Error(`Nema ugovora na adresi ${adresa} na mrezi ${networkName} (chainId ${chainId}).`);
}
if (chainId !== 11155111) {
    throw new Error("Ocekivana je Sepolia (chainId 11155111). JSON nije zapisan.");
}

const potvrda = await ethers.provider.getTransactionReceipt(HASH_OBJAVE);
if (!potvrda || potvrda.status !== 1 || !potvrda.contractAddress) {
    throw new Error("Hash ne pripada uspjesnoj transakciji objave ugovora na ovoj mrezi.");
}
if (potvrda.contractAddress.toLowerCase() !== adresa.toLowerCase()) {
    throw new Error("Adresa iz potvrde objave ne odgovara upisanoj adresi.");
}

const korijen = fileURLToPath(new URL("../", import.meta.url));
const putanjaArtefakta = path.join(korijen, "artifacts", "contracts", `${NAZIV_UGOVORA}.sol`, `${NAZIV_UGOVORA}.json`);
const { abi } = JSON.parse(await readFile(putanjaArtefakta, "utf8"));
if (!Array.isArray(abi)) throw new Error("Artefakt ne sadrzi ABI.");

const podaci = { adresa, chainId, blokObjave: potvrda.blockNumber, abi };
const mapa = path.join(korijen, "frontend", "src", "ugovori");
const datoteka = path.join(mapa, `${NAZIV_UGOVORA}.json`);
await mkdir(mapa, { recursive: true });
await writeFile(datoteka, JSON.stringify(podaci, null, 2) + "\n", "utf8");
console.log("Adresa:", adresa);
console.log("Chain ID:", chainId);
console.log("Blok objave:", potvrda.blockNumber);
console.log("ABI zapisan u:", datoteka);
