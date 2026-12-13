
# DNEVNIK – Vježba 6: Objava na Sepoliji

**Datum:** UPISATI_DATUM
**Projekt:** Gaming Rewards
**Token:** Gaming Points (GPTS)
**Pametni ugovor:** GamingRewards.sol
**Mreža:** Ethereum Sepolia
**Chain ID:** 11155111

---

## 1. Cilj vježbe

Cilj vježbe je objaviti pametni ugovor
GamingRewards na javnoj Ethereum testnoj mreži.

Vježba obuhvaća sigurno spremanje privatnog
ključa, objavu pametnog ugovora, dodjelu
bodova, analizu blockchain transakcija
i verifikaciju izvornog koda.

## 2. Priprema razvojnog okruženja

| Podatak | Vrijednost |
|---|---|
| Solidity | 0.8.24 |
| Hardhat | 3.x |
| OpenZeppelin | Contracts 5.x |
| Token | Gaming Points |
| Simbol | GPTS |
| Mreža | Sepolia |
| Chain ID | 11155111 |
| Razvojni račun | Razvoj |
| Adresa razvojnog računa | UPISATI |
| Početni saldo ETH | UPISATI |

Za potrebe vježbe koristi se zaseban
MetaMask razvojni račun.

## 3. Tajne u keystoreu

Korištene konfiguracijske varijable:

- SEPOLIA_PRIVATE_KEY
- SEPOLIA_RPC_URL

Naredbe:

```bash
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
npx hardhat keystore set SEPOLIA_RPC_URL
npx hardhat keystore list
```

Privatni ključ i RPC konfiguracija pohranjuju
se u Hardhat keystore.

Datoteka hardhat.config.js koristi funkciju
configVariable za pristup konfiguracijskim
vrijednostima.

Privatni ključ ne zapisuje se u izvorni kod,
README, dokumentaciju ni Git repozitorij.

**Status keystorea:** UPISATI

---

## 4. Provjera lokalne objave

Prije objave na Sepoliji potrebno je
provjeriti funkcionalne i sigurnosne testove.

Naredba:

```bash
npx hardhat test
```

| Podatak | Rezultat |
|---|---|
| Funkcionalni testovi | 31 |
| Sigurnosni testovi | 4 |
| Ukupan broj | 35 |
| Uspješni testovi | UPISATI |
| Neuspješni testovi | UPISATI |

Lokalna objava:

```bash
npx hardhat node
```

```bash
npx hardhat run scripts/deploy.js --network localhost --build-profile default
```

**Rezultat lokalne objave:** UPISATI

---

## 5. Objava na Sepoliji

Naredba:

```bash
npx hardhat run scripts/deploy.js --network sepolia --build-profile default
```

### Rezultati objave

| Podatak | Vrijednost |
|---|---|
| Status objave | UPISATI |
| Adresa ugovora | UPISATI |
| Adresa vlasnika | UPISATI |
| Hash transakcije | UPISATI |
| Broj bloka | UPISATI |
| Gas Used | UPISATI |
| Gas Price | UPISATI |
| Transaction Fee | UPISATI |
| Početni totalSupply | UPISATI |

### Poveznice

- Ugovor na Etherscanu: UPISATI
- Transakcija objave: UPISATI

### Dodavanje administratora

| Podatak | Vrijednost |
|---|---|
| Administrator | UPISATI |
| Hash transakcije | UPISATI |
| Gas Used | UPISATI |
| Rezultat jeAdministrator | UPISATI |

---

## 6. Dodjela bodova

Izrađena je skripta scripts/dodijeli.js.

Skripta koristi funkciju getContractAt
za povezivanje s već objavljenim ugovorom.

Naredba:

```bash
npx hardhat run scripts/dodijeli.js --network sepolia --build-profile default
```

### Rezultati dodjele

| Podatak | Vrijednost |
|---|---|
| Adresa člana | UPISATI |
| Dodijeljena količina | 10 GPTS |
| Početni saldo | UPISATI |
| Završni saldo | UPISATI |
| Total supply | UPISATI |
| Hash transakcije | UPISATI |
| Broj bloka | UPISATI |
| Potrošeni gas | UPISATI |
| Naknada | UPISATI |

### Događaji u transakciji

GamingRewards pri izdavanju GPTS tokena
koristi naslijeđenu funkciju _mint.

Očekivani događaj:

| Podatak | Vrijednost |
|---|---|
| Događaj | Transfer |
| From | 0x0000000000000000000000000000000000000000 |
| To | Adresa člana |
| Value | 10 |

Stvarni događaj na Etherscanu: UPISATI

Događaj Transfer s nulte adrese označava
stvaranje novih tokena.

Za razliku od referentnog ugovora BodoviUdruge,
GamingRewards nema poseban događaj za razlog
dodjele niti parametar razloga dodjele.

---

## 7. Analiza transakcije na Etherscanu

| Polje | Značenje | Stvarna vrijednost |
|---|---|---|
| Status | Uspješnost transakcije | UPISATI |
| Block | Broj bloka | UPISATI |
| Confirmations | Broj potvrda | UPISATI |
| From | Razvojni račun | UPISATI |
| To | Contract Creation | UPISATI |
| Value | Preneseni ETH | UPISATI |
| Gas Used | Potrošeni gas | UPISATI |
| Gas Price | Cijena jedinice gasa | UPISATI |
| Transaction Fee | Naknada transakcije | UPISATI |

### Usporedba potrošnje gasa

| Mreža | Gas Used za objavu |
|---|---:|
| Lokalna mreža – Vježba 4 | 1690252 |
| Lokalna mreža – Vježba 6 | UPISATI |
| Sepolia – Vježba 6 | UPISATI |

Gas predstavlja količinu računalnog rada
potrebnog za izvršavanje pametnog ugovora.

Ako su kod, postavke kompajlera i EVM pravila
jednaki, potrošnja gasa trebala bi biti
jednaka ili vrlo slična.

Cijena gasa može biti različita zbog
uvjeta na mreži.

Stvarna usporedba: UPISATI

### Izračun naknade

Transaction Fee = Gas Used × Gas Price

Ako je Gas Price izražen u Gwei:

Transaction Fee (ETH) =
Gas Used × Gas Price / 1000000000

Stvarna naknada: UPISATI ETH

---

## 8. Verifikacija izvornog koda

Verifikacija preko Sourcifyja:

```bash
npx hardhat verify sourcify --network sepolia --build-profile default ADRESA_UGOVORA
```

GamingRewards konstruktor ne prima argumente.

| Podatak | Vrijednost |
|---|---|
| Servis | Sourcify |
| Status verifikacije | UPISATI |
| Verificirani ugovor | UPISATI |
| Blockscout poveznica | UPISATI |
| Rezultat balanceOf | UPISATI |

Verifikacijom se uspoređuje bytecode dobiven
kompajliranjem izvornog Solidity koda s
bytecodeom objavljenog ugovora.

Time se potvrđuje da javno prikazani
izvorni kod odgovara objavljenom ugovoru.

---

## 9. AI pomoć i prilagodba koda

AI je korišten za prilagodbu primjera iz
uputa postojećem projektu Gaming Rewards.

Izvršene prilagodbe:

- BodoviUdruge zamijenjen je ugovorom
  GamingRewards.
- postaviAdministratora zamijenjen je
  funkcijom dodajAdministratora.
- Uklonjen je treći argument funkcije
  dodijeliBodove jer ga GamingRewards
  ne koristi.
- Dodana je provjera Chain ID-a.
- Dodan je ispis potrošnje gasa i naknade.
- Objava i verifikacija koriste isti
  build profile.

Primjer koji nije primjenjiv na moj token:

Referentni ugovor koristi treći argument
za razlog dodjele bodova.

GamingRewards prema SPEC.md koristi
samo adresu primatelja i iznos.

Zbog toga nije prihvaćeno kopiranje
referentnog poziva s tri argumenta.

Greška ili dodatni prijedlog AI-ja
koji je stvarno odbijen: UPISATI AKO POSTOJI.

Privatni ključ ne smije se upisivati
u razgovor s AI-jem niti u izvorni kod.

---

## 10. Pitanja za provjeru razumijevanja

### Zašto objava na Sepoliji troši ETH,
a lokalno testiranje ne troši pravi ETH?

Sepolia je javna testna mreža na kojoj se
izvršavanje transakcija plaća testnim ETH-om.

Lokalni Hardhat testovi koriste simuliranu
mrežu i simulirane račune, bez stvarne
financijske naknade.

### Zašto čitanje salda ne troši gas?

Poziv balanceOf putem eth_call ne mijenja
stanje blockchaina i ne zahtijeva slanje
transakcije.

Izvršavanje se simulira na RPC čvoru,
bez plaćanja transakcijske naknade.

### Zašto objava ugovora troši više gasa
od dodavanja administratora?

Objava zahtijeva izvršavanje konstruktora
i pohranjivanje bytecodea ugovora.

Dodavanje administratora mijenja samo
manji dio stanja postojećeg ugovora.

### Zašto privatni ključ mora ostati tajan?

Osoba koja posjeduje privatni ključ može
potpisivati transakcije u ime računa.

Ako je ključ vlasničkog računa kompromitiran,
napadač može izvršavati vlasničke funkcije.

### Što se događa ako ugasim računalo
nakon objave ugovora na Sepoliji?

Ugovor ostaje dostupan na javnoj testnoj
mreži jer se njegovo stanje čuva na
čvorovima mreže.

### Što se događa ako promijenim Solidity
kod nakon objave ugovora?

Već objavljeni ugovor ostaje nepromijenjen.

Za novu verziju potrebno je objaviti
novi ugovor i evidentirati novu adresu.

### Što je verifikacija ugovora?

Verifikacija potvrđuje da objavljeni
bytecode odgovara prikazanom izvornom kodu.

Verifikacija nije jamstvo sigurnosti ugovora.

---

## 11. Završna kontrolna lista

- [ ] Izrađen razvojni MetaMask račun.
- [ ] Nabavljen Sepolia ETH.
- [ ] Privatni ključ spremljen u keystore.
- [ ] RPC URL spremljen u keystore.
- [ ] Konfigurirana Sepolia mreža.
- [ ] Svi testovi uspješno izvršeni.
- [ ] Provjerena lokalna objava.
- [ ] GamingRewards objavljen na Sepoliji.
- [ ] Dodijeljeno 10 GPTS članu.
- [ ] Provjerena transakcija objave.
- [ ] Provjeren Transfer događaj.
- [ ] Uspoređena potrošnja gasa.
- [ ] Izvršena verifikacija ugovora.
- [ ] Provjeren balanceOf na Blockscoutu.
- [ ] Ažuriran README.md.
- [ ] Ažuriran SPEC.md.
- [ ] Napravljeni Git commitovi.
- [ ] Projekt objavljen na GitHubu.
- [ ] Poveznica predana na Merlin.

## 12. Zaključak

Vježba 6 obuhvaća objavu GamingRewards
tokena na javnoj Ethereum testnoj mreži
Sepolia, upravljanje tajnim podacima,
analizu blockchain transakcija i verifikaciju
izvornog koda.

Konačni rezultati evidentiraju se nakon
uspješnog izvršavanja svih koraka.

**Status Vježbe 6:** U tijeku.
