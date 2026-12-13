<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useNovcanikStore } from './stores/novcanik.js'

const novcanik = useNovcanikStore()

onMounted(() => {
  novcanik.pokreniSlusanje()
  novcanik.osvjezi()
})
onUnmounted(() => novcanik.zaustaviSlusanje())
</script>

<template>
  <main class="stranica">
    <header class="zaglavlje">
      <div>
        <p class="oznaka">GAMING REWARDS / VJEŽBA 07</p>
        <h1>Gaming Points<span> GPTS</span></h1>
        <p class="opis">Pregled bodova i dodjela na Ethereum Sepoliji.</p>
      </div>
      <span class="znacka">TESTNET · Samo čitanje</span>
    </header>

    <section class="panel">
      <div class="red">
        <div>
          <h2>Novčanik</h2>
          <p class="opis">Poveži MetaMask za pregled svojeg računa.</p>
        </div>
        <div class="gumbi">
          <button :disabled="novcanik.spajanje" @click="novcanik.spoji()">
            {{ novcanik.spajanje ? 'Spajanje…' : novcanik.adresa ? 'Spojen MetaMask' : 'Spoji MetaMask' }}
          </button>
          <button v-if="novcanik.adresa" class="sekundarni" @click="novcanik.osvjezi()">Osvježi</button>
        </div>
      </div>
      <p v-if="novcanik.greska" class="greska" role="alert">{{ novcanik.greska }}</p>
      <p v-else-if="novcanik.ucitavanje" role="status" class="opis">Čitanje stanja s lanca…</p>
      <p v-else-if="!novcanik.adresa" class="opis">Novčanik nije spojen.</p>
      <dl class="detalji">
        <div><dt>Adresa računa</dt><dd class="mono">{{ novcanik.adresa || '—' }}</dd></div>
        <div><dt>Mreža</dt><dd>{{ novcanik.chainId === novcanik.ocekivaniChainId ? 'Sepolia' : novcanik.chainId ?? '—' }} · očekivani chainId {{ novcanik.ocekivaniChainId }}</dd></div>
      </dl>
    </section>

    <section class="kartice" aria-label="Stanje računa">
      <article class="panel">
        <p class="oznaka">SALDO</p>
        <p class="veliki">{{ novcanik.saldo === null ? '—' : novcanik.saldo.toString() }} <small>GPTS</small></p>
        <p class="opis">Cijeli bodovi · 0 decimala</p>
      </article>
      <article class="panel">
        <p class="oznaka">ULOGA</p>
        <p class="uloga">{{ novcanik.uloga }}</p>
        <p v-if="novcanik.saldo !== null" class="opis">jeAdministrator: {{ novcanik.jeAdmin ? 'true' : 'false' }} · owner: {{ novcanik.jeVlasnik ? 'da' : 'ne' }}</p>
        <p v-else class="opis">Dostupno nakon povezivanja.</p>
      </article>
    </section>

    <section class="panel">
      <div class="red">
        <div><h2>Povijest dodjela</h2><p class="opis">Mint događaji Transfer od bloka {{ novcanik.blokObjave }}.</p></div>
        <span v-if="novcanik.saldo !== null && !novcanik.ucitavanjePovijesti && !novcanik.greskaPovijesti" class="znacka">{{ novcanik.povijest.length }} dodjela</span>
      </div>
      <p v-if="novcanik.saldo === null" class="opis">Poveži novčanik na Sepoliji za prikaz povijesti.</p>
      <p v-else-if="novcanik.ucitavanjePovijesti" class="opis" role="status">Dohvaćanje događaja…</p>
      <p v-else-if="novcanik.greskaPovijesti" class="greska" role="alert">{{ novcanik.greskaPovijesti }}</p>
      <p v-else-if="!novcanik.povijest.length" class="opis">Nema zabilježenih dodjela.</p>
      <div v-else class="tablica">
        <table>
          <thead><tr><th>Član</th><th>Iznos</th><th>Razlog</th><th>Blok</th><th>Transakcija</th></tr></thead>
          <tbody>
            <tr v-for="d in novcanik.povijest" :key="d.hash + ':' + d.indeks">
              <td class="mono">{{ d.clan }}</td><td>{{ d.iznos }} GPTS</td><td>{{ d.razlog }}</td><td>{{ d.blok }}</td>
              <td><a :href="`https://sepolia.etherscan.io/tx/${d.hash}`" :title="d.hash" target="_blank" rel="noopener noreferrer">{{ d.hash.slice(0, 10) }}…{{ d.hash.slice(-6) }} ↗</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <footer>
      <p>GamingRewards · <a :href="`https://sepolia.etherscan.io/address/${novcanik.adresaTokena}`" target="_blank" rel="noopener noreferrer">Ugovor na Etherscanu ↗</a></p>
      <p class="mono">{{ novcanik.adresaTokena }}</p>
      <p>Čitanje ne zahtijeva potpis ni transakcijsku naknadu.</p>
    </footer>
  </main>
</template>

<style>
:root { font-family: system-ui, sans-serif; color: #e8edf5; background: #10141c; color-scheme: dark; font-synthesis: none; }
* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; }
.stranica { width: min(1120px, 100%); margin: 0 auto; padding: 48px 24px; }
.zaglavlje, .red { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; flex-wrap: wrap; }
.zaglavlje { margin-bottom: 30px; }
h1 { margin: 8px 0; font-size: clamp(2rem, 5vw, 3.2rem); letter-spacing: -.05em; }
h1 span { color: #8cebc0; font-size: .5em; letter-spacing: 0; }
h2 { margin: 0 0 8px; font-size: 1.15rem; }
.oznaka { margin: 0; color: #8cebc0; font-size: .73rem; font-weight: 750; letter-spacing: .13em; }
.opis { color: #aab8ca; margin: 6px 0; font-size: .9rem; line-height: 1.6; }
.znacka { background: #213b35; color: #a7f3d0; border: 1px solid #335c4c; border-radius: 999px; padding: 7px 12px; font-size: .78rem; white-space: nowrap; }
.panel { background: #191f2a; border: 1px solid #303a4a; border-radius: 14px; padding: 24px; margin-bottom: 18px; min-width: 0; }
.gumbi { display: flex; gap: 8px; flex-wrap: wrap; }
button { font: inherit; font-weight: 700; border: 0; border-radius: 8px; padding: 11px 16px; background: #8cebc0; color: #122a24; cursor: pointer; }
button:hover { filter: brightness(1.09); } button:disabled { opacity: .6; cursor: wait; }
button.sekundarni { background: #2b3544; color: #e8edf5; }
.greska { border: 1px solid #a34a48; background: #442628; color: #ffd2ce; border-radius: 8px; padding: 12px; overflow-wrap: anywhere; }
.detalji { margin: 22px 0 0; display: grid; grid-template-columns: 1.5fr 1fr; gap: 14px; }
dt { font-size: .78rem; color: #aab8ca; margin-bottom: 6px; }
dd { margin: 0; font-size: .85rem; overflow-wrap: anywhere; }
.mono { font-family: ui-monospace, Consolas, monospace; overflow-wrap: anywhere; }
.kartice { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.veliki { font-size: 2.8rem; font-weight: 750; margin: 12px 0 4px; overflow-wrap: anywhere; }
.veliki small { font-size: .9rem; color: #8cebc0; }
.uloga { font-size: 1.5rem; font-weight: 700; margin: 16px 0 8px; }
.tablica { overflow-x: auto; margin-top: 16px; }
table { width: 100%; border-collapse: collapse; text-align: left; font-size: .82rem; }
th { color: #aab8ca; font-weight: 650; } th, td { padding: 12px 10px; border-bottom: 1px solid #303a4a; white-space: nowrap; }
a { color: #8cebc0; text-decoration: none; } a:hover { text-decoration: underline; }
footer { color: #aab8ca; font-size: .82rem; line-height: 1.5; padding-top: 12px; }
@media (max-width: 640px) { .stranica { padding: 28px 14px; } .panel { padding: 18px; } .kartice, .detalji { grid-template-columns: 1fr; } .kartice { gap: 0; } }
</style>
