// Add or correct towns and suburbs here. Every town also gets "Other".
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

export const locations: Record<string, Record<string, string[]>> = Object.fromEntries(
  data.trim().split("\n").map((line) => {
    const [county, towns] = line.split(": ");
    const entries = towns.split(" | ").map((town) => {
      const [name, list] = town.replace(")", "").split(" (");
      const suburbs = list ? list.split(", ") : [];
      return [name, [...suburbs, "Other"]];
    });
    return [county, Object.fromEntries(entries)];
  })
);
