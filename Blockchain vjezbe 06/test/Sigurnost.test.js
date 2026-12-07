
import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Sigurnost GamingRewards", function () {

    let token;
    let vlasnik;
    let admin;
    let napadac;
    let clan;

    beforeEach(async function () {

        [vlasnik, admin, napadac, clan] =
            await ethers.getSigners();

        token = await ethers.deployContract("GamingRewards");

        await token.waitForDeployment();

        await (
            await token.dodajAdministratora(admin.address)
        ).wait();
    });

    // S1 - Pokusaj neovlastenog dobivanja admin ovlasti

    it("S1: Napadac se ne moze sam postaviti za administratora",
        async function () {

        await expect(
            token.connect(napadac).dodajAdministratora(
                napadac.address
            )
        ).to.be.revertedWith("Samo vlasnik");

        expect(
            await token.jeAdministrator(napadac.address)
        ).to.equal(false);

        await expect(
            token.connect(napadac).dodijeliBodove(
                napadac.address,
                50
            )
        ).to.be.revertedWith("Nisi ovlasten");

        expect(
            await token.balanceOf(napadac.address)
        ).to.equal(0n);

        expect(
            await token.totalSupply()
        ).to.equal(0n);
    });

    // S2 - Pokusaj zaobilazenja zabrane prijenosa

    it("S2: Napadac ne moze zaobici zabranu prijenosa",
        async function () {

        await (
            await token.dodijeliBodove(napadac.address, 50)
        ).wait();

        await expect(
            token.connect(napadac).transfer(
                clan.address,
                20
            )
        ).to.be.revertedWith("Prijenos zabranjen");

        await expect(
            token.connect(napadac).approve(
                clan.address,
                20
            )
        ).to.be.revertedWith("Odobravanje zabranjeno");

        await expect(
            token.connect(clan).transferFrom(
                napadac.address,
                clan.address,
                20
            )
        ).to.be.revertedWith("Prijenos zabranjen");

        expect(
            await token.balanceOf(napadac.address)
        ).to.equal(50n);

        expect(
            await token.balanceOf(clan.address)
        ).to.equal(0n);

        expect(
            await token.allowance(
                napadac.address,
                clan.address
            )
        ).to.equal(0n);

        expect(
            await token.totalSupply()
        ).to.equal(50n);
    });

    // S3 - Neovlasteno uklanjanje administratora

    it("S3: Administrator ne moze neovlasteno ukloniti administratora",
        async function () {

        await (
            await token.dodajAdministratora(clan.address)
        ).wait();

        expect(
            await token.jeAdministrator(clan.address)
        ).to.equal(true);

        await expect(
            token.connect(admin).ukloniAdministratora(
                clan.address
            )
        ).to.be.revert(ethers);

        await expect(
            token.connect(napadac).ukloniAdministratora(
                clan.address
            )
        ).to.be.revert(ethers);

        expect(
            await token.jeAdministrator(clan.address)
        ).to.equal(true);
    });

    // S4 - Neovlastena registracija i zamjena trgovine

    it("S4: Napadac ne moze registrirati vlastitu trgovinu",
        async function () {

        const legitimnaTrgovina =
            await ethers.deployContract("MockTrgovina");

        await legitimnaTrgovina.waitForDeployment();

        const laznaTrgovina =
            await ethers.deployContract("MockTrgovina");

        await laznaTrgovina.waitForDeployment();

        const legitimnaAdresa =
            await legitimnaTrgovina.getAddress();

        const laznaAdresa =
            await laznaTrgovina.getAddress();

        await (
            await token.postaviTrgovinu(legitimnaAdresa)
        ).wait();

        await (
            await token.dodijeliBodove(clan.address, 30)
        ).wait();

        await expect(
            token.connect(napadac).postaviTrgovinu(
                laznaAdresa
            )
        ).to.be.revert(ethers);

        await expect(
            token.connect(admin).postaviTrgovinu(
                laznaAdresa
            )
        ).to.be.revert(ethers);

        expect(
            await token.dohvatiTrgovinu()
        ).to.equal(legitimnaAdresa);

        await expect(
            laznaTrgovina.connect(napadac).spali(
                await token.getAddress(),
                clan.address,
                10
            )
        ).to.be.revertedWith("Samo ovlastena trgovina");

        expect(
            await token.balanceOf(clan.address)
        ).to.equal(30n);

        expect(
            await token.totalSupply()
        ).to.equal(30n);
    });

});
