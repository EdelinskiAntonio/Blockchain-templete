# Sigurnosni pregled: Gaming Rewards – Vježba 7

**Datum izvornog pregleda (Vježba 5):** 07.12.2026.
**Dopuna za Vježbu 7:** 13.12.2026.
**Projekt:** Gaming Rewards
**Token:** Gaming Points (GPTS)
**Pametni ugovor:** contracts/GamingRewards.sol
**Solidity:** ^0.8.24
**Biblioteka:** OpenZeppelin Contracts 5.x
**Razvojno okruženje:** Hardhat 3, Vue 3, Vite, Pinia, ethers.js v6
**Mreža:** Ethereum Sepolia (chainId 11155111)

## Opseg dokumenta

Odjeljci 1–9 čuvaju rezultate sigurnosnog pregleda pametnog ugovora iz Vježbe 5. Odjeljci 10–16 proširuju pregled na objavu iz Vježbe 6 i web sučelje iz Vježbe 7. Postojeći Solidity ugovor i poslovna pravila K1–K41 nisu predmet izmjene. Brojevi redaka u odjeljcima 1–9 odnose se na izvornu verziju ugovora od 352 retka.

Novi pregled temelji se na pripremljenim datotekama rješenja Vježbe 7; stvarno ponašanje u korisnikovu pregledniku provjerava se zasebno.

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

## 9. Zaključak izvornog pregleda – Vježba 5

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

U trenutku izvornog pregleda završne rezultate testiranja trebalo je potvrditi prije javne objave. Ugovor je u međuvremenu objavljen na Sepoliji; ponovljeni rezultat svih testova i neovisni AI pregled nisu dokumentirani u dostupnim ispisima. Objava sama po sebi ne potvrđuje sigurnost ugovora.

---

## 10. Sigurnosni kontekst Vježbe 6 i Vježbe 7

### Podaci postojećeg ugovora

| Podatak | Vrijednost |
|---|---|
| Ugovor | GamingRewards |
| Adresa ugovora | `0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab` |
| Adresa razvojnog računa / vlasnika | `0xE16948056a786Dfe0fAaC18a632e6Cc801b685E1` |
| Mreža | Sepolia |
| Chain ID | 11155111 |
| Blok objave | 12300979 |
| Hash transakcije objave | `0x632103fe0eeb4201014abe136f43ac8dfb06285a7b083038233c8f72d237613d` |
| Status verifikacije izvornog koda | Potrebno potvrditi |

- [Ugovor na Etherscanu](https://sepolia.etherscan.io/address/0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab)
- [Ugovor na Blockscoutu](https://eth-sepolia.blockscout.com/address/0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab)

### Upravljanje tajnim podacima

Hardhat koristi konfiguracijske varijable `SEPOLIA_PRIVATE_KEY` i `SEPOLIA_RPC_URL` iz šifriranog keystorea. Frontend ne treba nijednu od njihovih vrijednosti. MetaMask samostalno upravlja ključevima računa u pregledniku.

RPC URL koji sadržava Alchemy API ključ smatra se osjetljivom konfiguracijskom vrijednošću. Tijekom rada API ključ bio je podijeljen u razgovoru s AI-jem. Potrebno ga je regenerirati u Alchemyju i novi RPC URL spremiti u Hardhat keystore, bez zapisivanja u izvorni kod ili dokumentaciju. Regeneracija ključa nije potvrđena.

```bash
npx hardhat keystore set SEPOLIA_RPC_URL --force
```

Privatni ključ MetaMaska, seed fraza i lozinka keystorea ne smiju se slati AI-ju niti pohranjivati u Git. API ključ nije isto što i privatni ključ novčanika: njegovo otkrivanje može omogućiti zloupotrebu RPC kvote, ali samo po sebi ne omogućuje potpisivanje transakcija s korisnikova računa.

### Opseg web sučelja

Vježba 7 omogućuje isključivo čitanje salda, korisničke uloge i povijesti dodjela. Ne uvodi slanje transakcija, novo izdavanje tokena, kupnju nagrada ili upravljanje administratorima iz sučelja.

---

## 11. Sigurnosni pregled web sučelja

Sljedeće provjere F1–F12 temelje se na statičkom pregledu pripremljenog koda iz rješenja Vježbe 7. One nisu zamjena za izvršavanje testova u pregledniku.

| Oznaka | Provjera | Nalaz u pripremljenom kodu | Datoteka |
|---|---|---|---|
| F1 | Koristi li se ethers v6? | U redu: BrowserProvider i Contract, bez Web3Providera iz v5. | blockchain.js |
| F2 | Jesu li ethers objekti izvan reaktivnog stanja? | U redu: provider je obična varijabla modula, ugovor je lokalna varijabla. | blockchain.js, novcanik.js |
| F3 | Provjerava li se chainId prije čitanja? | U redu: provjera u osvjezi() i dohvatiUgovor(). | novcanik.js, blockchain.js |
| F4 | Koristi li se ugovor bez signera? | U redu: Contract se kreira s providerom. | blockchain.js |
| F5 | Dolaze li adresa, mreža, blok i ABI iz JSON-a? | U redu: uvoz GamingRewards.json. | blockchain.js |
| F6 | Traži li se samo dopuštenje za pristup računu? | U redu: eth_requestAccounts; nema slanja transakcija. | blockchain.js, novcanik.js |
| F7 | Brišu li se stari podaci nakon promjene računa ili mreže? | U redu: ocistiPodatke() i brojač verzija zahtjeva sprječavaju prikaz rezultata zastarjelih zahtjeva. | novcanik.js |
| F8 | Odbacuje li se provider nakon promjene mreže? | U redu: chainChanged poziva zaboraviProvider() i osvjezi(). | novcanik.js |
| F9 | Prikazuju li se uloge iz stvarnog stanja ugovora? | U redu: pozivi jeAdministrator() i owner() te provjera salda. | novcanik.js |
| F10 | Sadržava li pripremljeni frontend tajne vrijednosti? | U redu u pregledanim datotekama; Git povijest nije provjerena. | blockchain.js, novcanik.js, App.vue |
| F11 | Prikazuje li povijest samo izdavanje GPTS-a? | U redu: Transfer filtriran prema ZeroAddress i sortiran od najnovijeg događaja. | blockchain.js |
| F12 | Jesu li pogreške vidljive korisniku? | U redu: odvojene poruke za čitanje i povijest, bez prikaza lažnog salda 0. | novcanik.js, App.vue |

Provjere F1–F5 odgovaraju kontrolnom popisu iz uputa za Vježbu 7. Dodatne provjere F6–F12 proširuju pregled na upravljanje stanjem, privatnost i povijest događaja.

### Razdvajanje odgovornosti

| Datoteka | Sigurnosna odgovornost |
|---|---|
| `scripts/izvezi-za-sucelje.js` | Provjera mreže, adrese i potvrde objave prije zapisivanja JSON-a. |
| `frontend/src/ugovori/GamingRewards.json` | Javni podaci potrebni za povezivanje s ugovorom; ne smije sadržavati tajne. |
| `frontend/src/blockchain.js` | Provider, provjera mreže i ugovor za čitanje. |
| `frontend/src/stores/novcanik.js` | Obično stanje računa, obrada promjena mreže i računa te zaštita od zastarjelih rezultata. |
| `frontend/src/App.vue` | Prikaz stanja, upozorenja i javnih podataka bez izravnih ethers poziva. |

---

## 12. Sigurnost izvoza ABI-ja

Skripta `scripts/izvezi-za-sucelje.js` koristi javnu adresu ugovora i hash transakcije objave iz Vježbe 6. Ne koristi `deployContract` i ne objavljuje novi ugovor.

Prije zapisivanja `frontend/src/ugovori/GamingRewards.json` provjerava:

1. Postoji li bytecode na zadanoj adresi (`getCode`).
2. Je li odabrana Sepolia mreža (chainId 11155111).
3. Postoji li uspješna potvrda transakcije objave.
4. Odgovara li adresa iz potvrde upisanoj adresi ugovora.
5. Sadržava li Hardhat artefakt ABI u obliku niza.

JSON sadrži samo `adresa`, `chainId`, `blokObjave` i `abi`. Smije se spremiti u Git. Skripta ne dokazuje sama da lokalni ABI u cijelosti odgovara objavljenom bytecodeu: zato treba sačuvati artefakt odgovarajuće verzije ugovora i potvrditi verifikaciju izvornog koda.

### Testovi izvoza

Oznake T1–T3 usklađene su sa SPEC.md.

| Test | Scenarij | Očekivani rezultat | Stvarni status |
|---|---|---|---|
| T1 | Ispravna adresa i Sepolia | Izvoz JSON-a; chainId 11155111 i blok 12300979. | Potvrditi |
| T2 | Pogrešna adresa ugovora | Izvoz se prekida prije zapisivanja JSON-a. | Potvrditi |
| T3 | Pokretanje bez --network sepolia | Izvoz se prekida jer ugovor nije na lokalnoj mreži. | Uspješan |

### T3 – stvarni rezultat terminala

```text
Mreza: default, chainId: 31337
An unexpected error occurred:

Error: Nema ugovora na adresi 0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab na mrezi default (chainId 31337).
```

Skripta je prepoznala da ugovor ne postoji na lokalnoj mreži i prekinula izvršavanje. Prema redoslijedu operacija u pripremljenoj skripti zapisivanje JSON-a nije dosegnuto. Ova greška predstavlja očekivani rezultat negativnog testa, a ne grešku u zaštiti.

---

## 13. MetaMask, korisničke uloge i povijest dodjela

### Povezivanje i čitanje

`eth_requestAccounts` traži dopuštenje za pristup javnoj adresi računa. To nije potpis blockchain transakcije. Nakon povezivanja `balanceOf`, `jeAdministrator` i `owner` čitaju stanje ugovora putem providera. Čitanje ne mijenja stanje i korisniku ne naplaćuje gas.

Prilikom promjene mreže stari provider se odbacuje. Prilikom promjene računa ili mreže brišu se stari saldo, uloga i povijest. Brojač verzija sprječava da kasni odgovor prethodnog zahtjeva prepiše aktualno stanje. Na pogrešnoj mreži očekuje se upozorenje s chainId-em 11155111, bez prikaza zastarjelog salda.

### Kontrola pristupa

Uloga prikazana u frontend aplikaciji informativna je i nije sigurnosna granica. Ugovor i dalje sam provodi provjere `msg.sender` i `onlyOwner`. Promjena vrijednosti u Pinia storeu ne daje stvarne ovlasti na blockchainu.

Vlasnik ima ovlast izdavanja tokena i kada `jeAdministrator` vraća false. Zato sučelje provjerava `owner()` zasebno i može prikazati ulogu Administrator (vlasnik), uz stvarni rezultat `jeAdministrator`.

### Integritet povijesti dodjela

Ugovor GamingRewards nema događaj BodoviDodijeljeni ni razlog dodjele. Povijest se čita iz standardnog ERC-20 događaja:

```javascript
const filter = token.filters.Transfer(ZeroAddress)
```

Čitaju se samo događaji stvaranja tokena od bloka objave do posljednjeg bloka, u rasponima od 2000 blokova. Spaljivanja nisu dodjele. Razlog se prikazuje kao „Nije zabilježen”, jer ga ugovor ne pohranjuje. Iznosi se pretvaraju u string bez gubitka preciznosti uint256 vrijednosti.

Ako RPC odbije zahtjev, sučelje prikazuje grešku dohvaćanja povijesti umjesto tvrdnje da dodjele ne postoje. Potpunost povijesti potrebno je usporediti s mint događajima na Etherscanu.

---

## 14. Sigurnosni scenariji i testiranje web sučelja

Testove treba izvršiti na lokalno pokrenutom frontendu s MetaMaskom. Niti jedan scenarij ne zahtijeva slanje transakcije na Mainnet ili Sepoliju.

| Test | Scenarij | Očekivani rezultat | Stvarni status |
|---|---|---|---|
| T4 | Povezivanje MetaMaska | Dohvaća se javna adresa bez potpisa transakcije. | Potvrditi |
| T5 | Promjena na Ethereum Mainnet | Upozorenje s očekivanim chainId-em 11155111; saldo i uloga nisu prikazani kao valjani. | Potvrditi |
| T6 | Povratak na Sepoliju | Podaci se automatski učitavaju, bez osvježavanja stranice. | Potvrditi |
| T7 | Odabir razvojnog računa | Saldo i uloga odgovaraju stvarnom stanju na lancu. | Potvrditi |
| T8 | Odabir drugog računa | Adresa, saldo i uloga automatski se mijenjaju. | Potvrditi |
| T9 | Usporedba salda s Blockscoutom | balanceOf za isti račun daje jednaku vrijednost. | Potvrditi |
| T10 | Usporedba povijesti s Etherscanom | Broj dodjela jednak je broju Transfer mint događaja. | Potvrditi |
| T11 | Preglednik bez MetaMaska | Jasna poruka da novčanik nije dostupan. | Potvrditi |
| T12 | Odbijanje povezivanja | Prikazuje se da je povezivanje odbijeno; nema transakcije. | Potvrditi |
| T13 | Brza promjena računa ili mreže tijekom čitanja | Stari odgovor ne prepisuje aktualno stanje. | Potvrditi |
| T14 | Greška RPC-a pri čitanju povijesti | Prikazuje se greška, a ne netočna prazna povijest. | Potvrditi |

T11–T14 dodatne su sigurnosne provjere ovog dokumenta; ne mijenjaju poslovne kriterije K1–K41. Raniji testovi S1–S4 ostaju dio sigurnosnog testiranja Solidity ugovora.

---

## 15. Preostali rizici i mjere zaštite u Vježbi 7

| Rizik | Mjera zaštite | Status |
|---|---|---|
| Pogrešna mreža | Provjera chainId-a prije čitanja i nakon promjene mreže. | Implementirano u pripremljenom kodu; test T5–T6 potvrditi. |
| Pogrešna adresa ili zastarjeli ABI | Automatski izvoz, getCode i provjera potvrde objave; koristiti odgovarajući artefakt. | T3 potvrđen; T1–T2 i verifikaciju potvrditi. |
| Zastarjeli podaci pri promjeni računa | Brisanje stanja i provjera verzije zahtjeva. | Implementirano; T8 i T13 potvrditi. |
| Ograničenja ili nedostupnost RPC poslužitelja | Manji rasponi blokova, prikaz greške i ručno osvježavanje. | Implementirano; T14 potvrditi. |
| Netočni ili nepotpuni podaci RPC-a | Usporedba salda i mint događaja s javnim preglednicima lanca. | T9–T10 potvrditi. |
| Otkriven RPC API ključ | Regenerirati ključ i spremiti novi URL u keystore. | Potrebno potvrditi regeneraciju. |
| Nepouzdani dodatak novčanika ili phishing | Koristiti pouzdani MetaMask; ne unositi seed frazu ili privatni ključ u web sučelje. | Operativni rizik. |
| Nepouzdane ovisnosti | Koristiti lockfile, provjeravati promjene ovisnosti i ne spremati node_modules u Git. | Dodatna preporuka; stanje ovisnosti nije provjereno. |
| Pogrešna uloga u sučelju | Prikaz temeljiti na owner(), jeAdministrator() i balanceOf(); ovlasti provodi ugovor. | Implementirano; T7–T8 potvrditi. |

Preostali rizici iz Vježbe 5, uključujući gubitak vlasničkog ključa, pouzdanost ovlaštene trgovine i nedostatak validacije nulte adrese administratora, ostaju relevantni. Read-only frontend ih ne uklanja niti mijenja.

---

## 16. Završni status sigurnosnog pregleda – Vježba 7

| Provjera | Status |
|---|---|
| Sigurnosni pregled Solidity ugovora P1–P10 | Zadržan iz Vježbe 5: 9 u redu, 1 nedostatak validacije. |
| Neovisni AI pregled i završno izvršavanje S1–S4 | Nema novog potvrđenog rezultata. |
| Objava ugovora na Sepoliji | Adresa i podaci objave evidentirani iz Vježbe 6. |
| Verifikacija izvornog koda | Potvrditi. |
| Statički pregled pripremljenog frontenda F1–F12 | Proveden nad pripremljenim rješenjem. |
| Izvoz na pogrešnoj mreži T3 | Uspješan negativni test. |
| Ostali testovi izvoza T1–T2 | Potvrditi. |
| Testovi MetaMaska, salda, uloge i povijesti T4–T14 | Potvrditi u pregledniku. |
| Regeneracija RPC API ključa | Potvrditi. |
| Slanje transakcija iz web sučelja | Izvan opsega Vježbe 7. |

Vježba 7 uvodi web sučelje za čitanje postojećeg ugovora, bez promjene njegovih ovlasti i poslovnih pravila. Pripremljeni kod odvaja blockchain komunikaciju, upravljanje stanjem i prikaz podataka. Provjera mreže, izvoz ABI-ja i automatsko osvježavanje smanjuju rizik prikaza pogrešnih podataka. Stvarni rezultati preostalih provjera upisuju se nakon testiranja i ne smiju se unaprijed označiti kao uspješni.

**Status sigurnosnog pregleda Vježbe 7:** Statički pregled pripremljenog koda i negativni test T3 dovršeni; preostale provjere potrebno je potvrditi.

