
const API_URL = "/api";

export async function haeTilat() {
  const response = await fetch(`${API_URL}/tilat`);

  if (!response.ok) {
    throw new Error(
      `Tilojen haku epäonnistui: ${response.status}`
    );
  }

  return await response.json();
}

export async function haeVarauksetApi(tila, paiva, signal) {
  const response = await fetch(
    `${API_URL}/varaukset?tila=${tila}&paiva=${paiva}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(
      `Varausten haku epäonnistui: ${response.status}`
    );
  }

  return await response.json();
}

export async function poistaVaraus(id) {
  const response = await fetch(
    `${API_URL}/varaukset/${id}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Varauksen poisto epäonnistui: ${response.status}`
    );
  }
}
