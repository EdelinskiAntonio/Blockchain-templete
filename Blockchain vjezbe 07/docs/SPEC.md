
---

## Vježba 6 – Objava na Sepoliji

### Cilj

Objaviti postojeći pametni ugovor
GamingRewards na javnoj Ethereum testnoj
mreži Sepolia.

Poslovna pravila, matrica ovlasti i
kriteriji prihvaćanja K1–K41 ostaju
nepromijenjeni.

### Konfiguracija mreže

| Svojstvo | Vrijednost |
|---|---|
| Naziv mreže | Sepolia |
| Chain ID | 11155111 |
| Vrsta mreže | Ethereum testnet |
| Valuta | Sepolia ETH |
| RPC konfiguracija | SEPOLIA_RPC_URL |
| Privatni ključ | SEPOLIA_PRIVATE_KEY |
| Spremanje tajni | Hardhat keystore |
| Solidity | 0.8.24 |
| Build profile | default |

### Skripte

| Datoteka | Namjena |
|---|---|
| scripts/deploy.js | Objava pametnog ugovora |
| scripts/dodijeli.js | Prva dodjela 10 GPTS |
| scripts/tajne.js | Demonstracija javnog storagea |

### Tehnički zahtjevi objave

- Objava se izvodi isključivo na dopuštenoj
  lokalnoj mreži ili Sepolia testnoj mreži.
- Prije javne objave svi testovi moraju proći.
- Privatni ključ ne smije biti dio koda.
- Konfiguracija koristi configVariable.
- Nakon objave evidentira se adresa ugovora.
- Evidentiraju se hash, blok, gas i naknada.
- Izvršava se najmanje jedna dodjela GPTS.
- Izvorni kod mora biti javno verificiran.

### Dodatne provjere objave

Ove provjere ne mijenjaju postojeće
poslovne kriterije K1–K41.

| Oznaka | Provjera | Očekivani rezultat |
|---|---|---|
| D1 | Provjera mreže | Chain ID 11155111 |
| D2 | Objava GamingRewards | Valjana adresa ugovora |
| D3 | Podaci tokena | Gaming Points, GPTS, 0 decimala |
| D4 | Početna ukupna količina | 0 GPTS |
| D5 | Dodavanje administratora | jeAdministrator vraća true |
| D6 | Prva dodjela | 10 GPTS |
| D7 | Provjera salda člana | balanceOf vraća 10 GPTS |
| D8 | Blockchain događaj | Transfer s nulte adrese |
| D9 | Verifikacija ugovora | Podudaranje bytecodea |
| D10 | Sigurno spremanje tajni | Hardhat keystore |

### Podaci objavljenog ugovora

| Podatak | Vrijednost |
|---|---|
| Adresa ugovora | UPISATI |
| Adresa vlasnika | UPISATI |
| Transakcija objave | UPISATI |
| Broj bloka | UPISATI |
| Gas Used | UPISATI |
| Naknada objave | UPISATI |
| Transakcija dodjele | UPISATI |
| Status verifikacije | UPISATI |

### Dokumentacija

Detaljni rezultati objave i transakcija
evidentiraju se u docs/DNEVNIK.md.

Poveznice na objavljeni ugovor,
transakcije i verificirani kod
evidentiraju se u README.md.

Sigurnosni pregled iz Vježbe 5 ostaje
u datoteci docs/SIGURNOST.md.

### Izvan opsega

- Objava na Ethereum mainnet mreži.
- Korištenje stvarnog ETH-a.
- Implementacija Nagradne trgovine.
- Implementacija korisničkog web-sučelja.

**Status Vježbe 6:** Potrebno potvrditi objavu,
dodjelu GPTS i verifikaciju ugovora.
