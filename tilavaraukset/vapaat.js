
'use strict';

function minuutteina(aika) {
  if (typeof aika !== 'string' || !/^\d{2}:\d{2}$/.test(aika)) {
    throw new Error(`Virheellinen kellonaika: ${aika}`);
  }

  const [tunnit, minuutit] = aika.split(':').map(Number);

  if (tunnit > 23 || minuutit > 59) {
    throw new Error(`Virheellinen kellonaika: ${aika}`);
  }

  return tunnit * 60 + minuutit;
}

function kellonajaksi(minuutit) {
  const tunnit = Math.floor(minuutit / 60);
  const minuutitOsuus = minuutit % 60;

  return `${String(tunnit).padStart(2, '0')}:${String(minuutitOsuus).padStart(2, '0')}`;
}


function vapaatAjat(tila, varaukset, minimi = 30) {
  if (!tila || !tila.aukiolo || !Array.isArray(varaukset)) {
    throw new TypeError('Virheelliset tila- tai varaustiedot.');
  }

  if (!Number.isInteger(minimi) || minimi < 0) {
    throw new RangeError('Minimin pitää olla epänegatiivinen kokonaisluku.');
  }

  const alku = minuutteina(tila.aukiolo.alku);
  const loppu = minuutteina(tila.aukiolo.loppu);

  if (alku >= loppu) {
    throw new RangeError('Aukioloajan lopun pitää olla alkua myöhemmin.');
  }


  const jarjestetyt = varaukset
    .map(varaus => ({
      alku: Math.max(alku, minuutteina(varaus.alku)),
      loppu: Math.min(loppu, minuutteina(varaus.loppu))
    }))
    .filter(varaus => varaus.loppu > varaus.alku)
    .sort((a, b) => a.alku - b.alku);

  const yhdistetyt = [];

  for (const varaus of jarjestetyt) {
    const edellinen = yhdistetyt[yhdistetyt.length - 1];

    if (edellinen && varaus.alku <= edellinen.loppu) {
      edellinen.loppu = Math.max(edellinen.loppu, varaus.loppu);
    } else {
      yhdistetyt.push({ ...varaus });
    }
  }

  const vapaat = [];
  let nykyinen = alku;

  for (const varaus of yhdistetyt) {
    const kesto = varaus.alku - nykyinen;

    if (kesto >= minimi) {
      vapaat.push({
        alku: kellonajaksi(nykyinen),
        loppu: kellonajaksi(varaus.alku),
        minuutit: kesto
      });
    }

    nykyinen = Math.max(nykyinen, varaus.loppu);
  }

  const viimeinenKesto = loppu - nykyinen;

  if (viimeinenKesto >= minimi) {
    vapaat.push({
      alku: kellonajaksi(nykyinen),
      loppu: kellonajaksi(loppu),
      minuutit: viimeinenKesto
    });
  }

  return vapaat;
}

module.exports = vapaatAjat;
