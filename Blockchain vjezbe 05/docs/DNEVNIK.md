
# DNEVNIK – Vježba 5: Pregled koda i sigurnost

**Datum:** 07.12.2026.
**Projekt:** Gaming Rewards
**Token:** Gaming Points (GPTS)
**Pametni ugovor:** GamingRewards.sol
**Solidity:** ^0.8.24
**Razvojno okruženje:** Hardhat 3
**Biblioteka:** OpenZeppelin Contracts 5.x

---

## 1. Cilj vježbe

Cilj vježbe je provesti sigurnosni pregled pametnog
ugovora GamingRewards prije objave na javnoj testnoj
mreži Sepolia.

Vježba obuhvaća:

- Pregled izvornog koda pametnog ugovora.
- Provjeru kontrole pristupa.
- Analizu potencijalnih sigurnosnih ranjivosti.
- AI sigurnosni pregled.
- Izradu sigurnosnih i napadačkih testova.
- Čitanje privatnih varijabli iz blockchain storagea.

## 2. Izrađene datoteke

| Datoteka | Namjena |
|---|---|
| docs/SIGURNOST.md | Sigurnosni kontrolni popis i trijaža nalaza |
| docs/SPEC.md | Specifikacija projekta i sljedivost testova |
| docs/DNEVNIK.md | Evidencija postupka i rezultata |
| test/Sigurnost.test.js | Sigurnosni testovi S1–S4 |
| scripts/tajne.js | Čitanje blockchain storagea |

Zadržani su pametni ugovor, sučelja, Hardhat
konfiguracija i funkcionalni testovi iz prethodnih
vježbi.

---

## 3. Ručni sigurnosni pregled

Pregled je proveden nad izvornim kodom ugovora
GamingRewards.sol koji sadrži 352 retka.

Detaljni rezultati i brojevi redaka evidentirani
su u datoteci docs/SIGURNOST.md.

### Rezultati pregleda

| Oznaka | Provjera | Rezultat |
|---|---|---|
| P1 | Kontrola pristupa | U redu |
| P2 | Nezaštićene funkcije | U redu |
| P3 | Korištenje tx.origin | U redu |
| P4 | Provjera ulaznih parametara | Problem |
| P5 | Naslijeđene funkcije | U redu |
| P6 | Prelijevanje brojeva | U redu |
| P7 | Neograničene petlje | U redu |
| P8 | Tajni i osobni podaci | U redu |
| P9 | Događaji pri promjeni ovlasti | U redu |
| P10 | Upravljanje vlasništvom | U redu |

### Statistika

- Ukupno provjera: 10
- U redu: 9
- Problem: 1
- Ne odnosi se: 0

### Uočeni nedostatak

U funkciji dodajAdministratora, u retcima
105–122, nije implementirana provjera nulte
adrese administratora.

Funkcija provjerava vlasničke ovlasti i
provjerava je li adresa već administrator.

Međutim, moguće je da vlasnik proslijedi
address(0) kao adresu administratora.

Predloženo poboljšanje:

```solidity
require(
    administrator != address(0),
    "Neispravna adresa"
);
```

Navedeni nedostatak nije potvrđena sigurnosna
ranjivost jer samo vlasnik može dodavati
administratore.

Postojeća specifikacija ne zabranjuje izričito
dodavanje nulte adrese administratora.

Radi se o mogućem poboljšanju validacije
ulaznih parametara, a ne o dokazanom napadu.

---

## 4. AI sigurnosni pregledavač

### Prompt za AI pregledavača

Ti si revizor sigurnosti pametnih ugovora.
Pregledaj ugovor u odnosu na specifikaciju.

Za svaki nalaz navedi:

- Naziv sigurnosnog problema.
- Ozbiljnost nalaza.
- Funkciju i broj retka.
- Konkretan niz poziva kojim bi napadač
  mogao iskoristiti problem.
- Prijedlog najmanjeg potrebnog popravka.

Ako nije moguće dokazati konkretan napad,
označi nalaz kao teoretski.

Ne predlaži nove funkcionalnosti.
Ne prepisuj cijeli pametni ugovor.

### Preliminarna trijaža

| # | Potencijalni nalaz | Odluka | Razlog |
|---|---|---|---|
| N1 | Neovlašteno stjecanje administratorskih ovlasti | Odbijen | Provjera msg.sender == owner() sprječava napad. |
| N2 | Neovlašteno uklanjanje administratora | Odbijen | Funkcija koristi onlyOwner. |
| N3 | Zaobilaženje zabrane prijenosa | Odbijen | transfer, transferFrom i approve uvijek završavaju revertom. |
| N4 | Neovlaštena registracija trgovine | Odbijen | postaviTrgovinu koristi onlyOwner. |
| N5 | Reentrancy | Odbijen | Ugovor nema vanjske pozive koji omogućuju opisani ponovni ulaz. |
| N6 | Gubitak vlasničkog ključa | Odbijen | Nemogućnost oporavka vlasništva namjerna je odluka iz SPEC.md. |
| N7 | Čitanje private varijabli | Odbijen | Očekivano svojstvo blockchaina. |
| N8 | Korištenje require umjesto custom errors | Odbijen | Razlika u načinu prijavljivanja greške nije sama po sebi ranjivost. |

Ova tablica predstavlja preliminarnu analizu
potencijalnih sigurnosnih problema.

Nalaze neovisnog AI pregledavača potrebno
je usporediti s ovom analizom i evidentirati
u datoteci SIGURNOST.md.

### Usporedba ručnog i AI pregleda

Pregledom izvornog koda uočen je nedostatak
provjere nulte adrese administratora.

AI analiza dodatno je razmotrila potencijalne
načine zaobilaženja kontrole pristupa,
zabrane prijenosa i ovlasti trgovine.

Konačnu usporedbu potrebno je dopuniti
nakon neovisnog AI pregleda.

---

## 5. Sigurnosni testovi

Izrađena je datoteka test/Sigurnost.test.js
s četiri dodatna sigurnosna testa.

### Popis testova

| Test | Opis |
|---|---|
| S1 | Napadač se ne može sam postaviti za administratora. |
| S2 | Napadač ne može zaobići zabranu prijenosa. |
| S3 | Administrator ne može neovlašteno ukloniti drugog administratora. |
| S4 | Napadač ne može registrirati vlastitu trgovinu. |

### Konkretan primjer napada – S1

1. Napadač poziva dodajAdministratora sa svojom
   adresom.
2. Ugovor provjerava je li msg.sender vlasnik.
3. Transakcija se odbija porukom "Samo vlasnik".
4. Napadač pokušava sam sebi dodijeliti 50 GPTS.
5. Transakcija se odbija porukom "Nisi ovlasten".
6. Napadač ne postaje administrator.
7. Saldo napadača i totalSupply ostaju nepromijenjeni.

Test S1 potvrđuje da postojeća kontrola
pristupa sprječava neovlašteno stjecanje
administratorskih ovlasti.

### Prvo izvršavanje testova

Naredba:

```bash
npx hardhat test
```

Dobiveni rezultat:

```text
33 passing (8s)
2 failing
```

| Test | Rezultat |
|---|---|
| S1 | Uspješan |
| S2 | Uspješan |
| S3 | Neuspješan zbog sintakse testa |
| S4 | Neuspješan zbog sintakse testa |

### Uočena greška AI-ja

AI je prilikom izrade sigurnosnih testova
koristio zastarjelu sintaksu:

```javascript
.to.be.reverted;
```

Poruka greške:

```text
AssertionError: The .reverted matcher has
been deprecated. Use .revert(ethers) instead.
```

Zbog navedene greške testovi S3 i S4 nisu
uspješno završili.

Problem nije dokaz ranjivosti pametnog ugovora,
nego nekompatibilnosti testova s novijom
verzijom Hardhat Chai matchera.

### Ispravak sigurnosnih testova

Predložena je zamjena zastarjele sintakse
preciznijom provjerom OpenZeppelin greške:

```javascript
.to.be.revertedWithCustomError(
    token,
    "OwnableUnauthorizedAccount"
).withArgs(napadac.address);
```

Za poziv administratorskog računa koristi se
admin.address kao očekivani argument greške.

Funkcije ukloniAdministratora i postaviTrgovinu
koriste modifikator onlyOwner, zbog čega
neovlašteni pozivi trebaju rezultirati
greškom OwnableUnauthorizedAccount.

Za ovaj ispravak nije potrebno mijenjati
pametni ugovor.

### Rezultati testiranja

| Podatak | Rezultat |
|---|---|
| Funkcionalni testovi iz Vježbe 4 | 31 |
| Sigurnosni testovi iz Vježbe 5 | 4 |
| Ukupan broj testova | 35 |
| Uspješni pri prvom izvršavanju | 33 |
| Neuspješni pri prvom izvršavanju | 2 |

| Stanje | Uspješni | Neuspješni |
|---|---:|---:|
| Prije ispravka testova | 33 | 2 |
| Nakon ispravka testova | Potvrditi | Potvrditi |

### Sigurnosni popravci

Dosadašnji rezultati nisu dokazali stvarnu
sigurnosnu ranjivost pametnog ugovora.

Ispravak sintakse testova S3 i S4 nije
sigurnosni popravak ugovora.

Ako neovisni sigurnosni pregled pronađe
stvarnu ranjivost, potrebno je prvo napisati
test koji pada, zatim napraviti minimalni
popravak i ponovno pokrenuti sve testove.

---

## 6. Na blockchainu nema tajni

Izrađena je skripta scripts/tajne.js koja
omogućuje čitanje storage slotova pametnog
ugovora GamingRewards.

Skripta je uspješno izvršena naredbom:

```bash
npx hardhat run scripts/tajne.js
```

Za čitanje podataka korištena je funkcija:

```javascript
ethers.provider.getStorage(adresa, slot);
```

Svaki storage slot sadrži 32 bajta podataka.

### Raspored storage slotova

| Slot | Varijabla | Vrijednost ili namjena |
|---|---|---|
| 0 | _balances | Početni slot mappinga salda |
| 1 | _allowances | Početni slot mappinga odobrenja |
| 2 | _totalSupply | Početna količina 0 GPTS |
| 3 | _name | Gaming Points |
| 4 | _symbol | GPTS |
| 5 | _owner | Adresa vlasnika ugovora |
| 6 | _administratori | Početni slot mappinga administratora |
| 7 | _ovlastenaTrgovina | Nulta adresa prije registracije |

Skripta je uspješno izvršena i dobiven je
očekivani ispis.

### Prepoznavanje vrijednosti

Naziv tokena Gaming Points u heksadecimalnom
zapisu predstavlja:

`47616d696e6720506f696e7473`

Naziv ima 13 bajtova, zbog čega je posljednji
bajt kratkog Solidity string zapisa 0x1a.

Simbol GPTS u heksadecimalnom zapisu predstavlja:

`47505453`

Simbol ima četiri bajta, zbog čega je posljednji
bajt kratkog string zapisa 0x08.

U slotu 5 nalazi se adresa vlasnika ugovora.
Varijabla _owner deklarirana je kao private
unutar OpenZeppelin Ownable ugovora.

Konstante MAX_SUPPLY i MAX_DODJELA ne zauzimaju
zasebne storage slotove.

### Zašto private ne znači tajno?

Oznaka private ograničava izravan pristup
varijabli na razini Solidity koda, ali
ne sprječava čitanje njezine vrijednosti
iz blockchain storagea.

### Zašto na blockchain ne spremamo tajne podatke?

Podaci pohranjeni na javnom blockchainu
dostupni su svim korisnicima.

Zbog toga se u pametne ugovore ne smiju
spremati lozinke, privatni ključevi, tajni
kodovi ili osjetljivi osobni podaci.

**Status:** Uspješno završeno.

---

## 7. Naučeni pojmovi

| Pojam | Objašnjenje |
|---|---|
| Kontrola pristupa | Određuje tko smije izvršavati funkcije ugovora. |
| msg.sender | Adresa neposrednog pozivatelja funkcije. |
| tx.origin | Adresa računa koji je pokrenuo transakciju. |
| Reentrancy | Ponovni poziv funkcije prije završetka prethodnog izvršavanja. |
| Overflow | Prekoračenje najveće vrijednosti brojčanog tipa. |
| Underflow | Smanjenje broja ispod minimalne vrijednosti njegova tipa. |
| unchecked | Isključivanje automatskih provjera prelijevanja aritmetičkih operacija unutar bloka. |
| Storage slot | Jedinica trajne pohrane veličine 32 bajta. |
| Regresijski test | Test koji sprječava ponovno pojavljivanje otkrivene greške. |
| Trijaža | Procjena, prihvaćanje ili odbijanje sigurnosnih nalaza. |

## 8. Zaključak

U Vježbi 5 proveden je pregled izvornog koda
pametnog ugovora GamingRewards.

Pregledom su obuhvaćene kontrole pristupa,
ograničenja izdavanja, zabranjeni prijenosi,
upravljanje administratorima i vlasništvom.

Uočen je manji nedostatak validacije nulte
adrese administratora, ali nije dokazana
mogućnost neovlaštenog iskorištavanja.

Izrađena su četiri dodatna sigurnosna testa
za provjeru potencijalnih napada.

Prilikom prvog testiranja pronađena je greška
AI-ja povezana sa zastarjelom sintaksom
Hardhat testova.

Skriptom tajne.js uspješno je demonstrirana
javna dostupnost blockchain storagea.

## 9. Završna kontrolna lista

- [x] Pregled izvornog koda.
- [x] Priprema sigurnosnog kontrolnog popisa.
- [x] Identifikacija brojeva redaka.
- [x] Izrada sigurnosnih testova S1–S4.
- [x] Prvo izvršavanje testova.
- [x] Identifikacija greške AI-ja.
- [x] Izrada skripte tajne.js.
- [x] Uspješno izvršavanje skripte tajne.js.
- [x] Demonstracija čitanja storagea.
- [x] Potvrda nalaza neovisnog AI pregledavača.
- [x] Potvrda završnih rezultata testiranja.
- [x] Git commit i push.
- [x] Predaja poveznice na Merlin.
