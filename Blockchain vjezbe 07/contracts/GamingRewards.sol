
 // SPDX-License-Identifier: MIT
 pragma solidity ^0.8.24;

 import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
 import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
 import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
 import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
 import {IGamingRewardsToken} from "./IGamingRewards.sol";

 contract GamingRewards is ERC20, Ownable, IGamingRewardsToken {

     // Maksimalna trenutna ukupna kolicina tokena
     uint256 private constant MAX_SUPPLY = 100000;

     // Maksimalna pojedinacna dodjela tokena
     uint256 private constant MAX_DODJELA = 50;

     // Evidencija administratorskih ovlasti
     mapping(address => bool) private _administratori;

     // Trenutno ovlasteni ugovor trgovine
     address private _ovlastenaTrgovina;


     // ========================================
     // KONSTRUKTOR
     // ========================================

     // SPEC: K1, K24
     // Postavlja naziv, oznaku i vlasnika.
     // Pocetna kolicina GPTS iznosi 0.
     constructor()
         ERC20("Gaming Points", "GPTS")
         Ownable(msg.sender)
     {}


     // ========================================
     // PODACI TOKENA
     // ========================================

     // SPEC: K1
     // Token koristi cijele brojeve bez decimala.
     function decimals()
         public
         pure
         override(ERC20, IERC20Metadata)
         returns (uint8)
     {
         return 0;
     }


     // ========================================
     // IZDAVANJE TOKENA
     // ========================================

     // SPEC: K3, K4, K5, K6, K16, K17, K25, K36
     // Vlasnik i administratori mogu izdati 1-50 GPTS.
     function dodijeliBodove(
         address primatelj,
         uint256 iznos
     ) external override {

         // Provjera ovlasti
         require(
             msg.sender == owner() ||
             _administratori[msg.sender],
             "Nisi ovlasten"
         );

         // Provjera adrese primatelja
         require(
             primatelj != address(0),
             "Neispravna adresa"
         );

         // Minimalni iznos je 1 GPTS
         require(
             iznos > 0,
             "Iznos mora biti veci od 0"
         );

         // Maksimalni iznos je 50 GPTS
         require(iznos <= 50,"Iznos prelazi 50 GPTS");

         // Ukupna kolicina ne smije prijeci 100000
         require(
             totalSupply() + iznos <= MAX_SUPPLY,
             "Prekoracena maksimalna kolicina"
         );

         // Izdavanje GPTS tokena
         _mint(primatelj, iznos);
     }


     // ========================================
     // UPRAVLJANJE ADMINISTRATORIMA
     // ========================================

     // SPEC: K2, K9, K21
     // Samo vlasnik dodaje administratore.
     function dodajAdministratora(
         address administrator
     ) external override {

         require(
             msg.sender == owner(),
             "Samo vlasnik"
         );

         require(
    administrator != address(0),
    "Neispravna adresa"
);

         require(
             !_administratori[administrator],
             "Vec si administrator"
         );

         _administratori[administrator] = true;

         emit AdministratorDodan(administrator);
     }


     // SPEC: K10, K26
     // Samo vlasnik uklanja administratore.
     function ukloniAdministratora(
         address administrator
     ) external override onlyOwner {

         require(
             _administratori[administrator],
             "Nije administrator"
         );

         _administratori[administrator] = false;

         emit AdministratorUklonjen(administrator);
     }


     // SPEC: K2, K10, K21, K26
     // Provjerava ima li adresa administratorsku ulogu.
     function jeAdministrator(
         address korisnik
     )
         external
         view
         override
         returns (bool)
     {
         return _administratori[korisnik];
     }


     // ========================================
     // OVLASTENA TRGOVINA
     // ========================================

     // SPEC: K23, K30, K31, K38, K41
     // Samo vlasnik registrira ili zamjenjuje trgovinu.
     function postaviTrgovinu(
         address novaTrgovina
     ) external override onlyOwner {

         // Trgovina mora biti objavljeni pametni ugovor
         require(
             novaTrgovina != address(0) &&
             novaTrgovina.code.length > 0,
             "Neispravna adresa trgovine"
         );

         // Ista trgovina ostaje registrirana
         // bez emitiranja novog dogadaja.
         if (novaTrgovina == _ovlastenaTrgovina) {
             return;
         }

         address staraTrgovina = _ovlastenaTrgovina;

         _ovlastenaTrgovina = novaTrgovina;

         emit TrgovinaPostavljena(
             staraTrgovina,
             novaTrgovina
         );
     }


     // SPEC: K23, K30, K31, K38, K41
     // Vraca adresu registrirane trgovine.
     function dohvatiTrgovinu()
         external
         view
         override
         returns (address)
     {
         return _ovlastenaTrgovina;
     }


     // ========================================
     // SPALJIVANJE TOKENA
     // ========================================

     // SPEC: K13, K18, K23, K35, K39, K40
     // Samo registrirana trgovina moze spaliti GPTS.
     function spaliZaKupnju(
         address kupac,
         uint256 iznos
     ) external override {

         // Pozivatelj mora biti ovlastena trgovina
         require(
             msg.sender == _ovlastenaTrgovina &&
             _ovlastenaTrgovina != address(0),
             "Samo ovlastena trgovina"
         );

         // Kupac mora imati valjanu adresu
         require(
             kupac != address(0),
             "Neispravna adresa"
         );

         // Zabranjeno je spaljivanje 0 GPTS
         require(
             iznos > 0,
             "Iznos mora biti veci od 0"
         );

         // Smanjuje saldo kupca i totalSupply
         _burn(kupac, iznos);
     }


     // ========================================
     // ZABRANJENI ERC-20 PRIJENOSI
     // ========================================

     // SPEC: K7
     // Izravni prijenos tokena nije dopusten.
     function transfer(
         address,
         uint256
     )
         public
         pure
         override(ERC20, IERC20)
         returns (bool)
     {
         revert("Prijenos zabranjen");
     }


     // SPEC: K8
     // Prijenos tokena preko transferFrom nije dopusten.
     function transferFrom(
         address,
         address,
         uint256
     )
         public
         pure
         override(ERC20, IERC20)
         returns (bool)
     {
         revert("Prijenos zabranjen");
     }


     // SPEC: K19
     // Odobravanje prijenosa nije dopusteno.
     function approve(
         address,
         uint256
     )
         public
         pure
         override(ERC20, IERC20)
         returns (bool)
     {
         revert("Odobravanje zabranjeno");
     }


     // SPEC: K19
     // Sva ERC-20 odobrenja imaju vrijednost 0.
     function allowance(
         address,
         address
     )
         public
         pure
         override(ERC20, IERC20)
         returns (uint256)
     {
         return 0;
     }


     // ========================================
     // VLASNISTVO NAD UGOVOROM
     // ========================================

     // SPEC: K28, K29
     // Dohvaca adresu vlasnika ugovora.
     function owner()
         public
         view
         override(Ownable, IGamingRewardsToken)
         returns (address)
     {
         return super.owner();
     }


     // SPEC: K28
     // Prijenos vlasnistva trajno je zabranjen.
     function transferOwnership(
         address
     )
         public
         pure
         override(Ownable, IGamingRewardsToken)
     {
         revert("Promjena vlasnika zabranjena");
     }


     // SPEC: K29
     // Odricanje od vlasnistva trajno je zabranjeno.
     function renounceOwnership()
         public
         pure
         override(Ownable, IGamingRewardsToken)
     {
         revert("Promjena vlasnika zabranjena");
     }


     // ========================================
     // NASLIJEDENE ERC-20 FUNKCIJE
     // ========================================

     // name(), symbol(), decimals(): K1
     // totalSupply(): K3, K13, K16, K17, K18, K24, K36
     // balanceOf(): K3, K4, K7, K8, K13, K14, K15,
     //              K18, K27

     // Te funkcije citanja naslijedene su iz ERC20.
 }
