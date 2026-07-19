export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-dusk-light/60 bg-dusk/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#top" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-paper">
          <span className="text-amber">✈</span> Terhal
        </a>
        <nav className="hidden gap-8 font-body text-sm text-paper/70 sm:flex">
          <a href="#trips" className="transition hover:text-amber">
            Destinations
          </a>
          <a href="#assistant" className="transition hover:text-amber">
            Travel Assistant
          </a>
        </nav>
        <a
          href="#assistant"
          className="rounded-full border border-amber/60 px-4 py-2 font-body text-sm font-medium text-amber transition hover:bg-amber hover:text-dusk"
        >
          Ask the Assistant
        </a>
      </div>
    </header>
  );
}
