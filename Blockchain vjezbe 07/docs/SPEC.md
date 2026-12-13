# SPEC – Gaming Rewards

---

## Vježba 7 – Web sučelje: novčanik i čitanje

### Cilj

Izraditi web sučelje za postojeći pametni ugovor
GamingRewards objavljen na javnoj Ethereum testnoj
mreži Sepolia.

Web sučelje omogućuje povezivanje s MetaMask
novčanikom, provjeru mreže, prikaz salda GPTS
tokena, korisničke uloge i povijesti dodjela
tokena.

Poslovna pravila, matrica ovlasti i kriteriji
prihvaćanja K1–K41 ostaju nepromijenjeni.

U ovoj vježbi sučelje služi isključivo za
čitanje podataka s blockchaina.

Slanje transakcija iz web sučelja dolazi
u Vježbi 8.

---

### Tehnologije

| Tehnologija | Namjena |
|---|---|
| Vue 3 | Izrada korisničkog sučelja |
| Vite | Razvojno okruženje za frontend |
| Pinia | Upravljanje stanjem aplikacije |
| JavaScript | Programska logika |
| Composition API | Organizacija Vue komponenti |
| ethers.js v6 | Komunikacija s blockchainom |
| MetaMask | Povezivanje korisničkog novčanika |
| Hardhat 3 | Kompajliranje i izvoz ABI-ja |
| Solidity 0.8.24 | Pametni ugovor |
| OpenZeppelin Contracts 5.x | Implementacija ERC-20 tokena |

---

### Konfiguracija mreže

| Svojstvo | Vrijednost |
|---|---|
| Naziv mreže | Sepolia |
| Chain ID | 11155111 |
| Vrsta mreže | Ethereum testnet |
| Valuta | Sepolia ETH |
| Naziv ugovora | GamingRewards |
| Naziv tokena | Gaming Points |
| Simbol tokena | GPTS |
| Decimale | 0 |
| RPC konfiguracija | SEPOLIA_RPC_URL |
| Privatni ključ za Hardhat | SEPOLIA_PRIVATE_KEY |
| Spremanje tajni | Hardhat keystore |
| Frontend provider | BrowserProvider |
| Izvor providera | window.ethereum |

Frontend ne koristi privatni ključ iz Hardhat
keystorea.

Komunikacija s blockchainom odvija se preko
MetaMask novčanika u korisnikovu pregledniku.

---

### Podaci objavljenog ugovora

| Podatak | Vrijednost |
|---|---|
| Adresa ugovora | 0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab |
| Adresa vlasnika | 0xE16948056a786Dfe0fAaC18a632e6Cc801b685E1 |
| Transakcija objave | 0x632103fe0eeb4201014abe136f43ac8dfb06285a7b083038233c8f72d237613d |
| Broj bloka objave | 12300979 |
| Naknada objave | 0.01185473 ETH |
| Chain ID | 11155111 |

### Poveznice

- [GamingRewards na Etherscanu](https://sepolia.etherscan.io/address/0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab)

- [GamingRewards na Blockscoutu](https://eth-sepolia.blockscout.com/address/0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab)

- [Transakcija objave](https://sepolia.etherscan.io/tx/0x632103fe0eeb4201014abe136f43ac8dfb06285a7b083038233c8f72d237613d)

Postojeći ugovor koristi se bez ponovne objave
na Sepolia mreži.

---

### Skripte i datoteke

| Datoteka | Namjena |
|---|---|
| scripts/deploy.js | Objava pametnog ugovora |
| scripts/dodijeli.js | Dodjela GPTS tokena |
| scripts/tajne.js | Demonstracija javnog storagea |
| scripts/izvezi-za-sucelje.js | Automatski izvoz podataka ugovora i ABI-ja |
| frontend/src/main.js | Pokretanje Vue aplikacije i Pinije |
| frontend/src/blockchain.js | Komunikacija s MetaMaskom i ugovorom |
| frontend/src/stores/novcanik.js | Upravljanje stanjem novčanika |
| frontend/src/ugovori/GamingRewards.json | Podaci objavljenog ugovora i ABI |
| frontend/src/App.vue | Prikaz korisničkog sučelja |

---

## Automatski izvoz podataka ugovora

### Skripta izvezi-za-sucelje.js

Skripta automatski dohvaća podatke potrebne
za povezivanje web sučelja s postojećim
pametnim ugovorom.

Na početku skripte definiraju se:

- Naziv pametnog ugovora.
- Adresa objavljenog ugovora.
- Hash transakcije objave.

Skripta mora:

1. Uspostaviti vezu s odabranom mrežom.
2. Dohvatiti chainId mreže.
3. Provjeriti postoji li ugovor na zadanoj adresi.
4. Dohvatiti potvrdu transakcije objave.
5. Provjeriti adresu ugovora iz potvrde.
6. Dohvatiti broj bloka objave.
7. Pročitati ABI iz Hardhat artefakta.
8. Generirati JSON datoteku za frontend.

Skripta ne smije ponovno objavljivati
pametni ugovor.

### Izvezena JSON datoteka

Lokacija:

`frontend/src/ugovori/GamingRewards.json`

| Polje | Namjena |
|---|---|
| adresa | Adresa objavljenog ugovora |
| chainId | Identifikator mreže |
| blokObjave | Početni blok za čitanje događaja |
| abi | Opis funkcija i događaja pametnog ugovora |

Adresa, chainId, blok objave i ABI ne
prepisuju se ručno u frontend kod.

JSON datoteka ne sadržava privatne ključeve
ni druge tajne vrijednosti te se smije
pohraniti u Git repozitorij.

---

## Arhitektura web sučelja

### blockchain.js

Datoteka je zadužena za komunikaciju
s MetaMask novčanikom i pametnim ugovorom.

Provider se kreira pomoću ethers v6 klase
BrowserProvider.

Provider i ugovor ne spremaju se u ref,
reactive ili Pinia stanje.

| Funkcija | Namjena |
|---|---|
| imaMetaMask() | Provjerava dostupnost MetaMaska |
| dohvatiProvider() | Kreira ili vraća postojeći provider |
| zaboraviProvider() | Odbacuje provider nakon promjene mreže |
| dohvatiRacune() | Dohvaća dostupne račune novčanika |
| dohvatiChainId() | Dohvaća identifikator mreže |
| dohvatiUgovor() | Vraća ugovor za čitanje |
| dohvatiDodjele() | Dohvaća povijest dodjela tokena |

Pametni ugovor koristi provider bez signera
jer čitanje ne zahtijeva potpis transakcije.

### novcanik.js

Pinia store upravlja stanjem povezanog
novčanika i podacima pročitanima s blockchaina.

| Podatak | Namjena |
|---|---|
| adresa | Adresa povezanog računa |
| chainId | Identifikator trenutačne mreže |
| saldo | Količina GPTS tokena korisnika |
| jeAdmin | Administratorske ovlasti |
| greska | Poruka o nastaloj grešci |
| povijest dodjela | Podaci o prethodnim dodjelama |
| korisnička uloga | Uloga povezanog korisnika |

Funkcija spoji() traži dopuštenje za
pristup MetaMask računu pomoću
eth_requestAccounts.

Funkcija osvjezi() provjerava chainId
prije čitanja podataka pametnog ugovora.

Store sluša događaje:

- accountsChanged
- chainChanged

Promjenom računa ili mreže automatski
se osvježavaju podaci u sučelju.

### App.vue

Glavna Vue komponenta prikazuje stanje
koje je dostupno u Pinia storeu.

Sučelje sadržava:

- Gumb za povezivanje MetaMaska.
- Adresu povezanog računa.
- Trenutačnu blockchain mrežu.
- Očekivani chainId.
- Saldo GPTS tokena.
- Korisničku ulogu.
- Povijest dodjela tokena.
- Poruke o greškama.
- Poveznice na blockchain preglednike.

App.vue ne izvršava izravne ethers pozive.

---

## Funkcije pametnog ugovora

Web sučelje koristi postojeće funkcije
i događaje iz ugovora GamingRewards.

| Funkcija ili događaj | Namjena u sučelju |
|---|---|
| name() | Dohvat naziva tokena |
| symbol() | Dohvat oznake tokena |
| decimals() | Dohvat broja decimala |
| balanceOf(address) | Dohvat salda korisnika |
| jeAdministrator(address) | Provjera administratorske uloge |
| owner() | Provjera vlasnika ugovora |
| Transfer(address,address,uint256) | Dohvat povijesti dodjela |

Postojeće funkcije koje mijenjaju stanje
ugovora ne pozivaju se iz web sučelja
u Vježbi 7.

---

## Korisničke uloge

| Uloga | Uvjet |
|---|---|
| Vlasnik | Adresa korisnika jednaka je owner() |
| Administrator | jeAdministrator(adresa) vraća true |
| Član | Korisnik ima najmanje 1 GPTS i nema upravljačke ovlasti |
| Posjetitelj | Korisnik nema GPTS ni upravljačke ovlasti |

Vlasnik ima pravo izdavanja GPTS tokena
neovisno o tome je li dodatno registriran
kao administrator.

Sučelje vlasnika može prikazati kao
Administrator (vlasnik).

Stvarna administratorska uloga provjerava
se zasebno funkcijom jeAdministrator().

### Matrica dostupnosti sučelja

| Radnja | Vlasnik | Admin | Član | Posjetitelj |
|---|---|---|---|---|
| Spajanje MetaMaska | DA | DA | DA | DA |
| Pregled adrese računa | DA | DA | DA | DA |
| Pregled salda | DA | DA | DA | DA |
| Pregled korisničke uloge | DA | DA | DA | DA |
| Pregled povijesti dodjela | DA | DA | DA | DA |
| Dodjela GPTS iz sučelja | NE | NE | NE | NE |
| Upravljanje administratorima iz sučelja | NE | NE | NE | NE |
| Kupnja nagrade iz sučelja | NE | NE | NE | NE |
| Prijenos GPTS | NE | NE | NE | NE |

Zabrana upravljačkih radnji u sučelju odnosi
se na trenutačni opseg Vježbe 7 i ne mijenja
postojeće ovlasti pametnog ugovora.

---

## Povijest dodjela tokena

GamingRewards pri izdavanju tokena koristi
standardnu ERC-20 funkciju _mint.

Svako uspješno izdavanje emitira događaj:

```solidity
event Transfer(
    address indexed from,
    address indexed to,
    uint256 value
);
```

Dodjela tokena prepoznaje se prema tome
što je from jednako address(0).

Spaljivanje tokena ne prikazuje se kao
dodjela.

Povijest dodjela dohvaća se pomoću
funkcije queryFilter i filtra:

```javascript
token.filters.Transfer(ZeroAddress)
```

Događaji se čitaju od bloka objave
ugovora do posljednjeg dostupnog bloka.

Po potrebi se blokovi dohvaćaju u manjim
rasponima zbog ograničenja RPC poslužitelja.

### Podaci pojedine dodjele

| Podatak | Opis |
|---|---|
| Član | Adresa primatelja GPTS tokena |
| Iznos | Količina dodijeljenih GPTS tokena |
| Razlog | Nije zabilježen u pametnom ugovoru |
| Blok | Broj bloka transakcije |
| Transakcija | Hash transakcije dodjele |

Povijest se prikazuje kronološki,
od najnovije prema najstarijoj dodjeli.

Za razliku od referentnog ugovora iz
uputa za vježbu, GamingRewards nema
poseban događaj BodoviDodijeljeni
ni parametar razloga dodjele.

Zbog toga se koristi postojeći događaj
Transfer, bez promjene Solidity ugovora.

---

## Tehnički zahtjevi

- Vue projekt nalazi se u mapi frontend
  unutar istog Git repozitorija.
- Koristi se Vue 3 i Composition API.
- Koristi se Pinia setup store.
- Koristi se ethers.js verzija 6.
- Provider se kreira iz window.ethereum.
- Provider nije spremljen u reaktivno stanje.
- Ugovor za čitanje ne koristi signer.
- ABI se automatski izvozi iz artefakta.
- Prije čitanja provjerava se chainId.
- Očekivana mreža je Sepolia.
- Saldo se dohvaća funkcijom balanceOf.
- Administratorska uloga provjerava se
  funkcijom jeAdministrator.
- Vlasnik se provjerava funkcijom owner.
- Promjena računa automatski osvježava podatke.
- Promjena mreže automatski osvježava podatke.
- Povijest dodjela čita se iz događaja.
- Vrijednosti tipa bigint pravilno se prikazuju.
- Web sučelje ne šalje blockchain transakcije.
- node_modules ne sprema se u Git repozitorij.

---

## Sigurnosni zahtjevi

- Frontend ne smije sadržavati privatne ključeve.
- Frontend ne smije sadržavati Hardhat lozinku.
- Frontend ne smije sadržavati tajni RPC API ključ.
- MetaMask upravlja privatnim ključevima računa.
- Sučelje traži samo dopuštenje za pristup adresi.
- Pogrešna mreža mora biti jasno označena.
- Na pogrešnoj mreži ne smiju se prikazivati
  zastarjeli ili netočni podaci o saldu i ulozi.
- Ethers objekti ne smiju biti pohranjeni
  u reaktivnom Vue ili Pinia stanju.
- Postojeći sigurnosni mehanizmi Solidity
  ugovora ostaju nepromijenjeni.

Čitanje podataka preko providera ne
zahtijeva potpisivanje transakcije
i ne troši Sepolia ETH.

---

## Dodatne provjere sučelja

Ove provjere ne mijenjaju postojeće
poslovne kriterije K1–K41.

| Oznaka | Provjera | Očekivani rezultat |
|---|---|---|
| W1 | Dostupnost MetaMaska | Prikaz gumba za povezivanje ili upozorenja |
| W2 | Povezivanje novčanika | Dohvaćena javna adresa korisnika |
| W3 | Ispravna mreža | Chain ID 11155111 |
| W4 | Pogrešna mreža | Jasna poruka s očekivanim chainId-em |
| W5 | Povratak na Sepoliju | Automatsko ponovno učitavanje podataka |
| W6 | Dohvat salda | Prikaz stvarnog GPTS salda |
| W7 | Provjera administratorske uloge | Ispravan rezultat jeAdministrator |
| W8 | Provjera vlasnika | Ispravan rezultat owner |
| W9 | Promjena računa | Automatsko osvježavanje adrese, salda i uloge |
| W10 | Povijest dodjela | Prikaz Transfer događaja s nulte adrese |
| W11 | Sortiranje dodjela | Najnovija dodjela prikazana prva |
| W12 | Usporedba s Blockscoutom | Saldo jednak stvarnom stanju na lancu |
| W13 | Usporedba s Etherscanom | Jednak broj događaja dodjele |
| W14 | Čitanje bez potpisa | MetaMask ne traži potpis transakcije |
| W15 | Automatski izvoz ABI-ja | Generirana JSON datoteka |
| W16 | Pogrešna adresa pri izvozu | Skripta prekida izvršavanje |
| W17 | Pogrešna mreža pri izvozu | Skripta prekida izvršavanje |
| W18 | Provjera transakcije objave | Adresa i blok odgovaraju potvrdi transakcije |

---

## Testiranje izvoza ABI-ja

| Test | Scenarij | Očekivani rezultat | Status |
|---|---|---|---|
| T1 | Ispravna adresa i Sepolia | Uspješan izvoz JSON-a | Potvrditi |
| T2 | Pogrešna adresa ugovora | Greška, izvoz prekinut | Potvrditi |
| T3 | Pokretanje bez --network sepolia | Greška, izvoz prekinut | Uspješan |

### Rezultat testa T3

Skripta je pokrenuta na zadanoj lokalnoj
Hardhat mreži.

```text
Mreza: default, chainId: 31337

Error: Nema ugovora na adresi
0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab
na mrezi default (chainId 31337).
```

Skripta je ispravno prepoznala da se
objavljeni ugovor ne nalazi na lokalnoj
mreži i prekinula izvršavanje.

---

## Testiranje web sučelja

| Test | Scenarij | Očekivani rezultat | Status |
|---|---|---|---|
| T4 | Povezivanje MetaMaska | Prikaz adrese računa | Potvrditi |
| T5 | Promjena na Ethereum Mainnet | Upozorenje o pogrešnoj mreži | Potvrditi |
| T6 | Povratak na Sepoliju | Podaci se automatski učitavaju | Potvrditi |
| T7 | Povezivanje razvojnog računa | Ispravan saldo i uloga vlasnika | Potvrditi |
| T8 | Povezivanje drugog računa | Automatska promjena podataka | Potvrditi |
| T9 | Usporedba salda s Blockscoutom | Jednake vrijednosti | Potvrditi |
| T10 | Usporedba dodjela s Etherscanom | Jednak broj dodjela | Potvrditi |

---

## Pokretanje projekta

### Instalacija Hardhat projekta

```bash
npm install
```

### Kompajliranje ugovora

```bash
npx hardhat build
```

### Funkcionalni i sigurnosni testovi

```bash
npx hardhat test
```

### Izvoz podataka za frontend

```bash
npx hardhat run scripts/izvezi-za-sucelje.js --network sepolia
```

### Instalacija frontend biblioteka

```bash
cd frontend
npm install
npm install ethers@6
```

### Pokretanje web sučelja

```bash
npm run dev
```

Zadana lokalna adresa web sučelja:

`http://localhost:5173`

---

## Dokumentacija

Detaljni rezultati testiranja, izvoza
ABI-ja i povezivanja MetaMaska
evidentiraju se u docs/DNEVNIK.md.

Poveznice na objavljeni ugovor,
transakcije i upute za pokretanje
evidentiraju se u README.md.

Sigurnosni pregled iz Vježbe 5 ostaje
u datoteci docs/SIGURNOST.md.

Poslovna pravila i kriteriji prihvaćanja
iz prethodnih vježbi ostaju nepromijenjeni.

### Git commitovi

Prvi commit:

`E7: Vue projekt i ABI`

Drugi commit:

`E7: spajanje i citanje`

---

## Izvan opsega

- Ponovna objava pametnog ugovora.
- Izmjena postojećeg Solidity ugovora.
- Objava na Ethereum mainnet mreži.
- Korištenje stvarnog ETH-a.
- Dodjela GPTS tokena iz web sučelja.
- Slanje blockchain transakcija iz sučelja.
- Upravljanje administratorima iz sučelja.
- Implementacija Nagradne trgovine.
- Kupnja virtualnih nagrada.
- Spremanje privatnih ključeva u frontend.
- Implementacija zasebne baze podataka.

---

## Zaključak

Vježba 7 proširuje projekt Gaming Rewards
web sučeljem izrađenim pomoću Vuea,
Pinije i ethers.js biblioteke.

Sučelje koristi MetaMask za pristup
postojećem GamingRewards ugovoru
na Sepolia testnoj mreži.

Predviđene funkcionalnosti obuhvaćaju
povezivanje novčanika, provjeru mreže,
prikaz salda, korisničke uloge i
povijesti dodjela GPTS tokena.

Postojeći pametni ugovor i njegova
poslovna pravila ostaju nepromijenjeni.

**Status Vježbe 7:** U tijeku.

**Potvrđeno:** Ispravno odbijanje izvoza
ABI-ja na pogrešnoj blockchain mreži.

**Sljedeći korak:** Potvrditi povezivanje
MetaMaska, čitanje podataka, povijest
dodjela i automatsko osvježavanje
prilikom promjene računa ili mreže.