
## Dio 1 – Ručni sigurnosni pregled

| # | Provjera | Rezultat | Napomena |
|---|---|---|---|
| P1 | Odgovaraju li ovlasti funkcija matrici ovlasti u SPEC.md? | U redu | dodijeliBodove (67–71), dodajAdministratora (109–112), ukloniAdministratora (129), postaviTrgovinu (164) i spaliZaKupnju (214–218) imaju odgovarajuće provjere ovlasti. |
| P2 | Postoji li funkcija koja mijenja stanje bez provjere pozivatelja? | U redu | Sve funkcije koje mijenjaju stanje imaju provjeru ovlasti. Pregledani retci: 61–96, 105–139, 162–187 i 208–234. |
| P3 | Koristi li ugovor tx.origin? | U redu | Pregledan je cijeli ugovor (1–352). Nigdje se ne koristi tx.origin. Za provjeru ovlasti koristi se msg.sender ili onlyOwner. |
| P4 | Provjeravaju li se svi ulazni parametri? | Problem | Provjere izdavanja nalaze se u retcima 74–92, provjere trgovine u 167–171, a spaljivanja u 221–230. Funkcija dodajAdministratora (105–122) ne provjerava nultu adresu administratora. To je nedostatak validacije, a ne potvrđena ranjivost. |
| P5 | Može li se zaobići pravilo preko naslijeđenih funkcija? | U redu | transfer (243–253), transferFrom (258–269), approve (274–284), transferOwnership (320–328) i renounceOwnership (333–339) završavaju revertom. allowance (289–299) uvijek vraća 0. |
| P6 | Postoji li unchecked ili Solidity ispod verzije 0.8? | U redu | U retku 3 koristi se Solidity ^0.8.24. Vlastiti ugovor ne sadrži unchecked blokove. Ukupna količina dodatno se provjerava u retcima 89–92. |
| P7 | Postoje li petlje preko rastućih nizova? | U redu | Pregledani su svi retci ugovora (1–352). Nema neograničenih petlji. Administratorske ovlasti spremaju se pomoću mappinga u retku 20. |
| P8 | Spremaju li se tajne ili osobni podaci? | U redu | U retcima 13–23 definirani su limiti, administratorske ovlasti i adresa trgovine. Konstruktor (33–36) postavlja naziv, simbol i vlasnika. Nema lozinki, privatnih ključeva ni tajnih kodova. |
| P9 | Emitira li svaka promjena ovlasti događaj? | U redu | AdministratorDodan emitira se u retku 121, AdministratorUklonjen u retku 138, a TrgovinaPostavljena u retcima 183–186. |
| P10 | Što se događa ako vlasnik izgubi ključ ili pozove renounceOwnership? | U redu | Vlasnik se postavlja u retku 35. transferOwnership (320–328) i renounceOwnership (333–339) uvijek završavaju revertom. Gubitak vlasničkog ključa zahtijeva objavu novog ugovora za ponovno uspostavljanje vlasničkih ovlasti, što je namjerna odluka iz SPEC.md. |

### Rezultati sigurnosnog pregleda

- Ukupno provjera: 10
- U redu: 9
- Problem: 1
- Ne odnosi se: 0

### Zaključak ručnog pregleda

Pregledom izvornog koda utvrđeno je da ugovor
GamingRewards sadrži odgovarajuće provjere ovlasti,
ograničenja izdavanja i zabrane ERC-20 prijenosa.

Pronađen je manji nedostatak validacije ulaznih
parametara u funkciji dodajAdministratora, koja
ne provjerava je li proslijeđena adresa nulta adresa.

Nije utvrđeno da taj nedostatak omogućuje
neovlašteno stjecanje administratorskih ovlasti
ili izdavanje tokena.

Ostale provjere nisu pokazale odstupanje od
specifikacije u pregledanom izvornom kodu.
Konačni rezultati potvrđuju se sigurnosnim testovima.
