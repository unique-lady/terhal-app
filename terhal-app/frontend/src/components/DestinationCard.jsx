const budgetSymbol = {
  "Budget-Friendly": "$",
  "Mid-Range": "$$",
  Luxury: "$$$"
};

export default function DestinationCard({ destination }) {
  const { name, country, iata_code, climate, vibe, budget, description, image_url, best_season } = destination;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-dusk-light bg-dusk-deep shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30">
      <div className="relative h-44 overflow-hidden">
        <img
          src={image_url}
          alt={`${name}, ${country}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dusk-deep via-transparent to-transparent" />
        <span className="absolute right-3 top-3 rounded-full bg-dusk-deep/80 px-3 py-1 font-mono text-xs font-medium text-amber">
          {budgetSymbol[budget]}
        </span>
      </div>

      <div className="px-5 pb-4 pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-paper">{name}</h3>
          <span className="font-mono text-xs text-paper/40">{country}</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-paper/70">{description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-teal/15 px-3 py-1 font-body text-xs text-teal">{climate}</span>
          <span className="rounded-full bg-amber/15 px-3 py-1 font-body text-xs text-amber">{vibe}</span>
        </div>
      </div>

      <div className="relative mx-5">
        <div className="ticket-perforation h-[1px]" />
        <span className="absolute -left-8 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-dusk" />
        <span className="absolute -right-8 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-dusk" />
      </div>

      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-paper/40">Airport Code</p>
          <p className="font-mono text-2xl font-semibold text-paper">{iata_code}</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-widest text-paper/40">Best Season</p>
          <p className="max-w-[10rem] font-mono text-xs text-paper/70">{best_season}</p>
        </div>
      </div>
    </article>
  );
}
