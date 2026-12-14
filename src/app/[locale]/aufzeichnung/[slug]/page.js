import { notFound } from "next/navigation";
import { getAngebote, getAngebot } from "../../../../../sanity/sanity-utils";

import AufzeichnungSingle from "../../../../../components/Aufzeichnung/AufzeichnungSingle";

export default async function page(params) {
  const angebot = await getAngebot(params.params.slug);
  if (!angebot) notFound();
  const angebote = await getAngebote();
  return (
    <main>
      <div>{params.slug}</div>
      <AufzeichnungSingle angebot={angebot} angebote={angebote} slug={params.params.slug} />
    </main>
  );
}

export const revalidate = 10;
