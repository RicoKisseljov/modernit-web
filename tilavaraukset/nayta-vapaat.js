
'use strict';

const fs = require('node:fs');
const vapaatAjat = require('./vapaat');

function tulostaOhje() {
  console.log(`
Käyttö:
  node nayta-vapaat.js YYYY-MM-DD
  node nayta-vapaat.js YYYY-MM-DD TILA --minimi MINUUTIT
  node nayta-vapaat.js YYYY-MM-DD --data tiedosto.json
`);
}

function lueArgumentit(args) {
  const paiva = args[0];

  if (!paiva || !/^\d{4}-\d{2}-\d{2}$/.test(paiva)) {
    throw new Error('Anna päivämäärä muodossa YYYY-MM-DD.');
  }

  const [vuosi, kuukausi, paivaNumero] = paiva.split('-').map(Number);
  const tarkistettu = new Date(Date.UTC(vuosi, kuukausi - 1, paivaNumero));

  if (
    tarkistettu.getUTCFullYear() !== vuosi ||
    tarkistettu.getUTCMonth() !== kuukausi - 1 ||
    tarkistettu.getUTCDate() !== paivaNumero
  ) {
    throw new Error('Virheellinen päivämäärä.');
  }

  let tila = null;
  let minimi = 30;
  let dataPolku = 'data.json';

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--minimi') {
      minimi = Number(args[++i]);

      if (!Number.isInteger(minimi) || minimi < 0) {
        throw new Error('Minimin pitää olla epänegatiivinen kokonaisluku.');
      }
    } else if (args[i] === '--data') {
      dataPolku = args[++i];

      if (!dataPolku) {
        throw new Error('--data vaatii tiedostopolun.');
      }
    } else if (args[i].startsWith('--')) {
      throw new Error(`Tuntematon valitsin: ${args[i]}`);
    } else if (tila === null) {
      tila = args[i];
    } else {
      throw new Error('Liian monta tilatunnusta.');
    }
  }

  return { paiva, tila, minimi, dataPolku };
}

function main() {
  try {
    const { paiva, tila: tilaRajaus, minimi, dataPolku } =
      lueArgumentit(process.argv.slice(2));

    const data = JSON.parse(fs.readFileSync(dataPolku, 'utf8'));

    if (!Array.isArray(data.tilat) || !Array.isArray(data.varaukset)) {
      throw new Error('JSON-tiedostossa pitää olla tilat- ja varaukset-taulukot.');
    }

    const tilat = tilaRajaus
      ? data.tilat.filter(t => t.tunnus === tilaRajaus)
      : data.tilat;

    if (tilaRajaus && tilat.length === 0) {
      throw new Error(`Tilaa ${tilaRajaus} ei löytynyt.`);
    }

    console.log(`Vapaat ajat päivälle ${paiva}`);
    console.log(`Vähimmäiskesto: ${minimi} min\n`);

    for (const tila of tilat) {
      const varaukset = data.varaukset.filter(
        v => v.tila === tila.tunnus && v.paiva === paiva
      );

      const vapaat = vapaatAjat(tila, varaukset, minimi);

      console.log(`${tila.tunnus}`);

      if (vapaat.length === 0) {
        console.log('  Ei vapaita aikoja.\n');
        continue;
      }

      for (const aika of vapaat) {
        console.log(
          `  ${aika.alku} - ${aika.loppu} (${aika.minuutit} min)`
        );
      }

      console.log();
    }
  } catch (virhe) {
    console.error(`Virhe: ${virhe.message}`);
    process.exitCode = 1;
  }
}

main();
