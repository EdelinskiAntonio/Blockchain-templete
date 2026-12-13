
import { network } from "hardhat";

const { ethers, networkName } =
    await network.connect();

const [vlasnik] = await ethers.getSigners();

const mreza = await ethers.provider.getNetwork();

const chainId = mreza.chainId;

// Zastita od objave na pogresnoj mrezi

if (chainId !== 31337n && chainId !== 11155111n) {
    throw new Error("Nedopustena mreza");
}

if (networkName === "sepolia" && chainId !== 11155111n) {
    throw new Error("Pogresan Sepolia Chain ID");
}

const saldo = await ethers.provider.getBalance(
    vlasnik.address
);

console.log("--------------------------------");
console.log("GamingRewards - objava ugovora");
console.log("--------------------------------");

console.log("Mreza:", networkName);
console.log("Chain ID:", chainId.toString());
console.log("Vlasnik:", vlasnik.address);

console.log(
    "Pocetni saldo:",
    ethers.formatEther(saldo),
    "ETH"
);

if (saldo === 0n) {
    throw new Error("Nedovoljno ETH za objavu");
}

// Objava pametnog ugovora

const token = await ethers.deployContract(
    "GamingRewards"
);

const deployment = token.deploymentTransaction();

console.log(
    "Transakcija objave:",
    deployment.hash
);

await token.waitForDeployment();

const receipt = await deployment.wait();

const adresa = await token.getAddress();

console.log("Adresa ugovora:", adresa);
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

// Postavljanje vlasnika kao administratora

const adminTx = await token.dodajAdministratora(
    vlasnik.address
);

console.log(
    "Transakcija dodavanja administratora:",
    adminTx.hash
);

const adminReceipt = await adminTx.wait();

console.log(
    "Gas za administratora:",
    adminReceipt.gasUsed.toString()
);

console.log(
    "Administrator:",
    vlasnik.address
);

console.log(
    "Je administrator:",
    await token.jeAdministrator(vlasnik.address)
);

// Provjera podataka tokena

console.log("--------------------------------");

console.log("Naziv tokena:", await token.name());
console.log("Simbol:", await token.symbol());
console.log("Decimale:", await token.decimals());

console.log(
    "Total supply:",
    (await token.totalSupply()).toString()
);

console.log(
    "Preostali ETH:",
    ethers.formatEther(
        await ethers.provider.getBalance(vlasnik.address)
    )
);

// Poveznice na Etherscan

if (chainId === 11155111n) {

    console.log("--------------------------------");

    console.log(
        "Etherscan:",
        `https://sepolia.etherscan.io/address/${adresa}`
    );

    console.log(
        "Transakcija objave:",
        `https://sepolia.etherscan.io/tx/${deployment.hash}`
    );

    console.log(
        "Transakcija administratora:",
        `https://sepolia.etherscan.io/tx/${adminTx.hash}`
    );
}

console.log("--------------------------------");
console.log("GamingRewards uspjesno objavljen");
console.log("--------------------------------");
