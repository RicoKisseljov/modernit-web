
import { useState, useEffect } from "react";
import { haeTilat, haeVarauksetApi, poistaVaraus } from "./api";

function Varauskalenteri() {
  const [tilat, setTilat] = useState([]);
  const [varaukset, setVaraukset] = useState([]);

  const [tila, setTila] = useState("");
  const [paiva, setPaiva] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [ladataan, setLadataan] = useState(true);
  const [virhe, setVirhe] = useState(null);

  const [ladataanVarauksia, setLadataanVarauksia] = useState(false);
  const [varausVirhe, setVarausVirhe] = useState(null);

  useEffect(() => {
    async function haeData() {
      try {
        const data = await haeTilat();
        setTilat(data);
      } catch (error) {
        setVirhe(error.message);
      } finally {
        setLadataan(false);
      }
    }

    haeData();
  }, []);

  useEffect(() => {
    if (!tila || !paiva) {
      setVaraukset([]);
      return;
    }

    const controller = new AbortController();

    async function haeData() {
      setLadataanVarauksia(true);
      setVarausVirhe(null);

      try {
        const data = await haeVarauksetApi(
          tila,
          paiva,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setVaraukset(
            [...data].sort((a, b) =>
              a.alku.localeCompare(b.alku)
            )
          );
        }
      } catch (error) {
        if (error.name !== "AbortError" &&
            !controller.signal.aborted) {
          setVarausVirhe(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLadataanVarauksia(false);
        }
      }
    }

    haeData();

    return () => controller.abort();
  }, [tila, paiva]);

  async function kasittelePoisto(id) {
    try {
      await poistaVaraus(id);
      alert("Varaus poistettu!");

      const data = await haeVarauksetApi(tila, paiva);
      setVaraukset(
        [...data].sort((a, b) =>
          a.alku.localeCompare(b.alku)
        )
      );
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="kalenteri">
      <h1>Tilavarauskalenteri</h1>

      <label>Valitse tila:</label>

      {ladataan && <p>Ladataan tiloja...</p>}
      {virhe && <p>Virhe: {virhe}</p>}

      <select
        value={tila}
        onChange={(e) => setTila(e.target.value)}
      >
        <option value="">Valitse tila</option>

        {tilat.map((t) => (
          <option key={t.id} value={t.id}>
            {t.nimi}
          </option>
        ))}
      </select>

      <br />

      <label>Valitse päivä:</label>

      <input
        type="date"
        value={paiva}
        onChange={(e) => setPaiva(e.target.value)}
      />

      <h2>Varaukset</h2>

      {ladataanVarauksia && <p>Ladataan varauksia...</p>}

      {varausVirhe && <p>Virhe: {varausVirhe}</p>}

      {!ladataanVarauksia &&
        !varausVirhe &&
        tila &&
        varaukset.length === 0 && (
          <p>Ei varauksia valitulle päivälle.</p>
        )}

      {varaukset.map((varaus) => (
        <div key={varaus.id}>
          <strong>{varaus.alku}</strong>
          {" - "}
          <strong>{varaus.loppu}</strong>

          <p>{varaus.nimi}</p>

          <button onClick={() => kasittelePoisto(varaus.id)}>
            Poista varaus
          </button>
        </div>
      ))}
    </div>
  );
}

export default Varauskalenteri;
