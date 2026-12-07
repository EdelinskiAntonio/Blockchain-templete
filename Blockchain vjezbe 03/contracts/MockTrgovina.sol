// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ITokenZaTest {
    function spaliZaKupnju(
        address kupac,
        uint256 iznos
    ) external;
}

contract MockTrgovina {

    function spali(
        address token,
        address kupac,
        uint256 iznos
    ) external {
        ITokenZaTest(token).spaliZaKupnju(kupac, iznos);
    }
}