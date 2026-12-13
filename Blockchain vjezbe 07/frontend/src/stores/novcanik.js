import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {
  imaMetaMask, dohvatiRacune, dohvatiChainId, dohvatiUgovor,
  zaboraviProvider, dohvatiDodjele, ocekivaniChainId, adresaTokena, blokObjave,
} from '../blockchain.js'

export const useNovcanikStore = defineStore('novcanik', () => {
  const adresa = ref('')
  const chainId = ref(null)
  const saldo = ref(null)
  const jeAdmin = ref(false)
  const jeVlasnik = ref(false)
  const greska = ref('')
  const greskaPovijesti = ref('')
  const povijest = ref([])
  const ucitavanje = ref(false)
  const ucitavanjePovijesti = ref(false)
  const spajanje = ref(false)
  let verzija = 0
  let slusa = false

  const uloga = computed(() => {
    if (saldo.value === null) return '—'
    if (jeVlasnik.value) return 'Administrator (vlasnik)'
    if (jeAdmin.value) return 'Administrator'
    return saldo.value > 0n ? 'Član' : 'Posjetitelj (nije administrator)'
  })

  function ocistiPodatke() {
    saldo.value = null
    jeAdmin.value = false
    jeVlasnik.value = false
    povijest.value = []
    greskaPovijesti.value = ''
    ucitavanjePovijesti.value = false
  }

  async function osvjezi() {
    const zahtjev = ++verzija
    const aktualno = () => zahtjev === verzija
    ucitavanje.value = true
    greska.value = ''
    adresa.value = ''
    chainId.value = null
    ocistiPodatke()

    try {
      if (!imaMetaMask()) throw new Error('MetaMask nije instaliran. Otvori stranicu u pregledniku s MetaMaskom.')
      const mreza = await dohvatiChainId()
      const racuni = await dohvatiRacune()
      if (!aktualno()) return
      chainId.value = mreza
      adresa.value = racuni[0] || ''
      if (mreza !== ocekivaniChainId) {
        greska.value = `Pogrešna mreža! Odaberi Sepoliju (očekivani chainId: ${ocekivaniChainId}; trenutni: ${mreza}).`
        return
      }
      if (!adresa.value) return

      const racun = adresa.value
      const token = await dohvatiUgovor()
      const [stanje, admin, vlasnik] = await Promise.all([
        token.balanceOf(racun), token.jeAdministrator(racun), token.owner(),
      ])
      if (!aktualno()) return
      saldo.value = stanje
      jeAdmin.value = admin
      jeVlasnik.value = vlasnik.toLowerCase() === racun.toLowerCase()
      ucitavanje.value = false
      ucitavanjePovijesti.value = true

      try {
        const dodjele = await dohvatiDodjele(token, aktualno)
        if (aktualno()) povijest.value = dodjele
      } catch (e) {
        if (aktualno()) {
          greskaPovijesti.value = 'Povijest nije dohvaćena: ' + (e.shortMessage || e.message)
        }
      }
    } catch (e) {
      if (aktualno()) greska.value = e.shortMessage || e.message || 'Greška pri čitanju lanca.'
    } finally {
      if (aktualno()) {
        ucitavanje.value = false
        ucitavanjePovijesti.value = false
      }
    }
  }

  async function spoji() {
    if (spajanje.value) return
    spajanje.value = true
    greska.value = ''
    try {
      await dohvatiRacune(true)
      await osvjezi()
    } catch (e) {
      greska.value = e.code === 4001 ? 'Spajanje je odbijeno.' : (e.message || 'Spajanje nije uspjelo.')
    } finally {
      spajanje.value = false
    }
  }

  function promjenaRacuna() {
    void osvjezi()
  }

  function promjenaMreze() {
    zaboraviProvider()
    void osvjezi()
  }

  function pokreniSlusanje() {
    if (!imaMetaMask() || slusa) return
    window.ethereum.on('accountsChanged', promjenaRacuna)
    window.ethereum.on('chainChanged', promjenaMreze)
    slusa = true
  }

  function zaustaviSlusanje() {
    ++verzija
    if (!slusa) return
    window.ethereum.removeListener('accountsChanged', promjenaRacuna)
    window.ethereum.removeListener('chainChanged', promjenaMreze)
    slusa = false
    zaboraviProvider()
  }

  return {
    adresa, chainId, saldo, jeAdmin, jeVlasnik, uloga, greska,
    adresaTokena, ocekivaniChainId, blokObjave,
    greskaPovijesti, povijest, ucitavanje, ucitavanjePovijesti,
    spajanje, spoji, osvjezi, pokreniSlusanje, zaustaviSlusanje,
  }
})
