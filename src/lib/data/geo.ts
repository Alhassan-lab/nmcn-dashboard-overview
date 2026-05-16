import type { GeoState, GeoLga } from "@/lib/types";

export const STATES: GeoState[] = [
  { id: "AB", name: "Abia", zone: "South East", lgaCount: 17 },
  { id: "AD", name: "Adamawa", zone: "North East", lgaCount: 21 },
  { id: "AK", name: "Akwa Ibom", zone: "South South", lgaCount: 31 },
  { id: "AN", name: "Anambra", zone: "South East", lgaCount: 21 },
  { id: "BA", name: "Bauchi", zone: "North East", lgaCount: 20 },
  { id: "BY", name: "Bayelsa", zone: "South South", lgaCount: 8 },
  { id: "BE", name: "Benue", zone: "North Central", lgaCount: 23 },
  { id: "BO", name: "Borno", zone: "North East", lgaCount: 27 },
  { id: "CR", name: "Cross River", zone: "South South", lgaCount: 18 },
  { id: "DE", name: "Delta", zone: "South South", lgaCount: 25 },
  { id: "EB", name: "Ebonyi", zone: "South East", lgaCount: 13 },
  { id: "ED", name: "Edo", zone: "South South", lgaCount: 18 },
  { id: "EK", name: "Ekiti", zone: "South West", lgaCount: 16 },
  { id: "EN", name: "Enugu", zone: "South East", lgaCount: 17 },
  { id: "GO", name: "Gombe", zone: "North East", lgaCount: 11 },
  { id: "IM", name: "Imo", zone: "South East", lgaCount: 27 },
  { id: "JI", name: "Jigawa", zone: "North West", lgaCount: 27 },
  { id: "KD", name: "Kaduna", zone: "North West", lgaCount: 23 },
  { id: "KN", name: "Kano", zone: "North West", lgaCount: 44 },
  { id: "KT", name: "Katsina", zone: "North West", lgaCount: 34 },
  { id: "KE", name: "Kebbi", zone: "North West", lgaCount: 21 },
  { id: "KO", name: "Kogi", zone: "North Central", lgaCount: 21 },
  { id: "KW", name: "Kwara", zone: "North Central", lgaCount: 16 },
  { id: "LA", name: "Lagos", zone: "South West", lgaCount: 20 },
  { id: "NA", name: "Nasarawa", zone: "North Central", lgaCount: 13 },
  { id: "NI", name: "Niger", zone: "North Central", lgaCount: 25 },
  { id: "OG", name: "Ogun", zone: "South West", lgaCount: 20 },
  { id: "ON", name: "Ondo", zone: "South West", lgaCount: 18 },
  { id: "OS", name: "Osun", zone: "South West", lgaCount: 30 },
  { id: "OY", name: "Oyo", zone: "South West", lgaCount: 33 },
  { id: "PL", name: "Plateau", zone: "North Central", lgaCount: 17 },
  { id: "RI", name: "Rivers", zone: "South South", lgaCount: 23 },
  { id: "SO", name: "Sokoto", zone: "North West", lgaCount: 23 },
  { id: "TA", name: "Taraba", zone: "North East", lgaCount: 16 },
  { id: "YO", name: "Yobe", zone: "North East", lgaCount: 17 },
  { id: "ZA", name: "Zamfara", zone: "North West", lgaCount: 14 },
  { id: "FC", name: "FCT", zone: "FCT", lgaCount: 6 },
];

const REPRESENTATIVE_LGAS: Record<string, string[]> = {
  AB: ["Aba North", "Aba South", "Umuahia North", "Umuahia South", "Arochukwu"],
  AD: ["Yola North", "Yola South", "Mubi North", "Numan", "Ganye"],
  AK: ["Uyo", "Ikot Ekpene", "Eket", "Oron", "Abak"],
  AN: ["Awka South", "Onitsha North", "Onitsha South", "Nnewi North", "Idemili North"],
  BA: ["Bauchi", "Azare", "Misau", "Jamaare", "Ningi"],
  BY: ["Yenagoa", "Sagbama", "Nembe", "Brass", "Ogbia"],
  BE: ["Makurdi", "Gboko", "Otukpo", "Katsina-Ala", "Vandeikya"],
  BO: ["Maiduguri", "Jere", "Konduga", "Biu", "Bama"],
  CR: ["Calabar Municipal", "Calabar South", "Ikom", "Ogoja", "Obudu"],
  DE: ["Warri South", "Asaba (Oshimili South)", "Ughelli North", "Sapele", "Agbor (Ika South)"],
  EB: ["Abakaliki", "Afikpo North", "Afikpo South", "Onicha", "Ohaukwu"],
  ED: ["Benin City (Oredo)", "Egor", "Ikpoba-Okha", "Esan West", "Auchi (Etsako West)"],
  EK: ["Ado-Ekiti", "Ikere", "Ijero", "Oye", "Ido-Osi"],
  EN: ["Enugu East", "Enugu North", "Enugu South", "Nsukka", "Udi"],
  GO: ["Gombe", "Kaltungo", "Billiri", "Dukku", "Yamaltu/Deba"],
  IM: ["Owerri Municipal", "Owerri North", "Owerri West", "Orlu", "Okigwe"],
  JI: ["Dutse", "Hadejia", "Birnin Kudu", "Gumel", "Kazaure"],
  KD: ["Kaduna North", "Kaduna South", "Zaria", "Sabon Gari", "Kafanchan (Jema'a)"],
  KN: ["Kano Municipal", "Nassarawa", "Fagge", "Tarauni", "Dala"],
  KT: ["Katsina", "Daura", "Funtua", "Malumfashi", "Dutsin-Ma"],
  KE: ["Birnin Kebbi", "Argungu", "Yauri", "Zuru", "Jega"],
  KO: ["Lokoja", "Okene", "Idah", "Kabba/Bunu", "Ankpa"],
  KW: ["Ilorin West", "Ilorin South", "Ilorin East", "Offa", "Omu-Aran (Irepodun)"],
  LA: ["Lagos Island", "Lagos Mainland", "Ikeja", "Surulere", "Alimosho"],
  NA: ["Lafia", "Keffi", "Akwanga", "Karu", "Nasarawa"],
  NI: ["Minna (Chanchaga)", "Bida", "Suleja", "Kontagora", "Mokwa"],
  OG: ["Abeokuta South", "Abeokuta North", "Ijebu Ode", "Sagamu", "Ifo"],
  ON: ["Akure South", "Akure North", "Owo", "Ondo West", "Okitipupa"],
  OS: ["Osogbo", "Ile-Ife (Ife Central)", "Ilesa West", "Ede North", "Iwo"],
  OY: ["Ibadan North", "Ibadan South-West", "Oyo East", "Ogbomosho North", "Iseyin"],
  PL: ["Jos North", "Jos South", "Jos East", "Bukuru (Jos South)", "Pankshin"],
  RI: ["Port Harcourt", "Obio/Akpor", "Eleme", "Ikwerre", "Bonny"],
  SO: ["Sokoto North", "Sokoto South", "Wamako", "Bodinga", "Tambuwal"],
  TA: ["Jalingo", "Wukari", "Bali", "Takum", "Gembu (Sardauna)"],
  YO: ["Damaturu", "Potiskum", "Gashua (Bade)", "Nguru", "Geidam"],
  ZA: ["Gusau", "Talata Mafara", "Anka", "Kaura Namoda", "Maru"],
  FC: ["Municipal Area Council", "Bwari", "Gwagwalada", "Kuje", "Abaji"],
};

export const LGAS: GeoLga[] = STATES.flatMap((s) =>
  (REPRESENTATIVE_LGAS[s.id] ?? []).map((name, i) => ({
    id: `${s.id}-${i + 1}`,
    stateId: s.id,
    name,
  }))
);

export function findState(id: string) {
  return STATES.find((s) => s.id === id);
}

export function findLga(id: string) {
  return LGAS.find((l) => l.id === id);
}

/** Display order: six geopolitical zones plus the Federal Capital Territory. */
export const GEO_POLITICAL_ZONE_ORDER = [
  "North Central",
  "North East",
  "North West",
  "South East",
  "South South",
  "South West",
  "FCT",
] as const;
