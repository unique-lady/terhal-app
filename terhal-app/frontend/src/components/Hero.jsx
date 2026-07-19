const board = [
  { code: "KYO", name: "Kyoto", status: "ON TIME" },
  { code: "FAE", name: "Faroe Islands", status: "ON TIME" },
  { code: "UBD", name: "Ubud", status: "BOARDING" },
  { code: "SAN", name: "Santorini", status: "ON TIME" }
];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-flight-lines">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-16 sm:pt-24 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-teal">
            Departures · Every mood has a destination
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-paper sm:text-5xl lg:text-6xl">
            Tell us how you feel.
            <br />
            <span className="text-amber">We'll tell you where to go.</span>
          </h1>
          <p className="mt-6 max-w-lg font-body text-base text-paper/70 sm:text-lg">
            Terhal matches your mood, not just your budget. Browse curated trips below, or describe the
            trip you're craving to our travel assistant and get matched instantly.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#trips"
              className="rounded-full bg-amber px-6 py-3 font-body text-sm font-semibold text-dusk transition hover:bg-amber-dark"
            >
              Browse Destinations
            </a>
            <a
              href="#assistant"
              className="rounded-full border border-paper/30 px-6 py-3 font-body text-sm font-semibold text-paper transition hover:border-amber hover:text-amber"
            >
              Ask the Assistant
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-dusk-light bg-dusk-deep/80 p-5 shadow-2xl shadow-black/30">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-paper/50">
            <span>Terhal Departures</span>
            <span className="text-teal">Live</span>
          </div>
          <div className="divide-y divide-dusk-light">
            {board.map((row, i) => (
              <div
                key={row.code}
                className="flex items-center justify-between py-3 font-mono text-sm"
                style={{ animation: `fadeIn 0.5s ease-out ${i * 0.12}s both` }}
              >
                <span className="text-amber">{row.code}</span>
                <span className="flex-1 px-4 text-paper/80">{row.name}</span>
                <span className={row.status === "BOARDING" ? "text-teal" : "text-paper/40"}>{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
