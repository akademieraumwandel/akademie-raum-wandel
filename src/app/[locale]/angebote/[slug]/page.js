import { notFound } from "next/navigation";
import { getAngebote, getAngebot } from "../../../../../sanity/sanity-utils";

import AngebotSingle from "../../../../../components/Angebote/AngebotSingle";
import BookNowPopup from "../../../../../components/BookNowPopup";

export default async function page(params) {
  const angebot = await getAngebot(params.params.slug);
  if (!angebot) notFound();
  const angebote = await getAngebote();

  return (
    <main>

      <BookNowPopup
        buchungslink={angebot?.buchungsLink}
        titel={angebot.title}
        preis={angebot.preis}
        termine={angebot.termine}
        zoom={angebot.zoom}
        aufzeichnung={angebot.aufzeichnung}
        kategorie={angebot.kategorie}
      />

      <AngebotSingle
        angebot={angebot}
        angebote={angebote}
        slug={params.params.slug}
      />
    </main>
  );
}

export const revalidate = 10;
