import { createClient, groq } from "next-sanity";

const client = createClient({
  projectId: "pwwuuxcr",
  dataset: "production",
  apiVersion: "2024-05-29",
});

export default client;

// Fetch da Sanity con controllo del peso della risposta.
// Next 14 non salva in cache (in silenzio) le risposte oltre ~2 MB, e il sito
// resta fermo alla versione vecchia: questi avvisi compaiono nei Logs di Vercel
// molto prima di arrivare al limite.
const WARN_BYTES = 1000000; // ~1 MB
const ERROR_BYTES = 1400000; // ~1,4 MB (il limite reale e' ~1,57 MB)

const fetchSanity = async (key, query, params = {}) => {
  const data = await client.fetch(query, params);
  try {
    const size = JSON.stringify(data)?.length ?? 0;
    const kb = Math.round(size / 1024);
    if (size > ERROR_BYTES) {
      console.error(`[Sanity] Risposta "${key}" troppo grande: ${kb} KB. Vicino al limite cache di Next (2 MB): ridurre la query.`);
    } else if (size > WARN_BYTES) {
      console.warn(`[Sanity] Risposta "${key}" grande: ${kb} KB. Controllare la query.`);
    }
  } catch (e) {}
  return data;
};

export async function getHome() {
  const query = groq`*[_type == "home"]
    {..., 
      "about": about{"image": background{"url": asset->{url}}, ...},
      personen{..., portrait{"asset": asset->{...}, "caption": caption}}, 
      "angebote": angebote[]->{...,"blurImageUrl": coalesce(blurImage.asset->url, null),}, 
      header{..., "introSlider": introSlider[]{"asset": asset->{...}}}
    }`;
  return fetchSanity("home", query);
}

export async function getAkademie() {
  const query = groq`*[_type == "akademie"]{...,
    feed[]{...,
      headline,
      background{
        asset->{
          url
        }
      },
      thema,
      text,
      url
    },
    leiste[]{
      thema,
      _type,
      text,
      headline
    }
  }
  `;
  return fetchSanity("akademie", query);
}

// Lista Angebote (home, kalender, angebote, aufzeichnung, "Weitere Angebote").
// Tiene tutti i campi dell'Angebot ma toglie i testi lunghi e i dati riservati,
// e delle Personen prende solo i campi usati da card, righe e filtro.
// Serve a restare ben sotto il limite di 2 MB della Data Cache di Next.
export async function getAngebote() {
  const query = groq`*[_type == "angebote"]| order(termine[0].date asc){
      ...,
      "description": null,
      "password": null,
      "aufzeichnungsLink": null,
      "personen": personen[]->{_id, name, slug, rolle},
      termine[] {
        date,
        start,
        ende
      },
      "blurImageUrl": coalesce(blurImage.asset->url, null),
      slug,
    }
    `;
  return fetchSanity("angebote", query);
}

// Un solo Angebot completo, per le pagine di dettaglio.
export async function getAngebot(slug) {
  const query = groq`*[_type == "angebote" && slug.current == $slug][0]{
      ...,
      "personen": personen[]->{name, slug, ..., "portrait": portrait{..., "url": asset->{url}}},
      termine[] {
        date,
        start,
        ende
      },
      "blurImageUrl": coalesce(blurImage.asset->url, null),
      slug,
    }
    `;
  return fetchSanity(`angebot:${slug}`, query, { slug });
}

export async function getPersonen() {
  const query = groq`*[_type == "personen"]|order(orderRank){
      ..., "portrait": portrait{..., "asset": asset->{...}}
      }
    `;
  return fetchSanity("personen", query);
}

export async function getContact() {
  const query = groq`*[_type == "contact"]{...}`;
  return fetchSanity("contact", query);
}

export async function getFAQ() {
  const query = groq`*[_type == "faq"]{...}`;
  return fetchSanity("faq", query);
}

export async function getPrefooter() {
  const query = groq`*[_type == "prefooter"]{..., "dozierende": dozierende{..., "button": button{...,  "file": file.asset->{url}}},}`;
  return fetchSanity("prefooter", query);
}

export async function getFooter() {
  const query = groq`*[_type == "footer"]{...}`;
  return fetchSanity("footer", query);
}

export async function getImprint() {
  const query = groq`*[_type == "imprint"]{...}`;
  return fetchSanity("imprint", query);
}

export async function getPrivacy() {
  const query = groq`*[_type == "privacy"]{...}`;
  return fetchSanity("privacy", query);
}
