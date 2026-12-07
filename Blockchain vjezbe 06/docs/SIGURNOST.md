
# Sigurnosni pregled: Gaming Rewards

**Datum:** 07.12.2026.
**Projekt:** Gaming Rewards
**Token:** Gaming Points (GPTS)
**Pametni ugovor:** contracts/GamingRewards.sol
**Solidity:** ^0.8.24
**Biblioteka:** OpenZeppelin Contracts 5.x
**Razvojno okruženje:** Hardhat 3

---

## 1. Ručni sigurnosni pregled

Pregled je proveden nad izvornom verzijom
pametnog ugovora GamingRewards.sol koja
sadrži ukupno 352 retka.

| # | Provjera | Rezultat | Napomena |
|---|---|---|---|
| P1 | Odgovaraju li ovlasti funkcija matrici ovlasti u SPEC.md? | U redu | dodijeliBodove (67–71), dodajAdministratora (109–112), ukloniAdministratora (129), postaviTrgovinu (164) i spaliZaKupnju (214–218) imaju odgovarajuće provjere ovlasti. |
| P2 | Postoji li funkcija koja mijenja stanje bez provjere pozivatelja? | U redu | Sve funkcije koje mijenjaju stanje imaju provjeru ovlasti. Pregledani retci: 61–96, 105–139, 162–187 i 208–234. |
| P3 | Koristi li ugovor tx.origin? | U redu | Pregledan je cijeli ugovor (1–352). Nigdje se ne koristi tx.origin. Za provjeru ovlasti koristi se msg.sender ili onlyOwner. |
| P4 | Provjeravaju li se svi ulazni parametri? | Problem | Provjere izdavanja nalaze se u retcima 74–92, trgovine u 167–171 i spaljivanja u 221–230. Funkcija dodajAdministratora (105–122) ne provjerava nultu adresu administratora. |
| P5 | Može li se zaobići pravilo preko naslijeđenih funkcija? | U redu | transfer (243–253), transferFrom (258–269), approve (274–284), transferOwnership (320–328) i renounceOwnership (333–339) završavaju revertom. allowance (289–299) uvijek vraća 0. |
| P6 | Postoji li unchecked ili Solidity ispod verzije 0.8? | U redu | U retku 3 koristi se Solidity ^0.8.24. Vlastiti ugovor ne sadrži unchecked blokove. Ukupna količina dodatno se provjerava u retcima 89–92. |
| P7 | Postoje li petlje preko rastućih nizova? | U redu | Pregledani su retci 1–352. Nema neograničenih petlji. Administratorske ovlasti spremaju se pomoću mappinga u retku 20. |
| P8 | Spremaju li se tajne ili osobni podaci? | U redu | U retcima 13–23 definirani su limiti, administratorske ovlasti i adresa trgovine. Konstruktor (33–36) postavlja naziv, simbol i vlasnika. Nema lozinki, privatnih ključeva ni tajnih kodova. |
| P9 | Emitira li svaka promjena ovlasti događaj? | U redu | AdministratorDodan emitira se u retku 121, AdministratorUklonjen u retku 138, a TrgovinaPostavljena u retcima 183–186. |
| P10 | Što se događa ako vlasnik izgubi ključ ili pozove renounceOwnership? | U redu | Vlasnik se postavlja u retku 35. transferOwnership (320–328) i renounceOwnership (333–339) uvijek završavaju revertom. Gubitak ključa zahtijeva objavu novog ugovora za ponovno uspostavljanje vlasničkih ovlasti. |

### Rezultati ručnog pregleda

| Podatak | Rezultat |
|---|---|
| Ukupan broj provjera | 10 |
| U redu | 9 |
| Problem | 1 |
| Ne odnosi se | 0 |
| Dokazane sigurnosne ranjivosti | 0 |
| Uočeni nedostaci validacije | 1 |

Navedeni rezultati odnose se na pregled
vlastitog izvornog koda GamingRewards.sol.

Ne predstavljaju neovisnu profesionalnu
reviziju svih OpenZeppelin biblioteka.

---

## 2. Detaljna kontrola pristupa

| Funkcija | Dopušteni pozivatelj | Provjera | Retci |
|---|---|---|---|
| dodijeliBodove | Vlasnik i administrator | msg.sender == owner() ili administratorska uloga | 67–71 |
| dodajAdministratora | Samo vlasnik | msg.sender == owner() | 109–112 |
| ukloniAdministratora | Samo vlasnik | onlyOwner | 129 |
| jeAdministrator | Svi | view | 144–153 |
| postaviTrgovinu | Samo vlasnik | onlyOwner | 164 |
| dohvatiTrgovinu | Svi | view | 192–199 |
| spaliZaKupnju | Samo ovlaštena trgovina | msg.sender == _ovlastenaTrgovina | 214–218 |
| transfer | Nitko | revert | 252 |
| transferFrom | Nitko | revert | 268 |
| approve | Nitko | revert | 283 |
| allowance | Svi | Vraća 0 | 298 |
| owner | Svi | view | 308–315 |
| transferOwnership | Nitko | revert | 327 |
| renounceOwnership | Nitko | revert | 338 |

Funkcije koje samo čitaju podatke ne
zahtijevaju provjeru ovlasti.

---

## 3. Provjera ulaznih parametara

| Provjera | Funkcija | Retci | Status |
|---|---|---|---|
| Primatelj nije nulta adresa | dodijeliBodove | 74–77 | U redu |
| Iznos veći od 0 | dodijeliBodove | 80–83 | U redu |
| Maksimalna dodjela 50 GPTS | dodijeliBodove | 86 | U redu |
| Maksimalni totalSupply | dodijeliBodove | 89–92 | U redu |
| Administrator već postoji | dodajAdministratora | 114–117 | U redu |
| Administrator nije nulta adresa | dodajAdministratora | 105–122 | Problem |
| Administrator postoji | ukloniAdministratora | 131–134 | U redu |
| Trgovina nije nulta adresa | postaviTrgovinu | 167–171 | U redu |
| Trgovina je pametni ugovor | postaviTrgovinu | 167–171 | U redu |
| Kupac nije nulta adresa | spaliZaKupnju | 221–224 | U redu |
| Iznos spaljivanja veći od 0 | spaliZaKupnju | 227–230 | U redu |

Provjere naziva i cijena nagrada nisu
primjenjive na trenutačni token jer
Nagradna trgovina još nije implementirana.

### Uočeni nedostatak P4

Funkcija dodajAdministratora ne provjerava
je li proslijeđena adresa jednaka address(0).

Relevantni retci: 105–122.

Mogući niz poziva:

1. Vlasnik poziva dodajAdministratora(address(0)).
2. Provjera vlasničkih ovlasti prolazi.
3. Nulta adresa dobiva administratorsku oznaku.
4. Emitira se AdministratorDodan(address(0)).

Ovaj postupak ne daje običnom korisniku
administratorske ovlasti.

Nulta adresa u uobičajenom Ethereum modelu
ne predstavlja račun kojim korisnik može
upravljati i pokretati transakcije.

Stoga je ovo nedostatak validacije ulaza,
a ne potvrđena ranjivost koja omogućuje
neovlašteno izdavanje tokena.

### Moguće poboljšanje

```solidity
require(
    administrator != address(0),
    "Neispravna adresa"
);
```

Dodavanje ove provjere zahtijeva prethodno
odobrenje izmjene specifikacije i odgovarajući test.

Postojeći SPEC.md ne zabranjuje izričito
dodavanje nulte adrese administratora.

---

## 4. AI sigurnosni pregledavač

### Korišteni prompt

Ti si revizor sigurnosti pametnih ugovora.
Pregledaj ugovor u odnosu na specifikaciju.

Za svaki nalaz navedi naziv, ozbiljnost
(visoka, srednja, niska ili informativno),
funkciju i broj retka, konkretan niz poziva
kojim bi napadač iskoristio problem i
prijedlog najmanjeg potrebnog popravka.

Ako ne možeš napisati konkretan niz poziva,
označi nalaz kao teoretski.

Ne predlaži nove funkcionalnosti.
Ne prepisuj cijeli ugovor.

### Preliminarni nalazi i trijaža

Sljedeća tablica prikazuje potencijalne
sigurnosne probleme razmotrene tijekom
pripremne AI analize.

Konačne nalaze neovisnog AI pregledavača
potrebno je evidentirati nakon zasebnog
AI pregleda.

| # | Nalaz | Ozbiljnost potencijalnog problema | Odluka | Razlog | Test |
|---|---|---|---|---|---|
| N1 | Neovlašteno stjecanje administratorskih ovlasti | Visoka | Odbijen | dodajAdministratora provjerava vlasnika u retcima 109–112. | S1 |
| N2 | Neovlašteno uklanjanje administratora | Visoka | Odbijen | ukloniAdministratora koristi onlyOwner u retku 129. | S3 |
| N3 | Zaobilaženje zabrane prijenosa | Visoka | Odbijen | transfer, transferFrom i approve uvijek završavaju revertom u retcima 252, 268 i 283. | S2 |
| N4 | Neovlaštena registracija trgovine | Visoka | Odbijen | postaviTrgovinu koristi onlyOwner u retku 164. | S4 |
| N5 | Reentrancy | Teoretski | Odbijen | Ugovor nema vanjske pozive koji omogućuju opisani ponovni ulaz. | - |
| N6 | Gubitak vlasničkog ključa | Informativno | Odbijen | Nemogućnost oporavka vlasništva namjerna je odluka iz SPEC.md. | - |
| N7 | Čitanje private varijabli | Informativno | Odbijen | Javna dostupnost storagea očekivano je svojstvo blockchaina. | tajne.js |
| N8 | Korištenje require umjesto custom errors | Informativno | Odbijen | Razlika u načinu prijavljivanja greške nije sama po sebi sigurnosna ranjivost. | - |
| N9 | Nedostatak provjere nulte adrese administratora | Niska | Odbijen kao sigurnosna ranjivost | Funkciju može pozvati samo vlasnik, a SPEC ne zabranjuje izričito nultu adresu administratora. Evidentirano kao nedostatak validacije P4. | - |

### Statistika preliminarnih nalaza

- Razmotrenih potencijalnih nalaza: 9
- Prihvaćenih kao dokazana ranjivost: 0
- Odbijenih kao sigurnosna ranjivost: 9
- Evidentiranih nedostataka validacije: 1

Ozbiljnost u tablici odnosi se na potencijalni
problem kada bi zaštita nedostajala.

Odbijeni nalazi ne predstavljaju potvrđene
ranjivosti postojećeg ugovora.

### Usporedba pregleda

Pregledom izvornog koda uočen je nedostatak
provjere nulte adrese administratora.

AI analiza razmotrila je potencijalne načine
zaobilaženja kontrole pristupa, zabranjenih
ERC-20 funkcija i ovlasti trgovine.

Konačna usporedba s neovisnim AI pregledom
evidentira se nakon njegova izvršavanja.

---

## 5. Konkretni pokušaji napada

### S1 – Neovlašteno stjecanje administratorskih ovlasti

Cilj napadača je dobiti administratorske
ovlasti i sam sebi izdati GPTS.

Niz poziva:

1. Napadač poziva dodajAdministratora
   sa svojom adresom.
2. Provjera msg.sender == owner() ne prolazi.
3. Poziv se odbija porukom "Samo vlasnik".
4. Napadač poziva dodijeliBodove sa svojom
   adresom i iznosom 50 GPTS.
5. Poziv se odbija porukom "Nisi ovlasten".
6. Napadač ne dobiva GPTS ni administratorske
   ovlasti.

Zaštita se nalazi u retcima 67–71 i 109–112.

### S2 – Zaobilaženje zabrane prijenosa

Cilj napadača je prenijeti GPTS drugoj
adresi protivno specifikaciji.

Niz poziva:

1. Vlasnik dodjeljuje napadaču 50 GPTS.
2. Napadač pokušava izvršiti transfer.
3. Poziv završava revertom.
4. Napadač pokušava izvršiti approve.
5. Poziv završava revertom.
6. Druga adresa pokušava izvršiti transferFrom.
7. Poziv završava revertom.
8. Salda, allowance i totalSupply ostaju
   nepromijenjeni.

Zaštita se nalazi u retcima 252, 268 i 283.

### S3 – Neovlašteno uklanjanje administratora

Cilj napadača je oduzeti administratorske
ovlasti drugom korisniku.

Niz poziva:

1. Vlasnik dodaje dva administratora.
2. Jedan administrator pokušava ukloniti
   drugog administratora.
3. Provjera onlyOwner treba odbiti poziv.
4. Obični korisnik također pokušava ukloniti
   administratora.
5. Provjera onlyOwner treba odbiti poziv.
6. Administratorske ovlasti trebaju ostati
   nepromijenjene.

Očekivana greška:

OwnableUnauthorizedAccount

Zaštita se nalazi u retku 129.

### S4 – Neovlaštena registracija trgovine

Cilj napadača je registrirati vlastiti
pametni ugovor kao trgovinu i pokušati
spaliti tuđe GPTS.

Niz poziva:

1. Vlasnik registrira legitimnu trgovinu.
2. Napadač objavljuje vlastiti pomoćni ugovor.
3. Napadač pokušava pozvati postaviTrgovinu.
4. Provjera onlyOwner treba odbiti poziv.
5. Administrator također pokušava registrirati
   neovlaštenu trgovinu.
6. Provjera onlyOwner treba odbiti poziv.
7. Neovlaštena trgovina pokušava spaliti
   10 GPTS člana.
8. Poziv treba biti odbijen porukom
   "Samo ovlastena trgovina".
9. Registrirana trgovina, saldo člana i
   totalSupply trebaju ostati nepromijenjeni.

Zaštita se nalazi u retcima 164 i 214–218.

---

## 6. Napadački i sigurnosni testovi

Datoteka:

test/Sigurnost.test.js

| Test | Funkcije | Prvo izvršavanje | Završni rezultat |
|---|---|---|---|
| S1 | dodajAdministratora, dodijeliBodove | Uspješan | Potvrđen pri prvom izvršavanju |
| S2 | transfer, transferFrom, approve | Uspješan | Potvrđen pri prvom izvršavanju |
| S3 | ukloniAdministratora | Greška u sintaksi testa | Potvrditi |
| S4 | postaviTrgovinu, spaliZaKupnju | Greška u sintaksi testa | Potvrditi |

### Pokretanje testova

```bash
npx hardhat test
```

### Prvi rezultat

```text
33 passing (8s)
2 failing
```

### Uočena greška AI-ja

Testovi S3 i S4 nisu prošli zbog zastarjele
sintakse:

```javascript
.to.be.reverted;
```

Novija verzija Hardhat Chai matchera
više ne podržava navedenu sintaksu.

Predloženi ispravak je:

```javascript
.to.be.revertedWithCustomError(
    token,
    "OwnableUnauthorizedAccount"
).withArgs(napadac.address);
```

Za administratorske pozive očekivani argument
greške mora biti admin.address.

### Status sigurnosnog popravka

Pad testova S3 i S4 nije dokaz ranjivosti
pametnog ugovora.

Ispravljanje sintakse testova ne predstavlja
popravak sigurnosnog nedostatka u Solidity kodu.

Ako stvarna ranjivost bude pronađena, prvo
će se napisati sigurnosni test koji pada,
zatim minimalni popravak ugovora i ponovno
izvršavanje svih testova.

Redoslijed commitova u slučaju ranjivosti:

1. E5: test S... (pada)
2. E5: popravak S...

Ako nema stvarne ranjivosti, sigurnosni
testovi potvrđuju da postojeća zaštita
sprječava pokušaje napada.

---

## 7. Privatne varijable i blockchain storage

Datoteka:

scripts/tajne.js

Naredba:

```bash
npx hardhat run scripts/tajne.js
```

Skripta je uspješno izvršena.

### Raspored storage slotova

| Slot | Varijabla | Vrijednost ili namjena |
|---|---|---|
| 0 | _balances | Početni slot mappinga salda |
| 1 | _allowances | Početni slot mappinga odobrenja |
| 2 | _totalSupply | 0 |
| 3 | _name | Gaming Points |
| 4 | _symbol | GPTS |
| 5 | _owner | Adresa vlasnika |
| 6 | _administratori | Početni slot mappinga administratora |
| 7 | _ovlastenaTrgovina | Nulta adresa prije registracije |

### Naziv tokena u heksadecimalnom zapisu

`47616d696e6720506f696e7473`

Dekodirana vrijednost:

Gaming Points

### Simbol tokena u heksadecimalnom zapisu

`47505453`

Dekodirana vrijednost:

GPTS

### Sigurnosno značenje

Varijable označene kao private mogu se
pročitati pomoću blockchain RPC metoda.

Oznaka private ne predstavlja enkripciju
podataka niti osigurava njihovu tajnost.

Zbog toga ugovor ne smije sadržavati
lozinke, privatne ključeve, tajne kodove
ili osjetljive osobne podatke.

**Status demonstracije:** Uspješno izvršena.

---

## 8. Preostali rizici

| Rizik | Objašnjenje | Status |
|---|---|---|
| Gubitak vlasničkog ključa | Nije moguće prenijeti vlasništvo na novu adresu. | Namjerna odluka iz SPEC.md |
| Kompromitacija vlasničkog računa | Osoba koja kontrolira vlasnički ključ može izvršavati dopuštene vlasničke funkcije. | Operativni rizik |
| Kompromitacija administratora | Administrator može izdavati GPTS unutar definiranih ograničenja. | Vlasnik može ukloniti administratora |
| Neispravna ovlaštena trgovina | Provjera code.length ne dokazuje da je trgovina ispravno implementirana. | Vlasnik mora provjeriti trgovinu |
| Javna dostupnost storagea | Svatko može čitati pohranjene podatke. | Očekivano svojstvo blockchaina |
| Nulta adresa administratora | Vlasnik može evidentirati nultu adresu kao administratora. | Nedostatak validacije P4 |

Ugovor MockTrgovina koristi se isključivo
za automatizirano testiranje tokena.

MockTrgovina ne provjerava identitet kupca
ni valjanost kupnje i ne smije se koristiti
kao produkcijska Nagradna trgovina.

---

## 9. Završni zaključak

Pregledom izvornog koda ugovora GamingRewards
utvrđeno je da postoje provjere vlasničkih,
administratorskih i trgovinskih ovlasti.

Zabranjeni ERC-20 prijenosi i promjene
vlasništva završavaju revertom.

Uočen je jedan manji nedostatak validacije
nulte adrese administratora, ali nije dokazan
konkretan napad kojim neovlašteni korisnik
može iskoristiti taj nedostatak.

Izrađena su četiri sigurnosna testa za
provjeru potencijalnih pokušaja napada.

Prvo testiranje završilo je s 33 uspješna
i dva neuspješna testa.

Pad testova S3 i S4 uzrokovan je zastarjelom
sintaksom testova, a ne dokazanom sigurnosnom
ranjivošću pametnog ugovora.

Skripta tajne.js uspješno je demonstrirala
mogućnost čitanja privatnih varijabli iz
blockchain storagea.

### Završni status

| Provjera | Status |
|---|---|
| Ručni sigurnosni pregled | Izvršen uz AI pomoć |
| Brojevi redaka | Evidentirani |
| Preliminarna trijaža | Izvršena |
| Neovisni AI sigurnosni pregled | Potvrditi |
| Sigurnosni testovi | Izrađeni |
| Završni rezultat testiranja | Potvrditi |
| Čitanje blockchain storagea | Uspješno |
| Dokazane sigurnosne ranjivosti | Nisu utvrđene dosadašnjim pregledom |

Sigurnosni pregled ne jamči da ugovor nema
drugih, još neotkrivenih ranjivosti.

Prije objave na javnoj mreži potrebno je
potvrditi završne rezultate testiranja.
