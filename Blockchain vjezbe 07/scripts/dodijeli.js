import { network } from "hardhat";

const ADRESA_TOKENA = "0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab";

const ADRESA_CLANA = "0xE16948056a786Dfe0fAaC18a632e6Cc801b685E1";

const IZNOS = 10n;

const { ethers } = await network.connect();

const mreza = await ethers.provider.getNetwork();

// Provjera mreze

if (mreza.chainId !== 11155111n) {
    throw new Error("Ova skripta zahtijeva Sepolia mrezu");
}

// Provjera adresa

if (!ethers.isAddress(ADRESA_TOKENA)) {
    throw new Error("Neispravna adresa tokena");
}

if (!ethers.isAddress(ADRESA_CLANA)) {
    throw new Error("Neispravna adresa clana");
}

if (ADRESA_CLANA === ethers.ZeroAddress) {
    throw new Error("Clan ne smije biti nulta adresa");
}

if (await ethers.provider.getCode(ADRESA_TOKENA) === "0x") {
    throw new Error("Na adresi tokena nema ugovora");
}

const [vlasnik] = await ethers.getSigners();

const token = await ethers.getContractAt(
    "GamingRewards",
    ADRESA_TOKENA,
    vlasnik
);

console.log("--------------------------------");
console.log("GamingRewards - dodjela bodova");
console.log("--------------------------------");

console.log("Mreza: Sepolia");
console.log("Chain ID:", mreza.chainId.toString());
console.log("Token:", ADRESA_TOKENA);
console.log("Vlasnik:", vlasnik.address);
console.log("Clan:", ADRESA_CLANA);
console.log("Iznos:", IZNOS.toString(), "GPTS");

// Provjera pocetnog salda

const pocetniSaldo = await token.balanceOf(
    ADRESA_CLANA
);

console.log(
    "Pocetni saldo clana:",
    pocetniSaldo.toString()
);

// Zastita od slucajne ponovljene prve dodjele

if (pocetniSaldo !== 0n) {
    throw new Error("Clan vec ima GPTS");
}

// Dodjela bodova

const tx = await token.dodijeliBodove(
    ADRESA_CLANA,
    IZNOS
);

console.log("Transakcija dodjele:", tx.hash);

const receipt = await tx.wait();

console.log("Blok:", receipt.blockNumber);

console.log(
    "Gas used:",
    receipt.gasUsed.toString()
);

console.log(
    "Gas price:",
    ethers.formatUnits(receipt.gasPrice, "gwei"),
    "Gwei"
);

console.log(
    "Transaction fee:",
    ethers.formatEther(receipt.fee),
    "ETH"
);

// Provjera salda nakon dodjele

const noviSaldo = await token.balanceOf(
    ADRESA_CLANA
);

console.log(
    "Total supply:",
    (await token.totalSupply()).toString()
);

// Ispis dogadaja iz transakcije

for (const log of receipt.logs) {

    if (
        log.address.toLowerCase() !==
        ADRESA_TOKENA.toLowerCase()
    ) {
        continue;
    }

    const dogadaj = token.interface.parseLog(log);

    if (dogadaj?.name === "Transfer") {

        console.log("Dogadaj: Transfer");
        console.log("From:", dogadaj.args[0]);
        console.log("To:", dogadaj.args[1]);

        console.log(
            "Value:",
            dogadaj.args[2].toString()
        );
    }
}

console.log(
    "Etherscan:",
    `https://sepolia.etherscan.io/tx/${tx.hash}`
);

console.log(
    "Saldo clana:",
    noviSaldo.toString()
);