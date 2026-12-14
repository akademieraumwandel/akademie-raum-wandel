import Link from "next/link";

export default function NotFound() {
  return (
    <main className="notFound">
      <h1>Seite nicht gefunden</h1>
      <p>
        Diese Seite gibt es nicht (mehr). Vielleicht wurde das Angebot
        verschoben oder der Link ist veraltet.
      </p>
      <p>
        <Link href="/de/kalender">Zum Kalender</Link>
      </p>
    </main>
  );
}
