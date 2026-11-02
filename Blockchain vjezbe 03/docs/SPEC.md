# Specifikacija: Gaming Rewards

## Opis

Gaming Rewards je blockchain aplikacija koja nagrađuje članove gaming zajednice ERC-20 tokenima Gaming Points (GPTS). Članovi zarađene tokene koriste za kupnju virtualnih nagrada u nagradnoj trgovini.

## Korisnici i uloge

- **Vlasnik (Owner):** Upravlja administratorima, dodjeljuje GPTS tokene i upravlja nagradama.
- **Administrator (Admin):** Dodjeljuje GPTS tokene te dodaje nagrade i mijenja njihove cijene.
- **Član (Member):** Prima GPTS tokene i koristi ih za kupnju nagrada.
- **Posjetitelj (Visitor):** Može pregledavati javne podatke, ali nema ovlasti upravljanja aplikacijom.

Članstvo nastaje automatski primanjem GPTS tokena, bez posebne registracije.

## Odluke o tokenu

| Svojstvo | Odluka |
|---|---|
| Naziv | Gaming Points |
| Oznaka | GPTS |
| Standard | ERC-20 |
| Decimale | 0 |
| Maksimalna količina | 100.000 GPTS |
| Maksimalna dodjela | 50 GPTS |
| Izdavanje | Vlasnik i administratori |
| Prijenos tokena | Zabranjen |
| Spaljivanje | Samo prilikom kupnje |
| Upravljanje administratorima | Samo vlasnik |
| Oporavak vlasničkog računa | Nije moguć |

Ako vlasnik izgubi privatni ključ, postojeći administratori zadržavaju ovlasti, a za novu vlasničku kontrolu potrebno je objaviti novi ugovor.

## Odluke o modulu

**Modul: Nagradna trgovina**

- **Upravljanje:** Vlasnik i administratori dodaju nagrade i određuju njihove cijene.
- **Zalihe:** Sve nagrade imaju neograničene zalihe i mogu se kupovati više puta.
- **Kupnja:** Član kupuje nagradu GPTS tokenima koji se nakon uspješne kupnje spaljuju.
- **Preuzimanje:** Vlasnik ili administrator provjerava blockchain događaj i ručno dodjeljuje nagradu.
- **Povrat:** Kupnje su konačne te nisu mogući poništavanje ni povrat tokena kroz ugovor.

## Funkcije

| Funkcija | Ovlašteni korisnik | Ulaz i ponašanje |
|---|---|---|
| `dodijeliBodove` | Vlasnik, admin | Adresa i iznos; izdaje najviše 50 GPTS |
| `dodajAdministratora` | Vlasnik | Adresa; dodjeljuje ovlasti |
| `ukloniAdministratora` | Vlasnik | Adresa; uklanja ovlasti |
| `balanceOf` | Svi | Adresa; prikazuje stanje GPTS |
| `totalSupply` | Svi | Bez ulaza; prikazuje ukupnu količinu |
| `transfer` | Nitko | Adresa i iznos; prijenos je zabranjen |
| `transferFrom` | Nitko | Adrese i iznos; prijenos je zabranjen |
| `dodajNagradu` | Vlasnik, admin | Podaci nagrade i cijena; dodaje nagradu |
| `promijeniCijenu` | Vlasnik, admin | ID nagrade i cijena; mijenja cijenu |
| `kupiNagradu` | Član | ID nagrade; spaljuje GPTS i bilježi kupnju |
| `dohvatiNagradu` | Svi | ID nagrade; prikazuje podatke |

Neuspješne funkcije moraju odbiti transakciju bez promjene stanja. Točne poruke grešaka i konačni Solidity parametri još nisu definirani.

## Matrica ovlasti

| Funkcija | Vlasnik | Admin | Član | Posjetitelj |
|---|---|---|---|---|
| Dodjela GPTS | DA | DA | NE | NE |
| Dodavanje admina | DA | NE | NE | NE |
| Uklanjanje admina | DA | NE | NE | NE |
| Pregled salda | DA | DA | DA | DA |
| Dodavanje nagrade | DA | DA | NE | NE |
| Promjena cijene | DA | DA | NE | NE |
| Pregled nagrada | DA | DA | DA | DA |
| Kupnja nagrade | UVJETNO | UVJETNO | UVJETNO | NE |
| transfer | NE | NE | NE | NE |
| transferFrom | NE | NE | NE | NE |
| Samovoljno spaljivanje | NE | NE | NE | NE |
| Poništavanje kupnje | NE | NE | NE | NE |

**UVJETNO:** Korisnik mora imati status člana i dovoljno GPTS tokena.

## Model podataka na lancu

Blockchain pohranjuje adrese korisnika, njihove GPTS salde, ukupnu količinu tokena, administratorske ovlasti i podatke potrebne za prikaz nagrada. Uspješne kupnje evidentiraju se blockchain događajima.

## Što se NE sprema na blockchain

Na blockchain se ne spremaju osobni podaci poput imena, e-pošte, telefonskih brojeva i privatnih ključeva. Dostava digitalnih nagrada i komunikacija s članovima odvijaju se izvan blockchaina.

## Kriteriji prihvaćanja

### K1 – Podaci tokena
**Zadano** ugovor je objavljen, **kada** korisnik provjeri podatke tokena, **tada** dobiva naziv Gaming Points, oznaku GPTS i 0 decimala.

### K2 – Dodavanje administratora
**Zadano** adresa nije administrator, **kada** je vlasnik doda kao administratora, **tada** dobiva administratorske ovlasti.

### K3 – Dodjela bodova
**Zadano** član ima 0 GPTS i postoji dovoljno prostora do limita, **kada** administrator dodijeli 20 GPTS, **tada** član ima 20 GPTS.

### K4 – Maksimalna dodjela
**Zadano** administrator ima ovlasti i postoji prostor do limita, **kada** dodijeli 50 GPTS, **tada** transakcija uspijeva.

### K5 – Neovlaštena dodjela
**Zadano** korisnik nije vlasnik ni administrator, **kada** pokuša izdati 20 GPTS, **tada** transakcija pada s porukom **[OTVORENO]**.

### K6 – Prevelika dodjela
**Zadano** administrator ima ovlasti, **kada** pokuša izdati 51 GPTS, **tada** transakcija pada s porukom **[OTVORENO]**.

### K7 – Zabranjeni transfer
**Zadano** član ima 30 GPTS, **kada** pokuša poslati 10 GPTS drugom članu, **tada** transakcija pada s porukom **[OTVORENO]**.

### K8 – Zabranjeni transferFrom
**Zadano** korisnik ima GPTS, **kada** druga adresa pokuša prenijeti njegove tokene putem `transferFrom`, **tada** transakcija pada s porukom **[OTVORENO]**.

### K9 – Neovlašteno dodavanje administratora
**Zadano** korisnik je administrator, ali nije vlasnik, **kada** pokuša dodati drugog administratora, **tada** transakcija pada s porukom **[OTVORENO]**.

### K10 – Uklanjanje administratora
**Zadano** korisnik je administrator, **kada** mu vlasnik ukloni ovlasti, **tada** više ne može izvršavati administratorske funkcije.

### K11 – Dodavanje nagrade
**Zadano** administrator ima ovlasti, **kada** doda nagradu cijene 20 GPTS, **tada** nagrada postaje dostupna u trgovini.

### K12 – Promjena cijene
**Zadano** nagrada košta 20 GPTS, **kada** administrator promijeni cijenu na 30 GPTS, **tada** nova cijena iznosi 30 GPTS.

### K13 – Uspješna kupnja
**Zadano** član ima 30 GPTS i nagrada košta 20 GPTS, **kada** kupi nagradu, **tada** ostaje mu 10 GPTS i bilježi se uspješna kupnja.

### K14 – Nedovoljno bodova
**Zadano** član ima 10 GPTS i nagrada košta 20 GPTS, **kada** je pokuša kupiti, **tada** transakcija pada s porukom **[OTVORENO]**.

### K15 – Višestruka kupnja
**Zadano** član ima 50 GPTS i nagrada košta 20 GPTS, **kada** dvaput kupi istu nagradu, **tada** obje kupnje uspijevaju i ostaje mu 10 GPTS.

### K16 – Prekoračenje ukupne količine
**Zadano** ukupna količina iznosi 99.990 GPTS, **kada** administrator pokuša izdati 20 GPTS, **tada** transakcija pada s porukom **[OTVORENO]**.

## Izvan opsega

- Prodaja tokena za stvarni novac ili ETH.
- Prijenos GPTS između članova.
- Automatska isporuka nagrada.
- Ograničene zalihe nagrada.
- Povrat tokena nakon kupnje.
- Dobrovoljno spaljivanje tokena.
- Registracija s osobnim podacima.
- Oporavak izgubljenog vlasničkog ključa.

## Otvorena pitanja

| ID | Pitanje |
|---|---|
| O1 | Koliko se tokena izdaje pri objavi ugovora? |
| O2 | Odnosi li se limit 100.000 GPTS na trenutačnu ili ikad izdanu količinu? |
| O3 | Je li minimalna dodjela 1 GPTS? |
| O4 | Kako trgovina pokreće spaljivanje GPTS? |
| O5 | Što ako administrator već postoji ili se uklanja nepostojeći? |
| O6 | Ostaje li korisnik član kada potroši sve tokene? |
| O7 | Koji su obavezni podaci nagrade? |
| O8 | Može li nagrada koštati 0 GPTS? |
| O9 | Mogu li se nagrade deaktivirati ili ukloniti? |
| O10 | Koji se podaci bilježe kod kupnje? |
| O11 | Kako rade `approve` i `allowance` uz zabranjeni prijenos? |
| O12 | Koje su točne poruke grešaka? |
| O13 | Koji su konačni parametri funkcija i događaja? |
| O14 | Što ako ručna isporuka nagrade ne uspije? |
| O15 | Što ako se cijena promijeni tijekom postupka kupnje? |
| O16 | Je li prijenos vlasništva dopušten dok vlasnik ima pristup ključu? |

## Sljedivost

Početna povezanost funkcija i kriterija:

| Funkcija | Kriteriji |
|---|---|
| `name`, `symbol`, `decimals` | K1 |
| `dodajAdministratora` | K2, K9 |
| `dodijeliBodove` | K3, K4, K5, K6, K16 |
| `transfer` | K7 |
| `transferFrom` | K8 |
| `ukloniAdministratora` | K10 |
| `balanceOf` | K3, K13, K14, K15 |
| `totalSupply` | K16 |
| `dodajNagradu` | K11 |
| `promijeniCijenu` | K12 |
| `dohvatiNagradu` | K11, K12 |
| `kupiNagradu` | K13, K14, K15 |

Konačna sljedivost provjerava se nakon izrade Solidity sučelja u Dijelu 4.