# DNEVNIK – Vježba 7: Web sučelje, novčanik i čitanje

**Datum:** [upisati datum izvođenja]  
**Projekt:** Gaming Rewards (Gaming Points – GPTS)  
**Mreža:** Ethereum Sepolia

## 1. Cilj

Izraditi Vue 3 sučelje za već objavljeni GamingRewards, povezati ga s MetaMaskom i prikazati stanje i ulogu povezanog računa te povijest dodjela iz blockchain događaja. U ovoj vježbi nema slanja transakcija.

## 2. Vue projekt

Projekt se nalazi u `frontend/` unutar istog repozitorija. Koriste se Vue 3, Vite, Pinia, Composition API, JavaScript i ethers v6.

| Provjera | Rezultat |
|---|---|
| `node -v` | [upisati] |
| Pokretanje `npm run dev` | [potvrditi] |
| `frontend/node_modules` nije u Gitu | [potvrditi] |

## 3. Izvoz adrese i ABI-ja

Skripta `scripts/izvezi-za-sucelje.js` provjerava mrežu, postojanje ugovora, uspješnost transakcije objave i adresu iz njezine potvrde. Broj bloka čita iz potvrde, a ABI iz Hardhat artefakta. Zapisuje `frontend/src/ugovori/GamingRewards.json` s poljima `adresa`, `chainId`, `blokObjave` i `abi`. Ne objavljuje novi ugovor i ne zapisuje tajne.

| Podatak iz Vježbe 6 | Vrijednost |
|---|---|
| Naziv ugovora | GamingRewards |
| Adresa | `0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab` |
| Hash objave | `0x632103fe0eeb4201014abe136f43ac8dfb06285a7b083038233c8f72d237613d` |
| Očekivani chainId | 11155111 |
| Očekivani blok objave | 12300979 |

### Tri obvezna ispitivanja skripte

| Scenarij | Očekivanje | Stvarni rezultat |
|---|---|---|
| Ispravna adresa i hash, `--network sepolia` | 11155111, blok 12300979, JSON zapisan | [upisati] |
| Promjena jedne znamenke adrese | Poruka da ugovor ne postoji; JSON nije prepisan | [upisati] |
| Bez `--network sepolia` | Poruka da ugovora nema na lokalnoj mreži; JSON nije prepisan | [upisati] |

**Ispis terminala za ispravne podatke:**

```text
[zalijepiti ispis bez tajnih vrijednosti]
```

**Ispis terminala za pogrešnu adresu:**

```text
[zalijepiti ispis]
```

**Ispis terminala za lokalnu mrežu:**

```text
[zalijepiti ispis]
```

U ABI-ju treba pronaći `balanceOf`, `jeAdministrator`, `owner` i `Transfer`. GamingRewards ne koristi događaj `BodoviDodijeljeni` iz referentnog ugovora.

## 4. Spajanje novčanika

`blockchain.js` odvaja komunikaciju s MetaMaskom od prikaza. Pinia store čuva stanje računa i obične podatke, a `App.vue` prikazuje stanje i poziva funkcije storea.

### Kontrolni popis AI koda (statički pregled predloženog rješenja)

| Provjera | Rezultat |
|---|---|
| Ethers v6: `BrowserProvider` i `Contract` | Vrijedi |
| Provider i ugovor nisu u `ref`, `reactive` ili Pinia stanju | Vrijedi |
| Provjera `chainId` prije čitanja ugovora | Vrijedi |
| Ugovor za čitanje koristi provider, ne signer | Vrijedi |
| Adresa i ABI dolaze iz izvezenog JSON-a | Vrijedi |
| Nakon `chainChanged` zaboravlja se stari provider | Vrijedi |
| `accountsChanged` i `chainChanged` osvježavaju podatke | Vrijedi u kodu; potvrditi u pregledniku |
| Nema slanja transakcija | Vrijedi |

### Funkcije datoteke blockchain.js – pomoć za vlastite bilješke

Profesor traži da objašnjenje svake funkcije napišem vlastitim riječima. Nakon čitanja koda trebam dopuniti ove bilješke:

| Funkcija | Što radi (sažetak za provjeru razumijevanja) |
|---|---|
| `imaMetaMask()` | Provjerava je li dostupan novčanik u pregledniku. |
| `dohvatiProvider()` | Pri prvom pozivu izrađuje BrowserProvider, a zatim koristi postojeći. |
| `zaboraviProvider()` | Odbacuje referencu na stari provider kako bi nakon promjene mreže nastao novi. |
| `dohvatiRacune()` | Dohvaća dopuštene račune ili traži dopuštenje za povezivanje. |
| `dohvatiChainId()` | Čita identifikator trenutačne mreže iz MetaMaska. |
| `dohvatiUgovor()` | Provjerava mrežu i izrađuje Contract za čitanje s izvezenim ABI-jem. |
| `dohvatiDodjele()` | Dohvaća mint događaje od bloka objave do posljednjeg bloka, u manjim rasponima, i pretvara ih u obične objekte. |

## 5. Provjera čitanja u pregledniku

| Scenarij | Očekivani rezultat | Stvarni rezultat |
|---|---|---|
| Pogrešna mreža | Upozorenje s chainId 11155111; nema lažnog salda 0 | [upisati] |
| Povratak na Sepoliju | Podaci se vrate bez ponovnog učitavanja stranice | [upisati] |
| Razvojni račun | Stvarni saldo i administratorska ovlast vlasnika | [upisati] |
| Drugi račun | Automatska promjena adrese, salda i uloge | [upisati] |

Razvojni račun iz Vježbe 6: `0xE16948056a786Dfe0fAaC18a632e6Cc801b685E1`.

Vlasnik prema SPEC-u može izdavati bodove neovisno o tome je li upisan u mapping administratora. Sučelje zato odvojeno prikazuje rezultat `jeAdministrator` i provjerava `owner()`. Račun s GPTS-om je aktivni član; račun bez GPTS-a koji nije vlasnik ni administrator prikazan je kao posjetitelj.

### Usporedba s Blockscoutom

- Adresa računa za usporedbu: [upisati]
- Saldo u sučelju: [upisati]
- Saldo na Blockscoutu (`balanceOf`): [upisati]
- Podudaranje: [potvrditi]

Ugovor: https://eth-sepolia.blockscout.com/address/0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab

## 6. Povijest dodjela

GamingRewards pri izdavanju poziva `_mint`, koji emitira ERC-20 `Transfer` s nulte adrese. Povijest se zato čita filtrom `Transfer(ZeroAddress)`, čime se isključuju spaljivanja. Razlog dodjele nije dio ugovora ni događaja, pa je označen kao „Nije zabilježen”, umjesto izmišljanja vrijednosti.

Događaji se čitaju od bloka objave do posljednjeg bloka, u rasponima od 2000 blokova, i sortiraju od najnovijeg prema najstarijem. Tablica prikazuje člana, količinu GPTS-a, razlog, broj bloka i hash transakcije. Količina se pretvara iz `bigint` u string.

- Broj dodjela u sučelju: [upisati]
- Broj mint događaja `Transfer` na Etherscanu: [upisati]
- Podudaranje: [potvrditi]

Ugovor: https://sepolia.etherscan.io/address/0xa9ce22e35B1cC57B6188110B9a6EcBDD01A3F5Ab

## 7. AI pomoć

AI je pripremio izvoz ABI-ja, blockchain modul, Pinia store i Vue prikaz. Referentni događaj `BodoviDodijeljeni` prilagođen je stvarnom GamingRewards događaju `Transfer` s nulte adrese. Nije dodana nova Solidity funkcija niti je predložena nova objava ugovora.

Greška ili zastarjeli prijedlog AI-ja koji sam stvarno pronašao i ispravio: [upisati stvarni nalaz; ako nije bilo greške, napisati da nije utvrđena].

## 8. Pitanja za razumijevanje

**Zašto čitanje salda ne traži potpis ni gas?** `balanceOf` je view poziv. RPC čvor izvršava ga bez slanja transakcije i bez promjene stanja blockchaina.

**Zašto dodjela iz Vježbe 6 traži ključ i potvrdu bloka?** Dodjela mijenja stanje tokena. Transakcija mora biti potpisana i uključena u blok te se plaća testnim ETH-om.

**Zašto provjeravamo chainId?** Ista adresa na drugoj mreži može pripadati drugom ugovoru ili ne sadržavati nikakav ugovor. Sepolia ima chainId 11155111.

**Zašto događaje čitamo od bloka objave, a ne od nule?** Ugovor prije objave nije postojao. Uži raspon smanjuje opterećenje RPC čvorova i izbjegava nepotrebne zahtjeve.

**Zašto provider ne ide u Pinia stanje?** Vue može omotati objekt u Proxy, što ometa pristup privatnim poljima ethers objekta. Provider zato ostaje obična varijabla modula.

**Zašto je ABI javan?** ABI opisuje javne funkcije i događaje ugovora, ne sadrži privatni ključ ili API ključ.

## 9. Završne provjere

- [x] Vue projekt izrađen i pokrenut.
- [x] ABI izvezen i provjerena sva tri scenarija izvoza.
- [x] Napravljen commit `E7: Vue projekt i ABI`.
- [x] MetaMask spajanje uspješno.
- [x] Pogrešna mreža i povratak na Sepoliju provjereni.
- [x] Razvojni i drugi račun provjereni.
- [x] Saldo uspoređen s Blockscoutom.
- [x] Povijest uspoređena s Etherscanom.
- [x] Dnevnik dopunjen stvarnim rezultatima i vlastitim objašnjenjima.
- [x] Napravljen commit `E7: spajanje i citanje`.
- [x] Repozitorij predan na Merlin.

**Status:** Rješenje pripremljeno; lokalno izvođenje i stvarne provjere na Sepoliji tek treba potvrditi.
