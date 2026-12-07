# Specifikacija: Gaming Rewards

## Opis

Gaming Rewards je blockchain aplikacija koja članove gaming zajednice nagrađuje ERC-20 tokenima **Gaming Points (GPTS)**. Članovi dobivene tokene troše na virtualne nagrade u modulu **Nagradna trgovina**. Kupnje se bilježe na blockchainu, a nagrade se isporučuju ručno izvan blockchaina.

Aplikacija obuhvaća ugovor tokena i zaseban ugovor trgovine. U Vježbi 3 izrađuju se specifikacija, oba Solidity sučelja i implementacija **samo tokena**; implementacija trgovine dolazi u sljedećoj vježbi.

## Korisnici i uloge

- **Vlasnik (Owner):** Izdaje GPTS, dodaje i uklanja administratore, registrira ovlaštenu trgovinu te dodaje nagrade i mijenja njihove cijene.
- **Administrator (Admin):** Izdaje GPTS, dodaje nagrade i mijenja cijene; ne upravlja administratorima, trgovinom ni vlasništvom.
- **Član (Member):** Adresa koja je primila GPTS; aktivni član ima najmanje 1 GPTS i može kupovati nagrade uz dovoljno tokena.
- **Posjetitelj (Visitor):** Pregledava javne podatke bez prava upravljanja ili kupnje bez GPTS.
- **Ovlašteni ugovor trgovine:** Jedini pametni ugovor kojemu token dopušta poziv `spaliZaKupnju`.

Članstvo se ne registrira zasebno, nego se **aktivni status** izvodi iz `balanceOf(korisnik) >= 1`. Kada saldo padne na 0, korisnik gubi aktivni status; ponovnim primitkom GPTS ponovno postaje aktivan. Vlasnik i administratori mogu kupovati nagrade pod istim uvjetima kao ostali članovi.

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
| Maksimalni `totalSupply` | 100.000 GPTS trenutačno u optjecaju |
| Izdavanje | Vlasnik i administratori |
| Izdavanje nakon spaljivanja | Dopušteno do granice `totalSupply` |
| Izdavanje na `address(0)` | Zabranjeno; `"Neispravna adresa"` |
| `transfer`, `transferFrom` | Uvijek zabranjeni; `"Prijenos zabranjen"` |
| `approve` | Uvijek zabranjen; `"Odobravanje zabranjeno"` |
| `allowance` | Uvijek vraća 0 |
| Spaljivanje | Samo registrirana trgovina, pri valjanoj kupnji |
| `spaliZaKupnju` s iznosom 0 | Zabranjeno; `"Iznos mora biti veci od 0"` |
| `spaliZaKupnju` za `address(0)` | Zabranjeno; `"Neispravna adresa"` |
| Upravljanje administratorima | Samo vlasnik |
| Prijenos vlasništva | Zabranjen; `"Promjena vlasnika zabranjena"` |
| Odricanje od vlasništva | Zabranjeno; `"Promjena vlasnika zabranjena"` |
| Oporavak vlasničkog ključa | Nije moguć |

### Izdavanje tokena

Ugovor se objavljuje s 0 GPTS. Jednim pozivom `dodijeliBodove` može se izdati između 1 i 50 GPTS.

Ukupna količina nikad ne smije prijeći 100.000 GPTS. Spaljivanje smanjuje `totalSupply` i oslobađa prostor za novo izdavanje.

Uspješno izdavanje i spaljivanje emitiraju standardni ERC-20 događaj `Transfer` (s nulte adrese, odnosno prema nultoj adresi).

### Administratori

Samo vlasnik dodaje i uklanja administratore.

Ponovno dodavanje postojećeg administratora odbija se porukom `"Vec si administrator"`, a uklanjanje nepostojećeg administratora porukom `"Nije administrator"`.

Funkcija `jeAdministrator` provjerava dodijeljenu administratorsku ulogu. Vlasnik svoje ovlasti ima neovisno o tome je li zasebno administrator.

### Vlasništvo

Funkcije `transferOwnership` i `renounceOwnership` uvijek se odbijaju porukom `"Promjena vlasnika zabranjena"`, bez promjene vlasnika.

Ako vlasnik izgubi privatni ključ, administratori zadržavaju ovlasti, ali za novi vlasnički račun potrebno je objaviti novi ugovor.

### Ovlaštena trgovina

Samo vlasnik poziva `postaviTrgovinu(address novaTrgovina)`.

Adresa mora biti nenulta i pripadati već objavljenom pametnom ugovoru. `address(0)` i obični novčanici odbijaju se porukom `"Neispravna adresa trgovine"`.

U svakom trenutku može biti registrirana najviše jedna ovlaštena trgovina. Prije prve registracije nema ovlaštene trgovine.

Registracija ili zamjena mijenja adresu i emitira `TrgovinaPostavljena(staraTrgovina, novaTrgovina)`.

Zamjena odmah ukida ovlasti prethodnoj trgovini.

Ponovno postavljanje iste već registrirane adrese dopušteno je, ali ne mijenja stanje i ne emitira događaj promjene.

### Sigurnost spaljivanja

Samo registrirani ugovor trgovine smije pozvati:

```solidity
spaliZaKupnju(address kupac, uint256 iznos)
```

Ostali pozivatelji dobivaju poruku `"Samo ovlastena trgovina"`.

Trgovina mora prethodno provjeriti tko pokreće kupnju, nagradu, potvrđenu cijenu i saldo kupca.

Spaljivanje i događaj kupnje moraju se dogoditi atomarno. Neuspješna kupnja ne spaljuje tokene niti ostavlja događaj uspješne kupnje.

Provjera da adresa trgovine sadrži kod **ne dokazuje** sigurnost ni ispravnost trgovine. Vlasnik mora vjerovati njezinoj implementaciji.

## Odluke o modulu

**Modul: Nagradna trgovina**

- **Upravljanje:** Vlasnik i administratori dodaju nagrade i mijenjaju njihove cijene.
- **Podaci nagrade:** Automatski generiran jedinstveni `uint256` ID, naziv (`string`) i cijena (`uint256`). ID dodjeljuje trgovina.
- **Naziv:** Prazan naziv `""` nije dopušten; `"Naziv nagrade je obavezan"`.
- **Cijena:** Najmanje 1 GPTS pri dodavanju i promjeni; cijena 0 odbija se porukom `"Cijena mora biti veca od 0"`.
- **Zalihe i dostupnost:** Neograničene zalihe i neograničene ponovne kupnje. Nagrade se ne uklanjaju niti deaktiviraju.
- **Kupnja:** Kupac navodi ID i očekivanu cijenu; ako je trenutačna cijena drukčija, poziv se odbija porukom `"Cijena promijenjena"`.
- **Nepostojeća nagrada:** Dohvat i kupnja odbijaju se porukom `"Nagrada ne postoji"`.
- **Nedovoljno sredstava:** Kupnja se odbija porukom `"Nedovoljno GPTS"`, bez spaljivanja.
- **Evidencija:** Svaka uspješna kupnja emitira `NagradaKupljena(address kupac, uint256 idNagrade, uint256 cijena)`.
- **Isporuka:** Vlasnik ili administrator provjerava događaj i ručno isporučuje virtualnu nagradu izvan blockchaina.
- **Neuspješna isporuka (O14):** Problem se evidentira i rješava ručno izvan blockchaina. Kupnja je konačna, spaljeni GPTS ne vraćaju se i ne postoji on-chain status isporuke.

Pojedinačne kupnje razlikuju se prema hashu transakcije i indeksu događaja, bez posebnog identifikatora kupnje spremljenog u ugovoru.

## Funkcije

### Token i uloge

| Funkcija | Ovlašteni pozivatelj | Ponašanje i potvrđene greške | SPEC |
|---|---|---|---|
| `dodijeliBodove(address,uint256)` | Vlasnik, admin | Izdaje 1–50 GPTS; `"Nisi ovlasten"`, `"Iznos mora biti veci od 0"`, `"Iznos prelazi 50 GPTS"`, `"Prekoracena maksimalna kolicina"`, `"Neispravna adresa"` | K3–K6, K16, K17, K25, K36 |
| `dodajAdministratora(address)` | Vlasnik | Dodaje administratora; `"Samo vlasnik"`, `"Vec si administrator"`; emitira `AdministratorDodan` | K2, K9, K21 |
| `ukloniAdministratora(address)` | Vlasnik | Uklanja administratora; `"Nije administrator"`; emitira `AdministratorUklonjen` | K10, K26 |
| `jeAdministrator(address)` | Svi | `view`; vraća `bool` | K2, K10, K21, K26 |
| `postaviTrgovinu(address)` | Vlasnik | Registrira ili zamjenjuje trgovinu; `"Neispravna adresa trgovine"`; ponavljanje iste adrese dopušteno | K23, K30, K31, K38, K41 |
| `dohvatiTrgovinu()` | Svi | `view`; vraća adresu trgovine | K23, K30, K31, K38, K41 |
| `spaliZaKupnju(address,uint256)` | Samo ovlaštena trgovina | Spaljuje GPTS; `"Samo ovlastena trgovina"`, `"Iznos mora biti veci od 0"`, `"Neispravna adresa"` | K13, K18, K23, K35, K39, K40 |

### Standardne ERC-20 i vlasničke funkcije

| Funkcija | Dostupnost | Pravilo | SPEC |
|---|---|---|---|
| `name()` | Svi | Vraća Gaming Points | K1 |
| `symbol()` | Svi | Vraća GPTS | K1 |
| `decimals()` | Svi | Vraća 0 | K1 |
| `totalSupply()` | Svi | Vraća trenutačnu ukupnu količinu | K3, K13, K16, K17, K18, K24, K36 |
| `balanceOf(address)` | Svi | Vraća stanje GPTS | K3, K4, K7, K8, K13, K14, K15, K18, K27 |
| `transfer(address,uint256)` | Nitko | Uvijek odbija; `"Prijenos zabranjen"` | K7 |
| `transferFrom(address,address,uint256)` | Nitko | Uvijek odbija; `"Prijenos zabranjen"` | K8 |
| `approve(address,uint256)` | Nitko | Uvijek odbija; `"Odobravanje zabranjeno"` | K19 |
| `allowance(address,address)` | Svi | Uvijek vraća 0 | K19 |
| `owner()` | Svi | Vraća adresu vlasnika | K28, K29 |
| `transferOwnership(address)` | Nitko | Uvijek odbija; `"Promjena vlasnika zabranjena"` | K28 |
| `renounceOwnership()` | Nitko | Uvijek odbija; `"Promjena vlasnika zabranjena"` | K29 |

### Nagradna trgovina

| Funkcija | Ovlašteni pozivatelj | Ponašanje i potvrđene greške | SPEC |
|---|---|---|---|
| `dodajNagradu(string,uint256)` | Vlasnik, admin | Vraća novi ID; emitira `NagradaDodana`; `"Naziv nagrade je obavezan"`, `"Cijena mora biti veca od 0"` | K11, K22, K37 |
| `promijeniCijenu(uint256,uint256)` | Vlasnik, admin | Mijenja cijenu; emitira `CijenaPromijenjena`; `"Nagrada ne postoji"`, `"Cijena mora biti veca od 0"` | K12, K20, K34 |
| `dohvatiNagradu(uint256)` | Svi | `view`; vraća naziv i cijenu; `"Nagrada ne postoji"` | K11, K12, K33 |
| `kupiNagradu(uint256,uint256)` | Aktivni član | Spaljuje potvrđenu cijenu i emitira `NagradaKupljena`; `"Nagrada ne postoji"`, `"Cijena promijenjena"`, `"Nedovoljno GPTS"` | K13, K14, K15, K18, K20, K27, K32 |

### Potvrđeni Solidity potpisi tokena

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

### Potvrđeni Solidity potpisi modula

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

Neuspješne transakcije moraju zadržati prethodno stanje ugovora.

Standardne naslijeđene provjere ERC-20/OpenZeppelin mogu imati vlastite greške za slučajeve za koje nije određena posebna poslovna poruka.

## Matrica ovlasti

**DA** = dopušteno.

**NE** = zabranjeno.

**UVJETNO** = aktivan član s dovoljno GPTS, postojećom nagradom i potvrđenom cijenom.

| Radnja | Vlasnik | Administrator | Član | Posjetitelj | Ovlašteni ugovor trgovine |
|---|---|---|---|---|---|
| Izdavanje GPTS | DA | DA | NE | NE | NE |
| Dodavanje administratora | DA | NE | NE | NE | NE |
| Uklanjanje administratora | DA | NE | NE | NE | NE |
| Provjera administratora | DA | DA | DA | DA | DA |
| Registracija/zamjena trgovine | DA | NE | NE | NE | NE |
| Dohvat adrese trgovine | DA | DA | DA | DA | DA |
| Čitanje ERC-20 stanja i podataka | DA | DA | DA | DA | DA |
| Dodavanje nagrade | DA | DA | NE | NE | NE |
| Promjena cijene | DA | DA | NE | NE | NE |
| Pregled nagrada | DA | DA | DA | DA | DA |
| Kupnja nagrade | UVJETNO | UVJETNO | UVJETNO | NE | NE |
| `spaliZaKupnju` | NE | NE | NE | NE | DA |
| `transfer` | NE | NE | NE | NE | NE |
| `transferFrom` | NE | NE | NE | NE | NE |
| `approve` | NE | NE | NE | NE | NE |
| `allowance` | DA | DA | DA | DA | DA |
| `transferOwnership` | NE | NE | NE | NE | NE |
| `renounceOwnership` | NE | NE | NE | NE | NE |
| Uklanjanje nagrade | NE | NE | NE | NE | NE |
| Poništavanje kupnje | NE | NE | NE | NE | NE |

Ovlaštenost `spaliZaKupnju` određuje adresa pozivajućeg ugovora (`msg.sender`), a ne činjenica da osoba upravlja trgovinom ili tokenom.

Vlasnik i administrator ne mogu izravno spaliti tuđe tokene.

## Model podataka na lancu

Blockchain pohranjuje:

- Adresu vlasnika.
- Skup administratorskih adresa.
- Adresu trenutačno ovlaštene trgovine.
- ERC-20 salda korisnika.
- Trenutačni `totalSupply`.
- Za svaku nagradu jedinstveni `uint256` ID, `string` naziv i `uint256` cijenu.

Aktivno članstvo izvodi se iz salda, bez posebnog registra.

Kupnje se **ne spremaju u zaseban popis**, nego se evidentiraju blockchain događajima. Pojedinačne kupnje mogu se razlikovati prema hashu transakcije i indeksu događaja.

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

ERC-20 standardni događaj `Transfer` emitira se pri izdavanju i spaljivanju.

Standardni događaj `Approval` postoji kao dio ERC-20 sučelja, ali zabranjeni pozivi `approve` ne smiju emitirati događaj uspješnog odobrenja.

`TrgovinaPostavljena` emitira se pri prvoj registraciji (stara adresa je `address(0)`) i pri zamjeni drugom adresom.

Ponovni poziv s istom registriranom adresom ne predstavlja promjenu i ne emitira taj događaj.

## Što se NE sprema na blockchain

Na blockchain se ne spremaju:

- Osobna imena članova.
- Adrese e-pošte.
- Telefonski brojevi.
- Lozinke.
- Privatni ključevi.
- Statusi ručne isporuke nagrada.
- Poseban identifikator svake kupnje.

Komunikacija s članovima, ručna isporuka digitalnih nagrada i rješavanje neuspjele isporuke odvijaju se izvan blockchaina.

## Kriteriji prihvaćanja

### K1 – Podaci tokena (uspješan)

**Zadano** ugovor je objavljen, **kada** korisnik pročita `name()`, `symbol()` i `decimals()`, **tada** dobiva Gaming Points, GPTS i 0.

### K2 – Dodavanje administratora (uspješan)

**Zadano** adresa nije administrator, **kada** je vlasnik doda, **tada** `jeAdministrator` vraća `true` i emitira se `AdministratorDodan`.

### K3 – Dodjela bodova (uspješan)

**Zadano** primatelj ima 0 GPTS i postoji prostor do limita, **kada** administrator dodijeli 20 GPTS, **tada** saldo i `totalSupply` rastu za 20 GPTS.

### K4 – Maksimalna dodjela (uspješan)

**Zadano** administrator ima ovlasti i ima mjesta do limita, **kada** dodijeli 50 GPTS, **tada** transakcija uspijeva i primateljev saldo raste za 50 GPTS.

### K5 – Neovlaštena dodjela (neuspješan)

**Zadano** pozivatelj nije vlasnik ni administrator, **kada** pokuša izdati 20 GPTS, **tada** dobiva `"Nisi ovlasten"` i stanje se ne mijenja.

### K6 – Prevelika dodjela (neuspješan)

**Zadano** administrator je ovlašten, **kada** pokuša izdati 51 GPTS, **tada** dobiva `"Iznos prelazi 50 GPTS"`, bez izdavanja.

### K7 – Zabranjeni `transfer` (neuspješan)

**Zadano** član ima 30 GPTS, **kada** pokuša prenijeti 10 GPTS pomoću `transfer`, **tada** dobiva `"Prijenos zabranjen"` i salda ostaju jednaka.

### K8 – Zabranjeni `transferFrom` (neuspješan)

**Zadano** član ima GPTS, **kada** druga adresa pokuša pozvati `transferFrom`, **tada** dobiva `"Prijenos zabranjen"` i salda ostaju jednaka.

### K9 – Neovlašteno dodavanje administratora (neuspješan)

**Zadano** pozivatelj je administrator, ali nije vlasnik, **kada** pokuša dodati administratora, **tada** dobiva `"Samo vlasnik"`, bez promjene ovlasti.

### K10 – Uklanjanje administratora (uspješan)

**Zadano** adresa je administrator, **kada** je vlasnik ukloni, **tada** `jeAdministrator` vraća `false` i emitira se `AdministratorUklonjen`.

### K11 – Dodavanje nagrade (uspješan)

**Zadano** administrator ima ovlasti, **kada** doda nagradu naziva „Gaming Badge” cijene 20 GPTS, **tada** funkcija vraća generirani ID i emitira `NagradaDodana`.

### K12 – Promjena cijene (uspješan)

**Zadano** nagrada košta 20 GPTS, **kada** administrator postavi cijenu 30 GPTS, **tada** dohvat vraća 30 GPTS i emitira se `CijenaPromijenjena`.

### K13 – Uspješna kupnja (uspješan)

**Zadano** član ima 30 GPTS, a nagrada košta 20 GPTS, **kada** je kupi s očekivanom cijenom 20, **tada** ostaje mu 10 GPTS, `totalSupply` pada za 20 i emitira se `NagradaKupljena`.

### K14 – Nedovoljno bodova (neuspješan)

**Zadano** član ima 10 GPTS, a nagrada košta 20 GPTS, **kada** je pokuša kupiti, **tada** dobiva `"Nedovoljno GPTS"`, bez spaljivanja i bez događaja kupnje.

### K15 – Ponovljena kupnja (uspješan)

**Zadano** član ima 50 GPTS, a nagrada košta 20 GPTS, **kada** dvaput kupi istu nagradu, **tada** obje kupnje uspijevaju, ostaje mu 10 GPTS i bilježe se dva događaja kupnje.

### K16 – Prekoračenje ukupne količine (neuspješan)

**Zadano** `totalSupply` iznosi 99.990 GPTS, **kada** administrator pokuša izdati 20 GPTS, **tada** dobiva `"Prekoracena maksimalna kolicina"`, bez promjene količine.

### K17 – Izdavanje nakon spaljivanja (uspješan)

**Zadano** nakon spaljivanja 20 GPTS `totalSupply` pada sa 100.000 na 99.980, **kada** administrator izda 20 GPTS, **tada** `totalSupply` ponovno iznosi 100.000 GPTS.

### K18 – Ovlašteno spaljivanje pri kupnji (uspješan)

**Zadano** član ima 30 GPTS, nagrada košta 20 GPTS i trgovina je ovlaštena, **kada** član pokrene valjanu kupnju, **tada** trgovina spaljuje 20 GPTS, članu ostaje 10 GPTS i događaj kupnje je evidentiran.

### K19 – Zabranjeni `approve` (neuspješan)

**Zadano** član ima 30 GPTS i `allowance` je 0, **kada** pozove `approve` za 10 GPTS, **tada** dobiva `"Odobravanje zabranjeno"`, a `allowance` ostaje 0.

### K20 – Promjena cijene prije kupnje (neuspješan)

**Zadano** kupac potvrdi cijenu 20 GPTS, a administrator prije izvršenja promijeni cijenu na 30 GPTS, **kada** kupac pokuša kupnju s očekivanom cijenom 20, **tada** dobiva `"Cijena promijenjena"`, bez spaljivanja.

### K21 – Ponovno dodavanje administratora (neuspješan)

**Zadano** adresa već jest administrator, **kada** je vlasnik ponovno doda, **tada** dobiva `"Vec si administrator"`, a uloge se ne mijenjaju.

### K22 – Nagrada cijene 0 (neuspješan)

**Zadano** administrator smije dodavati nagrade, **kada** doda nagradu cijene 0, **tada** dobiva `"Cijena mora biti veca od 0"` i nagrada nije dodana.

### K23 – Zamjena trgovine (uspješan)

**Zadano** trgovina A je registrirana, **kada** vlasnik registrira trgovinu B, **tada** samo B smije spaljivati, adresa trgovine postaje B i emitira se `TrgovinaPostavljena(A, B)`.

### K24 – Početna količina (uspješan)

**Zadano** novi ugovor nije objavljen, **kada** vlasnik objavi Gaming Points, **tada** `totalSupply()` vraća 0 GPTS.

### K25 – Izdavanje 0 GPTS (neuspješan)

**Zadano** administrator smije izdavati, **kada** pokuša dodijeliti 0 GPTS valjanom primatelju, **tada** dobiva `"Iznos mora biti veci od 0"` i stanje se ne mijenja.

### K26 – Uklanjanje nepostojećeg administratora (neuspješan)

**Zadano** adresa nije administrator, **kada** je vlasnik pokuša ukloniti, **tada** dobiva `"Nije administrator"`, bez promjene ovlasti.

### K27 – Gubitak aktivnog članstva (uspješan)

**Zadano** član ima 20 GPTS, **kada** kupnjom potroši svih 20 GPTS, **tada** njegov saldo postaje 0 i više nije aktivni član.

### K28 – Zabranjeni `transferOwnership` (neuspješan)

**Zadano** pozivatelj je vlasnik, **kada** pozove `transferOwnership` s drugom adresom, **tada** dobiva `"Promjena vlasnika zabranjena"` i vlasnik ostaje isti.

### K29 – Zabranjeni `renounceOwnership` (neuspješan)

**Zadano** pozivatelj je vlasnik, **kada** pozove `renounceOwnership`, **tada** dobiva `"Promjena vlasnika zabranjena"` i vlasnik ostaje isti.

### K30 – Registracija nulte trgovine (neuspješan)

**Zadano** vlasnik upravlja registracijom, **kada** pozove `postaviTrgovinu(address(0))`, **tada** dobiva `"Neispravna adresa trgovine"` i registrirana adresa ostaje ista.

### K31 – Registracija običnog novčanika (neuspješan)

**Zadano** vlasnik upravlja registracijom, **kada** registrira adresu koja nije ugovor, **tada** dobiva `"Neispravna adresa trgovine"` i registrirana adresa ostaje ista.

### K32 – Kupnja nepostojeće nagrade (neuspješan)

**Zadano** nagrada s ID-om 99 ne postoji, **kada** je član pokuša kupiti, **tada** dobiva `"Nagrada ne postoji"` i saldo ostaje isti.

### K33 – Dohvat nepostojeće nagrade (neuspješan)

**Zadano** nagrada s ID-om 99 ne postoji, **kada** korisnik pozove `dohvatiNagradu(99)`, **tada** poziv pada s porukom `"Nagrada ne postoji"`.

### K34 – Promjena cijene na 0 GPTS (neuspješan)

**Zadano** nagrada košta 20 GPTS, **kada** administrator pokuša postaviti cijenu 0, **tada** dobiva `"Cijena mora biti veca od 0"` i ostaje cijena 20 GPTS.

### K35 – Neovlašteni poziv spaljivanja (neuspješan)

**Zadano** trgovina je registrirana i kupac ima GPTS, **kada** vlasnik, administrator ili druga neovlaštena adresa izravno pozove `spaliZaKupnju(kupac, 10)`, **tada** dobiva `"Samo ovlastena trgovina"`, bez spaljivanja.

### K36 – Izdavanje tokena nultoj adresi (neuspješan)

**Zadano** vlasnik ima pravo izdavanja, **kada** pozove `dodijeliBodove(address(0), 20)`, **tada** dobiva `"Neispravna adresa"` i `totalSupply` ostaje nepromijenjen.

### K37 – Prazan naziv nagrade (neuspješan)

**Zadano** administrator smije dodavati nagrade, **kada** pozove `dodajNagradu("", 20)`, **tada** dobiva `"Naziv nagrade je obavezan"`, a nova nagrada nije dodana.

### K38 – Ponovna registracija iste trgovine (uspješan)

**Zadano** trgovina A već je registrirana, **kada** vlasnik ponovno pozove `postaviTrgovinu(A)`, **tada** poziv uspijeva, registrirana adresa ostaje A i ne emitira se novi `TrgovinaPostavljena`.

### K39 – Spaljivanje iznosa 0 (neuspješan)

**Zadano** registrirana trgovina ima pravo poziva, a kupac ima GPTS, **kada** trgovina pozove `spaliZaKupnju(kupac, 0)`, **tada** dobiva `"Iznos mora biti veci od 0"` i stanje ostaje nepromijenjeno.

### K40 – Spaljivanje s nulte adrese kupca (neuspješan)

**Zadano** registrirana trgovina ima pravo poziva, **kada** pozove `spaliZaKupnju(address(0), 10)`, **tada** dobiva `"Neispravna adresa"` i stanje ostaje nepromijenjeno.

### K41 – Događaj registracije trgovine (uspješan)

**Zadano** nije registrirana nijedna trgovina, **kada** vlasnik registrira valjani ugovor A, **tada** emitira se `TrgovinaPostavljena(address(0), A)`, a `dohvatiTrgovinu()` vraća A.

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
- Promjena vlasnika ili odricanje od vlasničke uloge.
- Implementacija Nagradne trgovine u Vježbi 3 (samo sučelje trgovine).

## Otvorena pitanja

**Nema preostalih otvorenih poslovnih i tehničkih odluka iz razgovora (O1–O16).**

O14 je zatvoren pravilom da se neuspješna ručna isporuka rješava izvan blockchaina, bez povrata GPTS.

Preostalih šest tehničkih pitanja (poruke grešaka, nulte adrese, prazan naziv, ponovna registracija trgovine, parametri spaljivanja i događaj trgovine) potvrđeno je i ugrađeno u K28–K29 te K35–K41.

Implementacija treba poštovati ugovorene potpise, točne poruke grešaka i naslijeđena pravila Solidity/OpenZeppelin.

Standardne tehničke odluke koje ne mijenjaju poslovna pravila provjeravaju se pri kompajliranju i testiranju.


## Sljedivost

Ova tablica povezuje funkcije pametnih ugovora Gaming Rewards
s kriterijima prihvaćanja iz specifikacije i automatiziranim
Hardhat testovima.

Testovi tokena nalaze se u datoteci:

`test/GamingRewards.test.js`

Svaki test definiran je pomoću funkcije `it()`, a njegov naziv
započinje oznakom pripadajućeg kriterija prihvaćanja.

### Oznake sljedivosti

- K1–K41: oznake kriterija prihvaćanja.
- Oznaka K u stupcu Test upućuje na puni naziv testa
  u tablici automatiziranih testova.
- (*) djelomično pokriven kriterij na razini tokena.
- Buduća vježba: kriterij zahtijeva implementaciju modula trgovine.

### Sučelje IGamingRewardsToken

| Funkcija | Kriteriji | Test |
|---|---|---|
| `name()` | K1 | K1 |
| `symbol()` | K1 | K1 |
| `decimals()` | K1 | K1 |
| `totalSupply()` | K3, K13, K16, K17, K18, K24, K36 | K3, K13*, K16, K17, K18*, K24, K36 |
| `balanceOf(address)` | K3, K4, K7, K8, K13, K14, K15, K18, K27 | K3, K4, K7, K8, K13*, K18*, K27*; K14 i K15 u budućoj vježbi |
| `transfer(address,uint256)` | K7 | K7 |
| `transferFrom(address,address,uint256)` | K8 | K8 |
| `approve(address,uint256)` | K19 | K19 |
| `allowance(address,address)` | K19 | K19 |
| `owner()` | K28, K29 | K28, K29 |
| `transferOwnership(address)` | K28 | K28 |
| `renounceOwnership()` | K29 | K29 |
| `dodijeliBodove(address,uint256)` | K3, K4, K5, K6, K16, K17, K25, K36 | K3, K4, K5, K6, K16, K17, K25, K36 |
| `dodajAdministratora(address)` | K2, K9, K21 | K2, K9, K21 |
| `ukloniAdministratora(address)` | K10, K26 | K10, K26 |
| `jeAdministrator(address)` | K2, K10, K21, K26 | K2, K10, K21, K26 |
| `postaviTrgovinu(address)` | K23, K30, K31, K38, K41 | K23, K30, K31, K38, K41 |
| `dohvatiTrgovinu()` | K23, K30, K31, K38, K41 | K23, K30, K31, K38, K41 |
| `spaliZaKupnju(address,uint256)` | K13, K18, K23, K35, K39, K40 | K13*, K18*, K23, K35, K39, K40 |

### Sučelje IGamingRewardsModul

| Funkcija | Kriteriji | Test |
|---|---|---|
| `dodajNagradu(string,uint256)` | K11, K22, K37 | Buduća vježba |
| `promijeniCijenu(uint256,uint256)` | K12, K20, K34 | Buduća vježba |
| `dohvatiNagradu(uint256)` | K11, K12, K33 | Buduća vježba |
| `kupiNagradu(uint256,uint256)` | K13, K14, K15, K18, K20, K27, K32 | Buduća vježba |

Implementacija modula Nagradna trgovina nije dio Vježbe 4.

Kriteriji K13, K18 i K27 djelomično se provjeravaju
na razini tokena pomoću ugovora MockTrgovina.
Potpuna provjera kupnje zahtijeva implementaciju modula.

### Konstruktor tokena

| Funkcija | Kriteriji | Test |
|---|---|---|
| `constructor()` ugovora `GamingRewards` | K1, K24 | K1, K24 |

Konstruktor postavlja naziv i oznaku tokena,
početnu ukupnu količinu od 0 GPTS te vlasnika
ugovora putem `Ownable(msg.sender)`.

Početne vrijednosti tokena provjeravaju se testovima
K1 i K24, a adresa vlasnika provjerava se u
testovima K28 i K29.

### Sljedivost događaja

| Događaj | Kriteriji | Test |
|---|---|---|
| `Transfer` | K3, K4, K13, K17, K18 | K3, K4, K13*, K17, K18* |
| `Approval` | K19 | K19 |
| `AdministratorDodan` | K2 | K2 |
| `AdministratorUklonjen` | K10 | K10 |
| `TrgovinaPostavljena` | K23, K38, K41 | K23, K38, K41 |
| `NagradaDodana` | K11 | Buduća vježba |
| `CijenaPromijenjena` | K12 | Buduća vježba |
| `NagradaKupljena` | K13, K15, K18 | Buduća vježba |

Događaj `Approval` naslijeđen je iz ERC-20 standarda.
Test K19 provjerava da zabranjeni poziv `approve`
završava poništavanjem transakcije i ne mijenja allowance.

Test K38 provjerava da ponovno postavljanje iste
trgovine ne emitira novi događaj TrgovinaPostavljena.

## Automatizirani testovi – Vježba 4

### Razvojno okruženje

| Tehnologija | Odabrana vrijednost |
|---|---|
| Razvojni alat | Hardhat 3 |
| Programski jezik testova | JavaScript |
| Sustav modula | ESM |
| Testni framework | Mocha |
| Biblioteka za provjere | Chai |
| Blockchain biblioteka | ethers v6 |
| Solidity | 0.8.24 |
| Standard tokena | OpenZeppelin ERC-20 |
| Lokalna mreža | Hardhat localhost |
| Chain ID | 31337 |
| RPC URL | `http://127.0.0.1:8545` |

### Pravila testiranja

- Svaki test mora biti neovisan o ostalim testovima.
- Prije svakog testa objavljuje se svježi ugovor.
- Za pripremu početnog stanja koristi se beforeEach().
- Za očekivane rezultate koristi se expect().
- Za neuspješne pozive koristi se revertedWith().
- Poruke grešaka moraju biti identične specifikaciji.
- Za događaje se koristi emit().withArgs().
- Blockchain brojevi uspoređuju se kao BigInt.
- Svaki naziv testa počinje oznakom kriterija.
- Ugovor se ne mijenja radi prilagodbe pogrešnom testu.

### Tablica automatiziranih testova

| Kriterij | Naziv testa | Pokrivenost |
|---|---|---|
| K1 | K1: Podaci tokena | Potpuna |
| K2 | K2: Dodavanje administratora | Potpuna |
| K3 | K3: Dodjela bodova | Potpuna |
| K4 | K4: Maksimalna dodjela | Potpuna |
| K5 | K5: Neovlastena dodjela | Potpuna |
| K6 | K6: Prevelika dodjela | Potpuna |
| K7 | K7: Zabranjeni transfer | Potpuna |
| K8 | K8: Zabranjeni transferFrom | Potpuna |
| K9 | K9: Neovlasteno dodavanje administratora | Potpuna |
| K10 | K10: Uklanjanje administratora | Potpuna |
| K11 | Nije implementiran | Modul trgovine |
| K12 | Nije implementiran | Modul trgovine |
| K13 | K13: Smanjenje salda i ukupne kolicine | Djelomična |
| K14 | Nije implementiran | Modul trgovine |
| K15 | Nije implementiran | Modul trgovine |
| K16 | K16: Prekoracenje ukupne kolicine | Potpuna |
| K17 | K17: Izdavanje nakon spaljivanja | Potpuna |
| K18 | K18: Ovlasteno spaljivanje | Djelomična |
| K19 | K19: Zabranjeni approve | Potpuna |
| K20 | Nije implementiran | Modul trgovine |
| K21 | K21: Ponovno dodavanje administratora | Potpuna |
| K22 | Nije implementiran | Modul trgovine |
| K23 | K23: Zamjena trgovine | Potpuna |
| K24 | K24: Pocetna kolicina | Potpuna |
| K25 | K25: Izdavanje 0 GPTS | Potpuna |
| K26 | K26: Uklanjanje nepostojeceg administratora | Potpuna |
| K27 | K27: Gubitak aktivnog clanstva | Djelomična |
| K28 | K28: Zabranjeni transferOwnership | Potpuna |
| K29 | K29: Zabranjeni renounceOwnership | Potpuna |
| K30 | K30: Registracija nulte trgovine | Potpuna |
| K31 | K31: Registracija obicnog novcanika | Potpuna |
| K32 | Nije implementiran | Modul trgovine |
| K33 | Nije implementiran | Modul trgovine |
| K34 | Nije implementiran | Modul trgovine |
| K35 | K35: Neovlasteni poziv spaljivanja | Potpuna |
| K36 | K36: Izdavanje tokena nultoj adresi | Potpuna |
| K37 | Nije implementiran | Modul trgovine |
| K38 | K38: Ponovna registracija iste trgovine | Potpuna |
| K39 | K39: Spaljivanje iznosa 0 | Potpuna |
| K40 | K40: Spaljivanje s nulte adrese kupca | Potpuna |
| K41 | K41: Dogadaj registracije trgovine | Potpuna |

### Pomoćni ugovor MockTrgovina

Za testiranje ovlaštenog spaljivanja izrađen je pomoćni
pametni ugovor:

`contracts/MockTrgovina.sol`

MockTrgovina omogućuje pozivanje funkcije
`spaliZaKupnju(address,uint256)` iz adrese pametnog
ugovora registriranog kao ovlaštena trgovina.

Koristi se za provjeru:

- Ovlaštenog spaljivanja tokena.
- Smanjenja salda korisnika.
- Smanjenja ukupne količine tokena.
- Ponovnog izdavanja nakon spaljivanja.
- Zamjene ovlaštene trgovine.
- Neovlaštenih pokušaja spaljivanja.
- Spaljivanja neispravnog iznosa.
- Spaljivanja s nulte adrese kupca.
- Registracije trgovine i pripadajućih događaja.

MockTrgovina nije implementacija pravog modula trgovine.

Ne provjerava nagrade, cijene, pravo kupca na kupnju
niti emitira događaj NagradaKupljena.

Koristi se isključivo u lokalnom testnom okruženju
i ne smije se koristiti kao produkcijska trgovina.

### Provjera maksimalne količine

Kriteriji K16 i K17 provjeravaju ograničenje ukupne
trenutačne količine od 100.000 GPTS.

Budući da pojedinačna dodjela ne može biti veća od
50 GPTS, koristi se pomoćna funkcija `izdajDo()`
koja izvršava više pojedinačnih dodjela.

Na taj način početno stanje priprema se korištenjem
stvarnih funkcija tokena bez mijenjanja njegovog
internog stanja ili poslovnih pravila.

### Mutacijska provjera

Za mutacijsku provjeru odabran je kriterij:

**K6 – Prevelika dodjela**

Privremeno se uklanja require provjera koja ograničava
pojedinačnu dodjelu na maksimalno 50 GPTS.

Očekuje se da test:

`K6: Prevelika dodjela`

neće proći jer ugovor više ne odbija dodjelu 51 GPTS.

Nakon mutacijske provjere originalni require mora se
vratiti, a svi testovi ponovno pokrenuti.

Stvarni rezultati mutacijske provjere evidentiraju
se u datoteci `docs/DNEVNIK.md`.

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
| Broj pripremljenih Hardhat testova | 31 |
| Potpuno pokriveni kriteriji | 28 |
| Djelomično pokriveni kriteriji | 3 |
| Kriteriji ostavljeni za modul trgovine | 10 |
| Uspješni testovi | Upisati nakon izvršavanja |
| Neuspješni testovi | Upisati nakon izvršavanja |

### Zaključak sljedivosti

Svih 41 kriterij prihvaćanja povezan je s najmanje
jednom funkcijom pametnog ugovora.

Svih 23 funkcije iz sučelja IGamingRewardsToken
i IGamingRewardsModul imaju pripadajuće kriterije.

U Vježbi 4 pripremljen je 31 automatizirani test
za provjeru ponašanja tokena GamingRewards.

Kriteriji K13, K18 i K27 djelomično su pokriveni
na razini tokena.

Preostalih 10 kriterija zahtijeva implementaciju
modula Nagradna trgovina i bit će testirani
u budućoj vježbi.

Stvarna ispravnost ugovora potvrđuje se uspješnim
kompajliranjem, izvršavanjem automatiziranih testova
i mutacijskom provjerom.

## Objava na lokalnoj mreži

Za objavu ugovora koristi se skripta:

`scripts/deploy.js`

Lokalni blockchain pokreće se naredbom:

```bash
npx hardhat node
```

Objava ugovora izvršava se u drugom terminalu:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Skripta objavljuje ugovor GamingRewards i dodjeljuje
administratorsku ulogu drugom lokalnom testnom računu.

Podaci o objavi, uključujući adresu ugovora, hash
transakcije, broj bloka i potrošeni gas, evidentiraju
se u datoteci `docs/DNEVNIK.md`.

---

## Status projekta

**Vježba 3:** Specifikacija, AI kritika, Solidity
sučelja i implementacija tokena GamingRewards.

**Vježba 4:** Prijenos postojećeg tokena u Hardhat 3,
automatizirano testiranje, mutacijska provjera
i objava na lokalnoj mreži.

**AI kritičar:** 7 nalaza, 6 prihvaćenih i 1 odbijen.

**Kriteriji prihvaćanja:** K1–K41.

**Solidity sučelja:** IGamingRewardsToken
i IGamingRewardsModul.

**Implementirani token:** GamingRewards.sol.

**Pomoćni testni ugovor:** MockTrgovina.sol.

**Automatizirani testovi:** GamingRewards.test.js.

**Skripta za objavu:** deploy.js.

**Broj pripremljenih testova:** 31.

**Status kompajliranja:** Potrebno potvrditi.

**Status testiranja:** Potrebno potvrditi.

**Status mutacijske provjere:** Potrebno potvrditi.

**Status lokalne objave:** Potrebno potvrditi.

**Sljedeći korak:** Uspješno izvršiti kompajliranje,
automatizirane testove, mutacijsku provjeru i lokalnu
objavu te zapisati stvarne rezultate u DNEVNIK.md.
