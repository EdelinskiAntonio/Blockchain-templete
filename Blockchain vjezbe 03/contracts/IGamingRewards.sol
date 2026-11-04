
 // SPDX-License-Identifier: MIT
 pragma solidity ^0.8.24;

 // =====================================================
 // GAMING REWARDS - TOKEN
 // =====================================================

 interface IGamingRewardsToken {

     // DOGADAJI

     event Transfer(
         address indexed from,
         address indexed to,
         uint256 value
     );

     event Approval(
         address indexed owner,
         address indexed spender,
         uint256 value
     );

     event AdministratorDodan(address administrator);

     event AdministratorUklonjen(address administrator);

     event TrgovinaPostavljena(
         address indexed staraTrgovina,
         address indexed novaTrgovina
     );

     // ERC-20 FUNKCIJE

     /// Uloga: svi; SPEC: K1
     function name() external view returns (string memory);

     /// Uloga: svi; SPEC: K1
     function symbol() external view returns (string memory);

     /// Uloga: svi; SPEC: K1
     function decimals() external view returns (uint8);

     /// Uloga: svi; SPEC: K3, K13, K16, K17, K18, K24, K36
     function totalSupply() external view returns (uint256);

     /// Uloga: svi; SPEC: K3, K4, K7, K8, K13, K14, K15, K18, K27
     function balanceOf(
         address korisnik
     ) external view returns (uint256);

     /// Uloga: nitko; SPEC: K7
     function transfer(
         address primatelj,
         uint256 iznos
     ) external returns (bool);

     /// Uloga: nitko; SPEC: K8
     function transferFrom(
         address posiljatelj,
         address primatelj,
         uint256 iznos
     ) external returns (bool);

     /// Uloga: nitko; SPEC: K19
     function approve(
         address trositelj,
         uint256 iznos
     ) external returns (bool);

     /// Uloga: svi; SPEC: K19
     function allowance(
         address vlasnikTokena,
         address trositelj
     ) external view returns (uint256);

     // VLASNISTVO

     /// Uloga: svi; SPEC: K28, K29
     function owner() external view returns (address);

     /// Uloga: nitko; SPEC: K28
     function transferOwnership(
         address noviVlasnik
     ) external;

     /// Uloga: nitko; SPEC: K29
     function renounceOwnership() external;

     // ADMINISTRACIJA

     /// Uloga: vlasnik i administratori
     /// SPEC: K3, K4, K5, K6, K16, K17, K25, K36
     function dodijeliBodove(
         address primatelj,
         uint256 iznos
     ) external;

     /// Uloga: samo vlasnik
     /// SPEC: K2, K9, K21
     function dodajAdministratora(
         address administrator
     ) external;

     /// Uloga: samo vlasnik
     /// SPEC: K10, K26
     function ukloniAdministratora(
         address administrator
     ) external;

     /// Uloga: svi
     /// SPEC: K2, K10, K21, K26
     function jeAdministrator(
         address korisnik
     ) external view returns (bool);

     // TRGOVINA I SPALJIVANJE

     /// Uloga: samo vlasnik
     /// SPEC: K23, K30, K31, K38, K41
     function postaviTrgovinu(
         address novaTrgovina
     ) external;

     /// Uloga: svi
     /// SPEC: K23, K30, K31, K38, K41
     function dohvatiTrgovinu()
         external view returns (address);

     /// Uloga: samo registrirana trgovina
     /// SPEC: K13, K18, K35, K39, K40
     function spaliZaKupnju(
         address kupac,
         uint256 iznos
     ) external;
 }

 // =====================================================
 // GAMING REWARDS - NAGRADNA TRGOVINA
 // =====================================================

 interface IGamingRewardsModul {

     // DOGADAJI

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

     // FUNKCIJE

     /// Uloga: vlasnik i administratori
     /// SPEC: K11, K22, K37
     function dodajNagradu(
         string calldata naziv,
         uint256 cijena
     ) external returns (uint256 id);

     /// Uloga: vlasnik i administratori
     /// SPEC: K12, K20, K34
     function promijeniCijenu(
         uint256 idNagrade,
         uint256 novaCijena
     ) external;

     /// Uloga: svi
     /// SPEC: K11, K12, K33
     function dohvatiNagradu(
         uint256 id
     ) external view returns (
         string memory naziv,
         uint256 cijena
     );

     /// Uloga: aktivni clan
     /// SPEC: K13, K14, K15, K18, K20, K27, K32
     function kupiNagradu(
         uint256 idNagrade,
         uint256 ocekivanaCijena
     ) external;
 }
