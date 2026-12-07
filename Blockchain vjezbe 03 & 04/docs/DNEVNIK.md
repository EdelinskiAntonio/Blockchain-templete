# Dnevnik: Gaming Rewards

## Vježba 3 – Dio 2: AI kritičar

**Datum:** 02.11.2026.  
**Projekt:** Gaming Rewards (Gaming Points – GPTS; modul Nagradna trgovina)

### Nalazi i odluke

| Nalaz | Odluka | Obrazloženje |
|---|---|---|
| **N1 – Kriteriji K5, K6, K7, K8, K9, K14 i K16 nemaju točne poruke grešaka.** | **Prihvaćeno** | Točne poruke omogućuju usporedbu očekivanog i dobivenog ponašanja u Remixu. Dogovorene su ASCII poruke navedene ispod tablice. |
| **N2 – Nije jasno odnosi li se limit 100.000 GPTS na trenutačnu ili ukupno ikad izdanu količinu.** | **Prihvaćeno** | Ograničava se **trenutačna ukupna količina**; spaljivanje oslobađa prostor za novo izdavanje, pa zajednica može nastaviti dodjeljivati bodove. |
| **N3 – Nije određeno tko smije pokrenuti spaljivanje pri kupnji.** | **Prihvaćeno** | Spaljivanje može pokrenuti samo ovlašteni ugovor trgovine nakon kupnje koju je pokrenuo član. Administrator nema pravo samovoljno spaliti tuđe tokene; način ovlašćivanja trgovine ostaje otvoren. |
| **N4 – `approve` i `allowance` nisu usklađeni sa zabranjenim prijenosima.** | **Prihvaćeno** | `approve` se zabranjuje, `allowance` vraća `0`, a `transferFrom` ostaje zabranjen; za kupnju se koristi poseban ovlašteni mehanizam spaljivanja. |
| **N5 – Cijena nagrade može se promijeniti prije izvršenja kupnje.** | **Prihvaćeno** | Kupnja se dopušta samo po cijeni koju je član potvrdio. Ako aktualna cijena nije jednaka potvrđenoj, transakcija pada s porukom `Cijena promijenjena`, bez spaljivanja bodova. |
| **N6 – Nije određeno ponašanje pri ponovnom dodavanju postojećeg administratora.** | **Prihvaćeno** | Pokušaj se odbija porukom `Vec si administrator`, a administratorske ovlasti ostaju nepromijenjene. |
| **N7 – Predloženo je ograničiti ponovljenu kupnju iste nagrade.** | **Odbijeno** | Ograničenje bi bilo suprotno odluci o neograničenim zalihama i kriteriju K15. Svaka ponovna kupnja dopuštena je uz dovoljno GPTS, zasebno spaljuje tokene i zasebno se evidentira. |

**Ukupno:** 7 obrađenih nalaza, 6 prihvaćenih i 1 odbijen s obrazloženjem.

### Potvrđene poruke grešaka iz N1

| Kriterij | Točna poruka greške |
|---|---|
| K5 – Neovlaštena dodjela | `Nisi ovlasten` |
| K6 – Više od 50 GPTS | `Iznos prelazi 50 GPTS` |
| K7 – `transfer` | `Prijenos zabranjen` |
| K8 – `transferFrom` | `Prijenos zabranjen` |
| K9 – Dodavanje administratora bez vlasničkih ovlasti | `Samo vlasnik` |
| K14 – Nedovoljno GPTS za kupnju | `Nedovoljno GPTS` |
| K16 – Prekoračenje ukupne količine | `Prekoracena maksimalna kolicina` |

Dodatno potvrđene poruke: **K20:** `Cijena promijenjena`; **K21:** `Vec si administrator`.

### Izmjene koje se unose u SPEC.md

- **N1:** zamijeniti `[OTVORENO]` u K5, K6, K7, K8, K9, K14 i K16 točnim porukama.
- **N2:** u odluke o tokenu upisati granicu trenutačne količine i dodati K17 o izdavanju nakon spaljivanja.
- **N3:** u opis spaljivanja i matricu ovlasti upisati ovlašteni ugovor trgovine; dodati K18, a registraciju i provjeru ovlaštenja ostaviti otvorenima.
- **N4:** zabraniti `approve`, odrediti `allowance = 0` i dodati K19; točna poruka za `approve` ostaje otvorena.
- **N5:** u `kupiNagradu` uključiti potvrđenu/očekivanu cijenu i dodati K20.
- **N6:** za dupliciranog administratora definirati neuspješan slučaj i dodati K21.
- **N7:** ne uvoditi zabranu ponovne kupnje; zadržati K15 i zasebno evidentiranje svake kupnje.

### Preostala otvorena pitanja

Odluke AI kritičara ne zatvaraju sva pitanja iz specifikacije. Posebno još treba definirati **tko i kako ovlašćuje ugovor trgovine**, provjeru prava na spaljivanje, **početnu količinu tokena**, minimalnu dopuštenu dodjelu, **poruku greške za `approve`**, obradu nepostojećeg administratora i nepostojeće nagrade te točne Solidity potpise i događaje.

### Status

Pregled je dovršen, a prihvaćene izmjene su pripremljene za specifikaciju. **Solidity sučelja, implementacija i testovi u Remix VM-u još nisu napravljeni**; rezultate testiranja treba naknadno upisati u dnevnik.


## Vježba 4: testovi

### Prompt

Pomozi mi riješiti ovaj zadatak (Vježba 4 — Hardhat, testovi i lokalna mreža).

Za izradu rješenja korištena je prethodna specifikacija Gaming Rewards. Testovi su pripremljeni za Hardhat 3, JavaScript ESM, Mocha, Chai i ethers v6.

### Rezultati

- Naziv ugovora: GamingRewards
- Naziv tokena: Gaming Points (GPTS)
- Broj pripremljenih testova: 31
- Broj uspješnih testova: [upiši rezultat]
- Broj neuspješnih testova: [upiši rezultat]
- Datoteka: `test/GamingRewards.test.js`
- Za provjeru ovlaštenog spaljivanja korišten je pomoćni ugovor MockTrgovina.
- Kriteriji koji zahtijevaju implementaciju modula trgovine nisu u cijelosti testirani.

### Greška AI-ja koju sam uočio

U prvoj verziji konfiguracije AI je uvezao defineConfig iz "hardhat", umjesto iz "hardhat/config", kako je navedeno u uputama vježbe. Import je potrebno ispraviti prije kompajliranja.

### Rezultati testiranja

- Broj testova: 31
- Uspješni testovi: 31
- Neuspješni testovi: 0

### Mutacijska provjera

- Odabrani kriterij: K6
- Uklonjena require provjera maksimalne dodjele od 50 GPTS.
- Poruka greške: "Iznos prelazi 50 GPTS".

| Stanje ugovora | Uspješni | Neuspješni |
|---|---:|---:|
| Originalni ugovor | 31 | 0 |
| Uklonjen require | 30 | 1 |
| Vraćen require | 31 | 0 |

Neuspješni test: K6: Prevelika dodjela.

Mutacijska provjera uspješno je pokazala da test
prepoznaje neispravno ponašanje pametnog ugovora.
Nakon vraćanja originalne provjere svi testovi
ponovno prolaze.


### Zaključak

Mutacijska provjera služi za dokazivanje da automatizirani testovi prepoznaju neispravno ponašanje pametnog ugovora. Uklanjanjem provjere maksimalne dodjele očekuje se pad testa K6.