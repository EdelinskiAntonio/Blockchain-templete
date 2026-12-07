
# Specifikacija: Gaming Rewards

**Verzija:** Vježba 5
**Datum:** 07.12.2026.

## Opis

Gaming Rewards je blockchain aplikacija koja članove
gaming zajednice nagrađuje ERC-20 tokenima
**Gaming Points (GPTS)**.

Članovi dobivene tokene troše na virtualne nagrade
u modulu Nagradna trgovina.

Kupnje se bilježe na blockchainu, a nagrade se
isporučuju ručno izvan blockchaina.

Aplikacija obuhvaća ugovor tokena i zaseban
ugovor trgovine.

### Razvoj projekta

| Vježba | Opis |
|---|---|
| Vježba 3 | Specifikacija, Solidity sučelja i implementacija tokena |
| Vježba 4 | Hardhat projekt, funkcionalni testovi, mutacijska provjera i lokalna objava |
| Vježba 5 | Sigurnosni pregled, sigurnosni testovi i čitanje storagea |
| Vježba 6 | Planirana objava na Sepolia testnoj mreži |

Implementacija Nagradne trgovine nije dio
trenutačnog opsega Vježbe 5.

---

## Korisnici i uloge

### Vlasnik (Owner)

- Izdaje GPTS.
- Dodaje i uklanja administratore.
- Registrira i zamjenjuje ovlaštenu trgovinu.
- Dodaje nagrade i mijenja njihove cijene.

### Administrator (Admin)

- Izdaje GPTS.
- Dodaje nagrade.
- Mijenja cijene nagrada.
- Ne upravlja administratorima.
- Ne upravlja ovlaštenom trgovinom.
- Ne upravlja vlasništvom.

### Član (Member)

Adresa koja je primila GPTS.

Aktivni član ima najmanje 1 GPTS i može
kupovati nagrade ako ima dovoljno tokena.

### Posjetitelj (Visitor)

Pregledava javne podatke bez prava upravljanja
ili kupnje bez GPTS.

### Ovlašteni ugovor trgovine

Jedini pametni ugovor kojemu token dopušta
poziv funkcije spaliZaKupnju.

### Aktivno članstvo

Članstvo se ne registrira zasebno.

Aktivni status određuje se izrazom:

`balanceOf(korisnik) >= 1`

Kada saldo padne na 0, korisnik gubi aktivni
status.

Ponovnim primitkom GPTS ponovno postaje
aktivan član.

Vlasnik i administratori mogu kupovati
nagrade pod istim uvjetima kao ostali članovi.

---

## Odluke o tokenu

| Svojstvo | Potvrđena odluka |
|---|---|
| Naziv | Gaming Points |
| Oznaka | GPTS |
| Standard | ERC-20 |
| Decimale | 0 |
| Početna ukupna količina | 0 GPTS |
| Minimalna dodjela | 1 GPTS |
| Maksimalna pojedinačna dodjela | 50 GPTS |
| Maksimalni totalSupply | 100.000 GPTS trenutačno u optjecaju |
| Izdavanje | Vlasnik i administratori |
| Izdavanje nakon spaljivanja | Dopušteno do granice totalSupply |
| Izdavanje na address(0) | Zabranjeno |
| transfer | Zabranjen |
| transferFrom | Zabranjen |
| approve | Zabranjen |
| allowance | Uvijek vraća 0 |
| Spaljivanje | Samo registrirana trgovina pri valjanoj kupnji |
| Spaljivanje iznosa 0 | Zabranjeno |
| Spaljivanje s address(0) | Zabranjeno |
| Upravljanje administratorima | Samo vlasnik |
| Prijenos vlasništva | Zabranjen |
| Odricanje od vlasništva | Zabranjeno |
| Oporavak vlasničkog ključa | Nije moguć |

### Izdavanje tokena

Ugovor se objavljuje s 0 GPTS.

Jednim pozivom dodijeliBodove može se
izdati između 1 i 50 GPTS.

Ukupna količina nikada ne smije prijeći
100.000 GPTS.

Spaljivanje smanjuje totalSupply i oslobađa
prostor za novo izdavanje.

Uspješno izdavanje i spaljivanje emitiraju
standardni ERC-20 događaj Transfer.

### Administratori

Samo vlasnik dodaje i uklanja administratore.

Ponovno dodavanje postojećeg administratora
odbija se porukom:

"Vec si administrator"

Uklanjanje nepostojećeg administratora
odbija se porukom:

"Nije administrator"

Funkcija jeAdministrator provjerava dodijeljenu
administratorsku ulogu.

Vlasnik svoje ovlasti ima neovisno o tome
je li zasebno administrator.

### Vlasništvo

Funkcije transferOwnership i renounceOwnership
uvijek se odbijaju porukom:

"Promjena vlasnika zabranjena"

Vlasnik ostaje nepromijenjen.

Ako vlasnik izgubi privatni ključ, administratori
zadržavaju ovlasti, ali za novi vlasnički račun
potrebno je objaviti novi ugovor.

### Ovlaštena trgovina

Samo vlasnik poziva funkciju:

`postaviTrgovinu(address novaTrgovina)`

Adresa mora biti nenulta i pripadati već
objavljenom pametnom ugovoru.

Nulta adresa i obični novčanici odbijaju
se porukom:

"Neispravna adresa trgovine"

U svakom trenutku može biti registrirana
najviše jedna ovlaštena trgovina.

Prije prve registracije nema ovlaštene trgovine.

Registracija ili zamjena trgovine mijenja
adresu i emitira događaj:

`TrgovinaPostavljena(staraTrgovina, novaTrgovina)`

Zamjena odmah ukida ovlasti prethodnoj trgovini.

Ponovno postavljanje iste registrirane adrese
dopušteno je, ali ne mijenja stanje i ne
emitira događaj promjene.

### Sigurnost spaljivanja

Samo registrirani ugovor trgovine smije pozvati:

```solidity
spaliZaKupnju(address kupac, uint256 iznos)
```

Ostali pozivatelji dobivaju poruku:

"Samo ovlastena trgovina"

Trgovina mora prethodno provjeriti:

- Tko pokreće kupnju.
- Postoji li nagrada.
- Potvrđenu cijenu.
- Saldo kupca.

Spaljivanje i događaj kupnje moraju se
dogoditi atomarno.

Neuspješna kupnja ne spaljuje tokene niti
ostavlja događaj uspješne kupnje.

Provjera da adresa trgovine sadrži kod
ne dokazuje sigurnost ili ispravnost trgovine.

Vlasnik mora vjerovati njezinoj implementaciji.

---

## Odluke o modulu

### Modul: Nagradna trgovina

- Upravljanje: vlasnik i administratori.
- Jedinstveni automatski generirani uint256 ID.
- Naziv nagrade: string.
- Cijena nagrade: uint256.
- Minimalna cijena: 1 GPTS.
- Neograničene zalihe.
- Neograničene ponovljene kupnje.
- Nagrade se ne uklanjaju niti deaktiviraju.
- Kupnje su konačne.
- Nagrade se isporučuju ručno izvan blockchaina.

Prazan naziv nagrade nije dopušten:

"Naziv nagrade je obavezan"

Cijena 0 nije dopuštena:

"Cijena mora biti veca od 0"

Kupac navodi ID nagrade i očekivanu cijenu.

Ako je trenutačna cijena drukčija, poziv
se odbija porukom:

"Cijena promijenjena"

Dohvat i kupnja nepostojeće nagrade odbijaju
se porukom:

"Nagrada ne postoji"

Nedovoljno sredstava odbija se porukom:

"Nedovoljno GPTS"

Svaka uspješna kupnja emitira događaj:

`NagradaKupljena(kupac, idNagrade, cijena)`

Vlasnik ili administrator provjerava događaj
i ručno isporučuje nagradu.

Neuspješna isporuka (O14) rješava se izvan
blockchaina, bez vraćanja spaljenih GPTS
i bez on-chain statusa isporuke.

Pojedinačne kupnje razlikuju se prema hashu
transakcije i indeksu događaja.

---

## Funkcije tokena i uloga

| Funkcija | Pozivatelj | Ponašanje i greške | Kriteriji |
|---|---|---|---|
| dodijeliBodove(address,uint256) | Vlasnik, admin | Izdaje 1–50 GPTS; Nisi ovlasten; Iznos mora biti veci od 0; Iznos prelazi 50 GPTS; Prekoracena maksimalna kolicina; Neispravna adresa | K3–K6, K16, K17, K25, K36 |
| dodajAdministratora(address) | Vlasnik | Dodaje administratora; Samo vlasnik; Vec si administrator | K2, K9, K21 |
| ukloniAdministratora(address) | Vlasnik | Uklanja administratora; Nije administrator | K10, K26 |
| jeAdministrator(address) | Svi | Vraća bool | K2, K10, K21, K26 |
| postaviTrgovinu(address) | Vlasnik | Registrira ili zamjenjuje trgovinu; Neispravna adresa trgovine | K23, K30, K31, K38, K41 |
| dohvatiTrgovinu() | Svi | Vraća adresu trgovine | K23, K30, K31, K38, K41 |
| spaliZaKupnju(address,uint256) | Ovlaštena trgovina | Samo ovlastena trgovina; Iznos mora biti veci od 0; Neispravna adresa | K13, K18, K23, K35, K39, K40 |

## Standardne ERC-20 i vlasničke funkcije

| Funkcija | Dostupnost | Pravilo | Kriteriji |
|---|---|---|---|
| name() | Svi | Gaming Points | K1 |
| symbol() | Svi | GPTS | K1 |
| decimals() | Svi | 0 | K1 |
| totalSupply() | Svi | Trenutačna ukupna količina | K3, K13, K16, K17, K18, K24, K36 |
| balanceOf(address) | Svi | Saldo korisnika | K3, K4, K7, K8, K13, K14, K15, K18, K27 |
| transfer(address,uint256) | Nitko | Prijenos zabranjen | K7 |
| transferFrom(address,address,uint256) | Nitko | Prijenos zabranjen | K8 |
| approve(address,uint256) | Nitko | Odobravanje zabranjeno | K19 |
| allowance(address,address) | Svi | Uvijek vraća 0 | K19 |
| owner() | Svi | Adresa vlasnika | K28, K29 |
| transferOwnership(address) | Nitko | Promjena vlasnika zabranjena | K28 |
| renounceOwnership() | Nitko | Promjena vlasnika zabranjena | K29 |

## Funkcije Nagradne trgovine

| Funkcija | Pozivatelj | Ponašanje i greške | Kriteriji |
|---|---|---|---|
| dodajNagradu(string,uint256) | Vlasnik, admin | Generira ID; Naziv nagrade je obavezan; Cijena mora biti veca od 0 | K11, K22, K37 |
| promijeniCijenu(uint256,uint256) | Vlasnik, admin | Mijenja cijenu; Nagrada ne postoji; Cijena mora biti veca od 0 | K12, K20, K34 |
| dohvatiNagradu(uint256) | Svi | Vraća naziv i cijenu; Nagrada ne postoji | K11, K12, K33 |
| kupiNagradu(uint256,uint256) | Aktivni član | Spaljuje GPTS i bilježi kupnju; Nagrada ne postoji; Cijena promijenjena; Nedovoljno GPTS | K13, K14, K15, K18, K20, K27, K32 |

---

## Potvrđeni Solidity potpisi tokena

```solidity
function dodijeliBodove(
    address primatelj,
    uint256 iznos
) external;

function dodajAdministratora(
    address administrator
) external;

function ukloniAdministratora(
    address administrator
) external;

function jeAdministrator(
    address korisnik
) external view returns (bool);

function postaviTrgovinu(
    address novaTrgovina
) external;

function dohvatiTrgovinu()
    external view returns (address);

function spaliZaKupnju(
    address kupac,
    uint256 iznos
) external;
```

## Potvrđeni Solidity potpisi modula

```solidity
function dodajNagradu(
    string calldata naziv,
    uint256 cijena
) external returns (uint256 id);

function promijeniCijenu(
    uint256 idNagrade,
    uint256 novaCijena
) external;

function dohvatiNagradu(
    uint256 id
) external view returns (
    string memory naziv,
    uint256 cijena
);

function kupiNagradu(
    uint256 idNagrade,
    uint256 ocekivanaCijena
) external;
```

Neuspješne transakcije moraju zadržati
prethodno stanje ugovora.

Standardne naslijeđene provjere ERC-20 i
OpenZeppelin mogu imati vlastite greške
za slučajeve za koje nije definirana
posebna poslovna poruka.

---

## Matrica ovlasti

DA = dopušteno.

NE = zabranjeno.

UVJETNO = aktivni član s dovoljno GPTS,
postojećom nagradom i potvrđenom cijenom.

| Radnja | Vlasnik | Admin | Član | Posjetitelj | Ovlaštena trgovina |
|---|---|---|---|---|---|
| Izdavanje GPTS | DA | DA | NE | NE | NE |
| Dodavanje administratora | DA | NE | NE | NE | NE |
| Uklanjanje administratora | DA | NE | NE | NE | NE |
| Provjera administratora | DA | DA | DA | DA | DA |
| Registracija/zamjena trgovine | DA | NE | NE | NE | NE |
| Dohvat adrese trgovine | DA | DA | DA | DA | DA |
| Čitanje ERC-20 podataka | DA | DA | DA | DA | DA |
| Dodavanje nagrade | DA | DA | NE | NE | NE |
| Promjena cijene | DA | DA | NE | NE | NE |
| Pregled nagrada | DA | DA | DA | DA | DA |
| Kupnja nagrade | UVJETNO | UVJETNO | UVJETNO | NE | NE |
| spaliZaKupnju | NE | NE | NE | NE | DA |
| transfer | NE | NE | NE | NE | NE |
| transferFrom | NE | NE | NE | NE | NE |
| approve | NE | NE | NE | NE | NE |
| allowance | DA | DA | DA | DA | DA |
| transferOwnership | NE | NE | NE | NE | NE |
| renounceOwnership | NE | NE | NE | NE | NE |
| Uklanjanje nagrade | NE | NE | NE | NE | NE |
| Poništavanje kupnje | NE | NE | NE | NE | NE |

Ovlaštenost funkcije spaliZaKupnju određuje
adresa pozivajućeg ugovora (msg.sender).

Vlasnik i administrator ne mogu izravno
spaljivati tuđe tokene.

---

## Model podataka na blockchainu

Blockchain pohranjuje:

- Adresu vlasnika.
- Administratorske adrese i ovlasti.
- Adresu trenutačno ovlaštene trgovine.
- ERC-20 salda korisnika.
- Trenutačni totalSupply.
- ID, naziv i cijenu pojedine nagrade
  nakon implementacije modula trgovine.

Aktivno članstvo izvodi se iz salda
bez posebnog registra.

Kupnje se ne spremaju u zaseban popis,
nego se evidentiraju događajima.

### Potvrđeni blockchain događaji

```solidity
event AdministratorDodan(
    address administrator
);

event AdministratorUklonjen(
    address administrator
);

event TrgovinaPostavljena(
    address indexed staraTrgovina,
    address indexed novaTrgovina
);

event NagradaDodana(
    uint256 id,
    string naziv,
    uint256 cijena
);

event CijenaPromijenjena(
    uint256 id,
    uint256 staraCijena,
    uint256 novaCijena
);

event NagradaKupljena(
    address indexed kupac,
    uint256 indexed idNagrade,
    uint256 cijena
);
```

Standardni ERC-20 događaj Transfer emitira
se pri izdavanju i spaljivanju tokena.

Događaj Approval postoji kao dio standarda,
ali zabranjeni approve ne smije emitirati
događaj uspješnog odobrenja.

TrgovinaPostavljena emitira se pri prvoj
registraciji i pri zamjeni trgovine.

Pri prvoj registraciji stara adresa je
address(0).

Ponovna registracija iste adrese ne
emitira novi događaj promjene.

## Što se ne sprema na blockchain

- Osobna imena članova.
- Adrese e-pošte.
- Telefonski brojevi.
- Lozinke.
- Privatni ključevi.
- Tajni kodovi.
- Statusi ručne isporuke nagrada.
- Poseban identifikator pojedine kupnje.

Komunikacija s članovima i isporuka
digitalnih nagrada odvijaju se izvan
blockchaina.

---

## Kriteriji prihvaćanja

### K1 – Podaci tokena

**Zadano** ugovor je objavljen,
**kada** korisnik pročita name(), symbol()
i decimals(),
**tada** dobiva Gaming Points, GPTS i 0.

### K2 – Dodavanje administratora

**Zadano** adresa nije administrator,
**kada** je vlasnik doda,
**tada** jeAdministrator vraća true i
emitira se AdministratorDodan.

### K3 – Dodjela bodova

**Zadano** primatelj ima 0 GPTS i postoji
prostor do limita,
**kada** administrator dodijeli 20 GPTS,
**tada** saldo i totalSupply rastu za 20.

### K4 – Maksimalna dodjela

**Zadano** administrator ima ovlasti i
postoji prostor do limita,
**kada** dodijeli 50 GPTS,
**tada** transakcija uspijeva i saldo
primatelja raste za 50 GPTS.

### K5 – Neovlaštena dodjela

**Zadano** pozivatelj nije vlasnik ni
administrator,
**kada** pokuša izdati 20 GPTS,
**tada** dobiva "Nisi ovlasten" i stanje
se ne mijenja.

### K6 – Prevelika dodjela

**Zadano** administrator je ovlašten,
**kada** pokuša izdati 51 GPTS,
**tada** dobiva "Iznos prelazi 50 GPTS"
bez izdavanja tokena.

### K7 – Zabranjeni transfer

**Zadano** član ima 30 GPTS,
**kada** pokuša prenijeti 10 GPTS,
**tada** dobiva "Prijenos zabranjen"
i salda ostaju nepromijenjena.

### K8 – Zabranjeni transferFrom

**Zadano** član ima GPTS,
**kada** druga adresa pozove transferFrom,
**tada** dobiva "Prijenos zabranjen"
i salda ostaju nepromijenjena.

### K9 – Neovlašteno dodavanje administratora

**Zadano** pozivatelj je administrator,
ali nije vlasnik,
**kada** pokuša dodati administratora,
**tada** dobiva "Samo vlasnik" bez
promjene ovlasti.

### K10 – Uklanjanje administratora

**Zadano** adresa je administrator,
**kada** je vlasnik ukloni,
**tada** jeAdministrator vraća false i
emitira se AdministratorUklonjen.

### K11 – Dodavanje nagrade

**Zadano** administrator ima ovlasti,
**kada** doda nagradu Gaming Badge
cijene 20 GPTS,
**tada** funkcija vraća generirani ID
i emitira NagradaDodana.

### K12 – Promjena cijene

**Zadano** nagrada košta 20 GPTS,
**kada** administrator postavi cijenu
na 30 GPTS,
**tada** dohvat vraća 30 GPTS i emitira
se CijenaPromijenjena.

### K13 – Uspješna kupnja

**Zadano** član ima 30 GPTS, a nagrada
košta 20 GPTS,
**kada** kupi nagradu s očekivanom
cijenom 20,
**tada** ostaje mu 10 GPTS, totalSupply
pada za 20 i emitira se NagradaKupljena.

### K14 – Nedovoljno bodova

**Zadano** član ima 10 GPTS, a nagrada
košta 20 GPTS,
**kada** pokuša kupnju,
**tada** dobiva "Nedovoljno GPTS" bez
spaljivanja i događaja kupnje.

### K15 – Ponovljena kupnja

**Zadano** član ima 50 GPTS, a nagrada
košta 20 GPTS,
**kada** dvaput kupi istu nagradu,
**tada** obje kupnje uspijevaju, ostaje
mu 10 GPTS i bilježe se dva događaja
kupnje.

### K16 – Prekoračenje ukupne količine

**Zadano** totalSupply iznosi 99.990 GPTS,
**kada** administrator pokuša izdati
20 GPTS,
**tada** dobiva "Prekoracena maksimalna
kolicina" bez promjene količine.

### K17 – Izdavanje nakon spaljivanja

**Zadano** nakon spaljivanja 20 GPTS
totalSupply pada sa 100.000 na 99.980,
**kada** administrator izda 20 GPTS,
**tada** totalSupply ponovno iznosi
100.000 GPTS.

### K18 – Ovlašteno spaljivanje pri kupnji

**Zadano** član ima 30 GPTS, nagrada košta
20 GPTS i trgovina je ovlaštena,
**kada** član pokrene valjanu kupnju,
**tada** trgovina spaljuje 20 GPTS, članu
ostaje 10 GPTS i evidentira se događaj
kupnje.

### K19 – Zabranjeni approve

**Zadano** član ima 30 GPTS i allowance
iznosi 0,
**kada** pozove approve za 10 GPTS,
**tada** dobiva "Odobravanje zabranjeno"
i allowance ostaje 0.

### K20 – Promjena cijene prije kupnje

**Zadano** kupac potvrdi cijenu 20 GPTS,
a administrator prije izvršenja promijeni
cijenu na 30 GPTS,
**kada** kupac pokuša kupnju s očekivanom
cijenom 20,
**tada** dobiva "Cijena promijenjena"
bez spaljivanja.

### K21 – Ponovno dodavanje administratora

**Zadano** adresa već jest administrator,
**kada** je vlasnik ponovno doda,
**tada** dobiva "Vec si administrator"
i uloge ostaju nepromijenjene.

### K22 – Nagrada cijene 0

**Zadano** administrator smije dodavati
nagrade,
**kada** doda nagradu cijene 0,
**tada** dobiva "Cijena mora biti veca od 0"
i nagrada nije dodana.

### K23 – Zamjena trgovine

**Zadano** trgovina A je registrirana,
**kada** vlasnik registrira trgovinu B,
**tada** samo B smije spaljivati, adresa
postaje B i emitira se
TrgovinaPostavljena(A, B).

### K24 – Početna količina

**Zadano** novi ugovor nije objavljen,
**kada** vlasnik objavi Gaming Points,
**tada** totalSupply() vraća 0 GPTS.

### K25 – Izdavanje 0 GPTS

**Zadano** administrator smije izdavati,
**kada** pokuša dodijeliti 0 GPTS valjanom
primatelju,
**tada** dobiva "Iznos mora biti veci od 0"
i stanje se ne mijenja.

### K26 – Uklanjanje nepostojećeg administratora

**Zadano** adresa nije administrator,
**kada** je vlasnik pokuša ukloniti,
**tada** dobiva "Nije administrator"
bez promjene ovlasti.

### K27 – Gubitak aktivnog članstva

**Zadano** član ima 20 GPTS,
**kada** kupnjom potroši svih 20 GPTS,
**tada** saldo postaje 0 i korisnik više
nije aktivni član.

### K28 – Zabranjeni transferOwnership

**Zadano** pozivatelj je vlasnik,
**kada** pozove transferOwnership s
drugom adresom,
**tada** dobiva "Promjena vlasnika zabranjena"
i vlasnik ostaje isti.

### K29 – Zabranjeni renounceOwnership

**Zadano** pozivatelj je vlasnik,
**kada** pozove renounceOwnership,
**tada** dobiva "Promjena vlasnika zabranjena"
i vlasnik ostaje isti.

### K30 – Registracija nulte trgovine

**Zadano** vlasnik upravlja registracijom,
**kada** pozove postaviTrgovinu(address(0)),
**tada** dobiva "Neispravna adresa trgovine"
i registrirana adresa ostaje ista.

### K31 – Registracija običnog novčanika

**Zadano** vlasnik upravlja registracijom,
**kada** registrira adresu koja nije ugovor,
**tada** dobiva "Neispravna adresa trgovine"
i registrirana adresa ostaje ista.

### K32 – Kupnja nepostojeće nagrade

**Zadano** nagrada s ID-om 99 ne postoji,
**kada** je član pokuša kupiti,
**tada** dobiva "Nagrada ne postoji"
i saldo ostaje isti.

### K33 – Dohvat nepostojeće nagrade

**Zadano** nagrada s ID-om 99 ne postoji,
**kada** korisnik pozove dohvatiNagradu(99),
**tada** dobiva "Nagrada ne postoji".

### K34 – Promjena cijene na 0 GPTS

**Zadano** nagrada košta 20 GPTS,
**kada** administrator postavi cijenu 0,
**tada** dobiva "Cijena mora biti veca od 0"
i cijena ostaje 20 GPTS.

### K35 – Neovlašteni poziv spaljivanja

**Zadano** trgovina je registrirana i kupac
ima GPTS,
**kada** vlasnik, administrator ili druga
neovlaštena adresa izravno pozove
spaliZaKupnju(kupac, 10),
**tada** dobiva "Samo ovlastena trgovina"
bez spaljivanja.

### K36 – Izdavanje tokena nultoj adresi

**Zadano** vlasnik ima pravo izdavanja,
**kada** pozove dodijeliBodove(address(0), 20),
**tada** dobiva "Neispravna adresa"
i totalSupply ostaje nepromijenjen.

### K37 – Prazan naziv nagrade

**Zadano** administrator smije dodavati
nagrade,
**kada** pozove dodajNagradu("", 20),
**tada** dobiva "Naziv nagrade je obavezan"
i nova nagrada nije dodana.

### K38 – Ponovna registracija iste trgovine

**Zadano** trgovina A već je registrirana,
**kada** vlasnik ponovno pozove
postaviTrgovinu(A),
**tada** poziv uspijeva, adresa ostaje A
i ne emitira se novi TrgovinaPostavljena.

### K39 – Spaljivanje iznosa 0

**Zadano** registrirana trgovina ima pravo
poziva, a kupac ima GPTS,
**kada** trgovina pozove spaliZaKupnju(kupac, 0),
**tada** dobiva "Iznos mora biti veci od 0"
i stanje ostaje nepromijenjeno.

### K40 – Spaljivanje s nulte adrese kupca

**Zadano** registrirana trgovina ima pravo
poziva,
**kada** pozove spaliZaKupnju(address(0), 10),
**tada** dobiva "Neispravna adresa"
i stanje ostaje nepromijenjeno.

### K41 – Događaj registracije trgovine

**Zadano** nije registrirana nijedna trgovina,
**kada** vlasnik registrira valjani ugovor A,
**tada** emitira se
TrgovinaPostavljena(address(0), A)
i dohvatiTrgovinu() vraća A.

---

## Sljedivost funkcija i kriterija

### Sučelje IGamingRewardsToken

Oznake testova K1–K41 odnose se na datoteku
test/GamingRewards.test.js.

Oznake S1–S4 odnose se na datoteku
test/Sigurnost.test.js.

| Funkcija | Kriteriji | Pripremljeni testovi |
|---|---|---|
| name() | K1 | K1 |
| symbol() | K1 | K1 |
| decimals() | K1 | K1 |
| totalSupply() | K3, K13, K16, K17, K18, K24, K36 | K3, K13, K16, K17, K18, K24, K36, S1, S2, S4 |
| balanceOf(address) | K3, K4, K7, K8, K13, K14, K15, K18, K27 | K3, K4, K7, K8, K13, K18, K27, S1, S2, S4 |
| transfer(address,uint256) | K7 | K7, S2 |
| transferFrom(address,address,uint256) | K8 | K8, S2 |
| approve(address,uint256) | K19 | K19, S2 |
| allowance(address,address) | K19 | K19, S2 |
| owner() | K28, K29 | K28, K29 |
| transferOwnership(address) | K28 | K28 |
| renounceOwnership() | K29 | K29 |
| dodijeliBodove(address,uint256) | K3, K4, K5, K6, K16, K17, K25, K36 | K3, K4, K5, K6, K16, K17, K25, K36, S1 |
| dodajAdministratora(address) | K2, K9, K21 | K2, K9, K21, S1 |
| ukloniAdministratora(address) | K10, K26 | K10, K26, S3 |
| jeAdministrator(address) | K2, K10, K21, K26 | K2, K10, K21, K26, S1, S3 |
| postaviTrgovinu(address) | K23, K30, K31, K38, K41 | K23, K30, K31, K38, K41, S4 |
| dohvatiTrgovinu() | K23, K30, K31, K38, K41 | K23, K30, K31, K38, K41, S4 |
| spaliZaKupnju(address,uint256) | K13, K18, K23, K35, K39, K40 | K13, K18, K23, K35, K39, K40, S4 |

### Sučelje IGamingRewardsModul

| Funkcija | Kriteriji | Status |
|---|---|---|
| dodajNagradu(string,uint256) | K11, K22, K37 | Odgođeno do implementacije trgovine |
| promijeniCijenu(uint256,uint256) | K12, K20, K34 | Odgođeno do implementacije trgovine |
| dohvatiNagradu(uint256) | K11, K12, K33 | Odgođeno do implementacije trgovine |
| kupiNagradu(uint256,uint256) | K13, K14, K15, K18, K20, K27, K32 | Odgođeno do implementacije trgovine |

### Konstruktor

| Funkcija | Kriteriji | Test |
|---|---|---|
| constructor() | K1, K24 | K1, K24 |

Konstruktor postavlja naziv i simbol tokena,
početnu ukupnu količinu 0 GPTS i vlasnika
putem Ownable(msg.sender).

### Sljedivost događaja

| Događaj | Kriteriji | Test |
|---|---|---|
| Transfer | K3, K4, K13, K17, K18 | K3, K4, K13, K18 |
| Approval | K19 | K19, S2 provjeravaju odbijanje i allowance |
| AdministratorDodan | K2 | K2 |
| AdministratorUklonjen | K10 | K10 |
| TrgovinaPostavljena | K23, K38, K41 | K23, K38, K41 |
| NagradaDodana | K11 | Budući test modula |
| CijenaPromijenjena | K12 | Budući test modula |
| NagradaKupljena | K13, K15, K18 | Budući test modula |

### Provjera potpunosti sljedivosti

| Provjera | Rezultat |
|---|---|
| Ukupno kriterija prihvaćanja | 41 |
| Kriteriji povezani s funkcijama | 41/41 |
| Kriteriji bez povezane funkcije | 0 |
| Funkcije bez kriterija | 0 |
| Funkcije sučelja tokena | 19 |
| Funkcije sučelja modula | 4 |
| Posebno evidentiran konstruktor | 1 |
| Događaji uključeni u sljedivost | 8 |

Sljedivost je potpuna na razini specifikacije
i definiranih sučelja.

Potpunost sljedivosti ne znači da je stvarna
Nagradna trgovina već implementirana.

---

## Funkcionalni testovi – Vježba 4

Datoteka: test/GamingRewards.test.js

| Kriterij | Naziv testa | Pokrivenost |
|---|---|---|
| K1 | Podaci tokena | Potpuna |
| K2 | Dodavanje administratora | Potpuna |
| K3 | Dodjela bodova | Potpuna |
| K4 | Maksimalna dodjela | Potpuna |
| K5 | Neovlastena dodjela | Potpuna |
| K6 | Prevelika dodjela | Potpuna |
| K7 | Zabranjeni transfer | Potpuna |
| K8 | Zabranjeni transferFrom | Potpuna |
| K9 | Neovlasteno dodavanje administratora | Potpuna |
| K10 | Uklanjanje administratora | Potpuna |
| K11 | Dodavanje nagrade | Odgođeno |
| K12 | Promjena cijene | Odgođeno |
| K13 | Smanjenje salda i ukupne kolicine | Djelomična |
| K14 | Nedovoljno bodova | Odgođeno |
| K15 | Ponovljena kupnja | Odgođeno |
| K16 | Prekoracenje ukupne kolicine | Potpuna |
| K17 | Izdavanje nakon spaljivanja | Potpuna |
| K18 | Ovlasteno spaljivanje | Djelomična |
| K19 | Zabranjeni approve | Potpuna za odbijanje i allowance |
| K20 | Promjena cijene prije kupnje | Odgođeno |
| K21 | Ponovno dodavanje administratora | Potpuna |
| K22 | Nagrada cijene 0 | Odgođeno |
| K23 | Zamjena trgovine | Potpuna |
| K24 | Pocetna kolicina | Potpuna |
| K25 | Izdavanje 0 GPTS | Potpuna |
| K26 | Uklanjanje nepostojeceg administratora | Potpuna |
| K27 | Gubitak aktivnog clanstva | Djelomična |
| K28 | Zabranjeni transferOwnership | Potpuna |
| K29 | Zabranjeni renounceOwnership | Potpuna |
| K30 | Registracija nulte trgovine | Potpuna |
| K31 | Registracija obicnog novcanika | Potpuna |
| K32 | Kupnja nepostojeće nagrade | Odgođeno |
| K33 | Dohvat nepostojeće nagrade | Odgođeno |
| K34 | Promjena cijene na 0 GPTS | Odgođeno |
| K35 | Neovlasteni poziv spaljivanja | Potpuna |
| K36 | Izdavanje tokena nultoj adresi | Potpuna |
| K37 | Prazan naziv nagrade | Odgođeno |
| K38 | Ponovna registracija iste trgovine | Potpuna |
| K39 | Spaljivanje iznosa 0 | Potpuna |
| K40 | Spaljivanje s nulte adrese kupca | Potpuna |
| K41 | Dogadaj registracije trgovine | Potpuna |

Za testiranje spaljivanja koristi se pomoćni
ugovor MockTrgovina.sol.

MockTrgovina nije produkcijska implementacija
Nagradne trgovine.

Ne provjerava cijene, identitet kupca ili
postojanje nagrade.

Zbog toga su K13, K18 i K27 djelomično
pokriveni testovima ponašanja tokena.

---

## Sigurnosni zahtjevi – Vježba 5

### Kontrola pristupa

- Provjera ovlasti mora koristiti msg.sender.
- tx.origin ne smije se koristiti za ovlasti.
- Izdavanje tokena dopušteno je samo vlasniku
  i administratorima.
- Upravljanje administratorima dopušteno je
  samo vlasniku.
- Registracija trgovine dopuštena je samo vlasniku.
- Spaljivanje je dopušteno samo registriranoj
  trgovini.

### Validacija ulaza

- Primatelj tokena ne smije biti nulta adresa.
- Iznos dodjele mora biti veći od 0.
- Maksimalna dodjela iznosi 50 GPTS.
- Maksimalni totalSupply iznosi 100.000 GPTS.
- Adresa trgovine mora sadržavati kod.
- Kupac pri spaljivanju ne smije biti nulta adresa.
- Iznos spaljivanja mora biti veći od 0.

### Naslijeđene funkcije

Zabranjene ERC-20 funkcije:

- transfer
- transferFrom
- approve

Zabranjene vlasničke funkcije:

- transferOwnership
- renounceOwnership

Sve navedene funkcije moraju odbiti poziv
bez promjene stanja.

### Prelijevanje i gas

Koristi se Solidity ^0.8.24.

Ugovor ne smije sadržavati nepotrebne
neprovjerene aritmetičke operacije.

Upravljanje administratorima ne zahtijeva
prolazak kroz neograničeni niz korisnika.

### Događaji

Promjene administratorskih ovlasti i
registrirane trgovine moraju ostaviti
odgovarajući blockchain događaj.

### Privatnost

Oznaka private ne osigurava tajnost
podataka na blockchainu.

Lozinke, privatni ključevi i osjetljivi
osobni podaci ne spremaju se u ugovor.

---

## Sigurnosni testovi – Vježba 5

Datoteka: test/Sigurnost.test.js

### S1 – Neovlašteno stjecanje administratorskih ovlasti

**Zadano** napadač nije vlasnik ni administrator.

**Kada** pokuša sam sebi dodijeliti administratorske
ovlasti i izdati 50 GPTS.

**Tada** oba poziva moraju biti odbijena,
napadač ne postaje administrator i saldo
ostaje 0 GPTS.

Povezani kriteriji: K5, K9.

### S2 – Zaobilaženje zabrane prijenosa

**Zadano** napadač ima 50 GPTS.

**Kada** pokuša izvršiti transfer, approve
ili prijenos preko transferFrom.

**Tada** svi pozivi moraju biti odbijeni
bez promjene salda, allowance i totalSupply.

Povezani kriteriji: K7, K8, K19.

### S3 – Neovlašteno uklanjanje administratora

**Zadano** postoje registrirani administratori.

**Kada** administrator ili obični korisnik
pokuša ukloniti drugog administratora.

**Tada** poziv mora biti odbijen, a postojeće
administratorske ovlasti ostaju nepromijenjene.

Očekivana greška:

OwnableUnauthorizedAccount

Povezani kriteriji: K10, K26 i matrica ovlasti.

### S4 – Neovlaštena registracija trgovine

**Zadano** vlasnik je registrirao legitimnu
trgovinu i član ima 30 GPTS.

**Kada** napadač ili administrator pokuša
registrirati neovlaštenu trgovinu.

**Tada** poziv mora biti odbijen, registrirana
trgovina ostaje ista, a pokušaj spaljivanja
iz neovlaštene trgovine završava revertom.

Saldo člana i totalSupply ostaju nepromijenjeni.

Povezani kriteriji: K23, K35 i matrica ovlasti.

### Sljedivost sigurnosnih provjera

| Provjera | Povezani testovi |
|---|---|
| P1 – Kontrola pristupa | K5, K9, K35, S1, S3, S4 |
| P2 – Nezaštićene funkcije | S1, S3, S4 |
| P3 – tx.origin | Pregled izvornog koda |
| P4 – Validacija ulaza | K6, K16, K25, K30, K31, K36, K39, K40 |
| P5 – Naslijeđene funkcije | K7, K8, K19, K28, K29, S2 |
| P6 – Prelijevanje | K16 i pregled izvornog koda |
| P7 – Neograničene petlje | Pregled izvornog koda |
| P8 – Privatni podaci | Pregled koda i tajne.js |
| P9 – Događaji | K2, K10, K23, K38, K41 |
| P10 – Vlasništvo | K28, K29 |

---

## Razvojno okruženje

| Svojstvo | Vrijednost |
|---|---|
| Solidity | ^0.8.24 |
| OpenZeppelin | Contracts 5.x |
| Hardhat | 3.x |
| Testni framework | Mocha i Chai |
| Blockchain biblioteka | ethers.js |
| Lokalna mreža | Hardhat localhost |
| Chain ID | 31337 |
| RPC URL | http://127.0.0.1:8545 |

### Naredbe

Kompajliranje:

```bash
npx hardhat build
```

Pokretanje svih testova:

```bash
npx hardhat test
```

Pokretanje lokalnog blockchaina:

```bash
npx hardhat node
```

Lokalna objava:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Čitanje blockchain storagea:

```bash
npx hardhat run scripts/tajne.js
```

---

## Rezultati testiranja

| Podatak | Rezultat |
|---|---|
| Funkcionalni testovi | 31 |
| Sigurnosni testovi | 4 |
| Ukupno testova | 35 |
| Prvo izvršavanje | 33 passing, 2 failing |
| Uzrok pada S3 i S4 | Zastarjela sintaksa Chai matchera |
| Ponovljeno izvršavanje | Potvrditi |
| Izvršavanje tajne.js | Uspješno |

Detaljni rezultati sigurnosnog pregleda
nalaze se u docs/SIGURNOST.md.

Postupak izvršavanja i rezultati nalaze
se u docs/DNEVNIK.md.

---

## Izvan opsega

- Prodaja GPTS za ETH ili stvarni novac.
- Prijenos tokena između članova.
- Automatska isporuka virtualnih nagrada.
- Praćenje statusa isporuke na blockchainu.
- Ograničene zalihe nagrada.
- Uklanjanje ili deaktivacija nagrada.
- Ograničenje broja ponovljenih kupnji.
- Poništavanje kupnje.
- Povrat spaljenih GPTS.
- Dobrovoljno spaljivanje tokena.
- Registracija s osobnim podacima.
- Oporavak izgubljenog vlasničkog ključa.
- Promjena vlasnika ili odricanje od vlasništva.
- Implementacija stvarne Nagradne trgovine
  u Vježbi 5.
- Objava na Ethereum mainnet mreži.
- Izrada korisničkog web-sučelja.

## Otvorena pitanja

Nema preostalih otvorenih poslovnih i
tehničkih odluka iz razgovora O1–O16.

O14 je zatvoren pravilom da se neuspješna
ručna isporuka rješava izvan blockchaina
bez povrata GPTS.

Tehnička pitanja o porukama grešaka,
nultim adresama, praznom nazivu, ponovnoj
registraciji trgovine, parametrima spaljivanja
i događajima ugrađena su u postojeće kriterije.

### Zapažanje iz Vježbe 5

Funkcija dodajAdministratora trenutačno ne
provjerava address(0).

Postojeća specifikacija ne definira zabranu
dodavanja nulte adrese administratora.

Moguće poboljšanje validacije potrebno je
posebno odobriti prije izmjene poslovnih pravila.

---

## Zaključak

GamingRewards implementira neprenosivi ERC-20
token s ograničenim izdavanjem, administratorskim
ovlastima i kontroliranim spaljivanjem.

Specifikacija sadrži 41 kriterij prihvaćanja,
19 funkcija sučelja tokena i četiri funkcije
sučelja modula.

U Vježbi 5 pripremljena su četiri dodatna
sigurnosna testa i sigurnosni pregled P1–P10.

Skriptom tajne.js uspješno je demonstrirana
javna dostupnost blockchain storagea.

### Status projekta

- Specifikacija: dovršena.
- Implementacija GPTS tokena: dovršena.
- Lokalna objava iz Vježbe 4: uspješna.
- Funkcionalni testovi: 31.
- Sigurnosni testovi: 4.
- Ukupan broj testova: 35.
- Završni rezultat sigurnosnih testova: potvrditi.
- Sigurnosni pregled: pripremljen.
- Čitanje storagea: uspješno.
- Nagradna trgovina: nije implementirana.
- Sljedeći korak: završetak sigurnosnog pregleda
  prije planirane objave na Sepolia mreži.
