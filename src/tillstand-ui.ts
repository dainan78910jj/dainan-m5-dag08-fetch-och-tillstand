import { tolkaVaderkod } from "./api.ts";
import type { Vader } from "./typer";

// Dag 8: visa tillstånden i sidan.

// Skriver ut rätt sak i container beroende på tillstånd.
//   { typ: "laddar" }                 -> <p class="laddar" role="status">Laddar...</p>
//   { typ: "tomt" }                   -> <p class="tom">Inga rätter hittades.</p>
//   { typ: "fel", meddelande }        -> <div class="fel" role="alert"> med en <p> (texten "Något gick fel: " + meddelandet)
//                                        och en <button type="button" class="forsok-igen">Försök igen</button>.
//                                        Klick på knappen anropar alternativ.vidForsokIgen?.().
//   { typ: "klar", ... }              -> tömmer container och anropar alternativ.visaKlar?.(container, tillstand)
// Töm alltid container först (replaceChildren). Använd textContent, aldrig innerHTML.
export function visaTillstand<K extends { typ: "klar" }>(
  container: HTMLElement,
  tillstand:
    | { typ: "laddar" }
    | { typ: "tomt" }
    | { typ: "fel"; meddelande: string }
    | K,
  alternativ: Partial<Alternativ<K>>,
): void {
  container.replaceChildren();
  const type = tillstand.typ;

  switch (type) {
    case "laddar": {
      const paragraph = document.createElement("p");
      paragraph.setAttribute("class", type);
      paragraph.setAttribute("role", "status");
      paragraph.textContent = "Laddar...";
      container.appendChild(paragraph);
      break;
    }
    case "tomt":
      {
        const paragraph = document.createElement("p");
        paragraph.setAttribute("class", "tom");
        paragraph.textContent = "Inga rätter hittades.";
        container.appendChild(paragraph);
      }
      break;
    case "fel":
      {
        const div = document.createElement("div");
        div.setAttribute("class", type);
        div.setAttribute("role", "alert");

        const p = document.createElement("p");
        div.textContent = "Något gick fel: " + tillstand.meddelande;
        div.appendChild(p);

        const button = document.createElement("button");
        button.setAttribute("type", "button");
        button.setAttribute("class", "forsok-igen");
        button.textContent = "Försök igen";

        button.addEventListener("click", alternativ.vidForsokIgen);

        div.appendChild(button);
        container.appendChild(div);
      }
      break;
    case "klar":
      {
        alternativ.visaKlar(container, tillstand);
      }
      break;

    default:
      break;
  }
}

// Skriver vädret i container som en <p class="vader-rad">, till exempel:
//   "Stockholm: 8.4 °C, mest klart eller molnigt, vind 14.2 km/h"
// vader är { temperatur, vindhastighet, kod }. Använd tolkaVaderkod.
export function visaVader(
  container: HTMLElement,
  stad: string,
  vader: Vader,
): void {
  container.replaceChildren();
  const p = document.createElement("p");
  p.setAttribute("class", "vader-rad");
  p.textContent = `${stad}: ${vader.temperatur} °C, ${tolkaVaderkod(vader.kod)}, vind ${vader.vindhastighet} km/h`;
  container.appendChild(p);
}
