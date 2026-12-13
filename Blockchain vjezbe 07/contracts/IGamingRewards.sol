
 // SPDX-License-Identifier: MIT
 pragma solidity ^0.8.24;

 import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

 interface IGamingRewardsToken is IERC20Metadata {

     event AdministratorDodan(address administrator);
     event AdministratorUklonjen(address administrator);

     event TrgovinaPostavljena(
         address indexed staraTrgovina,
         address indexed novaTrgovina
     );

     // Uloga: svi; SPEC: K28, K29
     function owner() external view returns (address);

     // Uloga: nitko; SPEC: K28
     function transferOwnership(address noviVlasnik) external;

     // Uloga: nitko; SPEC: K29
     function renounceOwnership() external;

     // Uloga: vlasnik i admin
     // SPEC: K3, K4, K5, K6, K16, K17, K25, K36
     function dodijeliBodove(
         address primatelj,
         uint256 iznos
     ) external;

     // Uloga: samo vlasnik; SPEC: K2, K9, K21
     function dodajAdministratora(
         address administrator
     ) external;

     // Uloga: samo vlasnik; SPEC: K10, K26
     function ukloniAdministratora(
         address administrator
     ) external;

     // Uloga: svi; SPEC: K2, K10, K21, K26
     function jeAdministrator(
         address korisnik
     ) external view returns (bool);

     // Uloga: samo vlasnik
     // SPEC: K23, K30, K31, K38, K41
     function postaviTrgovinu(
         address novaTrgovina
     ) external;

     // Uloga: svi; SPEC: K23, K30, K31, K38, K41
     function dohvatiTrgovinu()
         external view returns (address);

     // Uloga: samo registrirana trgovina
     // SPEC: K13, K18, K35, K39, K40
     function spaliZaKupnju(
         address kupac,
         uint256 iznos
     ) external;
 }

 interface IGamingRewardsModul {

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

     // Uloga: vlasnik i admin; SPEC: K11, K22, K37
     function dodajNagradu(
         string calldata naziv,
         uint256 cijena
     ) external returns (uint256 id);

     // Uloga: vlasnik i admin; SPEC: K12, K20, K34
     function promijeniCijenu(
         uint256 idNagrade,
         uint256 novaCijena
     ) external;

     // Uloga: svi; SPEC: K11, K12, K33
     function dohvatiNagradu(
         uint256 id
     ) external view returns (
         string memory naziv,
         uint256 cijena
     );

     // Uloga: aktivni clan
     // SPEC: K13, K14, K15, K18, K20, K27, K32
     function kupiNagradu(
         uint256 idNagrade,
         uint256 ocekivanaCijena
     ) external;
 }
