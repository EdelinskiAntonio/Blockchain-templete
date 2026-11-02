# Specifikacija: Gaming Rewards

## Opis

Gaming Rewards je blockchain aplikacija koja nagrađuje članove gaming zajednice ERC-20 tokenima Gaming Points (GPTS). Članovi zarađene tokene koriste za kupnju virtualnih nagrada u nagradnoj trgovini.

## Korisnici i uloge

- **Vlasnik (Owner):** Upravlja administratorima, dodjeljuje GPTS tokene i upravlja nagradama.
- **Administrator (Admin):** Dodjeljuje GPTS tokene te dodaje nagrade i mijenja njihove cijene.
- **Član (Member):** Prima GPTS tokene i koristi ih za kupnju nagrada.
- **Posjetitelj (Visitor):** Može pregledavati javne podatke, ali nema ovlasti upravljanja aplikacijom.

Članstvo nastaje automatski primanjem GPTS tokena, bez posebne registracije. Vlasnik i administratori također mogu kupovati nagrade ako ispunjavaju uvjete članstva i imaju dovoljno GPTS.

## Odluke o tokenu

| Svojstvo | Odluka |
|---|---|
| Naziv | Gaming Points |
| Oznaka | GPTS |
| Standard | ERC-20 |
| Decimale | 0 |
| Maksimalna količina | 100.000 GPTS trenutačno u optjecaju |
| Maksimalna dodjela | 50 GPTS |
| Izdavanje | Vlasnik i administratori |
| Ponovno izdavanje | Dopušteno nakon spaljivanja |
| Prijenos tokena | Zabranjen |
| `transfer` | Zabranjen |
| `transferFrom` | Zabranjen |
| `approve` | Zabranjen |
| `allowance` | Uvijek vraća 0 |
| Spaljivanje | Samo putem ovlaštenog ugovora trgovine tijekom kupnje |
| Upravljanje administratorima | Samo vlasnik |
| Oporavak vlasničkog računa | Nije moguć |

Maksimalna trenutačna količina iznosi 100.000 GPTS, a spaljivanje oslobađa prostor za ponovno izdavanje. Jedna dodjela ne smije premašiti 50 GPTS.

Ako vlasnik izgubi privatni ključ, postojeći administratori zadržavaju ovlasti, a za novu vlasničku kontrolu potrebno je objaviti novi ugovor.

Ponovno dodavanje postojećeg administratora nije dopušteno i odbija se porukom `"Vec si administrator"`.

## Odluke o modulu

**Modul: Nagradna trgovina**

- **Upravljanje:** Vlasnik i administratori dodaju nagrade te određuju i mijenjaju njihove cijene.
- **Zalihe:** Sve nagrade imaju neograničene zalihe i mogu se kupovati više puta.
- **Kupnja:** Član kupuje nagradu GPTS tokenima koji se tijekom uspješne kupnje spaljuju.
- **Spaljivanje:** Samo ovlašteni ugovor trgovine smije pokrenuti spaljivanje nakon kupnje koju je pokrenuo član.
- **Zaštita cijene:** Kupnja uspijeva samo ako trenutačna cijena odgovara cijeni koju je član potvrdio.
- **Promjena cijene:** Ako se cijena promijenila, kupnja pada s porukom `"Cijena promijenjena"`, bez spaljivanja GPTS.
- **Preuzimanje:** Vlasnik ili administrator provjerava blockchain događaj i ručno dodjeljuje nagradu.
- **Povrat:** Kupnje su konačne te nisu mogući poništavanje ni povrat tokena kroz ugovor.
- **Ponovljena kupnja:** Član smije više puta kupiti istu nagradu uz dovoljno GPTS, a svaka se kupnja zasebno evidentira.

## Funkcije

| Funkcija | Ovlašteni korisnik | Ulaz i ponašanje |
|---|---|---|
| `dodijeliBodove` | Vlasnik, admin | Adresa i iznos; izdaje najviše 50 GPTS |
| `dodajAdministratora` | Vlasnik | Adresa; dodaje administratora ako već ne postoji |
| `ukloniAdministratora` | Vlasnik | Adresa; uklanja administratorske ovlasti |
| `balanceOf` | Svi | Adresa; prikazuje stanje GPTS |
| `totalSupply` | Svi | Bez ulaza; prikazuje trenutačnu ukupnu količinu |
| `transfer` | Nitko | Adresa i iznos; prijenos je zabranjen |
| `transferFrom` | Nitko | Adrese i iznos; prijenos je zabranjen |
| `approve` | Nitko | Adresa i iznos; odobravanje je zabranjeno |
| `allowance` | Svi | Dvije adrese; uvijek vraća 0 |
| `spaliZaKupnju` | Ovlašteni ugovor trgovine | Adresa i iznos; spaljuje GPTS za kupnju |
| `dodajNagradu` | Vlasnik, admin | Podaci nagrade i cijena; dodaje nagradu |
| `promijeniCijenu` | Vlasnik, admin | ID nagrade i cijena; mijenja cijenu |
| `kupiNagradu` | Član | ID nagrade i očekivana cijena; provjerava cijenu, spaljuje GPTS i bilježi kupnju |
| `dohvatiNagradu` | Svi | ID nagrade; prikazuje podatke |

Naziv `spaliZaKupnju` radni je naziv funkcije, a konačni potpisi i tipovi parametara odredit će se prije izrade Solidity sučelja.

Neuspješne transakcije ne smiju promijeniti stanje tokena ili nagrada. Potvrđene poruke grešaka navedene su u kriterijima prihvaćanja, a preostale su označene kao otvorena pitanja.

## Matrica ovlasti

| Funkcija | Vlasnik | Admin | Član | Posjetitelj |
|---|---|---|---|---|
| Dodjela GPTS | DA | DA | NE | NE |
| Dodavanje admina | DA | NE | NE | NE |
| Uklanjanje admina | DA | NE | NE | NE |
| Pregled salda | DA | DA | DA | DA |
| Pregled ukupne količine | DA | DA | DA | DA |
| Dodavanje nagrade | DA | DA | NE | NE |
| Promjena cijene | DA | DA | NE | NE |
| Pregled nagrada | DA | DA | DA | DA |
| Kupnja nagrade | UVJETNO | UVJETNO | UVJETNO | NE |
| `transfer` | NE | NE | NE | NE |
| `transferFrom` | NE | NE | NE | NE |
| `approve` | NE | NE | NE | NE |
| `allowance` | DA | DA | DA | DA |
| Izravno spaljivanje tuđih GPTS | NE | NE | NE | NE |
| Poništavanje kupnje | NE | NE | NE | NE |

**UVJETNO:** Korisnik mora biti član i imati dovoljno GPTS tokena za kupnju nagrade.

Spaljivanje prilikom kupnje smije pokrenuti isključivo ovlašteni ugovor trgovine, a ne korisnička adresa izravno. Način registracije i provjere ovlaštenja tog ugovora još treba definirati.

## Model podataka na lancu

Blockchain pohranjuje Ethereum adrese, GPTS salde, ukupnu količinu tokena, administratorske ovlasti i podatke o nagradama. Uspješne kupnje evidentiraju se blockchain događajima kako bi ih administratori mogli provjeriti.

Maksimalna dopuštena količina iznosi 100.000 GPTS, a svaki uspješni postupak spaljivanja smanjuje trenutačnu ukupnu količinu.

## Što se NE sprema na blockchain

Na blockchain se ne spremaju osobni podaci poput imena, e-pošte, telefonskih brojeva, lozinki i privatnih ključeva. Dostava digitalnih nagrada i komunikacija s članovima odvijaju se izvan blockchaina.

## Kriteriji prihvaćanja

### K1 – Podaci tokena (uspješan)

**Zadano** ugovor je objavljen, **kada** korisnik provjeri podatke tokena, **tada** dobiva naziv Gaming Points, oznaku GPTS i 0 decimala.

### K2 – Dodavanje administratora (uspješan)

**Zadano** adresa nije administrator, **kada** je vlasnik doda kao administratora, **tada** dobiva administratorske ovlasti.

### K3 – Dodjela bodova (uspješan)

**Zadano** član ima 0 GPTS i postoji dovoljno prostora do limita, **kada** administrator dodijeli 20 GPTS, **tada** član ima 20 GPTS, a ukupna količina povećava se za 20 GPTS.

### K4 – Maksimalna dodjela (uspješan)

**Zadano** administrator ima ovlasti i postoji prostor do limita, **kada** dodijeli 50 GPTS, **tada** transakcija uspijeva i saldo primatelja povećava se za 50 GPTS.

### K5 – Neovlaštena dodjela (neuspješan)

**Zadano** korisnik nije vlasnik ni administrator, **kada** pokuša izdati 20 GPTS, **tada** transakcija pada s porukom `"Nisi ovlasten"`, a stanja ostaju nepromijenjena.

### K6 – Prevelika dodjela (neuspješan)

**Zadano** administrator ima ovlasti, **kada** pokuša izdati 51 GPTS, **tada** transakcija pada s porukom `"Iznos prelazi 50 GPTS"` i tokeni se ne izdaju.

### K7 – Zabranjeni transfer (neuspješan)

**Zadano** član ima 30 GPTS, **kada** pokuša poslati 10 GPTS drugom članu, **tada** transakcija pada s porukom `"Prijenos zabranjen"`, a salda ostaju nepromijenjena.

### K8 – Zabranjeni transferFrom (neuspješan)

**Zadano** korisnik ima GPTS, **kada** druga adresa pokuša prenijeti njegove tokene putem `transferFrom`, **tada** transakcija pada s porukom `"Prijenos zabranjen"` i salda ostaju nepromijenjena.

### K9 – Neovlašteno dodavanje administratora (neuspješan)

**Zadano** korisnik je administrator, ali nije vlasnik, **kada** pokuša dodati drugog administratora, **tada** transakcija pada s porukom `"Samo vlasnik"` i ovlasti ostaju nepromijenjene.

### K10 – Uklanjanje administratora (uspješan)

**Zadano** korisnik je administrator, **kada** mu vlasnik ukloni ovlasti, **tada** više ne može izvršavati administratorske funkcije.

### K11 – Dodavanje nagrade (uspješan)

**Zadano** administrator ima ovlasti, **kada** doda nagradu cijene 20 GPTS, **tada** nagrada postaje dostupna u trgovini.

### K12 – Promjena cijene (uspješan)

**Zadano** nagrada košta 20 GPTS, **kada** administrator promijeni cijenu na 30 GPTS, **tada** nova cijena nagrade iznosi 30 GPTS.

### K13 – Uspješna kupnja (uspješan)

**Zadano** član ima 30 GPTS i nagrada košta 20 GPTS, **kada** potvrdi cijenu i kupi nagradu, **tada** ostaje mu 10 GPTS, ukupna količina smanjuje se za 20 GPTS i bilježi se uspješna kupnja.

### K14 – Nedovoljno bodova (neuspješan)

**Zadano** član ima 10 GPTS i nagrada košta 20 GPTS, **kada** je pokuša kupiti, **tada** transakcija pada s porukom `"Nedovoljno GPTS"`, a saldo ostaje nepromijenjen.

### K15 – Višestruka kupnja (uspješan)

**Zadano** član ima 50 GPTS i nagrada košta 20 GPTS, **kada** dvaput kupi istu nagradu, **tada** obje kupnje uspijevaju, ostaje mu 10 GPTS i bilježe se dvije zasebne kupnje.

### K16 – Prekoračenje ukupne količine (neuspješan)

**Zadano** trenutačna ukupna količina iznosi 99.990 GPTS, **kada** administrator pokuša izdati 20 GPTS, **tada** transakcija pada s porukom `"Prekoracena maksimalna kolicina"` i ukupna količina ostaje nepromijenjena.

### K17 – Ponovno izdavanje nakon spaljivanja (uspješan)

**Zadano** ukupna količina iznosila je 100.000 GPTS, a zatim je spaljeno 20 GPTS, **kada** administrator izda novih 20 GPTS, **tada** transakcija uspijeva i ukupna količina ponovno iznosi 100.000 GPTS.

### K18 – Ovlašteno spaljivanje (uspješan)

**Zadano** član ima 30 GPTS, a nagrada košta 20 GPTS, **kada** član pokrene kupnju i ovlašteni ugovor trgovine izvrši spaljivanje, **tada** članu ostaje 10 GPTS, a ukupna količina smanjuje se za 20 GPTS.

### K19 – Zabranjeni approve (neuspješan)

**Zadano** član ima 30 GPTS, **kada** pokuša pozvati `approve` za odobrenje 10 GPTS, **tada** transakcija pada s porukom **[OTVORENO – poruka za approve]**, a `allowance` ostaje 0.

### K20 – Promjena cijene tijekom kupnje (neuspješan)

**Zadano** član ima 50 GPTS i potvrđuje kupnju nagrade za 20 GPTS, **kada** administrator promijeni cijenu na 30 GPTS prije izvršenja kupnje, **tada** transakcija pada s porukom `"Cijena promijenjena"`, a član zadržava 50 GPTS.

### K21 – Ponovno dodavanje administratora (neuspješan)

**Zadano** adresa već ima administratorske ovlasti, **kada** je vlasnik pokuša ponovno dodati kao administratora, **tada** transakcija pada s porukom `"Vec si administrator"`, a postojeće ovlasti ostaju nepromijenjene.

## Izvan opsega

- Prodaja tokena za stvarni novac ili ETH.
- Prijenos GPTS između članova.
- Automatska isporuka nagrada.
- Ograničene zalihe nagrada.
- Povrat tokena nakon kupnje.
- Dobrovoljno spaljivanje tokena.
- Registracija s osobnim podacima.
- Oporavak izgubljenog vlasničkog ključa.
- Ograničavanje ponovljenih kupnji iste nagrade.

Implementacija modula Nagradna trgovina nije dio Vježbe 3, nego sljedeće vježbe.

## Otvorena pitanja

| ID | Pitanje |
|---|---|
| O1 | Koliko se tokena izdaje pri objavi ugovora? |
| O3 | Je li minimalna dodjela 1 GPTS? |
| O4 | Tko i kako ovlašćuje ugovor trgovine te kako se provjerava pravo na spaljivanje? |
| O5 | Što ako vlasnik pokušava ukloniti nepostojećeg administratora? |
| O6 | Ostaje li korisnik član kada potroši sve tokene? |
| O7 | Koji su obavezni podaci nagrade? |
| O8 | Može li nagrada koštati 0 GPTS? |
| O9 | Mogu li se nagrade deaktivirati ili ukloniti? |
| O10 | Koji se podaci bilježe prilikom kupnje? |
| O12 | Koja je točna poruka greške za `approve` i ostale nedefinirane neuspješne slučajeve? |
| O13 | Koji su konačni Solidity parametri, tipovi funkcija i događaji? |
| O14 | Što ako ručna isporuka nagrade ne uspije? |
| O16 | Je li prijenos vlasništva dopušten dok vlasnik ima pristup ključu? |

Pitanja O2, O11 i O15 riješena su tijekom AI kritike.

Ostala otvorena pitanja potrebno je zatvoriti prije implementacije dijelova ugovora na koje utječu.

## Sljedivost

Početna povezanost funkcija i kriterija prihvaćanja:

| Funkcija | Kriteriji |
|---|---|
| `name`, `symbol`, `decimals` | K1 |
| `dodajAdministratora` | K2, K9, K21 |
| `dodijeliBodove` | K3, K4, K5, K6, K16, K17 |
| `ukloniAdministratora` | K10 |
| `balanceOf` | K3, K4, K7, K13, K14, K15, K18 |
| `totalSupply` | K3, K13, K16, K17, K18 |
| `transfer` | K7 |
| `transferFrom` | K8 |
| `approve` | K19 |
| `allowance` | K19 |
| `spaliZaKupnju` | K13, K18 |
| `dodajNagradu` | K11 |
| `promijeniCijenu` | K12, K20 |
| `dohvatiNagradu` | K11, K12 |
| `kupiNagradu` | K13, K14, K15, K18, K20 |

Konačna sljedivost provjerava se nakon izrade Solidity sučelja u Dijelu 4. Svaka funkcija mora biti povezana s kriterijem prihvaćanja i svaki kriterij mora imati odgovarajuću provjeru.

---

**Status:** Ažurirana specifikacija nakon AI kritike.

**AI kritičar:** 7 obrađenih nalaza, 6 prihvaćenih i 1 odbijen.

**Sljedeći korak:** Zatvoriti preostala otvorena pitanja, izraditi Solidity sučelja i provjeriti ih u Remix IDE-u.