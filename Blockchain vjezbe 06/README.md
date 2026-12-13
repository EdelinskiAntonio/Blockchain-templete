
# Gaming Rewards

Blockchain aplikacija za nagrađivanje članova
gaming zajednice ERC-20 tokenima.

## Vježba 6 – Objava na Sepoliji

Cilj vježbe je objaviti pametni ugovor
GamingRewards na javnoj Ethereum testnoj
mreži Sepolia.

## Podaci tokena

| Svojstvo | Vrijednost |
|---|---|
| Naziv | Gaming Points |
| Simbol | GPTS |
| Standard | ERC-20 |
| Decimale | 0 |
| Početna količina | 0 GPTS |
| Maksimalna količina | 100.000 GPTS |
| Maksimalna dodjela | 50 GPTS |
| Prijenos tokena | Zabranjen |

## Tehnologije

- Solidity 0.8.24
- OpenZeppelin Contracts 5.x
- Hardhat 3
- ethers.js
- Mocha i Chai
- MetaMask
- Ethereum Sepolia

## Instalacija

```bash
npm ci
```

## Kompajliranje

```bash
npx hardhat build
```

## Testiranje

```bash
npx hardhat test
```

Projekt sadrži 31 funkcionalni i četiri
sigurnosna testa.

## Sigurna konfiguracija

Privatni ključ i RPC URL pohranjuju se
u Hardhat keystore.

```bash
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
npx hardhat keystore set SEPOLIA_RPC_URL
```

Privatni ključ nije dio izvornog koda.

## Objava na lokalnoj mreži

```bash
npx hardhat node
```

U drugom terminalu:

```bash
npx hardhat run scripts/deploy.js --network localhost --build-profile default
```

## Objava na Sepoliji

```bash
npx hardhat run scripts/deploy.js --network sepolia --build-profile default
```

| Podatak | Vrijednost |
|---|---|
| Mreža | Sepolia |
| Chain ID | 11155111 |
| Adresa ugovora | UPISATI_ADRESU |
| Transakcija objave | UPISATI_HASH |
| Transakcija dodjele | UPISATI_HASH |
| Verifikacija | UPISATI_STATUS |

### Poveznice

- Token:
  [Etherscan](https://sepolia.etherscan.io/address/UPISATI_ADRESU)

- Transakcija objave:
  [Etherscan](https://sepolia.etherscan.io/tx/UPISATI_HASH_OBJAVE)

- Prva dodjela bodova:
  [Etherscan](https://sepolia.etherscan.io/tx/UPISATI_HASH_DODJELE)

- Verificirani kod:
  [Blockscout](https://eth-sepolia.blockscout.com/address/UPISATI_ADRESU)

## Dodjela bodova

```bash
npx hardhat run scripts/dodijeli.js --network sepolia --build-profile default
```

Skripta dodjeljuje 10 GPTS odabranom članu
i ispisuje stanje njegova računa.

## Verifikacija

```bash
npx hardhat verify sourcify --network sepolia --build-profile default ADRESA_UGOVORA
```

## Dokumentacija

- docs/SPEC.md – Specifikacija projekta.
- docs/SIGURNOST.md – Sigurnosni pregled.
- docs/DNEVNIK.md – Dnevnik Vježbe 6.

## Sigurnost

Tokeni se ne mogu prenositi između korisnika.

Samo vlasnik i administratori mogu izdavati GPTS.

Samo vlasnik može upravljati administratorima
i registrirati ovlaštenu trgovinu.

Samo registrirana trgovina može spaljivati GPTS.

Privatni ključevi nikada se ne pohranjuju
u Git repozitorij.
