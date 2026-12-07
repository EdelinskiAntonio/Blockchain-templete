
import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("GamingRewards", function () {

    this.timeout(180000);

    let token, vlasnik, admin, clan, korisnik;
    let trgovina, trgovinaB;
    let adresaTokena, adresaTrgovine, adresaTrgovineB;

    beforeEach(async function () {

        [vlasnik, admin, clan, korisnik] =
            await ethers.getSigners();

        token = await ethers.deployContract("GamingRewards");
        await token.waitForDeployment();

        trgovina = await ethers.deployContract("MockTrgovina");
        await trgovina.waitForDeployment();

        trgovinaB = await ethers.deployContract("MockTrgovina");
        await trgovinaB.waitForDeployment();

        adresaTokena = await token.getAddress();
        adresaTrgovine = await trgovina.getAddress();
        adresaTrgovineB = await trgovinaB.getAddress();

        await token.dodajAdministratora(admin.address);
    });

    // Pomocna funkcija za izdavanje velikih kolicina
    async function izdajDo(ukupno) {
        let preostalo = ukupno;

        while (preostalo > 0) {
            const iznos = Math.min(preostalo, 50);

            await (
                await token.connect(admin).dodijeliBodove(
                    clan.address, iznos
                )
            ).wait();

            preostalo -= iznos;
        }
    }

    it("K1: Podaci tokena", async function () {
        expect(await token.name()).to.equal("Gaming Points");
        expect(await token.symbol()).to.equal("GPTS");
        expect(await token.decimals()).to.equal(0n);
    });

    it("K2: Dodavanje administratora", async function () {

        expect(
            await token.jeAdministrator(korisnik.address)
        ).to.equal(false);

        await expect(
            token.dodajAdministratora(korisnik.address)
        )
            .to.emit(token, "AdministratorDodan")
            .withArgs(korisnik.address);

        expect(
            await token.jeAdministrator(korisnik.address)
        ).to.equal(true);
    });

    it("K3: Dodjela bodova", async function () {

        await expect(
            token.connect(admin).dodijeliBodove(clan.address, 20)
        )
            .to.emit(token, "Transfer")
            .withArgs(ethers.ZeroAddress, clan.address, 20n);

        expect(await token.balanceOf(clan.address)).to.equal(20n);
        expect(await token.totalSupply()).to.equal(20n);
    });

    it("K4: Maksimalna dodjela", async function () {

        await expect(
            token.connect(admin).dodijeliBodove(clan.address, 50)
        )
            .to.emit(token, "Transfer")
            .withArgs(ethers.ZeroAddress, clan.address, 50n);

        expect(await token.balanceOf(clan.address)).to.equal(50n);
    });

    it("K5: Neovlastena dodjela", async function () {

        await expect(
            token.connect(korisnik).dodijeliBodove(clan.address, 20)
        ).to.be.revertedWith("Nisi ovlasten");

        expect(await token.totalSupply()).to.equal(0n);
        expect(await token.balanceOf(clan.address)).to.equal(0n);
    });

    it("K6: Prevelika dodjela", async function () {

        await expect(
            token.connect(admin).dodijeliBodove(clan.address, 51)
        ).to.be.revertedWith("Iznos prelazi 50 GPTS");

        expect(await token.totalSupply()).to.equal(0n);
        expect(await token.balanceOf(clan.address)).to.equal(0n);
    });

    it("K7: Zabranjeni transfer", async function () {

        await token.dodijeliBodove(clan.address, 30);

        await expect(
            token.connect(clan).transfer(korisnik.address, 10)
        ).to.be.revertedWith("Prijenos zabranjen");

        expect(await token.balanceOf(clan.address)).to.equal(30n);
        expect(await token.balanceOf(korisnik.address)).to.equal(0n);
    });

    it("K8: Zabranjeni transferFrom", async function () {

        await token.dodijeliBodove(clan.address, 30);

        await expect(
            token.connect(korisnik).transferFrom(
                clan.address,
                korisnik.address,
                10
            )
        ).to.be.revertedWith("Prijenos zabranjen");

        expect(await token.balanceOf(clan.address)).to.equal(30n);
        expect(await token.balanceOf(korisnik.address)).to.equal(0n);
    });

    it("K9: Neovlasteno dodavanje administratora", async function () {

        await expect(
            token.connect(admin).dodajAdministratora(korisnik.address)
        ).to.be.revertedWith("Samo vlasnik");

        expect(
            await token.jeAdministrator(korisnik.address)
        ).to.equal(false);
    });

    it("K10: Uklanjanje administratora", async function () {

        await expect(
            token.ukloniAdministratora(admin.address)
        )
            .to.emit(token, "AdministratorUklonjen")
            .withArgs(admin.address);

        expect(
            await token.jeAdministrator(admin.address)
        ).to.equal(false);
    });

    // K11 i K12 zahtijevaju modul trgovine.

    // K13: Testira se samo dio kriterija na razini tokena.
    it("K13: Smanjenje salda i ukupne kolicine", async function () {

        await token.dodijeliBodove(clan.address, 30);
        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            trgovina.spali(adresaTokena, clan.address, 20)
        )
            .to.emit(token, "Transfer")
            .withArgs(clan.address, ethers.ZeroAddress, 20n);

        expect(await token.balanceOf(clan.address)).to.equal(10n);
        expect(await token.totalSupply()).to.equal(10n);
    });

    // K14 i K15 zahtijevaju modul trgovine.

    it("K16: Prekoracenje ukupne kolicine", async function () {

        await izdajDo(99990);

        expect(await token.totalSupply()).to.equal(99990n);

        await expect(
            token.connect(admin).dodijeliBodove(clan.address, 20)
        ).to.be.revertedWith(
            "Prekoracena maksimalna kolicina"
        );

        expect(await token.totalSupply()).to.equal(99990n);
        expect(await token.balanceOf(clan.address)).to.equal(99990n);
    });

    it("K17: Izdavanje nakon spaljivanja", async function () {

        await izdajDo(100000);

        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            trgovina.spali(adresaTokena, clan.address, 20)
        )
            .to.emit(token, "Transfer")
            .withArgs(clan.address, ethers.ZeroAddress, 20n);

        expect(await token.totalSupply()).to.equal(99980n);

        await expect(
            token.connect(admin).dodijeliBodove(clan.address, 20)
        )
            .to.emit(token, "Transfer")
            .withArgs(ethers.ZeroAddress, clan.address, 20n);

        expect(await token.totalSupply()).to.equal(100000n);
    });

    // K18: Provjerava se spaljivanje, ne cijela kupnja.
    it("K18: Ovlasteno spaljivanje", async function () {

        await token.dodijeliBodove(clan.address, 30);
        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            trgovina.spali(adresaTokena, clan.address, 20)
        )
            .to.emit(token, "Transfer")
            .withArgs(clan.address, ethers.ZeroAddress, 20n);

        expect(await token.balanceOf(clan.address)).to.equal(10n);
        expect(await token.totalSupply()).to.equal(10n);
    });

    it("K19: Zabranjeni approve", async function () {

        await token.dodijeliBodove(clan.address, 30);

        await expect(
            token.connect(clan).approve(korisnik.address, 10)
        ).to.be.revertedWith("Odobravanje zabranjeno");

        expect(
            await token.allowance(clan.address, korisnik.address)
        ).to.equal(0n);
    });

    // K20 zahtijeva modul trgovine.

    it("K21: Ponovno dodavanje administratora", async function () {

        await expect(
            token.dodajAdministratora(admin.address)
        ).to.be.revertedWith("Vec si administrator");

        expect(
            await token.jeAdministrator(admin.address)
        ).to.equal(true);
    });

    // K22 zahtijeva modul trgovine.

    it("K23: Zamjena trgovine", async function () {

        await token.dodijeliBodove(clan.address, 30);
        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            token.postaviTrgovinu(adresaTrgovineB)
        )
            .to.emit(token, "TrgovinaPostavljena")
            .withArgs(adresaTrgovine, adresaTrgovineB);

        expect(
            await token.dohvatiTrgovinu()
        ).to.equal(adresaTrgovineB);

        await expect(
            trgovina.spali(adresaTokena, clan.address, 10)
        ).to.be.revertedWith("Samo ovlastena trgovina");

        await trgovinaB.spali(adresaTokena, clan.address, 10);

        expect(await token.balanceOf(clan.address)).to.equal(20n);
    });

    it("K24: Pocetna kolicina", async function () {

        expect(await token.totalSupply()).to.equal(0n);
    });

    it("K25: Izdavanje 0 GPTS", async function () {

        await expect(
            token.connect(admin).dodijeliBodove(clan.address, 0)
        ).to.be.revertedWith("Iznos mora biti veci od 0");

        expect(await token.totalSupply()).to.equal(0n);
        expect(await token.balanceOf(clan.address)).to.equal(0n);
    });

    it("K26: Uklanjanje nepostojeceg administratora", async function () {

        await expect(
            token.ukloniAdministratora(korisnik.address)
        ).to.be.revertedWith("Nije administrator");

        expect(
            await token.jeAdministrator(korisnik.address)
        ).to.equal(false);
    });

    // K27: Provjerava se saldo na razini tokena.
    it("K27: Gubitak aktivnog clanstva", async function () {

        await token.dodijeliBodove(clan.address, 20);
        await token.postaviTrgovinu(adresaTrgovine);

        await trgovina.spali(adresaTokena, clan.address, 20);

        expect(await token.balanceOf(clan.address)).to.equal(0n);
        expect(await token.totalSupply()).to.equal(0n);
    });

    it("K28: Zabranjeni transferOwnership", async function () {

        await expect(
            token.transferOwnership(korisnik.address)
        ).to.be.revertedWith("Promjena vlasnika zabranjena");

        expect(await token.owner()).to.equal(vlasnik.address);
    });

    it("K29: Zabranjeni renounceOwnership", async function () {

        await expect(
            token.renounceOwnership()
        ).to.be.revertedWith("Promjena vlasnika zabranjena");

        expect(await token.owner()).to.equal(vlasnik.address);
    });

    it("K30: Registracija nulte trgovine", async function () {

        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            token.postaviTrgovinu(ethers.ZeroAddress)
        ).to.be.revertedWith("Neispravna adresa trgovine");

        expect(
            await token.dohvatiTrgovinu()
        ).to.equal(adresaTrgovine);
    });

    it("K31: Registracija obicnog novcanika", async function () {

        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            token.postaviTrgovinu(korisnik.address)
        ).to.be.revertedWith("Neispravna adresa trgovine");

        expect(
            await token.dohvatiTrgovinu()
        ).to.equal(adresaTrgovine);
    });

    // K32, K33 i K34 zahtijevaju modul trgovine.

    it("K35: Neovlasteni poziv spaljivanja", async function () {

        await token.dodijeliBodove(clan.address, 30);
        await token.postaviTrgovinu(adresaTrgovine);

        for (const racun of [vlasnik, admin, clan, korisnik]) {

            await expect(
                token.connect(racun).spaliZaKupnju(clan.address, 10)
            ).to.be.revertedWith("Samo ovlastena trgovina");
        }

        expect(await token.balanceOf(clan.address)).to.equal(30n);
        expect(await token.totalSupply()).to.equal(30n);
    });

    it("K36: Izdavanje tokena nultoj adresi", async function () {

        await expect(
            token.dodijeliBodove(ethers.ZeroAddress, 20)
        ).to.be.revertedWith("Neispravna adresa");

        expect(await token.totalSupply()).to.equal(0n);
    });

    // K37 zahtijeva modul trgovine.

    it("K38: Ponovna registracija iste trgovine", async function () {

        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            token.postaviTrgovinu(adresaTrgovine)
        ).to.not.emit(token, "TrgovinaPostavljena");

        expect(
            await token.dohvatiTrgovinu()
        ).to.equal(adresaTrgovine);
    });

    it("K39: Spaljivanje iznosa 0", async function () {

        await token.dodijeliBodove(clan.address, 30);
        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            trgovina.spali(adresaTokena, clan.address, 0)
        ).to.be.revertedWith("Iznos mora biti veci od 0");

        expect(await token.balanceOf(clan.address)).to.equal(30n);
        expect(await token.totalSupply()).to.equal(30n);
    });

    it("K40: Spaljivanje s nulte adrese kupca", async function () {

        await token.dodijeliBodove(clan.address, 30);
        await token.postaviTrgovinu(adresaTrgovine);

        await expect(
            trgovina.spali(adresaTokena, ethers.ZeroAddress, 10)
        ).to.be.revertedWith("Neispravna adresa");

        expect(await token.totalSupply()).to.equal(30n);
        expect(await token.balanceOf(clan.address)).to.equal(30n);
    });

    it("K41: Dogadaj registracije trgovine", async function () {

        expect(
            await token.dohvatiTrgovinu()
        ).to.equal(ethers.ZeroAddress);

        await expect(
            token.postaviTrgovinu(adresaTrgovine)
        )
            .to.emit(token, "TrgovinaPostavljena")
            .withArgs(ethers.ZeroAddress, adresaTrgovine);

        expect(
            await token.dohvatiTrgovinu()
        ).to.equal(adresaTrgovine);
    });

});
