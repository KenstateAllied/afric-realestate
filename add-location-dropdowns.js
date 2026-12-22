// Run from the project root, after add-location-search.js: node add-location-dropdowns.js
const fs = require("fs");
const pending = [];
const dir = "client/src/app/(dashboard)/managers/newproperty";

function edit(file, marker, steps) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (marker.test(s)) return console.log("Already done:", file);
  for (const [find, replace] of steps) {
    if (!find.test(s)) throw new Error(`Could not find ${find} in ${file}. Nothing was changed.`);
    s = s.replace(find, replace);
  }
  pending.push([file, s]);
}

const addImport = [/"use client";\n/, '"use client";\n\nimport LocationSelect from "@/components/LocationSelect";'];

edit("client/src/components/LocationSearch.tsx", /LocationSelect/, [
  addImport,
  [/const fields = \[[\s\S]*?\] as const;\n\n/, ""],
  [/\{fields\.map\([\s\S]*?\)\)\}\n(?= *<Button)/, "<LocationSelect value={values} onChange={setValues} />\n      "],
  [/import \{ Input \}[^\n]*\n/, ""],
  [/className="flex gap-1"/, 'className="flex flex-wrap items-end justify-center gap-1"'],
]);
edit(`${dir}/RentForm.tsx`, /LocationSelect/, [
  addImport,
  [/ *\["county", "County", "text"\],\n *\["city", "City", "text"\],\n *\["suburb", "Suburb", "text"\],\n/, ""],
  [/\{inputs\.map/, "<LocationSelect required />\n        {inputs.map"],
]);
edit(`${dir}/SaleForm.tsx`, /LocationSelect/, [
  addImport,
  [/<label className="block">\s*County\s*<input[^>]*\/>\s*<\/label>\s*<label className="block">\s*City\s*<input[^>]*\/>\s*<\/label>/, "<LocationSelect required suburb={false} />"],
]);

// "County: City (suburb, suburb) | City"
const data = `
Baringo: Chemolingot | Eldama Ravine | Kabarnet | Maji Mazuri | Marigat | Mogotio
Bomet: Bomet | Longisa | Mulot | Sigor | Silibwet | Sotik
Bungoma: Bungoma (Kanduyi, Milimani, Musikoma) | Chwele | Kapsokwony | Kimilili | Malakisi | Sirisia | Tongaren | Webuye
Busia: Bumala | Busia | Funyula | Malaba | Nambale | Port Victoria
Elgeyo-Marakwet: Chebiemit | Chepkorio | Iten | Kapcherop | Kapsowar | Tambach
Embu: Embu (Blue Valley, Dallas, Kangaru, Majimbo, Njukiri) | Kianjokoma | Kiritiri | Manyatta | Runyenjes | Siakago
Garissa: Balambala | Dadaab | Garissa (Bulla Iftin, Township) | Hulugho | Masalani | Modogashe
Homa Bay: Homa Bay | Kendu Bay | Kosele | Mbita | Ndhiwa | Oyugis | Rodi Kopany | Sindo
Isiolo: Garbatulla | Isiolo | Kinna | Merti | Oldonyiro
Kajiado: Bissil | Isinya | Kajiado | Kiserian | Kitengela (Acacia, Milimani, Yukos) | Loitokitok | Namanga | Ngong (Kibiko, Matasia) | Ongata Rongai (Kware, Maasai Lodge, Rimpa)
Kakamega: Butere | Kakamega (Amalemba, Lurambi, Milimani, Shirere) | Lugari | Lumakanda | Malava | Matunda | Mumias | Shinyalu
Kericho: Fort Ternan | Kericho (Brooke, Kapsoit, Milimani) | Kipkelion | Litein | Londiani
Kiambu: Gatundu | Githunguri | Juja | Karuri | Kiambu | Kikuyu (Kinoo, Muthiga, Zambezi) | Limuru | Ruiru (Kahawa Sukari, Kamakis, Membley) | Thika (Makongeni, Milimani, Section 9)
Kilifi: Kaloleni | Kilifi (Mnarani) | Malindi (Casuarina, Maweni, Shella) | Mariakani | Mazeras | Mtwapa | Watamu
Kirinyaga: Baricho | Kagio | Kerugoya | Kianyaga | Kutus | Sagana | Wang'uru
Kisii: Keumbu | Kisii (Jogoo, Milimani, Mwembe, Nyanchwa) | Nyamache | Nyamarambe | Ogembo | Suneka | Tabaka
Kisumu: Ahero | Awasi | Katito | Kisumu (Kondele, Mamboleo, Migosi, Milimani, Nyalenda, Riat) | Kombewa | Maseno | Muhoroni
Kitui: Kitui | Kwa Vonza | Kyuso | Mutomo | Mwingi | Zombe
Kwale: Kinango | Kwale | Lunga Lunga | Msambweni | Ukunda (Diani)
Laikipia: Doldol | Kinamba | Nanyuki | Nyahururu | Rumuruti | Sipili
Lamu: Faza | Lamu | Mokowe | Mpeketoni | Witu
Machakos: Athi River (Greatwall, Mlolongo, Syokimau) | Kangundo | Machakos (Kenya Israel, Mjini, Muthini) | Masii | Matuu | Mwala | Tala
Makueni: Emali | Kibwezi | Kikima | Makindu | Mtito Andei | Sultan Hamud | Wote
Mandera: Banisa | Elwak | Lafey | Mandera | Rhamu | Takaba
Marsabit: Laisamis | Loiyangalani | Marsabit | Moyale | North Horr | Sololo
Meru: Kianjai | Laare | Maua | Meru (Kaaga, Makutano, Milimani) | Mikinduri | Nkubu | Timau
Migori: Awendo | Isebania | Kehancha | Migori | Muhuru Bay | Rongo | Uriri
Mombasa: Mombasa (Bamburi, Changamwe, Kizingo, Likoni, Nyali, Shanzu, Tudor)
Murang'a: Kandara | Kangema | Kenol | Kigumo | Kiriaini | Maragua | Murang'a
Nairobi: Nairobi (Buruburu, Embakasi, Karen, Kasarani, Kileleshwa, Kilimani, Langata, Lavington, Parklands, Roysambu, South B, South C, Westlands)
Nakuru: Bahati | Elburgon | Gilgil | Molo | Naivasha (Kayole, Lake View) | Nakuru (Free Area, Lanet, Milimani, Section 58, Shabab) | Njoro | Rongai | Subukia
Nandi: Kabiyet | Kaiboi | Kapsabet | Kobujoi | Mosoriot | Nandi Hills
Narok: Kilgoris | Lolgorien | Narok | Ololulung'a | Suswa
Nyamira: Ekerenyo | Keroka | Manga | Nyamira | Nyansiongo
Nyandarua: Engineer | Kinangop | Ndaragwa | Njabini | Ol Kalou
Nyeri: Karatina | Mukurwe-ini | Naro Moru | Nyeri (King'ong'o, Ruring'u, Skuta) | Othaya
Samburu: Archers Post | Baragoi | Maralal | Wamba
Siaya: Bondo | Siaya | Ugunja | Usenge | Yala
Taita-Taveta: Mwatate | Taveta | Voi | Wundanyi
Tana River: Bura | Garsen | Hola | Madogo
Tharaka-Nithi: Chogoria | Chuka | Kathwana | Marimanti
Trans Nzoia: Endebess | Kiminini | Kitale (Milimani, Section 6)
Turkana: Kakuma | Kalokol | Lodwar | Lokichar | Lokichogio | Lorugum
Uasin Gishu: Burnt Forest | Eldoret (Annex, Elgon View, Kapsoya, Kimumu, Langas, Pioneer, West Indies) | Moi's Bridge | Moiben | Turbo | Ziwa
Vihiga: Chavakali | Luanda | Majengo | Mbale | Vihiga
Wajir: Bute | Eldas | Griftu | Habaswein | Tarbaj | Wajir
West Pokot: Chepareria | Kacheliba | Kapenguria | Makutano | Sigor
`;

const locations = `// Add or correct towns and suburbs here. Every town also gets "Other".
const data = \`${data}\`;

export const locations: Record<string, Record<string, string[]>> = Object.fromEntries(
  data.trim().split("\\n").map((line) => {
    const [county, towns] = line.split(": ");
    const entries = towns.split(" | ").map((town) => {
      const [name, list] = town.replace(")", "").split(" (");
      const suburbs = list ? list.split(", ") : [];
      return [name, [...suburbs, "Other"]];
    });
    return [county, Object.fromEntries(entries)];
  })
);
`;

const select = `"use client";

import { locations } from "@/lib/kenyaLocations";
import React, { useState } from "react";

export type Place = { county: string; city: string; suburb: string };

const sorted = (list: string[]) => [...list].sort((a, b) => a.localeCompare(b));

type Props = {
  value?: Place;
  onChange?: (place: Place) => void;
  required?: boolean;
  suburb?: boolean;
};

const LocationSelect = ({ value, onChange, required, suburb = true }: Props) => {
  const [own, setOwn] = useState<Place>({ county: "", city: "", suburb: "" });
  const place = value ?? own;
  const update = onChange ?? setOwn;

  const towns = locations[place.county] ?? {};
  const fields = [
    { name: "county", label: "County", options: sorted(Object.keys(locations)) },
    { name: "city", label: "City", options: sorted(Object.keys(towns)) },
    {
      name: "suburb",
      label: "Suburb",
      options: place.city ? sorted(towns[place.city] ?? []) : [],
    },
  ].slice(0, suburb ? 3 : 2);

  // Changing a level clears the ones below it
  const pick = (name: string, picked: string) => {
    if (name === "county") update({ county: picked, city: "", suburb: "" });
    else if (name === "city") update({ ...place, city: picked, suburb: "" });
    else update({ ...place, suburb: picked });
  };

  return (
    <>
      {fields.map(({ name, label, options }) => (
        <label key={name} className="block">
          {value ? null : label}
          <select
            name={name}
            aria-label={label}
            required={required}
            disabled={!options.length}
            value={place[name as keyof Place]}
            onChange={(e) => pick(name, e.target.value)}
            className="border border-gray-300 rounded-md p-2 w-full bg-white text-black disabled:opacity-60"
          >
            <option value="">{value ? "Any " + label.toLowerCase() : "Select " + label.toLowerCase()}</option>
            {options.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      ))}
    </>
  );
};

export default LocationSelect;
`;

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}
for (const [file, text] of [["client/src/lib/kenyaLocations.ts", locations], ["client/src/components/LocationSelect.tsx", select]]) {
  fs.writeFileSync(file, text);
}
console.log("Done");