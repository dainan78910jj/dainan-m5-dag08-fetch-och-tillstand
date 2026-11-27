import type { Ratt, Vader, FetchFn } from "./typer";

// Dag 8: riktiga nätanrop med fetch.
// Alla funktioner tar emot fetchFn (som standard den riktiga fetch). I testerna skickar vi in en
// falsk fetch, så att testerna inte behöver internet.

// 1. Hämta JSON från en url.
//    - Anropa fetchFn(url).
//    - Går själva anropet fel (inget nät): kasta new Error("Kunde inte nå servern. Kontrollera din anslutning.")
//    - Svarar servern med fel (svar.ok är false): kasta new Error(`Servern svarade ${svar.status}`)
//    - Annars: returnera await svar.json().
//    Tips: fetch kastar INTE fel för 404 eller 500. Du måste själv kolla svar.ok.
export async function hamtaJson(
  url: string,
  fetchFn: FetchFn = fetch,
): Promise<unknown> {
  let response;
  try {
    response = await fetchFn(url);
  } catch (error) {
    throw new Error(`Kunde inte nå servern. Kontrollera din anslutning.`);
  }

  const { ok, status, json } = response;
  if (ok) {
    return await json();
  } else {
    throw new Error(`Servern svarade ${status}`);
  }
}

// 2. Hämta menyn från "data/meny.json" med hamtaJson.
//    Är svaret inte en array: kasta new Error("Menyn hade ett oväntat format").
export async function hamtaMeny(fetchFn: FetchFn = fetch): Promise<Ratt[]> {
  let response;
  response = await hamtaJson("data/meny.json", fetchFn);

  if (!Array.isArray(response)) {
    throw new Error("Menyn hade ett oväntat format");
  } else {
    return response;
  }
}

// 3. Hämta aktuellt väder från Open-Meteo.
//    Url: https://api.open-meteo.com/v1/forecast?latitude=LAT&longitude=LON&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto
//    Svaret har data.current med temperature_2m, wind_speed_10m och weather_code.
//    Returnera { temperatur, vindhastighet, kod }.
//    Saknas data.current: kasta new Error("Oväntat svar från väder-API:et").
export async function hamtaVader(
  lat: number,
  lon: number,
  fetchFn: FetchFn = fetch,
): Promise<Vader> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`;

  const response: unknown = await hamtaJson(url, fetchFn);

  if (
    typeof response === "object" &&
    response !== null &&
    "current" in response
  ) {
    const current = response.current;

    if (
      typeof current === "object" &&
      current !== null &&
      "temperature_2m" in current &&
      "wind_speed_10m" in current &&
      "weather_code" in current
    ) {
      return {
        temperatur: current.temperature_2m as number,
        vindhastighet: current.wind_speed_10m as number,
        kod: current.weather_code as number,
      };
    }
  }

  throw new Error("Oväntat svar från väder-API:et");
}

// 4. Översätt en väderkod (WMO) till svensk text:
//    0 "klart", 1-3 "mest klart eller molnigt", 45 och 48 "dimma", 51-57 "duggregn",
//    61-67 "regn", 71-77 "snö", 80-82 "regnskurar", 85-86 "snöbyar", 95-99 "åska".
//    Allt annat: "okänt väder".
export function tolkaVaderkod(kod: number): string {
  if (kod === 0) {
    return "klart";
  }

  if (kod >= 1 && kod <= 3) {
    return "mest klart eller molnigt";
  }

  if (kod === 45 || kod === 48) {
    return "dimma";
  }

  if (kod >= 51 && kod <= 57) {
    return "duggregn";
  }

  if (kod >= 61 && kod <= 67) {
    return "regn";
  }

  if (kod >= 71 && kod <= 77) {
    return "snö";
  }

  if (kod >= 80 && kod <= 82) {
    return "regnskurar";
  }

  if (kod === 85 || kod === 86) {
    return "snöbyar";
  }
  if (kod >= 95 && kod <= 99) {
    return "åska";
  }

  return "okänt väder";
}
