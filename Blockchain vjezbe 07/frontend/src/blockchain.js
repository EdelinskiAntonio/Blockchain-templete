import { BrowserProvider, Contract, ZeroAddress } from 'ethers'
import podaci from './ugovori/GamingRewards.json'

export const adresaTokena = podaci.adresa
export const ocekivaniChainId = podaci.chainId
export const blokObjave = podaci.blokObjave

// Ethers objekti ostaju izvan Vue reaktivnosti.
let provider = null

export function imaMetaMask() {
  return typeof window !== 'undefined' && Boolean(window.ethereum)
}

export function dohvatiProvider() {
  if (!imaMetaMask()) throw new Error('MetaMask nije instaliran.')
  if (!provider) provider = new BrowserProvider(window.ethereum)
  return provider
}

export function zaboraviProvider() {
  provider = null
}

export function dohvatiRacune(zatrazi = false) {
  if (!imaMetaMask()) throw new Error('MetaMask nije instaliran.')
  return window.ethereum.request({
    method: zatrazi ? 'eth_requestAccounts' : 'eth_accounts',
  })
}

export async function dohvatiChainId() {
  if (!imaMetaMask()) throw new Error('MetaMask nije instaliran.')
  const id = await window.ethereum.request({ method: 'eth_chainId' })
  return Number(BigInt(id))
}

export async function dohvatiUgovor() {
  const chainId = await dohvatiChainId()
  if (chainId !== ocekivaniChainId) {
    throw new Error(`Pogrešna mreža. Očekuje se Sepolia (chainId ${ocekivaniChainId}).`)
  }
  return new Contract(adresaTokena, podaci.abi, dohvatiProvider())
}

// GamingRewards emitira Transfer iz nulte adrese pri mintanju.
// Citamo samo mintove, a ne spaljivanja ili obicne transfere.
export async function dohvatiDodjele(token, josAktualno = () => true) {
  const zadnjiBlok = await token.runner.getBlockNumber()
  const filter = token.filters.Transfer(ZeroAddress)
  const dogadaji = []
  const velicina = 2000

  // Manji rasponi zbog ogranicenja javnih RPC cvorova.
  for (let od = blokObjave; od <= zadnjiBlok; od += velicina) {
    if (!josAktualno()) return []
    const doBloka = Math.min(od + velicina - 1, zadnjiBlok)
    dogadaji.push(...await token.queryFilter(filter, od, doBloka))
  }

  return dogadaji
    .sort((a, b) => b.blockNumber - a.blockNumber || b.index - a.index)
    .map(d => ({
      clan: d.args[1],
      iznos: d.args[2].toString(),
      razlog: 'Nije zabilježen',
      blok: d.blockNumber,
      hash: d.transactionHash,
      indeks: d.index,
    }))
}
